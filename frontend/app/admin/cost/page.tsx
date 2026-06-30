'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign, TrendingUp, TrendingDown, AlertTriangle,
  Zap, Clock, BarChart3, Activity, ChevronRight
} from 'lucide-react';

interface CostBreakdown {
  model: string;
  cost: number;
  calls: number;
  percentage: number;
}

const BREAKDOWN: CostBreakdown[] = [
  { model: 'DeepSeek-V4-Pro', cost: 4850.0, calls: 312000, percentage: 39 },
  { model: 'Qwen3.7-Max', cost: 3240.5, calls: 148000, percentage: 26 },
  { model: 'Qwen3.7-Plus', cost: 1860.2, calls: 421000, percentage: 15 },
  { model: 'DeepSeek-V4-Flash', cost: 1200.0, calls: 280000, percentage: 12 },
  { model: 'Groq (Llama 3.3)', cost: 851.8, calls: 520000, percentage: 8 },
];

const DAILY_COST = [120, 180, 210, 195, 240, 280, 310, 290, 260, 230, 250, 320, 350, 380];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export default function CostPage() {
  const [threshold, setThreshold] = useState(20000);

  const totalCost = BREAKDOWN.reduce((s, b) => s + b.cost, 0);
  const totalCalls = BREAKDOWN.reduce((s, b) => s + b.calls, 0);
  const avgCostPerTurn = totalCalls > 0 ? totalCost / totalCalls : 0;
  const todayIndex = DAILY_COST.length - 1;
  const todayCost = DAILY_COST[todayIndex];
  const yesterdayCost = DAILY_COST[todayIndex - 1];
  const trend = todayCost > yesterdayCost ? 'up' : 'down';

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8">
      {/* Header */}
      <motion.div variants={cardVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-[#0F172A]">烧钱速度监控</h2>
          <p className="text-gray-500 font-medium mt-1">Burn Rate · 实时成本追踪与自动止损</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-200 rounded-xl text-xs font-bold text-red-600">
          <AlertTriangle size={14} />
          止损阈值 ${threshold.toLocaleString()}
        </div>
      </motion.div>

      {/* 三大核心指标卡 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 累计消费 - 深色卡 */}
        <motion.div variants={cardVariants} className="bg-[#0F172A] text-white p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#C5A059]/5 rounded-full blur-[40px]" />
          <p className="text-xs text-gray-400 uppercase tracking-widest font-bold relative z-10">累计消费</p>
          <div className="text-4xl font-black mt-3 relative z-10">
            ${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1 mt-2 text-xs text-gray-500 font-medium relative z-10">
            <Clock size={12} /> 本月至今
          </div>
        </motion.div>

        {/* Cost Per Turn - 香槟金 */}
        <motion.div variants={cardVariants} className="bg-white p-8 rounded-3xl border border-[#E2E4E9] shadow-sm">
          <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">单位调用成本</p>
          <div className="text-4xl font-black mt-3 text-[#C5A059]">
            ${avgCostPerTurn.toFixed(4)}
          </div>
          <div className="flex items-center gap-1 mt-2 text-xs text-gray-400 font-medium">
            Cost / Turn · {totalCalls.toLocaleString()} 次调用
          </div>
        </motion.div>

        {/* 止损阈值 */}
        <motion.div variants={cardVariants} className="bg-white p-8 rounded-3xl border border-[#E2E4E9] shadow-sm">
          <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">止损阈值</p>
          <div className="flex items-center gap-3 mt-3">
            <span className="text-4xl font-black">$</span>
            <input
              type="number"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full text-4xl font-black bg-transparent focus:outline-none focus:text-[#C5A059] transition-colors"
            />
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 h-1.5 bg-[#F6F7F9] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min((totalCost / threshold) * 100, 100)}%` }}
                className={`h-full rounded-full ${totalCost / threshold > 0.8 ? 'bg-red-500' : 'bg-[#C5A059]'}`}
              />
            </div>
            <span className="text-xs font-black text-gray-400">
              {((totalCost / threshold) * 100).toFixed(0)}%
            </span>
          </div>
        </motion.div>
      </div>

      {/* 日消耗趋势 + 模型成本分解 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 14 天趋势 */}
        <motion.div variants={cardVariants} className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#E2E4E9] shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-black text-lg flex items-center gap-2">
              <Activity size={18} className="text-[#C5A059]" /> 14 天消耗趋势
            </h3>
            <span className="flex items-center gap-1 text-xs font-bold text-gray-400">
              今日 <span className={trend === 'up' ? 'text-red-500' : 'text-green-500'}>
                {trend === 'up' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              </span>
              ${todayCost}
            </span>
          </div>
          {/* 简易柱状图 */}
          <div className="flex items-end gap-2 h-40">
            {DAILY_COST.map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(val / Math.max(...DAILY_COST)) * 100}%` }}
                  transition={{ duration: 0.6, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  className={`w-full rounded-t-lg ${
                    i === todayIndex ? 'bg-[#C5A059]' : 'bg-[#E2E4E9] hover:bg-[#C5A059]/50 transition-colors'
                  }`}
                />
                <span className="text-[9px] font-bold text-gray-400">
                  {i % 3 === 0 ? `D${i + 1}` : ''}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 模型成本分解 */}
        <motion.div variants={cardVariants} className="bg-white p-6 rounded-2xl border border-[#E2E4E9] shadow-sm">
          <h3 className="font-black text-lg flex items-center gap-2 mb-5">
            <BarChart3 size={18} className="text-[#C5A059]" /> 模型成本分解
          </h3>
          <div className="space-y-4">
            {BREAKDOWN.map((b) => (
              <div key={b.model}>
                <div className="flex justify-between text-sm font-bold mb-1.5">
                  <span className="text-[#0F172A]">{b.model}</span>
                  <span className="text-[#C5A059]">${b.cost.toLocaleString()}</span>
                </div>
                <div className="w-full h-2 bg-[#F6F7F9] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${b.percentage}%` }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="h-full bg-[#0F172A] rounded-full"
                  />
                </div>
                <span className="text-[10px] text-gray-400 font-medium mt-0.5 block">
                  {b.calls.toLocaleString()} 次调用 · {b.percentage}%
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
