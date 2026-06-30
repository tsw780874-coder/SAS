'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, BookOpen, FileText, Database, Layers,
  Zap, Clock, Cpu, CheckCircle2, ChevronRight,
  Hash, Target, Globe, Shield, TrendingUp, Landmark,
} from 'lucide-react';
import Link from 'next/link';
import { adminRagApi } from '@/lib/api';

/* ── 知识库结构（与 backend/rag/seed_data.py 同步）── */

interface TreeNode {
  id: string;
  label: string;
  icon: React.ElementType;
  count: number;
  docType?: string;
  children?: TreeNode[];
}

const LIBRARY_TREE: TreeNode[] = [
  {
    id: 'report',
    label: '研报语料库',
    icon: TrendingUp,
    count: 12,
    docType: 'report',
    children: [
      { id: 'report-nvda', label: 'NVDA 研报 (MS)', icon: ChevronRight, count: 1, docType: 'report' },
      { id: 'report-tsla', label: 'TSLA 研报 (GS)', icon: ChevronRight, count: 1, docType: 'report' },
      { id: 'report-aapl', label: 'AAPL 研报 (JPM)', icon: ChevronRight, count: 1, docType: 'report' },
      { id: 'report-msft', label: 'MSFT 研报 (BofA)', icon: ChevronRight, count: 1, docType: 'report' },
      { id: 'report-amzn', label: 'AMZN 研报 (GS)', icon: ChevronRight, count: 1, docType: 'report' },
      { id: 'report-meta', label: 'META 研报 (MS)', icon: ChevronRight, count: 1, docType: 'report' },
      { id: 'report-jpm', label: 'JPM 研报 (Citi)', icon: ChevronRight, count: 1, docType: 'report' },
      { id: 'report-lly', label: 'LLY 研报 (BofA)', icon: ChevronRight, count: 1, docType: 'report' },
      { id: 'report-avgo', label: 'AVGO 研报 (JPM)', icon: ChevronRight, count: 1, docType: 'report' },
      { id: 'report-xom', label: 'XOM 研报 (MS)', icon: ChevronRight, count: 1, docType: 'report' },
      { id: 'report-amd', label: 'AMD 研报 (Citi)', icon: ChevronRight, count: 1, docType: 'report' },
      { id: 'report-nflx', label: 'NFLX 研报 (GS)', icon: ChevronRight, count: 1, docType: 'report' },
    ],
  },
  {
    id: 'earnings',
    label: '财报分析',
    icon: BookOpen,
    count: 32,
    docType: '10-K',
    children: [
      { id: 'earnings-aapl', label: 'AAPL 10-K + 10-Q', icon: ChevronRight, count: 3, docType: '10-K' },
      { id: 'earnings-nvda', label: 'NVDA 10-K + 10-Q', icon: ChevronRight, count: 3, docType: '10-K' },
      { id: 'earnings-msft', label: 'MSFT 10-K + 10-Q', icon: ChevronRight, count: 2, docType: '10-K' },
      { id: 'earnings-googl', label: 'GOOGL 10-K + 10-Q', icon: ChevronRight, count: 2, docType: '10-K' },
      { id: 'earnings-tsla', label: 'TSLA 10-K + 10-Q', icon: ChevronRight, count: 2, docType: '10-K' },
      { id: 'earnings-amzn', label: 'AMZN 10-K + 10-Q', icon: ChevronRight, count: 2, docType: '10-K' },
      { id: 'earnings-meta', label: 'META 10-K + 10-Q', icon: ChevronRight, count: 2, docType: '10-K' },
      { id: 'earnings-amd', label: 'AMD 10-K + 10-Q', icon: ChevronRight, count: 2, docType: '10-K' },
      { id: 'earnings-avgo', label: 'AVGO 10-K', icon: ChevronRight, count: 1, docType: '10-K' },
      { id: 'earnings-jpm', label: 'JPM 10-K + 10-Q', icon: ChevronRight, count: 2, docType: '10-K' },
      { id: 'earnings-gs', label: 'GS 10-K', icon: ChevronRight, count: 1, docType: '10-K' },
      { id: 'earnings-lly', label: 'LLY 10-K', icon: ChevronRight, count: 1, docType: '10-K' },
      { id: 'earnings-jnj', label: 'JNJ 10-K', icon: ChevronRight, count: 1, docType: '10-K' },
      { id: 'earnings-xom', label: 'XOM 10-K', icon: ChevronRight, count: 1, docType: '10-K' },
      { id: 'earnings-cvx', label: 'CVX 10-K', icon: ChevronRight, count: 1, docType: '10-K' },
      { id: 'earnings-wmt', label: 'WMT 10-K + 10-Q', icon: ChevronRight, count: 2, docType: '10-K' },
      { id: 'earnings-bac', label: 'BAC 10-K', icon: ChevronRight, count: 1, docType: '10-K' },
      { id: 'earnings-nflx', label: 'NFLX 10-K', icon: ChevronRight, count: 1, docType: '10-K' },
      { id: 'earnings-dis', label: 'DIS 10-K', icon: ChevronRight, count: 1, docType: '10-K' },
      { id: 'earnings-cost', label: 'COST 10-K', icon: ChevronRight, count: 1, docType: '10-K' },
    ],
  },
  {
    id: 'news',
    label: '金融新闻',
    icon: Layers,
    count: 25,
    docType: 'news',
    children: [
      { id: 'news-nvda', label: 'NVDA 业绩 + 供应链', icon: ChevronRight, count: 3, docType: 'news' },
      { id: 'news-aapl', label: 'AAPL 产品 + 监管', icon: ChevronRight, count: 2, docType: 'news' },
      { id: 'news-tsla', label: 'TSLA 评级 + Robotaxi', icon: ChevronRight, count: 2, docType: 'news' },
      { id: 'news-msft', label: 'MSFT AI投资 + 竞争', icon: ChevronRight, count: 2, docType: 'news' },
      { id: 'news-googl', label: 'GOOGL 反垄断 + 法律', icon: ChevronRight, count: 2, docType: 'news' },
      { id: 'news-meta', label: 'META Llama5 发布', icon: ChevronRight, count: 1, docType: 'news' },
      { id: 'news-jpm', label: 'JPM AI战略', icon: ChevronRight, count: 1, docType: 'news' },
      { id: 'news-xom', label: 'XOM 并购', icon: ChevronRight, count: 1, docType: 'news' },
      { id: 'news-lly', label: 'LLY 新药批准', icon: ChevronRight, count: 1, docType: 'news' },
      { id: 'news-amzn', label: 'AMZN AI芯片', icon: ChevronRight, count: 1, docType: 'news' },
      { id: 'news-avgo', label: 'AVGO AI定制芯片', icon: ChevronRight, count: 1, docType: 'news' },
      { id: 'news-macro', label: '宏观: Fed/美元/中国', icon: ChevronRight, count: 3, docType: 'news' },
      { id: 'news-other', label: '其他: JNJ/WMT/NFLX/DIS/COST', icon: ChevronRight, count: 5, docType: 'news' },
    ],
  },
  {
    id: 'knowledge',
    label: '金融知识库',
    icon: Database,
    count: 15,
    docType: 'knowledge',
    children: [
      { id: 'knowledge-valuation', label: '估值指标 (PE/PB)', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-risk', label: '风险指标 (Sharpe/MDD/VaR)', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-macro', label: '宏观经济 (Fed)', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-dcf', label: 'DCF 估值模型', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-mpt', label: '组合理论 (MPT)', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-options', label: '期权与衍生品', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-fixed', label: '固定收益分析', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-technical', label: '技术分析', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-ma', label: 'M&A 分析', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-quant', label: '量化金融/因子投资', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-esg', label: 'ESG 投资', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-behavioral', label: '行为金融学', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-commodities', label: '大宗商品', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-pe', label: '私募股权 (PE)', icon: ChevronRight, count: 1, docType: 'knowledge' },
      { id: 'knowledge-crises', label: '金融危机与系统性风险', icon: ChevronRight, count: 1, docType: 'knowledge' },
    ],
  },
  {
    id: 'macro',
    label: '宏观经济',
    icon: Globe,
    count: 8,
    docType: 'macro',
    children: [
      { id: 'macro-fed', label: '美联储货币政策', icon: ChevronRight, count: 1, docType: 'macro' },
      { id: 'macro-employment', label: '就业市场分析', icon: ChevronRight, count: 1, docType: 'macro' },
      { id: 'macro-gdp', label: 'GDP 增长分析', icon: ChevronRight, count: 1, docType: 'macro' },
      { id: 'macro-inflation', label: '通胀趋势分析', icon: ChevronRight, count: 1, docType: 'macro' },
      { id: 'macro-fiscal', label: '财政政策与赤字', icon: ChevronRight, count: 1, docType: 'macro' },
      { id: 'macro-global', label: '全球增长展望 (World Bank)', icon: ChevronRight, count: 1, docType: 'macro' },
      { id: 'macro-stability', label: '金融稳定报告 (BIS)', icon: ChevronRight, count: 1, docType: 'macro' },
      { id: 'macro-trade', label: '贸易与汇率 (IMF)', icon: ChevronRight, count: 1, docType: 'macro' },
    ],
  },
  {
    id: 'industry',
    label: '行业分析',
    icon: Landmark,
    count: 6,
    docType: 'industry',
    children: [
      { id: 'industry-semi', label: '半导体行业 (McKinsey)', icon: ChevronRight, count: 1, docType: 'industry' },
      { id: 'industry-ev', label: '电动汽车市场 (BNEF)', icon: ChevronRight, count: 1, docType: 'industry' },
      { id: 'industry-cloud', label: '云与AI基础设施 (Gartner)', icon: ChevronRight, count: 1, docType: 'industry' },
      { id: 'industry-pharma', label: '医药与生物科技 (Deloitte)', icon: ChevronRight, count: 1, docType: 'industry' },
      { id: 'industry-energy', label: '能源转型 (IEA)', icon: ChevronRight, count: 1, docType: 'industry' },
      { id: 'industry-finserv', label: '金融服务业AI (Accenture)', icon: ChevronRight, count: 1, docType: 'industry' },
    ],
  },
  {
    id: 'regulation',
    label: '监管法规',
    icon: Shield,
    count: 5,
    docType: 'regulation',
    children: [
      { id: 'regulation-eu-ai', label: 'EU AI Act', icon: ChevronRight, count: 1, docType: 'regulation' },
      { id: 'regulation-sec-climate', label: 'SEC 气候披露规则', icon: ChevronRight, count: 1, docType: 'regulation' },
      { id: 'regulation-basel', label: 'Basel IV 实施', icon: ChevronRight, count: 1, docType: 'regulation' },
      { id: 'regulation-crypto', label: '数字资产监管 (FIT21)', icon: ChevronRight, count: 1, docType: 'regulation' },
      { id: 'regulation-cyber', label: '网络安全合规 (SEC/DORA)', icon: ChevronRight, count: 1, docType: 'regulation' },
    ],
  },
];

/* ── 搜索提取关键词: 从子节点标签提取 ticker 或搜索词 ── */

function extractQuery(node: TreeNode): string {
  const label = node.label;
  // 提取 ticker
  const tickerMatch = label.match(/^([A-Z]+)\b/);
  if (tickerMatch) return tickerMatch[1];
  // 知识库子节点: 提取关键词
  const parenMatch = label.match(/\(([^)]+)\)/);
  if (parenMatch) return parenMatch[1];
  // 宏观/行业/法规子节点: 使用完整标签作为查询
  return label.replace(/\([^)]+\)/g, '').trim();
}

/* ── 组件 ── */

export default function RAGKnowledgePage() {
  const [activeNode, setActiveNode] = useState('report');
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
    new Set(['report', 'earnings', 'news', 'knowledge', 'macro', 'industry', 'regulation'])
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [ragStats, setRagStats] = useState({ total_chunks: 0, embedding_model: '', embedding_dim: 0 });
  const [selectedChunk, setSelectedChunk] = useState<any>(null);
  const [activeFilter, setActiveFilter] = useState<{ ticker?: string; docType?: string }>({});

  useEffect(() => {
    adminRagApi.stats().then(r => setRagStats(r.data)).catch(() => {});
  }, []);

  const toggleNode = (id: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setActiveNode(id);
  };

  /* ── 点击子节点 → 自动搜索对应内容 ── */
  const handleNodeClick = async (node: TreeNode) => {
    setActiveNode(node.id);
    const query = extractQuery(node);
    setSearchQuery(query);
    setSelectedChunk(null);

    // 确定筛选条件
    const filter: { ticker?: string; docType?: string } = {};
    if (node.docType) {
      filter.docType = node.docType;
    }
    const tickerMatch = node.label.match(/^([A-Z]+)\b/);
    if (tickerMatch && ['NVDA','AAPL','TSLA','MSFT','GOOGL','AMZN','META','AMD','JPM','GS','LLY','AVGO','XOM','CVX','JNJ','WMT','BAC','NFLX','DIS','COST'].includes(tickerMatch[1])) {
      filter.ticker = tickerMatch[1];
    }
    setActiveFilter(filter);

    setIsSearching(true);
    try {
      const res = await adminRagApi.search(query, 5, filter.ticker, filter.docType);
      setSearchResults(res.data);
      if (res.data?.chunks?.length > 0) {
        setSelectedChunk(res.data.chunks[0]);
      }
    } catch {
      setSearchResults(null);
    }
    setIsSearching(false);
  };

  /* ── 语义搜索 ── */
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setSelectedChunk(null);
    setActiveFilter({});
    try {
      const res = await adminRagApi.search(searchQuery, 5);
      setSearchResults(res.data);
      if (res.data?.chunks?.length > 0) {
        setSelectedChunk(res.data.chunks[0]);
      }
    } catch {
      setSearchResults(null);
    }
    setIsSearching(false);
  };

  /* ── 文档类型中文映射 ── */
  const docTypeLabel: Record<string, string> = {
    '10-K': '财报 10-K',
    '10-Q': '财报 10-Q',
    'news': '金融新闻',
    'knowledge': '金融知识',
    'report': '研报',
    'macro': '宏观经济',
    'industry': '行业分析',
    'regulation': '监管法规',
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#0F172A] font-sans flex relative selection:bg-[#C5A059] selection:text-white">
      {/* 背景网格 */}
      <div className="absolute inset-0 bg-grid-pattern [mask-image:linear-gradient(to_bottom,white,transparent)] pointer-events-none z-0" />

      {/* ═══════ 左侧：知识库结构树 ═══════ */}
      <aside className="w-72 shrink-0 border-r border-[#E2E4E9] bg-white p-6 flex flex-col relative z-10 overflow-y-auto">
        {/* 返回工作台 */}
        <Link
          href="/app/dashboard"
          className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-[#C5A059] transition-colors mb-6"
        >
          <ChevronRight size={14} className="rotate-180" />
          返回工作台
        </Link>

        <h2 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-4">
          知识库结构
        </h2>

        <nav className="space-y-1 flex-1">
          {LIBRARY_TREE.map((node) => (
            <div key={node.id}>
              {/* 父级节点 */}
              <button
                onClick={() => toggleNode(node.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  activeNode === node.id
                    ? 'bg-[#F6F7F9] text-[#0F172A]'
                    : 'text-gray-500 hover:text-[#0F172A] hover:bg-[#F6F7F9]/50'
                }`}
              >
                <node.icon size={18} className={activeNode === node.id ? 'text-[#C5A059]' : ''} />
                <span className="flex-1 text-left">{node.label}</span>
                <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                  {node.count}
                </span>
              </button>

              {/* 子级节点 — 可点击触发搜索 */}
              <AnimatePresence>
                {expandedNodes.has(node.id) &&
                  node.children?.map((child) => (
                    <motion.button
                      key={child.id}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      onClick={() => handleNodeClick(child)}
                      className={`w-full flex items-center gap-3 pl-9 pr-3 py-2 rounded-xl text-sm font-medium transition-all ${
                        activeNode === child.id
                          ? 'text-[#C5A059] bg-[#C5A059]/5'
                          : 'text-gray-500 hover:text-[#0F172A] hover:bg-[#F6F7F9]/50'
                      }`}
                    >
                      <span className="flex-1 text-left truncate">{child.label}</span>
                      <span className="text-[10px] font-bold text-gray-400 shrink-0">{child.count}</span>
                    </motion.button>
                  ))}
              </AnimatePresence>
            </div>
          ))}
        </nav>

        {/* 底部索引状态 — 实时数据 */}
        <div className="pt-4 mt-4 border-t border-[#E2E4E9] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400 font-medium">向量索引</span>
            <span className="flex items-center gap-1 text-green-600 font-bold">
              <CheckCircle2 size={12} /> {ragStats.total_chunks > 0 ? '在线' : '空'}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400 font-medium">Embedding</span>
            <span className="text-[#0F172A] font-bold text-[10px]">{ragStats.embedding_model || '--'}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400 font-medium">已索引</span>
            <span className="text-[#0F172A] font-bold">{ragStats.total_chunks || '--'} 块</span>
          </div>
        </div>
      </aside>

      {/* ═══════ 中央：检索与阅读 ═══════ */}
      <main className="flex-1 p-8 md:p-12 relative z-10 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {/* 语义搜索栏 */}
          <form onSubmit={handleSearch} className="relative mb-6">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="text-gray-400" size={20} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="在 103 份金融文档中进行语义检索..."
              className="w-full p-4 pl-12 pr-36 rounded-2xl border border-[#E2E4E9] bg-white shadow-sm font-medium text-[#0F172A] placeholder-gray-400 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] focus:outline-none transition-all"
            />
            <button
              type="submit"
              disabled={isSearching || !searchQuery.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-[#0F172A] text-white text-sm font-bold rounded-xl hover:bg-[#C5A059] transition-colors disabled:opacity-50 disabled:hover:bg-[#0F172A] flex items-center gap-2"
            >
              {isSearching ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  检索中
                </>
              ) : (
                <>
                  <Zap size={14} /> 语义检索
                </>
              )}
            </button>
          </form>

          {/* 活跃筛选标签 */}
          {(activeFilter.ticker || activeFilter.docType) && (
            <div className="flex items-center gap-2 mb-4 text-xs">
              <span className="text-gray-400 font-medium">筛选:</span>
              {activeFilter.ticker && (
                <span className="px-2 py-1 bg-[#C5A059]/10 text-[#C5A059] font-bold rounded-lg">
                  {activeFilter.ticker}
                </span>
              )}
              {activeFilter.docType && (
                <span className="px-2 py-1 bg-[#0F172A]/5 text-[#0F172A] font-bold rounded-lg">
                  {docTypeLabel[activeFilter.docType] || activeFilter.docType}
                </span>
              )}
              <button
                onClick={() => { setActiveFilter({}); setSearchQuery(''); setSearchResults(null); setSelectedChunk(null); }}
                className="text-gray-400 hover:text-red-500 font-bold ml-1"
              >
                ✕ 清除
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            {selectedChunk ? (
              /* ── 文档详情视图 ── */
              <motion.div
                key="detail"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="space-y-4"
              >
                <button
                  onClick={() => setSelectedChunk(null)}
                  className="flex items-center gap-1.5 text-sm font-bold text-gray-400 hover:text-[#C5A059] transition-colors"
                >
                  <ChevronRight size={14} className="rotate-180" />
                  返回检索结果列表
                </button>

                <div className="bg-white p-8 rounded-3xl border border-[#E2E4E9] shadow-sm">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-[#C5A059]/10 flex items-center justify-center shrink-0">
                      <FileText className="text-[#C5A059]" size={22} />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-[#0F172A] mb-1">
                        {selectedChunk.ticker || 'GLOBAL'} · {docTypeLabel[selectedChunk.doc_type] || selectedChunk.doc_type}
                      </h2>
                      <span className="text-xs font-bold text-gray-400">
                        {selectedChunk.source || '知识库'} · {selectedChunk.date || ''} · {selectedChunk.section || ''}
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-600 leading-relaxed font-medium text-[15px] whitespace-pre-wrap">
                    {selectedChunk.text}
                  </p>
                  <div className="mt-8 flex items-center gap-4 text-xs font-bold text-gray-400">
                    <span className="flex items-center gap-1.5">
                      <Hash size={14} /> 相似度 {selectedChunk.score?.toFixed(3)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Target size={14} /> 来源: {selectedChunk.source || '知识库'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ) : searchResults ? (
              /* ── 检索结果列表 ── */
              <motion.div
                key="results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-bold text-gray-400">
                    命中率 {(searchResults.hit_rate * 100).toFixed(1)}% · 共 {searchResults.chunks?.length || 0} 条结果
                    {searchResults.total_indexed > 0 && ` · 总索引 ${searchResults.total_indexed} 块`}
                  </p>
                </div>

                {searchResults.chunks?.length > 0 ? searchResults.chunks.map((chunk: any, i: number) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => setSelectedChunk(chunk)}
                    className="w-full text-left bg-white p-6 rounded-2xl border border-[#E2E4E9] hover:border-[#C5A059] shadow-sm hover:shadow-md transition-all cursor-pointer group"
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex items-center gap-3">
                        <FileText size={18} className="text-[#C5A059]" />
                        <h3 className="font-bold text-[#0F172A]">
                          [{chunk.ticker || 'GLOBAL'}] {docTypeLabel[chunk.doc_type] || chunk.doc_type} · {chunk.section || chunk.source || ''}
                        </h3>
                      </div>
                      <span className="shrink-0 px-2.5 py-1 bg-[#C5A059]/10 text-[#C5A059] text-xs font-black rounded-lg">
                        {chunk.score?.toFixed(3)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 leading-relaxed line-clamp-2 mb-3">
                      {chunk.text?.slice(0, 200)}...
                    </p>
                    <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400">
                      <span>{chunk.source || chunk.doc_type}</span>
                      <span>·</span>
                      <span>{chunk.date || ''}</span>
                    </div>
                  </motion.div>
                )) : (
                  <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                    <Search size={36} className="mb-3 opacity-20" />
                    <p className="font-bold text-sm">未找到匹配结果</p>
                    <p className="text-xs mt-1">尝试更换搜索词或清除筛选条件</p>
                  </div>
                )}
              </motion.div>
            ) : (
              /* ── 默认空状态 ── */
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 text-gray-400"
              >
                <Database size={48} className="mb-4 opacity-20" />
                <p className="font-bold text-lg mb-1">SAS RAG 金融知识库</p>
                <p className="text-sm text-center max-w-md">
                  {ragStats.total_chunks > 0
                    ? `${ragStats.total_chunks} 个向量块已索引，覆盖 7 大类别 21 家公司。\n点击左侧节点快速检索，或输入查询进行语义搜索。`
                    : '知识库为空，请先通过管理后台导入文档'}
                </p>
                {ragStats.total_chunks > 0 && (
                  <div className="mt-6 flex flex-wrap gap-2 justify-center">
                    {['10-K', 'news', 'knowledge', 'report', 'macro', 'industry', 'regulation'].map(t => (
                      <span key={t} className="px-3 py-1 bg-white border border-[#E2E4E9] rounded-full text-xs font-medium text-gray-500">
                        {docTypeLabel[t] || t}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* ═══════ 右侧：RAG 检索性能 ═══════ */}
      <aside className="w-80 shrink-0 border-l border-[#E2E4E9] bg-[#FCFBF9] p-6 flex flex-col relative z-10 overflow-y-auto">
        <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 mb-6">
          RAG 检索性能
        </h3>

        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#E2E4E9] p-5">
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">
              总索引量
            </div>
            <div className="text-3xl font-black text-[#0F172A]">
              {ragStats.total_chunks || '--'}
            </div>
            <span className="text-xs text-gray-400 font-medium">向量块 · 103 份文档</span>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E4E9] p-5">
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">
              Embedding 模型
            </div>
            <div className="text-base font-black text-[#0F172A] mt-2">
              {ragStats.embedding_model || 'BAAI/bge-large-zh-v1.5'}
            </div>
            <span className="text-xs text-gray-400 font-medium">{ragStats.embedding_dim || 1024} 维向量 · 中英双语</span>
          </div>

          {/* 知识库分布 */}
          <div className="bg-white rounded-2xl border border-[#E2E4E9] p-5">
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">
              文档分布
            </div>
            {[
              { label: '财报 10-K/10-Q', count: 32, color: 'bg-[#C5A059]' },
              { label: '金融新闻', count: 25, color: 'bg-[#63B3ED]' },
              { label: '金融知识', count: 15, color: 'bg-[#68D391]' },
              { label: '研报', count: 12, color: 'bg-[#9B7ED8]' },
              { label: '宏观经济', count: 8, color: 'bg-[#FC8181]' },
              { label: '行业分析', count: 6, color: 'bg-[#F6AD55]' },
              { label: '监管法规', count: 5, color: 'bg-[#4FD1C5]' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2 mb-2">
                <div className={`w-2.5 h-2.5 rounded-sm ${item.color}`} />
                <span className="text-xs text-gray-600 flex-1">{item.label}</span>
                <span className="text-xs font-bold text-gray-400">{item.count}</span>
              </div>
            ))}
          </div>

          {searchResults && (
            <>
              <div className="bg-white rounded-2xl border border-[#E2E4E9] p-5">
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                  检索命中率
                </div>
                <div className="text-3xl font-black text-[#C5A059]">
                  {((searchResults.hit_rate || 0) * 100).toFixed(1)}%
                </div>
                <span className="text-xs text-gray-400 font-medium">{searchResults.chunks?.length || 0} 条结果</span>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E4E9] p-5">
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Top Match
                </div>
                <div className="text-lg font-black text-[#0F172A] mt-2">
                  {searchResults.chunks?.[0]?.ticker || 'GLOBAL'}
                </div>
                <span className="text-xs text-gray-400 font-medium">
                  {docTypeLabel[searchResults.chunks?.[0]?.doc_type] || searchResults.chunks?.[0]?.doc_type || ''} · score {searchResults.chunks?.[0]?.score?.toFixed(3) || '--'}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="mt-auto pt-5 border-t border-[#E2E4E9]">
          <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
            <Cpu size={14} className="text-[#C5A059]" />
            <span>Hybrid Search: Vector + BM25 + Rerank</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400 font-medium mt-2">
            <Clock size={14} className="text-[#C5A059]" />
            <span>ChromaDB · Persistent Local</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
