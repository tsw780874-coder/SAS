'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Database, HardDrive, CheckCircle2, AlertTriangle, RefreshCw,
  Clock, Zap, Search, Upload, FileText, Trash2, Download,
  BookOpen, Layers, TrendingUp, Globe, Shield, Landmark,
} from 'lucide-react';
import { adminRagApi } from '@/lib/api';

/* ── 文档类型中文映射 ── */
const TYPE_LABELS: Record<string, string> = {
  '10-K': '财报 10-K',
  '10-Q': '财报 10-Q',
  'news': '金融新闻',
  'knowledge': '金融知识',
  'report': '研报',
  'macro': '宏观经济',
  'industry': '行业分析',
  'regulation': '监管法规',
};

const TYPE_ICONS: Record<string, React.ElementType> = {
  '10-K': BookOpen, '10-Q': BookOpen,
  'news': Layers, 'knowledge': Database,
  'report': TrendingUp, 'macro': Globe,
  'industry': Landmark, 'regulation': Shield,
};

/* ── 单文档入录表单 ── */
const DOC_TYPES = ['10-K', '10-Q', 'news', 'knowledge', 'report', 'macro', 'industry', 'regulation'];

export default function AdminRAGPage() {
  const [stats, setStats] = useState({ total_chunks: 0, embedding_model: '', embedding_dim: 0 });
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestResult, setIngestResult] = useState<any>(null);
  const [isClearing, setIsClearing] = useState(false);

  // ── 单文档入录 state ──
  const [singleText, setSingleText] = useState('');
  const [singleTicker, setSingleTicker] = useState('');
  const [singleType, setSingleType] = useState('knowledge');
  const [singleSection, setSingleSection] = useState('');
  const [singleSource, setSingleSource] = useState('');
  const [singleMsg, setSingleMsg] = useState('');

  useEffect(() => { loadStats(); }, []);

  async function loadStats() {
    setIsLoading(true);
    try {
      const res = await adminRagApi.stats();
      setStats(res.data);
    } catch { /* backend unavailable */ }
    setIsLoading(false);
  }

  async function handleSearch() {
    if (!query.trim()) return;
    setIsSearching(true);
    try {
      const res = await adminRagApi.search(query, 5);
      setResults(res.data);
    } catch { /* ignore */ }
    setIsSearching(false);
  }

  /* ── 一键导入种子数据 ── */
  async function handleIngestSeed() {
    if (!confirm('将导入 103 份金融文档到知识库（包括 10-K/10-Q、新闻、知识、研报、宏观、行业、法规）。确认？')) return;
    setIsIngesting(true);
    setIngestResult(null);
    try {
      const res = await adminRagApi.ingestSeed();
      if (res.success) {
        setIngestResult(res.data);
        setStats({
          ...stats,
          total_chunks: res.data.total_chunks_after,
        });
      }
    } catch (e: any) {
      setIngestResult({ error: e.message || '导入失败' });
    }
    setIsIngesting(false);
  }

  /* ── 清空知识库 ── */
  async function handleClear() {
    if (!confirm('确定清空整个知识库？此操作不可恢复。')) return;
    setIsClearing(true);
    try {
      await adminRagApi.clear();
      setStats({ total_chunks: 0, embedding_model: stats.embedding_model, embedding_dim: stats.embedding_dim });
      setResults(null);
      setIngestResult(null);
    } catch { /* ignore */ }
    setIsClearing(false);
  }

  /* ── 手动导入单篇文档 ── */
  async function handleSingleIngest(e: React.FormEvent) {
    e.preventDefault();
    if (!singleText.trim()) return;
    setSingleMsg('');
    try {
      const res = await adminRagApi.ingest(
        singleText, singleTicker || '',
        singleType, singleSection, '', singleSource
      );
      if (res.success) {
        setSingleMsg(`导入成功，创建 ${res.data.chunks_created} 个向量块`);
        setSingleText('');
        setStats({ ...stats, total_chunks: stats.total_chunks + res.data.chunks_created });
        loadStats(); // refresh
      }
    } catch (e: any) {
      setSingleMsg(`导入失败: ${e.message}`);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-[#0F172A]">RAG 知识库管理</h2>
          <p className="text-gray-500 font-medium mt-1">
            {isLoading ? '加载中...' : `${stats.total_chunks.toLocaleString()} chunks · ${stats.embedding_model || '—'}`}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadStats}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-[#E2E4E9] rounded-xl text-sm font-bold hover:border-[#C5A059] transition-all">
            <RefreshCw size={14} /> 刷新
          </button>
          <button onClick={handleClear} disabled={isClearing || stats.total_chunks === 0}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-red-200 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 disabled:opacity-30 transition-all">
            <Trash2 size={14} /> {isClearing ? '清空中...' : '清空'}
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-[#E2E4E9]">
          <div className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-2">文档入库</div>
          <div className="text-4xl font-black">{stats.total_chunks.toLocaleString()}</div>
          <div className="text-sm text-gray-400 mt-1">向量块</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-[#E2E4E9]">
          <div className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-2">Embedding 模型</div>
          <div className="text-lg font-black mt-2">{stats.embedding_model || '—'}</div>
          <div className="text-sm text-gray-400 mt-1">{stats.embedding_dim} 维向量</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-[#E2E4E9]">
          <div className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-2">状态</div>
          <div className="flex items-center gap-2 mt-2">
            {stats.total_chunks > 0 ? (
              <><CheckCircle2 size={20} className="text-green-500" /><span className="text-lg font-black text-green-600">在线</span></>
            ) : (
              <><AlertTriangle size={20} className="text-amber-500" /><span className="text-lg font-black text-amber-600">空库</span></>
            )}
          </div>
        </div>
      </div>

      {/* ── 一键导入 种子数据 ── */}
      <div className="bg-white rounded-2xl border border-[#E2E4E9] p-6">
        <h3 className="font-black text-lg mb-3 flex items-center gap-2">
          <Download size={18} className="text-[#C5A059]" /> 一键导入种子知识库
        </h3>
        <p className="text-sm text-gray-400 mb-4">
          导入 103 份金融专业文档，覆盖 21 家公司、7 大类别，预计生成 ~100-150 个向量块。
          首次使用或重置后点击此按钮即可快速填充知识库。
        </p>
        <button onClick={handleIngestSeed} disabled={isIngesting}
          className="flex items-center gap-2 px-6 py-3 bg-[#0F172A] text-white rounded-xl text-sm font-bold hover:bg-[#C5A059] disabled:opacity-50 transition-all">
          {isIngesting ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> 导入中... 请等待 (约 30 秒)</>
          ) : (
            <><Upload size={16} /> 导入 103 份种子文档</>
          )}
        </button>

        {/* 导入结果详情 */}
        {ingestResult && !ingestResult.error && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-green-50 rounded-xl border border-green-200">
            <div className="flex items-center gap-2 text-green-700 font-bold text-sm mb-2">
              <CheckCircle2 size={16} /> 导入成功
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div><span className="text-gray-400">文档数:</span> <span className="font-bold">{ingestResult.documents_ingested}</span></div>
              <div><span className="text-gray-400">新增块:</span> <span className="font-bold">{ingestResult.chunks_created}</span></div>
              <div><span className="text-gray-400">总块数:</span> <span className="font-bold">{ingestResult.total_chunks_after}</span></div>
            </div>
            {ingestResult.by_type && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {Object.entries(ingestResult.by_type as Record<string, number>).map(([k, v]) => (
                  <span key={k} className="px-2 py-0.5 bg-white rounded text-[10px] font-bold text-gray-500">
                    {TYPE_LABELS[k] || k}: {v}
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        )}
        {ingestResult?.error && (
          <div className="mt-4 p-4 bg-red-50 rounded-xl border border-red-200 text-sm text-red-600 font-bold">
            {ingestResult.error}
          </div>
        )}
      </div>

      {/* ── 手动导入单篇文档 ── */}
      <div className="bg-white rounded-2xl border border-[#E2E4E9] p-6">
        <h3 className="font-black text-lg mb-4 flex items-center gap-2">
          <FileText size={18} className="text-[#C5A059]" /> 手动导入单篇文档
        </h3>
        <form onSubmit={handleSingleIngest} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              value={singleTicker} onChange={(e) => setSingleTicker(e.target.value.toUpperCase())}
              placeholder="股票代码 (可选)"
              className="px-3 py-2 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-medium focus:outline-none focus:border-[#C5A059]"
            />
            <select value={singleType} onChange={(e) => setSingleType(e.target.value)}
              className="px-3 py-2 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-medium focus:outline-none focus:border-[#C5A059]">
              {DOC_TYPES.map(t => (
                <option key={t} value={t}>{TYPE_LABELS[t] || t}</option>
              ))}
            </select>
            <input
              value={singleSection} onChange={(e) => setSingleSection(e.target.value)}
              placeholder="章节 (可选)"
              className="px-3 py-2 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-medium focus:outline-none focus:border-[#C5A059]"
            />
            <input
              value={singleSource} onChange={(e) => setSingleSource(e.target.value)}
              placeholder="来源 (可选)"
              className="px-3 py-2 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-medium focus:outline-none focus:border-[#C5A059]"
            />
          </div>
          <textarea
            value={singleText} onChange={(e) => setSingleText(e.target.value)}
            placeholder="粘贴文档内容 (至少 50 字)..."
            rows={4}
            className="w-full px-4 py-3 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-medium focus:outline-none focus:border-[#C5A059] resize-y"
          />
          <div className="flex items-center gap-4">
            <button type="submit" disabled={!singleText.trim()}
              className="px-5 py-2.5 bg-[#0F172A] text-white rounded-xl text-sm font-bold hover:bg-[#C5A059] disabled:opacity-50 flex items-center gap-2">
              <Upload size={14} /> 导入文档
            </button>
            {singleMsg && (
              <span className={`text-sm font-bold ${singleMsg.startsWith('导入成功') ? 'text-green-600' : 'text-red-500'}`}>
                {singleMsg}
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-[#E2E4E9] p-6">
        <h3 className="font-black text-lg mb-4">语义检索测试</h3>
        <div className="flex gap-3 mb-6">
          <input
            value={query} onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="输入查询测试 RAG 检索..."
            className="flex-1 px-4 py-2.5 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-medium focus:outline-none focus:border-[#C5A059]"
          />
          <button onClick={handleSearch} disabled={isSearching || stats.total_chunks === 0}
            className="px-5 py-2.5 bg-[#0F172A] text-white rounded-xl text-sm font-bold hover:bg-[#C5A059] disabled:opacity-50 flex items-center gap-2">
            <Search size={14} /> {isSearching ? '搜索中...' : '检索'}
          </button>
        </div>

        {results && (
          <div className="space-y-3">
            <div className="text-xs text-gray-400 font-bold">
              命中率: {(results.hit_rate * 100).toFixed(1)}% · 返回 {results.chunks?.length || 0} 条 · 总索引 {results.total_indexed || '?'} 块
            </div>
            {results.chunks?.map((c: any, i: number) => (
              <div key={i} className="p-4 bg-[#F6F7F9] rounded-xl">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <span className="text-xs font-bold text-[#C5A059]">[{c.ticker || 'GLOBAL'}]</span>
                  <span className="text-xs text-gray-400">{TYPE_LABELS[c.doc_type] || c.doc_type} · {c.section || c.source || ''}</span>
                  <span className="text-xs text-gray-400">{c.date || ''}</span>
                  <span className="text-xs font-mono text-gray-400">score={c.score?.toFixed(3)}</span>
                </div>
                <p className="text-sm text-[#4B5563]">{c.text?.slice(0, 350)}...</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
