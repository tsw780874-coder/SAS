'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, MessageSquare, TrendingUp, Newspaper,
  Database, Activity, ShieldAlert, Settings, Bell,
  Zap, ArrowUpRight, ArrowDownRight, Cpu
} from 'lucide-react';
import Link from 'next/link';
import { stockApi, type StockData } from '@/lib/api';

const WATCHLIST = ['NVDA', 'AAPL', 'TSLA', 'MSFT', 'GOOGL', 'AMD'];

export default function DashboardPage() {
  const [watchlist, setWatchlist] = useState<(StockData | null)[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dataError, setDataError] = useState('');

  useEffect(() => {
    loadWatchlist();
    const interval = setInterval(loadWatchlist, 120000); // 2min refresh
    return () => clearInterval(interval);
  }, []);

  async function loadWatchlist() {
    setIsLoading(true);
    setDataError('');
    const results: (StockData | null)[] = [];
    for (const sym of WATCHLIST) {
      try {
        const res = await stockApi.quick(sym);
        results.push(res.data.stock);
      } catch {
        results.push(null);
      }
    }
    setWatchlist(results);
    if (results.every(r => r === null || r?.error)) {
      setDataError('市场数据暂不可用（Yahoo API 限流），系统使用真实数据源，稍后自动重试');
    }
    setIsLoading(false);
  }

  const navItems = [
    { id: 'dashboard', label: '工作台', icon: LayoutDashboard, path: '/app/dashboard' },
    { id: 'chat', label: 'AI 协同推理', icon: MessageSquare, path: '/app/chat' },
    { id: 'stock', label: '全域行情', icon: TrendingUp, path: '/app/stock/AAPL' },
    { id: 'news', label: '新闻情绪', icon: Newspaper, path: '/app/news' },
    { id: 'knowledge', label: 'RAG 知识库', icon: Database, path: '/app/knowledge' },
    { id: 'backtest', label: '回测实验室', icon: Activity, path: '/app/backtest' },
    { id: 'risk', label: '风控中心', icon: ShieldAlert, path: '/app/risk' },
  ];

  return (
    <div className="flex h-screen bg-[#F6F7F9] text-[#0F172A] overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E2E4E9] flex flex-col hidden md:flex z-20">
        <div className="p-6 border-b border-[#E2E4E9]">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[#0F172A] flex items-center justify-center">
              <span className="text-white font-black text-xs">S</span>
            </div>
            <span className="text-base font-bold tracking-tight">
              SAS<span className="text-[#C5A059]">.</span>
            </span>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                item.id === 'dashboard'
                  ? 'bg-[#F6F7F9] text-[#0F172A] font-bold'
                  : 'text-[#6B7280] hover:text-[#0F172A] hover:bg-[#F6F7F9]/50'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-[#E2E4E9]">
          <Link href="/admin" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#6B7280] hover:text-[#0F172A] transition-colors">
            <Settings size={18} /> 管理后台
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto p-6 lg:p-10">
        <header className="mb-10">
          <h1 className="text-3xl font-black tracking-tight mb-1">工作台</h1>
          <p className="text-[#6B7280] text-sm">
            {isLoading ? '加载市场数据中...' :
             dataError ? <span className="text-amber-600">{dataError}</span> :
             `${watchlist.filter(Boolean).length}/${WATCHLIST.length} 个标的数据已更新`}
          </p>
        </header>

        {/* Watchlist — real data */}
        <section className="mb-10">
          <h2 className="text-sm font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">自选监控</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {watchlist.map((stock, i) => (
              <Link
                key={WATCHLIST[i]}
                href={`/app/stock/${WATCHLIST[i]}`}
                className="bg-white border border-[#E2E4E9] rounded-xl p-4 hover:border-[#C5A059] transition-all hover:shadow-sm"
              >
                {stock && !stock.error ? (
                  <>
                    <div className="text-xs font-bold text-[#9CA3AF] mb-1">{stock.symbol}</div>
                    <div className="text-lg font-black">${stock.current_price?.toFixed(2) || '—'}</div>
                    <div className={`text-xs font-bold mt-1 flex items-center gap-1 ${(stock.change_pct || 0) >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                      {(stock.change_pct || 0) >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                      {stock.change_pct != null ? `${stock.change_pct.toFixed(2)}%` : '—'}
                    </div>
                  </>
                ) : (
                  <div>
                    <div className="text-xs font-bold text-[#9CA3AF] mb-1">{WATCHLIST[i]}</div>
                    <div className="text-lg font-black text-[#D1D5DB]">$—</div>
                    <div className="text-[10px] text-[#D1D5DB] mt-1">等待数据</div>
                  </div>
                )}
              </Link>
            ))}
          </div>
        </section>

        {/* Quick actions */}
        <section>
          <h2 className="text-sm font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">快速操作</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'AI 协同推理', icon: Cpu, path: '/app/chat', desc: '多 Agent 分析' },
              { label: '新闻情绪', icon: Newspaper, path: '/app/news', desc: '舆情监测' },
              { label: '回测实验室', icon: Activity, path: '/app/backtest', desc: '策略验证' },
              { label: '风控中心', icon: ShieldAlert, path: '/app/risk', desc: '风险监控' },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.path}
                className="bg-white border border-[#E2E4E9] rounded-xl p-5 hover:border-[#C5A059] transition-all hover:shadow-sm group"
              >
                <item.icon size={22} className="text-[#C5A059] mb-3" />
                <div className="font-bold text-sm">{item.label}</div>
                <div className="text-xs text-[#9CA3AF] mt-1">{item.desc}</div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
