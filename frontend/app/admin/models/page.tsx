'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Power, Settings2, Cpu, Activity, TrendingUp,
  BarChart3, Zap, Gauge, AlertTriangle
} from 'lucide-react';

interface Model {
  name: string;
  provider: string;
  limit: string;
  price: string;
  usage: number; // percentage
  latency: string;
  active: boolean;
  degraded?: boolean;
}

const INITIAL_MODELS: Model[] = [
  { name: 'DeepSeek-V4-Pro', provider: 'DeepSeek', limit: '核心决策', price: 'Planner/Risk', usage: 65, latency: '~500ms', active: true },
  { name: 'DeepSeek-V4-Flash', provider: 'DeepSeek', limit: '快速分类', price: '轻量任务', usage: 40, latency: '~200ms', active: true },
  { name: 'Qwen3.7-Max', provider: 'Alibaba', limit: '深度分析', price: '财报/RAG/长文本', usage: 55, latency: '~800ms', active: true },
  { name: 'Qwen3.7-Plus', provider: 'Alibaba', limit: '中等分析', price: '新闻整合', usage: 35, latency: '~500ms', active: true },
  { name: 'Groq (Llama 3.3)', provider: 'Groq', limit: '超低延迟', price: '实时响应', usage: 25, latency: '~100ms', active: true },
  { name: 'Qwen-Image', provider: 'Alibaba', limit: '图表理解', price: 'K线/图像分析', usage: 5, latency: '~2s', active: true },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export default function ModelsPage() {
  const [models, setModels] = useState<Model[]>(INITIAL_MODELS);

  const toggleActive = (name: string) => {
    setModels((prev) =>
      prev.map((m) => (m.name === name ? { ...m, active: !m.active, usage: !m.active ? 0 : m.usage } : m))
    );
  };

  const activeCount = models.filter((m) => m.active).length;
  const totalReqLimit = models
    .filter((m) => m.active)
    .reduce((sum, m) => sum + parseInt(m.limit), 0);

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8">
      {/* Header */}
      <motion.div variants={cardVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-[#0F172A]">模型控制台</h2>
          <p className="text-gray-500 font-medium mt-1">系统已接入 6 个 LLM 模型 · 多模型路由策略</p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="px-4 py-2 bg-white rounded-xl border border-[#E2E4E9] font-bold flex items-center gap-2">
            <Cpu size={16} className="text-[#C5A059]" />
            {activeCount} / {models.length} 在线
          </div>
          <div className="px-4 py-2 bg-white rounded-xl border border-[#E2E4E9] font-bold flex items-center gap-2">
            <Gauge size={16} className="text-[#C5A059]" />
            {totalReqLimit} req/s 总容量
          </div>
        </div>
      </motion.div>

      {/* 模型卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {models.map((m) => (
          <motion.div
            key={m.name}
            variants={cardVariants}
            className={`bg-white rounded-2xl border shadow-sm p-6 transition-all group relative overflow-hidden ${
              m.active ? 'border-[#E2E4E9] hover:border-[#C5A059] hover:shadow-md' : 'border-gray-200/50 opacity-60'
            }`}
          >
            {/* 头部 */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-black text-lg text-[#0F172A]">{m.name}</h3>
                <span className="text-xs text-gray-400 font-medium">{m.provider}</span>
              </div>
              <button
                onClick={() => toggleActive(m.name)}
                className={`p-2.5 rounded-xl transition-all ${
                  m.active
                    ? 'bg-green-50 text-green-600 hover:bg-green-100'
                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                }`}
              >
                <Power size={18} />
              </button>
            </div>

            {/* 指标行 */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 bg-[#F6F7F9] rounded-xl">
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">系统角色</div>
                <div className="text-sm font-black mt-0.5">{m.limit}</div>
              </div>
              <div className="p-3 bg-[#F6F7F9] rounded-xl">
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">适用场景</div>
                <div className="text-sm font-black mt-0.5 text-[#C5A059]">{m.price}</div>
              </div>
              <div className="p-3 bg-[#F6F7F9] rounded-xl">
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">预估延迟</div>
                <div className="text-sm font-black mt-0.5">{m.latency}</div>
              </div>
              <div className="p-3 bg-[#F6F7F9] rounded-xl">
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">负载估算</div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1.5 bg-[#E2E4E9] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${m.usage}%` }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-[#C5A059]"
                    />
                  </div>
                  <span className="text-xs font-black text-[#C5A059]">{m.usage}%</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
