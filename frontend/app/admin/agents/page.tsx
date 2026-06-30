'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitBranch, ChevronRight, ChevronDown, AlertCircle,
  CheckCircle2, Clock, Zap, Bot, Search, Filter
} from 'lucide-react';

interface TraceStep {
  id: string;
  agent: string;
  action: string;
  status: 'ok' | 'fail' | 'running';
  duration: string;
  detail?: string;
}

interface AgentTrace {
  id: string;
  name: string;
  user: string;
  started: string;
  status: 'success' | 'failed' | 'running';
  duration: string;
  steps: TraceStep[];
}

const TRACES: AgentTrace[] = [
  {
    id: 'trace_8829',
    name: 'Market Analysis Agent',
    user: '陈思远',
    started: '14:32:01',
    status: 'failed',
    duration: '3.2s',
    steps: [
      { id: 's1', agent: 'Planner', action: '任务分解 — 分析 NVDA 财报情绪', status: 'ok', duration: '120ms' },
      { id: 's2', agent: 'Researcher', action: '向量检索 — 提取 42 条相关研报 Chunk', status: 'ok', duration: '850ms' },
      { id: 's3', agent: 'Analyst', action: 'LLM 推理 — 多空因子权重计算', status: 'fail', duration: '2.1s', detail: 'DeepSeek-R1 推理超时，Token 窗口溢出' },
      { id: 's4', agent: 'Executor', action: '信号生成 — 未执行', status: 'running', duration: '—' },
    ],
  },
  {
    id: 'trace_8830',
    name: 'Risk Assessment Agent',
    user: '李沐阳',
    started: '14:30:15',
    status: 'success',
    duration: '1.8s',
    steps: [
      { id: 's1', agent: 'Planner', action: '风控规则加载 — 12 条活跃规则', status: 'ok', duration: '90ms' },
      { id: 's2', agent: 'Analyst', action: '组合敞口计算 — VaR 95%: $42,500', status: 'ok', duration: '620ms' },
      { id: 's3', agent: 'Executor', action: '风控信号下发 — 通过', status: 'ok', duration: '340ms' },
    ],
  },
  {
    id: 'trace_8831',
    name: 'Portfolio Rebalance Agent',
    user: '王若溪',
    started: '14:28:42',
    status: 'success',
    duration: '4.1s',
    steps: [
      { id: 's1', agent: 'Planner', action: '再平衡计划生成 — 目标权重偏离 3.2%', status: 'ok', duration: '200ms' },
      { id: 's2', agent: 'Researcher', action: '流动性分析 — 12 标的', status: 'ok', duration: '1.2s' },
      { id: 's3', agent: 'Analyst', action: 'TWAP 算法优化 — 降低市场冲击', status: 'ok', duration: '1.8s' },
      { id: 's4', agent: 'Executor', action: '订单拆分 — 48 笔子订单排队中', status: 'ok', duration: '900ms' },
    ],
  },
  {
    id: 'trace_8828',
    name: 'Sentiment Scanner Agent',
    user: '张昊天',
    started: '14:25:10',
    status: 'success',
    duration: '0.9s',
    steps: [
      { id: 's1', agent: 'Scanner', action: '舆情抓取 — 1,240 篇新闻', status: 'ok', duration: '450ms' },
      { id: 's2', agent: 'Analyst', action: 'NLP 情绪评分 — Bullish 0.72', status: 'ok', duration: '380ms' },
    ],
  },
];

const statusIcon = (status: AgentTrace['status']) => {
  switch (status) {
    case 'success': return <CheckCircle2 size={16} className="text-green-500" />;
    case 'failed': return <AlertCircle size={16} className="text-red-500" />;
    case 'running': return <Clock size={16} className="text-blue-500 animate-pulse" />;
  }
};

const stepStatusDot = (status: TraceStep['status']) => {
  const map = {
    ok: 'bg-green-500',
    fail: 'bg-red-500',
    running: 'bg-gray-300',
  };
  return <span className={`w-2 h-2 rounded-full ${map[status]} shrink-0`} />;
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
};

export default function AgentsPage() {
  const [expandedTrace, setExpandedTrace] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = TRACES.filter((t) => {
    const matchSearch = t.name.includes(search) || t.id.includes(search) || t.user.includes(search);
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-[#0F172A]">Agent 执行链路监控</h2>
          <p className="text-gray-500 font-medium mt-1">Trace-Tree 可视化 · 实时推理步骤诊断</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-xl border border-[#E2E4E9] text-xs font-bold">
          <Bot size={14} className="text-[#C5A059]" />
          {TRACES.length} Traces · 刷新间隔 5s
        </div>
      </motion.div>

      {/* 搜索 & 过滤 */}
      <motion.div variants={itemVariants} className="flex gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索 Trace ID、Agent 名称或用户..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E2E4E9] rounded-xl text-sm font-medium focus:outline-none focus:border-[#C5A059] transition-all"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 bg-white border border-[#E2E4E9] rounded-xl text-sm font-bold focus:outline-none focus:border-[#C5A059]"
        >
          <option value="all">全部状态</option>
          <option value="success">Success</option>
          <option value="failed">Failed</option>
          <option value="running">Running</option>
        </select>
      </motion.div>

      {/* Trace 列表 */}
      <div className="space-y-3">
        {filtered.map((trace) => (
          <motion.div
            key={trace.id}
            variants={itemVariants}
            className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all ${
              expandedTrace === trace.id ? 'border-[#C5A059]' : 'border-[#E2E4E9] hover:border-[#C5A059]/50'
            }`}
          >
            {/* Trace 主行 */}
            <button
              onClick={() => setExpandedTrace(expandedTrace === trace.id ? null : trace.id)}
              className="w-full flex items-center gap-4 p-5 text-left hover:bg-[#F6F7F9]/50 transition-colors"
            >
              <div className="p-3 bg-[#0F172A] text-white rounded-xl shrink-0">
                <GitBranch size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-black text-[#0F172A]">{trace.name}</p>
                  {statusIcon(trace.status)}
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-400 font-medium">
                  <span className="font-mono">{trace.id}</span>
                  <span>·</span>
                  <span>{trace.user}</span>
                  <span>·</span>
                  <span>{trace.started}</span>
                  <span>·</span>
                  <span>{trace.duration}</span>
                </div>
              </div>
              <motion.div
                animate={{ rotate: expandedTrace === trace.id ? 90 : 0 }}
                transition={{ duration: 0.2 }}
                className="text-gray-400"
              >
                <ChevronRight size={20} />
              </motion.div>
            </button>

            {/* 展开的步骤树 */}
            <AnimatePresence>
              {expandedTrace === trace.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-[#E2E4E9] bg-[#F6F7F9]/50 px-5 py-4">
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                      Reasoning Path
                    </div>
                    <div className="space-y-2">
                      {trace.steps.map((step, i) => (
                        <div
                          key={step.id}
                          className={`flex items-start gap-3 p-3 rounded-xl ${
                            step.status === 'fail' ? 'bg-red-50 border border-red-200' : 'bg-white border border-[#E2E4E9]'
                          }`}
                        >
                          {/* 树形连接线 */}
                          <div className="flex flex-col items-center shrink-0 pt-1">
                            {stepStatusDot(step.status)}
                            {i < trace.steps.length - 1 && (
                              <div className="w-px h-full min-h-[16px] bg-[#E2E4E9] my-0.5" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-xs font-black text-[#C5A059] uppercase">{step.agent}</span>
                              <span className="text-xs text-gray-400 font-mono">{step.duration}</span>
                            </div>
                            <p className={`text-sm font-bold ${step.status === 'fail' ? 'text-red-600' : 'text-[#0F172A]'}`}>
                              {step.action}
                            </p>
                            {step.detail && (
                              <p className="text-xs text-red-500 font-medium mt-1 bg-red-50 px-2 py-1 rounded-lg inline-block">
                                {step.detail}
                              </p>
                            )}
                          </div>
                          <div className="shrink-0">
                            {step.status === 'ok' && <CheckCircle2 size={14} className="text-green-500" />}
                            {step.status === 'fail' && <AlertCircle size={14} className="text-red-500" />}
                            {step.status === 'running' && (
                              <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
