'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, TrendingUp, TrendingDown, Search, Plus,
  BarChart3, Sparkles, X, GripVertical, BookOpen,
  Newspaper, ShieldCheck, ChevronRight, Activity,
} from 'lucide-react';
import Link from 'next/link';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

/* ── 类型定义 ── */

interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  sparkline: number[];
  starred: boolean;
  sector: string;
}

interface AIAnalysis {
  symbol: string;
  technical: string;
  sentiment: string;
  riskLevel: 'low' | 'medium' | 'high';
  recommendation: 'buy' | 'sell' | 'hold';
  confidence: number;
  summary: string;
}

/* ── Mock 数据 ── */

const MOCK_STOCKS: Stock[] = [
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    price: 118.52,
    change: 4.25,
    changePct: 3.72,
    sparkline: [110, 112, 115, 113, 114, 116, 117, 115, 118, 117, 119, 118.52],
    starred: true,
    sector: '半导体',
  },
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 192.35,
    change: -2.10,
    changePct: -1.08,
    sparkline: [195, 194, 193, 194, 193, 192, 191, 193, 192, 191, 192, 192.35],
    starred: true,
    sector: '消费电子',
  },
  {
    symbol: 'TSLA',
    name: 'Tesla Inc.',
    price: 245.80,
    change: 8.30,
    changePct: 3.49,
    sparkline: [238, 240, 239, 242, 241, 243, 244, 242, 245, 244, 246, 245.80],
    starred: false,
    sector: '新能源车',
  },
  {
    symbol: 'BTC',
    name: 'Bitcoin USD',
    price: 68420.00,
    change: 1250.00,
    changePct: 1.86,
    sparkline: [67200, 67500, 67800, 67600, 68000, 67900, 68100, 68300, 68200, 68400, 68350, 68420],
    starred: true,
    sector: '加密货币',
  },
  {
    symbol: 'GOOGL',
    name: 'Alphabet Inc.',
    price: 172.10,
    change: -0.45,
    changePct: -0.26,
    sparkline: [173, 172.5, 173, 172, 171.5, 172, 172.3, 171.8, 172, 172.5, 172.2, 172.10],
    starred: false,
    sector: '科技',
  },
];

const MOCK_ANALYSIS: Record<string, AIAnalysis> = {
  NVDA: {
    symbol: 'NVDA',
    technical: 'MACD 金叉共振，价格位于布林带上轨，动能强劲。',
    sentiment: '财报超预期 +24%，NLP 情绪指数 0.85（极度乐观）。',
    riskLevel: 'low',
    recommendation: 'buy',
    confidence: 89,
    summary: '基于多模态 RAG 检索与 K 线交叉验证，建议增持 NVDA 仓位。当前技术面与基本面共振向上，Hopper 架构需求强劲，Q4 指引超预期。',
  },
  AAPL: {
    symbol: 'AAPL',
    technical: 'RSI 中性偏弱，价格在 50 日均线附近震荡。',
    sentiment: '供应链消息平淡，市场等待 iPhone 新机发布。',
    riskLevel: 'medium',
    recommendation: 'hold',
    confidence: 62,
    summary: '技术面缺乏明确方向，建议维持当前仓位等待催化剂。关注即将发布的新品周期与 Vision Pro 销量数据。',
  },
  TSLA: {
    symbol: 'TSLA',
    technical: '突破下降楔形，成交量放量确认。',
    sentiment: 'Cybertruck 交付量攀升，投资者情绪回暖。',
    riskLevel: 'medium',
    recommendation: 'buy',
    confidence: 76,
    summary: '技术形态突破关键阻力位，基本面边际改善。建议建立试探性多头头寸，止损设于 $232 下方。',
  },
  BTC: {
    symbol: 'BTC',
    technical: '均线多头排列，价格在上升通道中运行。',
    sentiment: 'ETF 资金持续净流入，机构配置加速。',
    riskLevel: 'low',
    recommendation: 'buy',
    confidence: 82,
    summary: 'ETF 流入与减半叙事共振，技术结构稳健。建议维持中长期多头配置，短期注意 $72k 阻力位。',
  },
  GOOGL: {
    symbol: 'GOOGL',
    technical: '窄幅震荡，布林带收窄预示变盘。',
    sentiment: 'AI 搜索商业化前景存在分歧。',
    riskLevel: 'medium',
    recommendation: 'hold',
    confidence: 55,
    summary: '多空分歧加大，建议观望。关注下季度广告收入与 AI Overviews 货币化进展。',
  },
};

/* ── 微型趋势图组件 (纯 SVG, 零依赖) ── */

function Sparkline({ data, isPositive }: { data: number[]; isPositive: boolean }) {
  if (!data.length) return null;
  const w = 80, h = 28;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`)
    .join(' ');
  const color = isPositive ? '#16a34a' : '#dc2626';

  return (
    <svg width={w} height={h} className="shrink-0">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ── 拖拽排序行组件 ── */

function SortableStockRow({
  stock,
  onToggleStar,
  onClickAnalyze,
}: {
  stock: Stock;
  onToggleStar: (s: string) => void;
  onClickAnalyze: (s: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: stock.symbol });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isPositive = stock.change >= 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center px-5 py-4 bg-white border border-sas-border rounded-2xl shadow-saas-card cursor-pointer group hover:border-sas-gold/50 hover:shadow-saas-card-hover transition-all duration-200 ${isDragging ? 'z-50 shadow-xl' : ''}`}
      onClick={() => onClickAnalyze(stock.symbol)}
    >
      {/* 拖拽手柄 */}
      <button
        {...attributes}
        {...listeners}
        className="p-1 mr-1 text-sas-text-muted/40 hover:text-sas-gold transition-colors cursor-grab active:cursor-grabbing shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical size={18} />
      </button>

      {/* 星标 */}
      <button
        className="p-1 mr-3 shrink-0"
        onClick={(e) => {
          e.stopPropagation();
          onToggleStar(stock.symbol);
        }}
      >
        <Star
          size={18}
          className={stock.starred ? 'fill-sas-gold text-sas-gold' : 'text-sas-border hover:text-sas-gold transition-colors'}
        />
      </button>

      {/* 标的信息 */}
      <div className="flex-1 min-w-0 mr-4">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sas-text-main text-sm">{stock.symbol}</span>
          <span className="text-xs text-sas-text-muted truncate">{stock.name}</span>
          <span className="hidden md:inline text-[10px] font-semibold text-sas-text-muted bg-sas-bg px-1.5 py-0.5 rounded">
            {stock.sector}
          </span>
        </div>
      </div>

      {/* Sparkline 趋势图 */}
      <div className="hidden sm:block mr-4 shrink-0">
        <Sparkline data={stock.sparkline} isPositive={isPositive} />
      </div>

      {/* 价格与涨跌 */}
      <div className="text-right shrink-0 mr-1">
        <div className="font-mono font-bold text-sm text-sas-text-main">
          ${stock.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </div>
        <div className={`flex items-center justify-end gap-1 text-xs font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
          {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {isPositive ? '+' : ''}{stock.change.toFixed(2)} ({isPositive ? '+' : ''}{stock.changePct.toFixed(2)}%)
        </div>
      </div>

      <ChevronRight size={16} className="text-sas-border group-hover:text-sas-gold transition-colors ml-1" />
    </div>
  );
}

/* ── AI 分析侧滑面板 ── */

function AnalysisDrawer({
  analysis,
  onClose,
}: {
  analysis: AIAnalysis;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex justify-end"
      onClick={onClose}
    >
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-sas-text-main/20 backdrop-blur-sm" />

      {/* 抽屉面板 */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-white h-full overflow-y-auto shadow-2xl border-l border-sas-border"
      >
        {/* 头部 */}
        <div className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-sas-border p-6 flex items-start justify-between z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={20} className="text-sas-gold" />
              <h2 className="text-xl font-black text-sas-text-main">{analysis.symbol} 快照分析</h2>
            </div>
            <p className="text-xs text-sas-text-muted">Analyst Agent · 实时推理</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-sas-bg transition-colors text-sas-text-muted hover:text-sas-text-main"
          >
            <X size={20} />
          </button>
        </div>

        {/* 内容 */}
        <div className="p-6 space-y-6">
          {/* 推荐徽章 */}
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold ${
            analysis.recommendation === 'buy'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : analysis.recommendation === 'sell'
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-gray-50 text-gray-700 border border-gray-200'
          }`}>
            <Activity size={16} />
            {analysis.recommendation === 'buy' ? 'BUY 建议买入' : analysis.recommendation === 'sell' ? 'SELL 建议卖出' : 'HOLD 建议持有'}
          </div>

          {/* AI 摘要 */}
          <div className="bg-sas-bg rounded-xl p-5 border border-sas-border">
            <div className="flex items-center gap-2 mb-3 text-xs font-bold text-sas-text-muted uppercase tracking-widest">
              <Sparkles size={14} className="text-sas-gold" /> AI 研判摘要
            </div>
            <p className="text-sm text-sas-text-main leading-relaxed font-medium">{analysis.summary}</p>
          </div>

          {/* 分析维度网格 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 技术面 */}
            <div className="bg-white border border-sas-border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 size={16} className="text-sas-gold" />
                <h4 className="text-sm font-bold text-sas-text-main">技术面分析</h4>
              </div>
              <p className="text-xs text-sas-text-muted leading-relaxed">{analysis.technical}</p>
            </div>

            {/* 情绪面 */}
            <div className="bg-white border border-sas-border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Newspaper size={16} className="text-sas-gold" />
                <h4 className="text-sm font-bold text-sas-text-main">NLP 情绪分析</h4>
              </div>
              <p className="text-xs text-sas-text-muted leading-relaxed">{analysis.sentiment}</p>
            </div>

            {/* 风控评估 */}
            <div className="bg-white border border-sas-border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck size={16} className="text-sas-gold" />
                <h4 className="text-sm font-bold text-sas-text-main">风控评级</h4>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                  analysis.riskLevel === 'low' ? 'bg-green-100 text-green-700' :
                  analysis.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {analysis.riskLevel === 'low' ? '低风险' : analysis.riskLevel === 'medium' ? '中风险' : '高风险'}
                </span>
              </div>
            </div>

            {/* 置信度 */}
            <div className="bg-white border border-sas-border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Activity size={16} className="text-sas-gold" />
                <h4 className="text-sm font-bold text-sas-text-main">AI 置信度</h4>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-sas-bg rounded-full overflow-hidden">
                  <div className="h-full bg-gold-gradient rounded-full" style={{ width: `${analysis.confidence}%` }} />
                </div>
                <span className="text-sm font-bold text-sas-gold">{analysis.confidence}%</span>
              </div>
            </div>
          </div>

          {/* CTA 按钮组 */}
          <div className="flex gap-3 pt-2">
            <Link
              href={`/app/stock/${analysis.symbol}`}
              className="flex-1 py-3 bg-sas-text-main text-white text-center text-sm font-bold rounded-xl hover:bg-sas-gold transition-colors"
            >
              查看完整行情
            </Link>
            <Link
              href="/app/chat"
              className="flex-1 py-3 bg-gold-gradient text-white text-center text-sm font-bold rounded-xl shadow-gold-glow"
            >
              发送至 Planner
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── 主页面 ── */

export default function WatchlistPage() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeAnalysis, setActiveAnalysis] = useState<AIAnalysis | null>(null);

  useEffect(() => {
    loadStocks();
  }, []);

  async function loadStocks() {
    setIsLoading(true);
    try {
      const { stockApi } = await import('@/lib/api');
      const symbols = ['NVDA', 'AAPL', 'TSLA', 'MSFT', 'GOOGL', 'AMD'];
      const results: Stock[] = [];
      for (const sym of symbols) {
        try {
          const res = await stockApi.quick(sym);
          const s = res.data.stock;
          if (s && !s.error) {
            results.push({
              symbol: s.symbol,
              name: s.symbol,
              price: s.current_price || 0,
              change: (s.current_price || 0) - (s.previous_close || 0),
              changePct: s.change_pct || 0,
              sparkline: (s.price_series || []).map(p => p.value),
              starred: true,
              sector: '',
            });
          }
        } catch { /* skip */ }
      }
      if (results.length > 0) setStocks(results);
    } catch { /* ignore */ }
    setIsLoading(false);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  /* 过滤 */
  const filteredStocks = useMemo(
    () =>
      searchQuery.trim()
        ? stocks.filter(
            (s) =>
              s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
              s.name.toLowerCase().includes(searchQuery.toLowerCase()),
          )
        : stocks,
    [stocks, searchQuery],
  );

  /* 排序 ID 列表 */
  const sortableIds = useMemo(() => filteredStocks.map((s) => s.symbol), [filteredStocks]);

  /* 拖拽结束处理 */
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setStocks((items) => {
      const oldIdx = items.findIndex((s) => s.symbol === active.id);
      const newIdx = items.findIndex((s) => s.symbol === over.id);
      if (oldIdx === -1 || newIdx === -1) return items;
      return arrayMove(items, oldIdx, newIdx);
    });
  };

  /* 切换星标 */
  const handleToggleStar = (symbol: string) => {
    setStocks((prev) =>
      prev.map((s) => (s.symbol === symbol ? { ...s, starred: !s.starred } : s)),
    );
  };

  /* 打开 AI 分析抽屉 — 使用真实 AI 推理 */
  const handleOpenAnalysis = async (symbol: string) => {
    setActiveAnalysis({
      symbol,
      technical: '正在请求 AI 协同推理...',
      sentiment: '请前往 AI 对话页面获得完整分析',
      riskLevel: 'medium',
      recommendation: 'hold',
      confidence: 0,
      summary: `前往 AI 协同推理页面，输入 "${symbol} 分析" 获得完整多 Agent 分析报告。`,
    });
  };

  /* 空状态 */
  const isEmpty = stocks.length === 0;

  return (
    <div className="min-h-screen bg-sas-bg text-sas-text-main font-sans selection:bg-sas-gold selection:text-white">
      <div className="absolute inset-0 bg-grid-pattern [mask-image:linear-gradient(to_bottom,white,transparent)] pointer-events-none z-0 fixed" />

      <div className="max-w-5xl mx-auto px-6 py-10 relative z-10">
        {/* Header */}
        <header className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <Link
              href="/app/dashboard"
              className="text-sm font-medium text-sas-text-muted hover:text-sas-gold transition-colors"
            >
              工作台
            </Link>
            <ChevronRight size={14} className="text-sas-border" />
            <span className="text-sm font-bold text-sas-text-main">自选股</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tight mb-3">
            我的自选<span className="text-sas-gold">.</span>
          </h1>
          <p className="text-sas-text-muted font-medium">
            {stocks.filter((s) => s.starred).length} 个关注标的 · 拖拽排序，点击触发 AI 快照分析
          </p>
        </header>

        {/* 搜索栏 + 热门推荐 */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sas-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索标的代码或名称..."
              className="w-full pl-10 pr-4 py-3 bg-white border border-sas-border rounded-xl text-sm font-medium text-sas-text-main placeholder-sas-text-muted/60 focus:outline-none focus:border-sas-gold focus:ring-1 focus:ring-sas-gold transition-all"
            />
          </div>
          <button className="flex items-center justify-center gap-2 px-5 py-3 bg-gold-gradient text-white font-bold rounded-xl shadow-gold-glow hover:scale-[1.02] transition-transform text-sm">
            <Plus size={18} /> 添加标的
          </button>
        </div>

        {/* ── 空状态 ── */}
        {isEmpty ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 bg-white border border-sas-border rounded-3xl shadow-saas-card"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-sas-bg flex items-center justify-center">
              <Star size={32} className="text-sas-border" />
            </div>
            <h3 className="text-xl font-bold text-sas-text-main mb-3">还没有关注任何股票</h3>
            <p className="text-sas-text-muted mb-8 max-w-md mx-auto">
              在搜索框中查找您感兴趣的标的，点击星标即可加入自选列表。
            </p>
            <div className="flex flex-wrap justify-center gap-2 max-w-lg mx-auto">
              {['NVDA', 'AAPL', 'TSLA', 'BTC', 'GOOGL'].map((sym) => (
                <button
                  key={sym}
                  className="px-4 py-2 bg-sas-bg border border-sas-border rounded-full text-sm font-semibold text-sas-text-main hover:border-sas-gold hover:text-sas-gold transition-colors"
                >
                  + {sym}
                </button>
              ))}
            </div>
          </motion.div>
        ) : filteredStocks.length === 0 ? (
          /* ── 搜索无结果 ── */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 bg-white border border-sas-border rounded-3xl shadow-saas-card"
          >
            <Search size={32} className="mx-auto text-sas-border mb-4" />
            <p className="text-sas-text-muted font-medium">未找到匹配 &quot;{searchQuery}&quot; 的标的</p>
            <button
              onClick={() => setSearchQuery('')}
              className="mt-3 text-sm font-semibold text-sas-gold hover:underline"
            >
              清除搜索
            </button>
          </motion.div>
        ) : (
          /* ── 自选股列表（支持拖拽排序） ── */
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
                }}
                className="space-y-2"
              >
                {filteredStocks.map((stock) => (
                  <motion.div
                    key={stock.symbol}
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0 },
                    }}
                  >
                    <SortableStockRow
                      stock={stock}
                      onToggleStar={handleToggleStar}
                      onClickAnalyze={handleOpenAnalysis}
                    />
                  </motion.div>
                ))}
              </motion.div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* ── AI 分析抽屉 ── */}
      <AnimatePresence>
        {activeAnalysis && (
          <AnalysisDrawer
            analysis={activeAnalysis}
            onClose={() => setActiveAnalysis(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
