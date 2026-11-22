import test from 'node:test';
import assert from 'node:assert/strict';
import { EvidenceExtractor } from '../src/services/evidenceExtractor.ts';
import {
  CN_TO_EN_TERM_DICT,
  parseNaturalLanguageQuery,
  scoreAndTriage,
} from '../src/services/queryService.ts';
import { StorageService } from '../src/services/storageService.ts';

test('V0.3.1: EvidenceExtractor.synthesizeChinesePurpose 为纯英文及缺失描述合成结构化中文用途，并保留已有中文描述', () => {
  const englishEconometricRepo = {
    github_id: 93101,
    full_name: 'py-econometrics/pyfixest',
    owner: 'py-econometrics',
    name: 'pyfixest',
    description: 'Fast high-dimensional fixed effects and panel data econometrics in Python',
    html_url: 'https://github.com/py-econometrics/pyfixest',
    stars: 850,
    language: 'Python',
    license_spdx: 'MIT',
    pushed_at: '2026-11-10T00:00:00Z',
    topics: ['econometrics', 'panel-data', 'fixed-effects'],
  };

  const synthesized = EvidenceExtractor.synthesizeChinesePurpose(englishEconometricRepo);
  assert.match(synthesized, /[\u4e00-\u9fa5]/, '英文仓库应合成包含中文字符的用途摘要');
  assert.ok(synthesized.startsWith('【'), '应生成结构化【领域 · 语言开源库】前缀');
  assert.ok(synthesized.includes('Python开源库'), '应包含语言标识');
  assert.ok(synthesized.includes('面板数据与计量回归建模'), '应识别面板/计量关键词并映射中文摘要');
  assert.ok(
    synthesized.includes(englishEconometricRepo.description),
    '应附带原始英文描述以便溯源'
  );

  const emptyDescRepo = {
    github_id: 93102,
    full_name: 'audio-lab/voice-cloner',
    owner: 'audio-lab',
    name: 'voice-cloner',
    description: '暂无描述',
    html_url: 'https://github.com/audio-lab/voice-cloner',
    stars: 320,
    language: 'Unknown',
    license_spdx: 'Apache-2.0',
    pushed_at: '2026-11-12T00:00:00Z',
    topics: ['tts', 'voice-cloning'],
  };

  const emptyDescSynthesized = EvidenceExtractor.synthesizeChinesePurpose(emptyDescRepo);
  assert.ok(emptyDescSynthesized.includes('开源库】'), '未知语言应回退为通用开源库标签');
  assert.ok(emptyDescSynthesized.includes('AI语音合成与配音'), '应根据 topics 识别语音合成能力');
  assert.ok(emptyDescSynthesized.includes('voice-cloner'), '缺失描述时应回退展示仓库名');

  const chineseRepo = {
    github_id: 93103,
    full_name: 'quant-cn/ctp-trader',
    owner: 'quant-cn',
    name: 'ctp-trader',
    description: '基于 Python 的国内商品期货 CTP 实盘与策略回测框架',
    html_url: 'https://github.com/quant-cn/ctp-trader',
    stars: 2100,
    language: 'Python',
    license_spdx: 'MIT',
    pushed_at: '2026-11-15T00:00:00Z',
    topics: ['quant', 'ctp'],
  };

  assert.equal(
    EvidenceExtractor.synthesizeChinesePurpose(chineseRepo),
    chineseRepo.description,
    '已有中文描述时应原样保留'
  );
});

test('V0.3.1: EvidenceExtractor.extractFromReadme 在无 LLM 时自动为纯英文 README/描述合成中文用途', () => {
  const repo = {
    github_id: 93104,
    full_name: 'quant-org/backtest-engine',
    owner: 'quant-org',
    name: 'backtest-engine',
    description: 'Vectorized quantitative trading backtesting library',
    html_url: 'https://github.com/quant-org/backtest-engine',
    stars: 1450,
    language: 'Python',
    license_spdx: 'MIT',
    pushed_at: '2026-11-05T00:00:00Z',
    topics: ['backtesting', 'quantitative-trading'],
  };

  const englishReadme = `# Backtest Engine
A fast vectorized quantitative trading and strategy backtesting engine with commission and slippage modeling.
Tested on Windows 11 and Linux.`;

  const analysis = EvidenceExtractor.extractFromReadme(repo, englishReadme);
  assert.match(analysis.chinese_purpose, /[\u4e00-\u9fa5]/, '无 LLM 时应自动合成中文用途');
  assert.ok(analysis.chinese_purpose.includes('【量化交易 · Python开源库】'));
  assert.ok(analysis.chinese_purpose.includes('量化交易与策略回测'));

  const shortDescRepo = {
    ...repo,
    github_id: 93105,
    description: 'PDF tool',
  };
  const pdfReadme = `# PDF Extractor
Extracts tables and mathematical equations from academic PDF files into structured Markdown documents.`;
  const pdfAnalysis = EvidenceExtractor.extractFromReadme(shortDescRepo, pdfReadme);
  assert.match(pdfAnalysis.chinese_purpose, /[\u4e00-\u9fa5]/);
  assert.ok(pdfAnalysis.chinese_purpose.includes('【'));
});

test('V0.3.1: 长尾中文技术查询词典翻译与 GitHub 纯英文检索式生成及跨语言打分', () => {
  assert.ok(
    CN_TO_EN_TERM_DICT.length >= 60,
    `中英长尾术语词典应至少包含 60 个词条，当前为 ${CN_TO_EN_TERM_DICT.length}`
  );

  const testCases = [
    {
      query: '帮我找能做断点回归 RDD 的 Python 库',
      expectedTokens: ['regression discontinuity RDD', 'language:python'],
    },
    {
      query: '我想找支持合成控制法的计量经济学开源工具',
      expectedTokens: ['synthetic control'],
    },
    {
      query: '有没有做空间计量分析的 Python 项目',
      expectedTokens: ['spatial econometrics', 'language:python'],
    },
    {
      query: '支持双重机器学习的因果推断开源库',
      expectedTokens: ['double machine learning DML'],
    },
    {
      query: '人声分离和语音克隆开源项目',
      expectedTokens: ['vocal separation demucs', 'voice cloning TTS'],
    },
  ];

  for (const tc of testCases) {
    const parsed = parseNaturalLanguageQuery(tc.query);
    assert.ok(
      parsed.generated_github_queries.length > 0,
      `查询 "${tc.query}" 应生成至少 1 条 GitHub 检索式`
    );
    for (const ghQuery of parsed.generated_github_queries) {
      assert.equal(
        /[\u4e00-\u9fa5]/.test(ghQuery),
        false,
        `GitHub 检索式不应包含原始中文字符: "${ghQuery}"`
      );
    }
    const joined = parsed.generated_github_queries.join(' | ');
    for (const expected of tc.expectedTokens) {
      assert.ok(
        joined.includes(expected),
        `查询 "${tc.query}" 生成的检索式 "${joined}" 应包含 "${expected}"`
      );
    }
  }

  // 验证 scoreAndTriage 能借助长尾术语词典为无预设能力词的英文仓库准确匹配加分
  const spatialParsed = parseNaturalLanguageQuery('做空间计量分析的 Python 库');
  const spatialRepo = {
    github_id: 93106,
    full_name: 'pysal/esda',
    owner: 'pysal',
    name: 'esda',
    description: 'Exploratory Spatial Data Analysis and spatial econometrics in Python',
    html_url: 'https://github.com/pysal/esda',
    stars: 900,
    language: 'Python',
    license_spdx: 'BSD-3-Clause',
    pushed_at: '2026-11-01T00:00:00Z',
    topics: ['spatial-econometrics', 'gis'],
  };
  const spatialAnalysis = EvidenceExtractor.extractFromReadme(
    spatialRepo,
    'Spatial econometrics and autocorrelation toolkit in Python.'
  );
  const unrelatedRepo = {
    github_id: 93107,
    full_name: 'other/web-router',
    owner: 'other',
    name: 'web-router',
    description: 'Lightweight HTTP router',
    html_url: 'https://github.com/other/web-router',
    stars: 900,
    language: 'Python',
    license_spdx: 'MIT',
    pushed_at: '2026-11-01T00:00:00Z',
    topics: ['http', 'web'],
  };
  const unrelatedAnalysis = EvidenceExtractor.extractFromReadme(
    unrelatedRepo,
    'Simple web routing library.'
  );

  const triaged = scoreAndTriage(
    [
      { repo: spatialRepo, analysis: spatialAnalysis },
      { repo: unrelatedRepo, analysis: unrelatedAnalysis },
    ],
    spatialParsed
  );
  const allRanked = [
    ...triaged['较完整方案'],
    ...triaged['可组合模块'],
    ...triaged['部分满足需求'],
  ];
  const spatialItem = allRanked.find(i => i.repository.github_id === 93106);
  const unrelatedItem = allRanked.find(i => i.repository.github_id === 93107);
  assert.ok(spatialItem && unrelatedItem);
  assert.ok(
    spatialItem.match_score > unrelatedItem.match_score,
    '命中长尾术语英文等价词的仓库应显著高于无关仓库'
  );
  assert.ok(
    spatialItem.matched_reasons.some(r => r.includes('空间计量')),
    '应记录命中的长尾中文术语原因'
  );
});

test('V0.3.1: StorageService 自定义人工优先标签 (customTags) 持久化、锁定与增删更新', () => {
  const testId = 9903101;
  StorageService.removeItem(testId);

  const repo = {
    github_id: testId,
    full_name: 'test-org/custom-tag-repo',
    owner: 'test-org',
    name: 'custom-tag-repo',
    description: 'Econometrics tool for policy evaluation',
    html_url: 'https://github.com/test-org/custom-tag-repo',
    stars: 420,
    language: 'Python',
    license_spdx: 'MIT',
    pushed_at: '2026-11-18T00:00:00Z',
    topics: ['econometrics'],
  };
  const analysis = EvidenceExtractor.extractFromReadme(
    repo,
    'Supports fixed effects and DID estimation on Windows.'
  );

  try {
    StorageService.saveItem(repo, analysis, '待评估', '初筛候选', ['论文必用', 'Win11实测通过']);
    let saved = StorageService.getItems().find(it => it.repo_github_id === testId);
    assert.ok(saved, '保存的收藏项应可从 StorageService.getItems() 读回');
    assert.deepEqual(saved.custom_tags, ['论文必用', 'Win11实测通过']);
    assert.equal(saved.user_notes, '初筛候选');

    // 未传入 customTags 更新状态时，应保留已有人工标签不被覆盖
    StorageService.saveItem(repo, analysis, '已采用', '实测通过');
    saved = StorageService.getItems().find(it => it.repo_github_id === testId);
    assert.ok(saved);
    assert.equal(saved.evaluation_status, '已采用');
    assert.equal(saved.user_notes, '实测通过');
    assert.deepEqual(saved.custom_tags, ['论文必用', 'Win11实测通过']);

    // 更新及清空自定义标签
    StorageService.saveItem(repo, analysis, '已采用', '实测通过', ['论文必用', '轻量模块']);
    saved = StorageService.getItems().find(it => it.repo_github_id === testId);
    assert.deepEqual(saved?.custom_tags, ['论文必用', '轻量模块']);

    StorageService.saveItem(repo, analysis, '已采用', '实测通过', []);
    saved = StorageService.getItems().find(it => it.repo_github_id === testId);
    assert.deepEqual(saved?.custom_tags, []);
  } finally {
    StorageService.removeItem(testId);
  }
});
