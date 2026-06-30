'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, Download, Copy, CheckCircle2,
  AlertCircle, AlertTriangle, Info, Terminal, X
} from 'lucide-react';

interface LogEntry {
  id: number;
  timestamp: string;
  level: 'INFO' | 'DEBUG' | 'WARN' | 'ERROR';
  traceId: string;
  userId: string;
  message: string;
  detail?: string;
}

const LOGS: LogEntry[] = [
  { id: 1, timestamp: '14:32:05.182', level: 'ERROR', traceId: 'trace_8829', userId: 'usr_01', message: 'DeepSeek-R1 推理超时 — Token 窗口溢出 (32,768/32,768)', detail: 'Stack: reasoning_engine.ts:447 → token_counter.ts:92 → router.ts:203' },
  { id: 2, timestamp: '14:32:02.450', level: 'DEBUG', traceId: 'trace_8829', userId: 'usr_01', message: 'Analyst Agent 调用 DeepSeek-R1，Prompt 长度: 12,480 tokens' },
  { id: 3, timestamp: '14:32:01.002', level: 'INFO', traceId: 'trace_8829', userId: 'usr_01', message: 'Request received — Market Analysis Agent，目标: NVDA' },
  { id: 4, timestamp: '14:31:58.310', level: 'WARN', traceId: 'trace_8830', userId: 'usr_02', message: '风控规则 RE-03C 触发阈值预警 — 当前偏离 4.8% (阈值 5.0%)' },
  { id: 5, timestamp: '14:31:45.120', level: 'INFO', traceId: 'trace_8831', userId: 'usr_03', message: 'TWAP 算法优化完成 — 48 笔子订单已路由至执行层' },
  { id: 6, timestamp: '14:31:30.880', level: 'ERROR', traceId: 'trace_8827', userId: 'usr_04', message: '向量检索超时 — Pinecone 索引 us-east-1 延迟 8.2s', detail: 'HealthCheck: 3/5 节点正常，已触发 failover → eu-west-1' },
  { id: 7, timestamp: '14:31:15.550', level: 'INFO', traceId: 'trace_8826', userId: 'usr_01', message: 'SSL 证书自动续期 — Let\'s Encrypt 验证通过 (exp: 2026-09-28)' },
  { id: 8, timestamp: '14:30:58.210', level: 'WARN', traceId: 'trace_8825', userId: 'system', message: 'GPU 内存使用率达 87%，建议扩容或降级非关键推理任务' },
  { id: 9, timestamp: '14:30:42.000', level: 'DEBUG', traceId: 'trace_8824', userId: 'usr_02', message: 'Embedding 缓存命中率: 94.2% — 缓存 TTL 剩余 18h' },
  { id: 10, timestamp: '14:30:20.340', level: 'INFO', traceId: 'trace_8823', userId: 'system', message: '索引重建完成 — 482,091 chunks，耗时 42s，内存峰值 2.1GB' },
  { id: 11, timestamp: '14:30:05.110', level: 'ERROR', traceId: 'trace_8822', userId: 'usr_08', message: '用户 usr_8A2X 单日请求超限 — 12,000/10,000，触发熔断挂起', detail: 'AccessPolicy: 自动恢复时间 2026-06-30 00:00 UTC' },
  { id: 12, timestamp: '14:29:48.920', level: 'INFO', traceId: 'trace_8821', userId: 'usr_05', message: '新用户注册 — 赵雨桐 (yutong@assetmgmt.com)，角色: Viewer' },
];

const levelConfig = {
  INFO: { icon: Info, bg: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500' },
  DEBUG: { icon: Terminal, bg: 'bg-gray-50 text-gray-600', dot: 'bg-gray-400' },
  WARN: { icon: AlertTriangle, bg: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  ERROR: { icon: AlertCircle, bg: 'bg-red-50 text-red-700', dot: 'bg-red-500' },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0 },
};

export default function LogsPage() {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [copied, setCopied] = useState(false);

  const filtered = LOGS.filter((l) => {
    const matchSearch =
      l.message.includes(search) ||
      l.traceId.includes(search) ||
      l.userId.includes(search);
    const matchLevel = levelFilter === 'all' || l.level === levelFilter;
    return matchSearch && matchLevel;
  });

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const counts = {
    INFO: LOGS.filter((l) => l.level === 'INFO').length,
    DEBUG: LOGS.filter((l) => l.level === 'DEBUG').length,
    WARN: LOGS.filter((l) => l.level === 'WARN').length,
    ERROR: LOGS.filter((l) => l.level === 'ERROR').length,
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-[#0F172A]">系统黑匣子</h2>
          <p className="text-gray-500 font-medium mt-1">全链路日志检索 · TraceID / UserID 秒级定位</p>
        </div>
        <button className="px-4 py-2.5 bg-white border border-[#E2E4E9] rounded-xl text-sm font-bold hover:border-[#C5A059] transition-all flex items-center gap-2">
          <Download size={16} /> 导出日志
        </button>
      </motion.div>

      {/* 搜索 & 过滤 */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索 TraceID、UserID 或日志内容..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E2E4E9] rounded-xl text-sm font-medium font-mono focus:outline-none focus:border-[#C5A059] transition-all"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'ERROR', 'WARN', 'INFO', 'DEBUG'] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(lvl)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all ${
                levelFilter === lvl
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white border border-[#E2E4E9] text-gray-500 hover:border-gray-400'
              }`}
            >
              {lvl === 'all' ? 'ALL' : lvl}
              {lvl !== 'all' && (
                <span className="ml-1 text-[10px] opacity-60">({counts[lvl]})</span>
              )}
            </button>
          ))}
        </div>
      </motion.div>

      {/* 暗底终端日志 */}
      <motion.div variants={itemVariants} className="bg-[#0F172A] rounded-2xl shadow-xl overflow-hidden">
        {/* 终端标题栏 */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#0A0F1A] border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="w-3 h-3 rounded-full bg-green-500" />
            </div>
            <span className="text-xs text-gray-500 font-mono ml-3">sas-admin@control-plane:~$ tail -f /var/log/sas/system.log</span>
          </div>
          <span className="text-[10px] text-gray-600 font-mono">{filtered.length} entries</span>
        </div>

        {/* 日志内容 */}
        <div className="p-4 font-mono text-[13px] leading-relaxed overflow-x-auto max-h-[500px] overflow-y-auto">
          {filtered.map((log) => {
            const cfg = levelConfig[log.level];
            const LevelIcon = cfg.icon;
            return (
              <motion.div
                key={log.id}
                variants={itemVariants}
                onClick={() => setSelectedLog(log)}
                className="flex gap-3 py-1.5 px-2 rounded hover:bg-white/5 cursor-pointer transition-colors group"
              >
                <span className="text-gray-600 shrink-0 text-[11px] mt-0.5">[{log.timestamp}]</span>
                <span className={`shrink-0 flex items-center gap-1 text-[11px] font-bold ${cfg.bg.replace('bg-', 'text-').replace('-50', '-400').replace('-700', '-400')}`}>
                  <LevelIcon size={12} /> {log.level}
                </span>
                <span className="text-gray-500 shrink-0 text-[11px]">{log.traceId}</span>
                <span className="text-gray-300 truncate">{log.message}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); handleCopy(log.message); }}
                  className="shrink-0 opacity-0 group-hover:opacity-100 text-gray-600 hover:text-white transition-all"
                >
                  <Copy size={12} />
                </button>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* 详情抽屉 */}
      <AnimatePresence>
        {selectedLog && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLog(null)}
              className="fixed inset-0 bg-black/30 z-40"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed bottom-0 left-64 right-0 bg-[#0F172A] border-t border-gray-800 shadow-2xl z-50 p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full ${levelConfig[selectedLog.level].dot}`} />
                  <span className="font-mono text-sm font-bold text-white">{selectedLog.traceId}</span>
                  <span className="text-xs text-gray-500">{selectedLog.timestamp}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(JSON.stringify(selectedLog, null, 2))}
                    className="px-3 py-1.5 bg-gray-800 text-gray-300 rounded-lg text-xs font-bold hover:bg-gray-700 transition-all flex items-center gap-1.5"
                  >
                    {copied ? <CheckCircle2 size={12} className="text-green-400" /> : <Copy size={12} />}
                    {copied ? '已复制' : '复制 JSON'}
                  </button>
                  <button
                    onClick={() => setSelectedLog(null)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-gray-800 transition-all"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Message</span>
                  <p className="text-gray-200 font-mono text-sm mt-0.5">{selectedLog.message}</p>
                </div>
                {selectedLog.detail && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Stack Trace</span>
                    <p className="text-gray-400 font-mono text-xs mt-0.5">{selectedLog.detail}</p>
                  </div>
                )}
                <div className="flex gap-6 text-xs text-gray-500 font-mono">
                  <span>User: {selectedLog.userId}</span>
                  <span>Level: {selectedLog.level}</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
