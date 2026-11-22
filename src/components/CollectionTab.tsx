import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { CollectionItem } from '../types';
import { Download, Trash2, ExternalLink, Save, Tag, Lock } from 'lucide-react';

const PRESET_TAGS = ['论文必用', 'Win11实测通过', '轻量模块', '数据底座'];

export const CollectionTab: React.FC = () => {
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('全部');
  const [selectedTag, setSelectedTag] = useState<string>('全部');
  const [editingNotes, setEditingNotes] = useState<{ [id: number]: string }>({});
  const [newTagInputs, setNewTagInputs] = useState<{ [id: number]: string }>({});

  const reloadItems = () => {
    const list = StorageService.getItems();
    setItems(list);
    const noteMap: { [id: number]: string } = {};
    list.forEach(i => {
      noteMap[i.repo_github_id] = i.user_notes;
    });
    setEditingNotes(noteMap);
    setSelectedTag(prev => {
      if (prev === '全部') return prev;
      return list.some(i => (i.custom_tags || []).includes(prev)) ? prev : '全部';
    });
  };

  useEffect(() => {
    reloadItems();
  }, []);

  const counts = {
    total: items.length,
    pending: items.filter(i => i.evaluation_status === '待评估').length,
    tested: items.filter(i => i.evaluation_status === '已试用').length,
    adopted: items.filter(i => i.evaluation_status === '已采用').length,
    rejected: items.filter(i => i.evaluation_status === '不适合').length,
  };

  const allUniqueTags = Array.from(
    new Set(items.flatMap(i => i.custom_tags || []))
  );

  const filtered = items.filter(i => {
    const statusMatch = filterStatus === '全部' || i.evaluation_status === filterStatus;
    const tagMatch = selectedTag === '全部' || (i.custom_tags || []).includes(selectedTag);
    return statusMatch && tagMatch;
  });

  const handleStatusChange = (id: number, newStatus: CollectionItem['evaluation_status']) => {
    const item = items.find(i => i.repo_github_id === id);
    if (!item) return;
    StorageService.saveItem(
      item.repo,
      item.analysis!,
      newStatus,
      editingNotes[id] ?? item.user_notes,
      item.custom_tags
    );
    reloadItems();
  };

  const handleSaveNotes = (id: number) => {
    const item = items.find(i => i.repo_github_id === id);
    if (!item) return;
    StorageService.saveItem(
      item.repo,
      item.analysis!,
      item.evaluation_status,
      editingNotes[id] || '',
      item.custom_tags
    );
    reloadItems();
  };

  const handleAddTag = (id: number, rawTag: string, clearInput = false) => {
    const tag = rawTag.trim();
    if (!tag) return;
    const item = items.find(i => i.repo_github_id === id);
    if (!item) return;

    const existingTags = item.custom_tags || [];
    if (existingTags.includes(tag)) {
      if (clearInput) {
        setNewTagInputs(prev => ({ ...prev, [id]: '' }));
      }
      return;
    }

    const updatedTags = [...existingTags, tag];
    StorageService.saveItem(
      item.repo,
      item.analysis!,
      item.evaluation_status,
      editingNotes[item.repo_github_id] ?? item.user_notes,
      updatedTags
    );
    if (clearInput) {
      setNewTagInputs(prev => ({ ...prev, [id]: '' }));
    }
    reloadItems();
  };

  const handleRemoveTag = (id: number, tagToRemove: string) => {
    const item = items.find(i => i.repo_github_id === id);
    if (!item) return;

    const updatedTags = (item.custom_tags || []).filter(t => t !== tagToRemove);
    StorageService.saveItem(
      item.repo,
      item.analysis!,
      item.evaluation_status,
      editingNotes[item.repo_github_id] ?? item.user_notes,
      updatedTags
    );
    reloadItems();
  };

  const handleRemove = (id: number) => {
    StorageService.removeItem(id);
    reloadItems();
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* 漏斗指标与操作栏 */}
      <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">⭐ 我的收藏与评估漏斗</h2>
            <p className="text-sm text-slate-400">
              数据保存在你的浏览器本地，支持记录本地实测避坑笔记，并可导出为标准表格。
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => downloadFile(StorageService.exportJSON(), 'radar_collections.json', 'application/json')}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出 JSON</span>
            </button>
            <button
              onClick={() => downloadFile(StorageService.exportCSV(), 'radar_collections.csv', 'text/csv')}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出 CSV</span>
            </button>
          </div>
        </div>

        {/* 漏斗指标卡 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div
            onClick={() => setFilterStatus(prev => (prev === '待评估' ? '全部' : '待评估'))}
            className={`p-3 rounded-xl border cursor-pointer transition ${filterStatus === '待评估' ? 'bg-amber-500/15 border-amber-500' : 'bg-slate-900/60 border-slate-800'}`}
          >
            <span className="text-xs text-amber-400 block mb-1">⏳ 待评估</span>
            <span className="text-xl font-bold text-white">{counts.pending}</span>
          </div>

          <div
            onClick={() => setFilterStatus(prev => (prev === '已试用' ? '全部' : '已试用'))}
            className={`p-3 rounded-xl border cursor-pointer transition ${filterStatus === '已试用' ? 'bg-sky-500/15 border-sky-500' : 'bg-slate-900/60 border-slate-800'}`}
          >
            <span className="text-xs text-sky-400 block mb-1">🧪 已试用</span>
            <span className="text-xl font-bold text-white">{counts.tested}</span>
          </div>

          <div
            onClick={() => setFilterStatus(prev => (prev === '已采用' ? '全部' : '已采用'))}
            className={`p-3 rounded-xl border cursor-pointer transition ${filterStatus === '已采用' ? 'bg-emerald-500/15 border-emerald-500' : 'bg-slate-900/60 border-slate-800'}`}
          >
            <span className="text-xs text-emerald-400 block mb-1">🏆 已采用</span>
            <span className="text-xl font-bold text-white">{counts.adopted}</span>
          </div>

          <div
            onClick={() => setFilterStatus(prev => (prev === '不适合' ? '全部' : '不适合'))}
            className={`p-3 rounded-xl border cursor-pointer transition ${filterStatus === '不适合' ? 'bg-rose-500/15 border-rose-500' : 'bg-slate-900/60 border-slate-800'}`}
          >
            <span className="text-xs text-rose-400 block mb-1">❌ 不适合</span>
            <span className="text-xl font-bold text-white">{counts.rejected}</span>
          </div>
        </div>

        {/* 人工标签筛选栏 */}
        <div className="mt-4 pt-4 border-t border-slate-700/60 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 flex items-center space-x-1 mr-1">
            <Tag className="w-3.5 h-3.5 text-amber-400" />
            <span>标签筛选:</span>
          </span>
          <button
            type="button"
            onClick={() => setSelectedTag('全部')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
              selectedTag === '全部'
                ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                : 'bg-slate-900/70 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            全部 ({items.length})
          </button>
          {allUniqueTags.map(tag => {
            const tagCount = items.filter(i => (i.custom_tags || []).includes(tag)).length;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(prev => (prev === tag ? '全部' : tag))}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                  selectedTag === tag
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                📌 {tag} ({tagCount})
              </button>
            );
          })}
          {allUniqueTags.length === 0 && (
            <span className="text-xs text-slate-500">暂无自定义标签（可在下方项目卡片中添加）</span>
          )}
          {filterStatus !== '全部' && (
            <button
              type="button"
              onClick={() => setFilterStatus('全部')}
              className="ml-auto px-2.5 py-1 rounded-lg text-xs bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-white transition"
            >
              状态: {filterStatus} ×
            </button>
          )}
        </div>
      </div>

      {/* 列表 */}
      {items.length === 0 ? (
        <div className="p-12 text-center bg-slate-800/30 border border-slate-800 rounded-2xl text-slate-400">
          暂无收藏项目。在【自然语言找项目】或【领域分类目录】中点击“加入收藏”即可归集。
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 text-center bg-slate-800/30 border border-slate-800 rounded-2xl text-slate-400 space-y-3">
          <p>
            当前筛选条件下暂无匹配项目（状态：{filterStatus} / 标签：{selectedTag}）。
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterStatus('全部');
              setSelectedTag('全部');
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs text-slate-200 transition"
          >
            重置筛选条件
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(item => {
            const customTags = item.custom_tags || [];
            return (
              <div
                key={item.repo_github_id}
                className="p-5 bg-slate-800/50 border border-slate-700/70 rounded-2xl space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <a
                        href={item.repo.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-white hover:text-sky-400 transition flex items-center space-x-1"
                      >
                        <span>{item.repo.full_name}</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                      </a>
                      <span className="text-xs text-slate-400">⭐ {item.repo.stars.toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">{item.analysis?.chinese_purpose || item.repo.description}</p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <select
                      value={item.evaluation_status}
                      onChange={e => handleStatusChange(item.repo_github_id, e.target.value as any)}
                      className="bg-slate-900 border border-slate-700 text-xs rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none"
                    >
                      <option value="待评估">待评估</option>
                      <option value="已试用">已试用</option>
                      <option value="已采用">已采用</option>
                      <option value="不适合">不适合</option>
                    </select>

                    <button
                      onClick={() => handleRemove(item.repo_github_id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 transition"
                      title="移出收藏"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 📌 人工优先标签 (Custom Tags) 编辑器 */}
                <div className="pt-2 border-t border-slate-700/50 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-slate-300">📌 人工优先标签 (Custom Tags)</span>
                    <span
                      className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-300"
                      title="人工标注标签具有最高优先级，自动巡检不会覆盖"
                    >
                      <Lock className="w-2.5 h-2.5" />
                      <span>人工锁定 · 优先级最高</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {customTags.length === 0 ? (
                      <span className="text-[11px] text-slate-500">暂无自定义标签，可输入或点击下方预设标签一键添加</span>
                    ) : (
                      customTags.map(tag => (
                        <span
                          key={tag}
                          className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs"
                        >
                          <span>📌 {tag}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(item.repo_github_id, tag)}
                            className="ml-0.5 text-amber-300/80 hover:text-rose-300 transition font-bold leading-none px-0.5"
                            title={`移除标签 ${tag}`}
                            aria-label={`移除标签 ${tag}`}
                          >
                            ×
                          </button>
                        </span>
                      ))
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="flex items-center space-x-1.5">
                      <input
                        type="text"
                        value={newTagInputs[item.repo_github_id] ?? ''}
                        onChange={e =>
                          setNewTagInputs(prev => ({ ...prev, [item.repo_github_id]: e.target.value }))
                        }
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddTag(item.repo_github_id, newTagInputs[item.repo_github_id] || '', true);
                          }
                        }}
                        placeholder="输入自定义标签..."
                        className="w-40 bg-slate-900/90 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleAddTag(item.repo_github_id, newTagInputs[item.repo_github_id] || '', true)
                        }
                        className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 rounded-lg text-xs font-medium transition"
                      >
                        添加
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {PRESET_TAGS.map(preset => {
                        const alreadyAdded = customTags.includes(preset);
                        return (
                          <button
                            key={preset}
                            type="button"
                            disabled={alreadyAdded}
                            onClick={() => handleAddTag(item.repo_github_id, preset, false)}
                            className={`px-2 py-0.5 rounded-md text-[11px] border transition ${
                              alreadyAdded
                                ? 'bg-slate-800/60 border-slate-700/60 text-slate-500 cursor-not-allowed'
                                : 'bg-slate-900/80 hover:bg-slate-700/80 border-slate-700 text-slate-300 hover:text-white'
                            }`}
                            title={alreadyAdded ? `已包含标签 ${preset}` : `一键添加标签 ${preset}`}
                          >
                            + {preset}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 实测笔记输入 */}
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={editingNotes[item.repo_github_id] ?? ''}
                    onChange={e => setEditingNotes({ ...editingNotes, [item.repo_github_id]: e.target.value })}
                    placeholder="记录你的实测环境、踩坑笔记或评估心得..."
                    className="flex-1 bg-slate-900/90 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500"
                  />
                  <button
                    onClick={() => handleSaveNotes(item.repo_github_id)}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs font-medium text-slate-200 transition"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>保存笔记</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
