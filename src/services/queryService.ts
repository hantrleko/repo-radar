import type { ParsedQuery, Repository, EvidenceAnalysis, SearchResultItem } from '../types/index.ts';

// 中英双语能力词典：用于查询解析 + 英文 GitHub 仓库跨语言打分匹配
export const BILINGUAL_CAPABILITY_MAP: [string, string[]][] = [
  ['宏观数据', ['宏观数据', '经济数据', 'cpi', 'gdp', '统计局', 'financial data', 'macroeconomic', 'macro', 'fred', 'world bank', 'akshare', 'yfinance', 'baostock', 'tushare']],
  ['面板回归', ['面板回归', '固定效应', '随机效应', 'panel regression', 'panel data', 'fixed effects', 'twfe', 'random effects', 'econometrics', 'linearmodels', 'pyfixest', 'statsmodels', 'feols']],
  ['因果推断', ['因果推断', 'did', '双重差分', '断点回归', 'iv2sls', '工具变量', 'causal', 'causality', 'difference-in-differences', 'regression discontinuity', 'rdd', 'instrumental variable', 'synthetic control', 'dowhy', 'econml', 'causalml']],
  ['LaTeX表格', ['latex', 'latex表格', '排版', '导出表格', 'stargazer', 'typst', 'summary_col', 'tex', 'bibtex', 'typesetting', 'academic table', 'publication']],
  ['策略回测', ['回测', 'backtest', 'backtesting', 'cta', '量化交易', 'algo trading', 'algorithmic trading', 'quantitative', 'vnpy', 'backtrader', 'vectorbt', 'zipline', 'freqtrade', 'nautilus']],
  ['因子研究', ['alpha', '因子', 'factor', 'qlib', 'alphalens', 'feature engineering', 'ic', 'rankic', 'cross-sectional']],
  ['行情接入', ['行情', 'ctp', 'ccxt', 'market data', 'orderbook', 'tick', 'websocket', 'broker', 'exchange', 'trading api']],
  ['组合优化', ['组合优化', '风险管理', 'portfolio', 'optimization', 'risk', 'sharpe', 'cvar', 'mean-variance', 'pypfopt', 'riskfolio']],
  ['代码动画', ['动画', 'manim', '3blue1brown', '动态图表', 'animation', 'mathematical animation', 'visualization', 'cairo', 'motion']],
  ['自动字幕', ['字幕', 'whisper', '语音识别', 'asr', 'srt', 'transcription', 'subtitle', 'speech-to-text', 'faster-whisper', 'whisperx']],
  ['AI配音', ['配音', 'tts', 'text-to-speech', 'voice', 'speech synthesis', 'cosyvoice', 'chattts', 'bark', 'f5-tts']],
  ['PDF解析', ['pdf', '论文提取', 'pdf解析', 'pymupdf', 'pdfplumber', 'mineru', 'marker', 'nougat', 'ocr', 'document extraction', 'markdown']],
  ['文献管理', ['文献', '参考文献', 'citation', 'bibtex', 'zotero', 'arxiv', 'scholar', 'literature', 'paper']],
  ['图像生成', ['sd', 'stable diffusion', 'comfyui', '图像生成', '生图', 'diffusion', 'flux', 'image generation', 'controlnet']],
  ['视频剪辑', ['剪辑', 'moviepy', '合成视频', '音视频', 'ffmpeg', 'video editing', 'video processing']],
];

// 四大垂直领域长尾中英术语映射词典（90+ 词条，防止长尾中文查询将原始中文句子直接发送到 GitHub Search API）
export const CN_TO_EN_TERM_DICT: [string, string][] = [
  // 1. 金融与经济研究 (Econometrics, Causal Inference, Macro & Corporate Finance)
  ['断点回归', 'regression discontinuity RDD'],
  ['合成控制法', 'synthetic control'],
  ['合成控制', 'synthetic control'],
  ['空间计量', 'spatial econometrics'],
  ['双重机器学习', 'double machine learning DML'],
  ['工具变量', 'instrumental variables 2SLS'],
  ['广义矩估计', 'GMM econometrics'],
  ['事件研究', 'event study'],
  ['资产定价', 'asset pricing factor'],
  ['债券收益率', 'bond yield curve'],
  ['收益率曲线', 'bond yield curve'],
  ['债券', 'bond yield curve'],
  ['收益率', 'bond yield curve'],
  ['财报', 'financial report SEC EDGAR'],
  ['研报', 'financial report SEC EDGAR'],
  ['公司金融', 'corporate finance financial statement'],
  ['双重差分', 'difference-in-differences DID'],
  ['倾向得分匹配', 'propensity score matching PSM'],
  ['双向固定效应', 'two-way fixed effects TWFE'],
  ['固定效应', 'fixed effects panel'],
  ['面板数据', 'panel data econometrics'],
  ['时间序列', 'time series forecasting ARIMA'],
  ['波动率', 'volatility GARCH modeling'],
  ['协整检验', 'cointegration VAR vector autoregression'],
  ['结构方程', 'structural equation modeling SEM'],
  ['贝叶斯计量', 'bayesian econometrics MCMC'],
  ['宏观经济', 'macroeconomic data FRED'],
  ['通货膨胀', 'inflation CPI macroeconomics'],
  ['汇率', 'exchange rate forex macroeconomics'],
  ['财经文本', 'financial sentiment analysis FinBERT'],
  ['情感分析', 'sentiment analysis financial NLP'],
  ['稳健标准误', 'clustered standard errors econometrics'],
  ['格兰杰因果', 'granger causality time series'],
  ['脉冲响应', 'impulse response function VAR'],
  ['信用风险', 'credit risk scoring default'],

  // 2. 量化交易 (Quant Trading, Microstructure, Derivatives, Portfolio & Risk)
  ['订单簿', 'orderbook high frequency'],
  ['高频交易', 'high frequency trading HFT'],
  ['做市策略', 'market making orderbook'],
  ['滑点建模', 'slippage transaction cost backtest'],
  ['期权定价', 'options pricing Black-Scholes volatility'],
  ['衍生品', 'derivatives pricing hedging'],
  ['商品期货', 'futures trading CTA'],
  ['加密货币', 'cryptocurrency trading ccxt'],
  ['统计套利', 'statistical arbitrage pairs trading'],
  ['配对交易', 'pairs trading cointegration'],
  ['趋势跟踪', 'trend following CTA strategy'],
  ['技术指标', 'technical indicators TA-Lib'],
  ['风险平价', 'risk parity portfolio optimization'],
  ['均值方差', 'mean variance portfolio optimization'],
  ['最大回撤', 'maximum drawdown portfolio risk'],
  ['夏普比率', 'sharpe ratio quantitative performance'],
  ['在险价值', 'value at risk VaR CVaR'],
  ['蒙特卡洛', 'monte carlo simulation finance'],
  ['实盘交易', 'live trading broker execution'],
  ['模拟交易', 'paper trading backtest simulation'],
  ['因子挖掘', 'alpha factor mining quantitative'],
  ['多因子', 'multi-factor quantitative investing'],
  ['机器学习选股', 'machine learning stock prediction qlib'],
  ['选股模型', 'stock selection quantitative alpha'],
  ['资金管理', 'position sizing kelly criterion'],

  // 3. 学术研究 (Literature, Knowledge Graph, PDF/LaTeX, Reproducibility)
  ['文献综述', 'literature review academic'],
  ['知识图谱', 'knowledge graph'],
  ['引文网络', 'citation network bibliometrics'],
  ['文献计量', 'bibliometrics scientometrics'],
  ['论文检索', 'academic paper search arXiv'],
  ['公式识别', 'math OCR LaTeX equation'],
  ['表格提取', 'table extraction PDF parser'],
  ['学术排版', 'academic typesetting LaTeX Typst'],
  ['参考文献', 'bibtex citation reference manager'],
  ['论文写作', 'academic writing LaTeX template'],
  ['科研绘图', 'scientific plotting publication figure'],
  ['图表绘制', 'scientific visualization matplotlib'],
  ['可复现研究', 'reproducible research replication'],
  ['论文复现', 'paper replication reproduction'],
  ['语义检索', 'semantic search RAG embeddings'],
  ['文档问答', 'document question answering RAG PDF'],
  ['思维导图', 'mindmap knowledge graph'],
  ['学术幻灯片', 'academic presentation slides beamer'],
  ['去重管理', 'reference deduplication bibtex'],
  ['同行评审', 'academic peer review paper'],

  // 4. 视频与图片创作 (Audio Separation, Voice Cloning, Subtitles, Video, Diffusion)
  ['人声分离', 'vocal separation demucs'],
  ['语音克隆', 'voice cloning TTS'],
  ['语音合成', 'text-to-speech speech synthesis'],
  ['语音识别', 'speech recognition whisper ASR'],
  ['音频降噪', 'audio denoising noise reduction'],
  ['音频处理', 'audio processing ffmpeg librosa'],
  ['字幕翻译', 'subtitle translation SRT'],
  ['字幕生成', 'subtitle generation whisper'],
  ['口型同步', 'lip sync wav2lip'],
  ['数字人', 'talking head avatar video'],
  ['人脸替换', 'face swap video generation'],
  ['图像超分', 'image super resolution upscaling'],
  ['背景移除', 'background removal rembg matting'],
  ['智能抠图', 'image matting background removal'],
  ['目标检测', 'object detection YOLO computer vision'],
  ['图像修复', 'image inpainting restoration'],
  ['风格迁移', 'style transfer image generation'],
  ['视频生成', 'video generation diffusion AI'],
  ['视频剪辑', 'video editing moviepy ffmpeg'],
  ['视频压缩', 'video compression transcoding ffmpeg'],
  ['数学动画', 'mathematical animation manim'],
  ['数据动画', 'data visualization animation manim'],
  ['屏幕录制', 'screen recording capture'],
];

const BROAD_CN_FALLBACK_DICT: [string, string][] = [
  ['金融', 'finance'],
  ['经济', 'economics'],
  ['计量', 'econometrics'],
  ['量化', 'quantitative trading'],
  ['交易', 'trading'],
  ['股票', 'stock market'],
  ['学术', 'academic research'],
  ['论文', 'research paper'],
  ['文献', 'literature'],
  ['视频', 'video processing'],
  ['音频', 'audio processing'],
  ['语音', 'speech audio'],
  ['图像', 'image processing'],
  ['图片', 'image processing'],
  ['动画', 'animation'],
  ['可视化', 'visualization'],
  ['表格', 'table extraction'],
  ['公式', 'math formula'],
  ['数据', 'data analysis'],
  ['机器学习', 'machine learning'],
  ['深度学习', 'deep learning'],
  ['大模型', 'llm'],
  ['爬虫', 'web scraper'],
  ['自动化', 'automation'],
  ['文件', 'file utility'],
];

const GENERIC_EN_WORDS = new Set([
  'data', 'model', 'models', 'modeling', 'analysis', 'analytics', 'tool', 'study', 'research',
  'academic', 'financial', 'finance', 'report', 'curve', 'factor', 'high', 'frequency',
  'image', 'video', 'audio', 'speech', 'text', 'machine', 'learning', 'generation',
  'processing', 'management', 'system', 'optimization', 'simulation', 'estimation',
  'regression', 'review', 'network', 'graph', 'table', 'paper', 'writing', 'template',
  'plotting', 'figure', 'visualization', 'execution', 'live', 'metrics', 'performance',
  'return', 'income', 'fixed', 'multi', 'double', 'source', 'separation', 'cloning',
  'transfer', 'upscaling', 'removal', 'restoration', 'prediction', 'mining', 'investing',
  'quantitative', 'strategy', 'portfolio', 'risk', 'panel', 'effects', 'time', 'series',
  'event', 'control', 'variable', 'variables', 'asset', 'pricing', 'yield', 'voice',
  'knowledge', 'exchange', 'rate', 'selection', 'position', 'sizing', 'reference',
  'manager', 'document', 'question', 'answering', 'object', 'detection', 'computer',
  'vision', 'style', 'screen', 'recording', 'capture', 'face', 'swap', 'talking',
  'head', 'noise', 'reduction', 'impulse', 'response', 'function', 'credit', 'scoring',
  'default', 'market', 'making', 'trend', 'following', 'statistical', 'trading', 'pairs',
  'technical', 'indicators', 'maximum', 'value', 'var', 'peer', 'super', 'resolution',
  'background', 'structural', 'equation', 'translation', 'compression', 'semantic', 'search',
]);

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractMatchedDictTerms(text: string): { cn: string; en: string }[] {
  const lower = text.toLowerCase();
  const sortedEntries = [...CN_TO_EN_TERM_DICT].sort((a, b) => b[0].length - a[0].length);
  let remaining = lower;
  const hits: { index: number; cn: string; en: string }[] = [];

  for (const [cn, en] of sortedEntries) {
    const cnLower = cn.toLowerCase();
    const idx = remaining.indexOf(cnLower);
    if (idx !== -1) {
      hits.push({ index: lower.indexOf(cnLower), cn, en });
      remaining = remaining.split(cnLower).join(' '.repeat(cnLower.length));
    }
  }

  hits.sort((a, b) => a.index - b.index);
  return hits.map(({ cn, en }) => ({ cn, en }));
}

function matchesDictTerm(normalizedCorpus: string, cn: string, en: string): boolean {
  if (normalizedCorpus.includes(cn.toLowerCase())) {
    return true;
  }

  const words = en.toLowerCase().split(/\s+/).filter(Boolean);

  // 1. 连续双词短语精确匹配（排除过于宽泛的 machine learning 单独误匹配）
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = `${words[i]} ${words[i + 1]}`;
    if (bigram === 'machine learning' && words.length > 2) continue;
    if (normalizedCorpus.includes(bigram)) {
      return true;
    }
    if (words[i].length >= 4 && words[i + 1].length >= 4) {
      const joined = `${words[i]}${words[i + 1]}`;
      if (normalizedCorpus.includes(joined)) {
        return true;
      }
    }
  }

  // 2. 高区分度专业单词 / 缩写词匹配
  for (const w of words) {
    if (GENERIC_EN_WORDS.has(w) || w.length < 3) continue;
    if (w.length <= 4) {
      if (new RegExp(`\\b${escapeRegExp(w)}\\b`, 'i').test(normalizedCorpus)) {
        return true;
      }
    } else {
      const stem = w.endsWith('s') && w.length >= 6 ? w.slice(0, -1) : w;
      if (normalizedCorpus.includes(w) || normalizedCorpus.includes(stem)) {
        return true;
      }
    }
  }

  // 3. 同一词条内至少命中两个独立词汇（如 bond + yield, financial + report）
  let wordHits = 0;
  for (const w of new Set(words)) {
    if (w.length < 3) continue;
    if (new RegExp(`\\b${escapeRegExp(w)}`, 'i').test(normalizedCorpus)) {
      wordHits++;
      if (wordHits >= 2) return true;
    }
  }

  return false;
}

export function parseNaturalLanguageQuery(text: string): ParsedQuery {
  const clean = text.trim();
  const parsed: ParsedQuery = {
    original_query: clean,
    target: '',
    required_capabilities: [],
    preferences: [],
    environments: [],
    exclusions: [],
    target_languages: [],
    generated_github_queries: [],
  };

  // 1. 语言抽取
  if (/\bpython\b/i.test(clean)) parsed.target_languages.push('Python');
  if (/\brust\b/i.test(clean)) parsed.target_languages.push('Rust');
  if (/\br\b|r语言/i.test(clean)) parsed.target_languages.push('R');
  if (/\bc\+\+\b/i.test(clean)) parsed.target_languages.push('C++');
  if (/\b(typescript|ts)\b/i.test(clean)) parsed.target_languages.push('TypeScript');

  // 2. 环境抽取
  if (/windows|win\b|win10|win11/i.test(clean)) parsed.environments.push('Windows');
  if (/linux|ubuntu/i.test(clean)) parsed.environments.push('Linux');
  if (/macos|mac\b|apple silicon/i.test(clean)) parsed.environments.push('macOS');
  if (/gpu|cuda|显卡/i.test(clean)) parsed.environments.push('GPU');

  // 3. 排除条件
  const excludeMatches = clean.match(/(?:不要|无需|不要有|排除|免)(付费[^\s，,。]+|api key|外挂[^\s，,。]+)/gi);
  if (excludeMatches) {
    parsed.exclusions = excludeMatches.map(m => m.replace(/不要|无需|不要有|排除|免/i, '').trim());
  }

  // 4. 偏好
  if (/轻量|简单|小而美|无依赖/i.test(clean)) parsed.preferences.push('轻量简单');
  if (/gui|图形界面|桌面端|web/i.test(clean)) parsed.preferences.push('有图形界面');

  // 5. 核心能力抽取
  for (const [name, kws] of BILINGUAL_CAPABILITY_MAP) {
    if (kws.some(kw => clean.toLowerCase().includes(kw))) {
      parsed.required_capabilities.push(name);
    }
  }

  parsed.target =
    clean.replace(/我想找|能否|最好能|可以|在|上运行|的项目/g, '').trim().slice(0, 35) || clean.slice(0, 35);

  // 6. 扩展多组正交英文检索词（结合长尾术语词典，绝不把原始中文长句发给 GitHub Search API）
  const lang = parsed.target_languages[0] ? ` language:${parsed.target_languages[0].toLowerCase()}` : '';
  const dictMatches = extractMatchedDictTerms(clean);
  const dictQueries = Array.from(new Set(dictMatches.map(m => `${m.en}${lang}`)));

  const capQueries: string[] = [];
  if (parsed.required_capabilities.includes('宏观数据') || parsed.required_capabilities.includes('面板回归')) {
    capQueries.push(`panel data econometrics${lang}`);
    capQueries.push(`financial macroeconomic data${lang}`);
  }
  if (parsed.required_capabilities.includes('因果推断')) {
    capQueries.push(`causal inference econometrics${lang}`);
  }
  if (parsed.required_capabilities.includes('LaTeX表格')) {
    capQueries.push(`latex regression table econometrics${lang}`);
  }
  if (parsed.required_capabilities.includes('代码动画')) {
    capQueries.push(`manim animation mathematical${lang}`);
  }
  if (parsed.required_capabilities.includes('自动字幕')) {
    capQueries.push(`whisper subtitle transcription${lang}`);
  }
  if (parsed.required_capabilities.includes('AI配音')) {
    capQueries.push(`tts speech synthesis voice${lang}`);
  }
  if (parsed.required_capabilities.includes('PDF解析')) {
    capQueries.push(`pdf extraction markdown table${lang}`);
  }
  if (parsed.required_capabilities.includes('策略回测') || parsed.required_capabilities.includes('行情接入')) {
    capQueries.push(`quantitative trading backtesting${lang}`);
    capQueries.push(`algorithmic trading framework${lang}`);
  }
  if (parsed.required_capabilities.includes('因子研究') || parsed.required_capabilities.includes('组合优化')) {
    capQueries.push(`quantitative finance alpha factor portfolio${lang}`);
  }

  // 优先保留精确翻译的长尾术语检索词，再补充大类正交检索词
  let queries: string[] = [...dictQueries, ...capQueries];

  if (queries.length === 0) {
    // 提取查询中已有的英文技术词（剔除纯语言/系统词与常见虚词）
    const stopEn = new Set([
      'python', 'rust', 'r', 'c++', 'typescript', 'ts', 'windows', 'win', 'win10', 'win11',
      'linux', 'ubuntu', 'macos', 'mac', 'apple', 'silicon', 'gpu', 'cuda', 'gui', 'web',
      'a', 'an', 'the', 'in', 'on', 'for', 'with', 'and', 'or', 'to', 'of', 'api', 'key',
    ]);
    const asciiTokens = (clean.match(/[a-zA-Z][a-zA-Z0-9.+_-]{1,}/g) || []).filter(
      tok => !stopEn.has(tok.toLowerCase())
    );

    if (asciiTokens.length > 0) {
      queries.push(`${asciiTokens.slice(0, 5).join(' ')}${lang}`);
    } else {
      const broadHits: string[] = [];
      for (const [cnHint, enHint] of BROAD_CN_FALLBACK_DICT) {
        if (clean.includes(cnHint) && !broadHits.includes(enHint)) {
          broadHits.push(enHint);
          if (broadHits.length >= 2) break;
        }
      }
      if (broadHits.length > 0) {
        queries.push(`${broadHits.join(' ')}${lang}`);
      } else {
        queries.push(`open source tool${lang}`);
      }
    }
  }

  // 最终安全兜底：确保发往 GitHub Search API 的查询词不含原始中文字符
  queries = queries
    .map(q => q.replace(/[\u4e00-\u9fa5]+/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  if (queries.length === 0) {
    queries.push(`open source tool${lang}`);
  }

  parsed.generated_github_queries = Array.from(new Set(queries)).slice(0, 3);
  return parsed;
}

/**
 * 方向二：以仓找仓（构建替代品、更轻量版本、互补模块查询词）
 */
export function buildRelationQueries(
  seedRepo: Repository,
  mode: 'alternative' | 'lightweight' | 'complementary'
): { queries: string[]; filterDesc: string } {
  const lang = seedRepo.language ? ` language:${seedRepo.language.toLowerCase()}` : '';
  const topicsStr = seedRepo.topics.slice(0, 2).join(' ');

  if (mode === 'alternative') {
    const q1 = `${seedRepo.name} alternative${lang}`.trim();
    const q2 = `${topicsStr || seedRepo.name} ${seedRepo.language || ''}`.trim();
    return {
      queries: [q1, q2],
      filterDesc: `寻找 ${seedRepo.name} 的同生态位直接替代品 (同能力、同技术栈)`,
    };
  }

  if (mode === 'lightweight') {
    const q1 = `${topicsStr || seedRepo.name} lightweight minimal${lang}`.trim();
    const q2 = `${topicsStr || seedRepo.name} pure python zero dependency`.trim();
    return {
      queries: [q1, q2],
      filterDesc: `寻找 ${seedRepo.name} 的轻量化、少依赖替代版本`,
    };
  }

  const nameLower = seedRepo.name.toLowerCase();
  const descLower = (seedRepo.description || '').toLowerCase();

  let compQuery = '';
  let compDesc = '';

  if (
    nameLower.includes('linear') ||
    nameLower.includes('statsmodels') ||
    descLower.includes('econometric') ||
    descLower.includes('regression') ||
    descLower.includes('causal inference')
  ) {
    compQuery = `macro data python OR regression table latex${lang}`;
    compDesc = `为计量库 ${seedRepo.name} 匹配上游数据源与下游 LaTeX/表格导出模块`;
  } else if (
    nameLower.includes('akshare') ||
    nameLower.includes('yfinance') ||
    descLower.includes('data interface') ||
    descLower.includes('financial data') ||
    descLower.includes('macro data') ||
    descLower.includes('crawler')
  ) {
    compQuery = `panel regression econometrics OR backtesting${lang}`;
    compDesc = `为数据获取库 ${seedRepo.name} 匹配下游计量分析与回测估计模块`;
  } else if (nameLower.includes('whisper') || descLower.includes('audio') || descLower.includes('speech')) {
    compQuery = `video editing moviepy OR animation${lang}`;
    compDesc = `为字幕转录库 ${seedRepo.name} 匹配下游视频剪辑与画面合成模块`;
  } else if (nameLower.includes('backtest') || nameLower.includes('vnpy') || descLower.includes('trading')) {
    compQuery = `alpha factor market data feed${lang}`;
    compDesc = `为回测引擎 ${seedRepo.name} 匹配上游行情接入与 Alpha 因子库`;
  } else {
    compQuery = `visualization export table ${seedRepo.language || ''}`.trim();
    compDesc = `为 ${seedRepo.name} 匹配可视化呈现与结果导出模块`;
  }

  return {
    queries: [compQuery],
    filterDesc: compDesc,
  };
}

export function scoreAndTriage(
  candidates: { repo: Repository; analysis: EvidenceAnalysis }[],
  query: ParsedQuery
): { '较完整方案': SearchResultItem[]; '可组合模块': SearchResultItem[]; '部分满足需求': SearchResultItem[] } {
  const complete: SearchResultItem[] = [];
  const modular: SearchResultItem[] = [];
  const partial: SearchResultItem[] = [];

  // 提取原始查询中的英文词与中文二元词，用于过滤完全无关的领域的本地种子
  const rawTokens = query.original_query
    .toLowerCase()
    .split(/[\s,，。、/|+]+/)
    .filter(t => t.length >= 2);

  // 从长尾术语词典提取查询命中的中英术语（在 required_capabilities 为空或仅部分覆盖时提供精确跨语言匹配）
  const dictTerms = extractMatchedDictTerms(query.original_query);

  // 从生成的 GitHub 英文检索式提取补充英文关键词（去除 language: 限定符与通用修饰词）
  const QUERY_STOP_TOKENS = new Set([
    'alternative', 'lightweight', 'minimal', 'pure', 'zero', 'dependency',
    'python', 'rust', 'typescript', 'javascript', 'open', 'source', 'tool',
  ]);
  const queryEnglishTokens = Array.from(
    new Set(
      (query.generated_github_queries || [])
        .join(' ')
        .replace(/language:\S+/gi, '')
        .toLowerCase()
        .replace(/[-_]/g, ' ')
        .split(/\s+/)
        .filter(t => t.length >= 3 && !GENERIC_EN_WORDS.has(t) && !QUERY_STOP_TOKENS.has(t))
    )
  );

  for (const { repo, analysis } of candidates) {
    let score = 38;
    const matched: string[] = [];
    const unmatched: string[] = [];

    const textCorpus = `${repo.full_name} ${repo.description} ${repo.topics.join(' ')} ${analysis.chinese_purpose} ${analysis.satisfied_conditions.join(' ')}`.toLowerCase();
    const normalizedCorpus = textCorpus.replace(/[-_]/g, ' ');

    // 1. 语言匹配
    if (query.target_languages.length > 0) {
      if (repo.language && repo.language.toLowerCase() === query.target_languages[0].toLowerCase()) {
        score += 18;
        matched.push(`编程语言契合: ${repo.language}`);
      } else {
        score -= 10;
        unmatched.push(`语言不一致 (当前: ${repo.language || '未知'}, 需求: ${query.target_languages[0]})`);
      }
    }

    // 2. 核心能力中英双语跨语言匹配（解决实时搜回的英文 GitHub 仓库无法命中中文能力词的问题）
    let hitCapCount = 0;
    for (const cap of query.required_capabilities) {
      const bilingualEntry = BILINGUAL_CAPABILITY_MAP.find(([name]) => name === cap);
      const synonyms = bilingualEntry ? bilingualEntry[1] : [cap.toLowerCase()];

      if (
        textCorpus.includes(cap.toLowerCase()) ||
        synonyms.some(syn => textCorpus.includes(syn.toLowerCase()))
      ) {
        hitCapCount++;
        matched.push(`命中核心能力: ${cap}`);
      } else {
        unmatched.push(`未确认支持: ${cap}`);
      }
    }

    // 2b. 长尾术语词典跨语言匹配（支持 required_capabilities 为空或仅部分匹配的情况）
    const hitDictLabels: string[] = [];
    const missDictLabels: string[] = [];
    for (const { cn, en } of dictTerms) {
      if (matchesDictTerm(normalizedCorpus, cn, en)) {
        hitDictLabels.push(cn);
      } else {
        missDictLabels.push(cn);
      }
    }
    const hitDictCount = hitDictLabels.length;

    if (query.required_capabilities.length > 0) {
      // 命中至少 1 项核心能力即给予基础分，命中多项给予高额叠加奖励
      if (hitCapCount > 0) {
        score += 15 + (hitCapCount / query.required_capabilities.length) * 22;
        if (hitDictCount > 0) {
          score += Math.min(12, hitDictCount * 6);
          matched.push(`命中专业术语: ${hitDictLabels.join('、')}`);
        }
      } else if (dictTerms.length > 0 && hitDictCount > 0) {
        // required_capabilities 仅部分覆盖需求，仓库命中了长尾专业术语的英文等价词
        score += 14 + (hitDictCount / dictTerms.length) * 20;
        matched.push(`命中专业术语: ${hitDictLabels.join('、')}`);
      } else {
        const hasCustomUnknownCap = query.required_capabilities.some(
          cap => !BILINGUAL_CAPABILITY_MAP.some(([name]) => name === cap)
        );
        const relHits =
          hasCustomUnknownCap && dictTerms.length === 0
            ? queryEnglishTokens.filter(tk => normalizedCorpus.includes(tk)).length
            : 0;
        if (relHits > 0) {
          score += Math.min(24, relHits * 10);
          matched.push(`命中关联技术栈关键词 (${relHits} 处)`);
        } else {
          score -= 20;
        }
      }
    } else if (dictTerms.length > 0) {
      // required_capabilities 为空但命中了长尾术语词典
      if (hitDictCount > 0) {
        score += 12 + (hitDictCount / dictTerms.length) * 24;
        matched.push(`命中专业术语: ${hitDictLabels.join('、')}`);
      } else {
        score -= 20;
      }
      for (const missCn of missDictLabels) {
        unmatched.push(`未确认支持术语: ${missCn}`);
      }
    } else {
      // 当用户输入自由查询未触发预设能力词与术语词典时，用原始关键词与英文扩展检索词匹配
      const fallbackTokens = Array.from(new Set([...rawTokens, ...queryEnglishTokens]));
      const tokenHits = fallbackTokens.filter(tk => normalizedCorpus.includes(tk)).length;
      if (tokenHits > 0) {
        score += Math.min(32, tokenHits * 12);
        matched.push(`命中检索关键词 (${tokenHits} 处)`);
      }
    }

    // 3. Windows 环境契合
    if (query.environments.includes('Windows')) {
      if (analysis.os_compatibility.Windows === '支持') {
        score += 12;
        matched.push('确凿证据支持 Windows 运行');
      } else if (analysis.os_compatibility.Windows === '不支持') {
        score -= 25;
        unmatched.push('明确不支持 Windows');
      } else {
        // 对于跨平台纯 Python/Rust/JS 库，未显式提 Windows 不扣分，仅提示存疑
        if (['python', 'typescript', 'javascript', 'rust', 'r'].includes((repo.language || '').toLowerCase())) {
          score += 5;
        }
        unmatched.push('Windows 兼容性未见明文提及 (存疑未知，可点击深挖取证)');
      }
    }

    // 4. Star 质量与维护度加分
    if (repo.stars > 0) {
      score += Math.min(12, Math.log10(repo.stars + 1) * 2.5);
    }

    // 5. 深度取证加分
    if (analysis.is_deep_inspected) {
      score += 5;
    }

    const finalScore = Math.max(0, Math.min(100, Math.round(score)));

    let groupName: '较完整方案' | '可组合模块' | '部分满足需求';
    if (finalScore >= 72) {
      groupName = '较完整方案';
    } else if (finalScore >= 54) {
      groupName = '可组合模块';
    } else {
      groupName = '部分满足需求';
    }

    const item: SearchResultItem = {
      repository: repo,
      analysis,
      match_score: finalScore,
      match_group: groupName,
      matched_reasons: matched,
      unmatched_reasons: unmatched,
    };

    if (groupName === '较完整方案') complete.push(item);
    else if (groupName === '可组合模块') modular.push(item);
    else partial.push(item);
  }

  complete.sort((a, b) => b.match_score - a.match_score);
  modular.sort((a, b) => b.match_score - a.match_score);
  partial.sort((a, b) => b.match_score - a.match_score);

  return { '较完整方案': complete, '可组合模块': modular, '部分满足需求': partial };
}
