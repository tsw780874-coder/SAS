'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, TrendingUp, TrendingDown, BookOpen, Activity } from 'lucide-react';
import Link from 'next/link';

export default function ModernStockPage() {
  const symbol = "NVDA";
  const currentPrice = 118.52;
  const isPositive = true;

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#0F172A] font-sans p-6 md:p-10 relative selection:bg-[#C5A059] selection:text-white">
      <div className="absolute inset-0 bg-grid-pattern [mask-image:radial-gradient(ellipse_at_top,white,transparent_80%)] pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto relative z-10">

        <Link href="/app/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-[#C5A059] transition-colors mb-12">
          <ChevronLeft size={18} /> 返回工作台
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* 左侧：大字体标的标头与曲线 (占8列) */}
          <div className="lg:col-span-8 flex flex-col">

            {/* Loeven Morcel 风格巨型排版 */}
            <div className="mb-10 flex flex-col md:flex-row justify-between md:items-end gap-6">
              <div>
                <h1 className="text-7xl md:text-8xl font-black tracking-tighter text-[#0F172A] leading-none mb-2">
                  {symbol}
                </h1>
                <div className="text-lg font-bold text-gray-500 tracking-wide uppercase">
                  NVIDIA Corporation
                </div>
              </div>
              <div className="text-left md:text-right">
                <div className="text-5xl md:text-6xl font-black tracking-tight text-[#0F172A]">
                  ${currentPrice}
                </div>
                <div className={`text-xl font-bold flex items-center md:justify-end gap-2 mt-2 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {isPositive ? <TrendingUp size={24} strokeWidth={3} /> : <TrendingDown size={24} strokeWidth={3} />}
                  +4.25 (+3.72%)
                </div>
              </div>
            </div>

            {/* 现代发光曲线图 */}
            <div className="flex-1 min-h-[450px] bg-white border border-[#E2E4E9] rounded-3xl p-6 shadow-saas-card relative overflow-hidden flex flex-col">
              <div className="flex justify-between items-center mb-6 z-10">
                <h3 className="font-bold text-sm text-gray-500 uppercase tracking-widest">价格趋势 (D1)</h3>
                <div className="flex gap-2">
                  {['1D', '1W', '1M', 'YTD'].map((t, i) => (
                    <button key={t} className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${i === 2 ? 'bg-[#F6F7F9] text-[#0F172A]' : 'text-gray-400 hover:text-[#0F172A]'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* SVG 曲线 */}
              <div className="flex-1 w-full h-full relative z-10">
                <svg width="100%" height="100%" viewBox="0 0 1000 400" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="goldGradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#C5A059" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#C5A059" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  <line x1="0" y1="100" x2="1000" y2="100" stroke="#E2E4E9" strokeDasharray="5,5" />
                  <line x1="0" y1="200" x2="1000" y2="200" stroke="#E2E4E9" strokeDasharray="5,5" />
                  <line x1="0" y1="300" x2="1000" y2="300" stroke="#E2E4E9" strokeDasharray="5,5" />

                  <path d="M 0 350 Q 200 300 400 200 T 800 150 T 1000 50 L 1000 400 L 0 400 Z" fill="url(#goldGradient)" />
                  <path d="M 0 350 Q 200 300 400 200 T 800 150 T 1000 50" fill="none" stroke="#C5A059" strokeWidth="4" className="drop-shadow-md" />

                  <circle cx="1000" cy="50" r="6" fill="#FFFFFF" stroke="#C5A059" strokeWidth="3" />
                  <circle cx="1000" cy="50" r="16" fill="#C5A059" opacity="0.3" className="animate-ping" />
                </svg>
              </div>
            </div>
          </div>

          {/* 右侧：便当盒洞察数据 (占4列) */}
          <div className="lg:col-span-4 flex flex-col gap-6">

            {/* RAG 财报卡片 */}
            <div className="bg-white border border-[#E2E4E9] rounded-3xl p-8 shadow-saas-card hover:border-[#C5A059]/50 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-[#F6F7F9] flex items-center justify-center mb-6">
                <BookOpen size={24} className="text-[#C5A059]" />
              </div>
              <h2 className="text-xl font-bold mb-4">RAG 财报洞察</h2>
              <div className="space-y-4 text-sm text-gray-600 leading-relaxed">
                <p><strong className="text-[#0F172A] font-bold">营收 (Revenue)：</strong>总营收达到 351 亿美元，环比增长 17%，超出华尔街一致预期。</p>
                <p><strong className="text-[#0F172A] font-bold">指引 (Guidance)：</strong>Q4 营收中值预计为 375 亿美元。Hopper 架构需求强劲。</p>
              </div>
              <div className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-[#C5A059] bg-[#C5A059]/10 px-3 py-1.5 rounded-lg">
                来源: SEC Form 10-Q (Gemini 分析)
              </div>
            </div>

            {/* NLP 情绪卡片 */}
            <div className="bg-[#0F172A] text-white border border-[#1E293B] rounded-3xl p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#C5A059]/20 rounded-full blur-3xl -mr-10 -mt-10" />
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-6 relative z-10">
                <Activity size={24} className="text-[#C5A059]" />
              </div>
              <h2 className="text-xl font-bold mb-6 relative z-10">实时新闻情绪 (NLP)</h2>

              <div className="mb-2 flex justify-between font-bold text-sm relative z-10">
                <span className="text-green-400">极度乐观 (BULLISH)</span>
                <span>85.4%</span>
              </div>
              <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden relative z-10">
                <motion.div initial={{ width: 0 }} animate={{ width: '85.4%' }} transition={{ duration: 1.5 }} className="h-full bg-gold-gradient" />
              </div>

              <div className="mt-8 space-y-4 text-xs font-medium text-gray-400 relative z-10">
                <p className="flex items-start gap-2"><span className="text-[#C5A059]">✦</span> Goldman Sachs 提升目标价至 $150...</p>
                <p className="flex items-start gap-2"><span className="text-[#C5A059]">✦</span> 供应链数据显示二季度订单量翻倍...</p>
              </div>
            </div>

            {/* CTA */}
            <button className="w-full py-4 bg-gold-gradient text-white rounded-2xl font-bold text-lg shadow-gold-glow hover:scale-[1.02] transition-transform">
              发送至 Planner 引擎
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
