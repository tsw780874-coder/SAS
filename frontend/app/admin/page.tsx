'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Cpu, Bot, Database, TrendingUp, TrendingDown,
  Activity, Zap, Clock, AlertTriangle, DollarSign,
  CheckCircle2, Layers,
} from 'lucide-react';
import Link from 'next/link';
import { adminApi, type AdminDashboard } from '@/lib/api';

/* ── 默认骨架值 ── */

const EMPTY_DASH: AdminDashboard = {
  users: { total: 0, admins: 0, regular: 0 },
  rag: { total_chunks: 0, embedding_model: '', embedding_dim: 0 },
  models: { available: 0, list: [] },
  system: { timestamp: '' },
};

/* ── 快捷入口 ── */

const QUICK_LINKS = [
  { label: '用户管理', path: '/admin/users', icon: Users, desc: '角色与权限分配' },
  { label: '模型控制台', path: '/admin/models', icon: Cpu, desc: '负载均衡与权重' },
  { label: 'Agent 监控', path: '/admin/agents', icon: Bot, desc: 'Trace-Tree 链路' },
  { label: 'RAG 管理', path: '/admin/rag', icon: Database, desc: '向量库健康度' },
  { label: '安全管理', path: '/admin/security', icon: AlertTriangle, desc: '审计与熔断' },
  { label: '成本分析', path: '/admin/cost', icon: DollarSign, desc: 'Token 消耗追踪' },
  { label: '系统日志', path: '/admin/logs', icon: Clock, desc: '实时日志流' },
];

/* ── 动画 ── */

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
};

export default function AdminDashboardPage() {
  const [dash, setDash] = useState<AdminDashboard>(EMPTY_DASH);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    adminApi.dashboard()
      .then(r => { setDash(r.data); setLoaded(true); })
      .catch(() => setLoaded(true));
  }, []);

  const metrics = [
    {
      label: '注册用户',
      value: loaded ? dash.users.total.toLocaleString() : '--',
      change: dash.users.admins > 0 ? `${dash.users.admins} 管理员` : '',
      up: true,
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'RAG 知识块',
      value: loaded ? dash.rag.total_chunks.toLocaleString() : '--',
      change: dash.rag.embedding_model || '已索引',
      up: true,
      icon: Database,
      color: 'text-[#C5A059]',
      bg: 'bg-[#C5A059]/10',
    },
    {
      label: '可用模型',
      value: loaded ? dash.models.available.toString() : '--',
      change: dash.models.list.slice(0, 2).join(', ') + (dash.models.list.length > 2 ? '...' : ''),
      up: true,
      icon: Cpu,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
    {
      label: '系统状态',
      value: loaded ? '在线' : '--',
      change: dash.system.timestamp ? new Date(dash.system.timestamp).toLocaleTimeString() : '',
      up: true,
      icon: Activity,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
  ];

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible">
      {/* 标题 */}
      <motion.div variants={itemVariants} className="mb-10">
        <h1 className="text-4xl font-black tracking-tight text-[#0F172A] mb-2">管理总览</h1>
        <p className="text-gray-500 font-medium">
          {loaded
            ? 'SAS 量化系统 — 实时运行状态'
            : '加载系统状态中...'}
        </p>
      </motion.div>

      {/* 指标卡片行 */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {metrics.map((m) => (
          <div key={m.label} className="bg-white p-6 rounded-2xl border border-[#E2E4E9] shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${m.bg} flex items-center justify-center`}>
                <m.icon size={20} className={m.color} />
              </div>
              <span className="flex items-center gap-0.5 text-xs font-medium text-gray-400">
                {m.change}
              </span>
            </div>
            <div className="text-3xl font-black text-[#0F172A]">{m.value}</div>
            <div className="text-xs text-gray-400 font-medium mt-1">{m.label}</div>
          </div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 快捷入口 */}
        <motion.div variants={itemVariants} className="bg-white p-6 rounded-2xl border border-[#E2E4E9] shadow-sm">
          <h2 className="text-lg font-black mb-5 flex items-center gap-2">
            <Zap size={18} className="text-[#C5A059]" /> 快捷管理入口
          </h2>
          <div className="space-y-1">
            {QUICK_LINKS.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F6F7F9] transition-all group"
              >
                <link.icon size={18} className="text-gray-400 group-hover:text-[#C5A059] transition-colors" />
                <div>
                  <div className="text-sm font-bold text-[#0F172A]">{link.label}</div>
                  <div className="text-xs text-gray-400">{link.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* 系统状态详情 */}
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-4">
          {/* RAG 状态 */}
          <div className="bg-white p-6 rounded-2xl border border-[#E2E4E9] shadow-sm">
            <h2 className="text-lg font-black mb-4 flex items-center gap-2">
              <Layers size={18} className="text-[#C5A059]" /> 知识库状态
            </h2>
            {dash.rag.total_chunks > 0 ? (
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-black text-[#0F172A]">{dash.rag.total_chunks}</div>
                  <div className="text-xs text-gray-400">向量块</div>
                </div>
                <div>
                  <div className="text-sm font-black text-[#0F172A]">{dash.rag.embedding_model}</div>
                  <div className="text-xs text-gray-400">Embedding 模型</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-[#0F172A]">{dash.rag.embedding_dim}</div>
                  <div className="text-xs text-gray-400">向量维度</div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <AlertTriangle size={16} className="text-amber-500" />
                知识库为空，请通过 RAG 管理导入文档
              </div>
            )}
          </div>

          {/* 模型清单 */}
          <div className="bg-white p-6 rounded-2xl border border-[#E2E4E9] shadow-sm">
            <h2 className="text-lg font-black mb-4 flex items-center gap-2">
              <Cpu size={18} className="text-[#C5A059]" /> 可用模型 ({dash.models.available})
            </h2>
            <div className="flex flex-wrap gap-2">
              {dash.models.list.map(m => (
                <span key={m} className="px-3 py-1.5 bg-[#F6F7F9] rounded-lg text-xs font-bold text-[#0F172A] border border-[#E2E4E9]">
                  {m}
                </span>
              ))}
            </div>
          </div>

          {/* 用户概览 */}
          <div className="bg-white p-6 rounded-2xl border border-[#E2E4E9] shadow-sm">
            <h2 className="text-lg font-black mb-4 flex items-center gap-2">
              <Users size={18} className="text-[#C5A059]" /> 用户概览
            </h2>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-black text-[#0F172A]">{dash.users.total}</div>
                <div className="text-xs text-gray-400">总用户</div>
              </div>
              <div>
                <div className="text-2xl font-black text-[#C5A059]">{dash.users.admins}</div>
                <div className="text-xs text-gray-400">管理员</div>
              </div>
              <div>
                <div className="text-2xl font-black text-[#0F172A]">{dash.users.regular}</div>
                <div className="text-xs text-gray-400">普通用户</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
