'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Wallet, TrendingUp, TrendingDown, ShieldAlert, Layers, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { stockApi, type StockData } from '@/lib/api';

const WATCHLIST = ['NVDA', 'AAPL', 'TSLA', 'MSFT', 'GOOGL', 'AMD'];
const COLORS = ['#0F172A', '#C5A059', '#63B3ED', '#68D391', '#9B7ED8', '#FC8181', '#E2E4E9'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
};

export default function PortfolioPage() {
  const [stocks, setStocks] = useState<(StockData | null)[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPortfolio();
  }, []);

  async function loadPortfolio() {
    setIsLoading(true);
    const results: (StockData | null)[] = [];
    for (const sym of WATCHLIST) {
      try {
        const res = await stockApi.quick(sym);
        results.push(res.data.stock);
      } catch {
        results.push(null);
      }
    }
    setStocks(results);
    setIsLoading(false);
  }

  // Calculate portfolio metrics from real data
  const validStocks = stocks.filter((s): s is StockData => s !== null && !s?.error);
  const totalValue = validStocks.reduce((sum, s) => sum + (s.current_price || 0) * 100, 0);
  const totalChange = validStocks.reduce((sum, s) => sum + (s.change_pct || 0), 0);
  const avgChange = validStocks.length > 0 ? totalChange / validStocks.length : 0;

  const pieData = validStocks.map((s, i) => ({
    name: s.symbol,
    value: (s.current_price || 0) * 100,
    color: COLORS[i % COLORS.length],
  }));

  const hasData = validStocks.length > 0;

  return (
    <div className="min-h-screen bg-sas-bg text-sas-text-main font-sans selection:bg-sas-gold selection:text-white">
      <div className="absolute inset-0 bg-grid-pattern [mask-image:linear-gradient(to_bottom,white,transparent)] pointer-events-none z-0 fixed" />

      <div className="max-w-7xl mx-auto p-6 md:p-12 relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/app/dashboard" className="text-sm font-medium text-sas-text-muted hover:text-sas-gold transition-colors">
            工作台
          </Link>
          <ChevronRight size={14} className="text-sas-border" />
          <span className="text-sm font-bold text-sas-text-main">资产全景</span>
        </div>

        <motion.div initial="hidden" animate="visible" variants={containerVariants}>
          <motion.header variants={itemVariants} className="mb-12">
            <h1 className="text-5xl md:text-6xl font-black tracking-tighter mb-4 text-sas-text-main">
              资产全景<span className="text-sas-gold">.</span>
            </h1>
            <p className="text-sas-text-muted font-bold uppercase tracking-widest text-sm">
              Real-time Portfolio · {WATCHLIST.length} Positions
            </p>
          </motion.header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <motion.div
              variants={itemVariants}
              className="bg-white p-8 rounded-3xl border border-sas-border shadow-saas-card"
            >
              <h3 className="text-sas-text-muted text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                <Wallet size={14} className="text-sas-gold" /> 模拟组合市值
              </h3>
              {isLoading ? (
                <div className="text-4xl font-black text-gray-300">加载中...</div>
              ) : (
                <>
                  <div className="text-4xl font-black font-mono">
                    ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className={`mt-2 font-bold flex items-center gap-1 text-sm ${avgChange >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {avgChange >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {avgChange.toFixed(2)}% (均)
                  </div>
                </>
              )}
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="bg-sas-text-main p-8 rounded-3xl text-white shadow-xl flex flex-col justify-between"
            >
              <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                <ShieldAlert size={14} className="text-sas-gold" /> 组合状态
              </h3>
              <div className="text-2xl font-black">
                {isLoading ? '加载中' : hasData ? `${validStocks.length}/${WATCHLIST.length} 标的有数据` : '等待数据'}
              </div>
              <div className="text-sm font-medium text-gray-400 mt-2">
                {hasData ? '各 100 股等权模拟组合 · 实时行情' : '刷新页面获取最新行情数据'}
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="bg-white p-8 rounded-3xl border border-sas-border shadow-saas-card"
            >
              <h3 className="text-sas-text-muted text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                <Layers size={14} className="text-sas-gold" /> 行业分布
              </h3>
              <div className="text-2xl font-black">
                {hasData ? `${validStocks.length} 标的` : '--'}
              </div>
              <div className="text-sm font-medium text-gray-400 mt-2">
                半导体 · 消费电子 · 新能源 · 云计算 · AI
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <motion.div
              variants={itemVariants}
              className="bg-white p-8 rounded-3xl border border-sas-border shadow-saas-card"
            >
              <h3 className="font-black text-lg mb-6">持仓明细 (各 100 股)</h3>
              <div className="space-y-3">
                {isLoading ? (
                  <div className="text-gray-400 text-sm py-8 text-center">加载中...</div>
                ) : !hasData ? (
                  <div className="text-gray-400 text-sm py-8 text-center">
                    暂无数据 — 请返回工作台等待行情加载
                  </div>
                ) : (
                  validStocks.map((s, i) => {
                    const value = (s.current_price || 0) * 100;
                    const pct = totalValue > 0 ? (value / totalValue * 100) : 0;
                    return (
                      <Link
                        key={s.symbol}
                        href={`/app/stock/${s.symbol}`}
                        className="flex items-center justify-between p-3 rounded-xl hover:bg-[#F6F7F9] transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <div>
                            <div className="font-bold text-sm">{s.symbol}</div>
                            <div className="text-xs text-gray-400">{pct.toFixed(1)}%</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                          <div className={`text-xs font-bold ${(s.change_pct || 0) >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                            {s.change_pct != null ? `${s.change_pct.toFixed(2)}%` : '--'}
                          </div>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="bg-white p-8 rounded-3xl border border-sas-border shadow-saas-card"
            >
              <h3 className="font-black text-lg mb-4">市值分布</h3>
              {hasData ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={110}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => `$${value.toLocaleString()}`}
                      contentStyle={{
                        background: '#fff',
                        border: '1px solid #E2E4E9',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[280px] flex items-center justify-center text-gray-400 text-sm">
                  {isLoading ? '加载中...' : '无数据'}
                </div>
              )}
              <div className="flex flex-wrap gap-3 mt-4 justify-center">
                {validStocks.map((s, i) => (
                  <div key={s.symbol} className="flex items-center gap-1.5 text-xs font-bold text-gray-500">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    {s.symbol}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
