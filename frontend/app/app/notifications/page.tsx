'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell, AlertTriangle, ShieldCheck, Zap, Info,
  Filter, ChevronRight, CheckCheck, ExternalLink,
} from 'lucide-react';
import Link from 'next/link';

type NotificationType = 'all' | 'critical' | 'system' | 'market';

interface Notification {
  id: number;
  type: 'critical' | 'system' | 'market';
  title: string;
  time: string;
  desc: string;
  read: boolean;
}

const notifications: Notification[] = [
  {
    id: 1,
    type: 'critical',
    title: '风控熔断预警 — TSLA 触发止损',
    time: '14:32:01',
    desc: '策略 Alpha-09 在 TSLA 标的触发了 5% 回撤熔断，已自动平仓。请检查持仓配置并重新评估风险参数。',
    read: false,
  },
  {
    id: 2,
    type: 'critical',
    title: 'NVDA 仓位集中度超标',
    time: '12:15:40',
    desc: 'NVDA 在组合中占比已达 33.9%，超出预设上限 30%。建议分散配置以降低个股风险。',
    read: true,
  },
  {
    id: 3,
    type: 'system',
    title: 'Agent 节点更新完成',
    time: '10:00:00',
    desc: 'DeepSeek-R1 模型节点已升级至 v2.4，推理逻辑优化 15%。Planner Agent 现已支持多模态输入。',
    read: true,
  },
  {
    id: 4,
    type: 'system',
    title: 'API 密钥即将过期',
    time: '08:45:00',
    desc: '您的 Gemini-Flash API 密钥将在 7 天后过期。请前往设置页面更新凭证以避免服务中断。',
    read: false,
  },
  {
    id: 5,
    type: 'market',
    title: '市场异动提醒 — NVDA 财报发布',
    time: '09:15:00',
    desc: 'NVDA 将于今日盘后发布财报，期权市场隐含波动率超出历史均值 20%。Analyst Agent 已生成预判分析。',
    read: false,
  },
  {
    id: 6,
    type: 'market',
    title: 'BTC ETF 资金流入创纪录',
    time: '07:30:00',
    desc: '昨日 BTC 现货 ETF 净流入 4.2 亿美元，为近 30 个交易日最高。加密资产情绪指数升至 92。',
    read: true,
  },
];

const typeConfig = {
  critical: {
    icon: AlertTriangle,
    bg: 'bg-red-50',
    color: 'text-red-600',
    label: '风控熔断',
    badge: 'bg-red-100 text-red-700',
  },
  system: {
    icon: ShieldCheck,
    bg: 'bg-blue-50',
    color: 'text-blue-600',
    label: '系统推送',
    badge: 'bg-blue-100 text-blue-700',
  },
  market: {
    icon: Zap,
    bg: 'bg-sas-gold/10',
    color: 'text-sas-gold',
    label: '市场异动',
    badge: 'bg-sas-gold/10 text-sas-gold',
  },
};

const filterTabs: { id: NotificationType; label: string; count?: number }[] = [
  { id: 'all', label: '全部', count: notifications.length },
  { id: 'critical', label: '风控熔断', count: notifications.filter((n) => n.type === 'critical').length },
  { id: 'system', label: '系统推送', count: notifications.filter((n) => n.type === 'system').length },
  { id: 'market', label: '市场异动', count: notifications.filter((n) => n.type === 'market').length },
];

export default function NotificationsPage() {
  const [filter, setFilter] = useState<NotificationType>('all');

  const filtered = filter === 'all' ? notifications : notifications.filter((n) => n.type === filter);

  return (
    <div className="min-h-screen bg-sas-bg text-sas-text-main font-sans selection:bg-sas-gold selection:text-white">
      <div className="absolute inset-0 bg-grid-pattern [mask-image:linear-gradient(to_bottom,white,transparent)] pointer-events-none z-0 fixed" />

      <div className="max-w-4xl mx-auto p-6 md:p-12 relative z-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-3 mb-8">
          <Link href="/app/dashboard" className="text-sm font-medium text-sas-text-muted hover:text-sas-gold transition-colors">
            工作台
          </Link>
          <ChevronRight size={14} className="text-sas-border" />
          <span className="text-sm font-bold text-sas-text-main">事件流中心</span>
        </div>

        <header className="mb-10 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-5xl font-black tracking-tight mb-3">事件流中心</h1>
            <p className="text-sas-text-muted font-medium">实时监控您的策略 Agent 与市场脉搏。</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-sas-border rounded-xl text-sm font-bold text-sas-text-muted hover:text-sas-text-main hover:border-sas-gold transition-all">
            <CheckCheck size={16} /> 全部标为已读
          </button>
        </header>

        {/* 筛选 Tab */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                filter === tab.id
                  ? 'bg-sas-text-main text-white shadow-md'
                  : 'bg-white text-sas-text-muted border border-sas-border hover:border-sas-gold hover:text-sas-text-main'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  filter === tab.id ? 'bg-white/20 text-white' : 'bg-sas-bg text-sas-text-muted'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* 消息时间轴 */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-sas-border">
              <Bell size={32} className="mx-auto text-sas-border mb-4" />
              <p className="text-sas-text-muted font-medium">暂无此类通知</p>
            </div>
          ) : (
            filtered.map((n, idx) => {
              const config = typeConfig[n.type];
              const Icon = config.icon;
              return (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`bg-white p-6 rounded-2xl border transition-all group cursor-pointer hover:shadow-saas-card-hover ${
                    !n.read
                      ? 'border-sas-gold/40 bg-sas-gold/[0.02]'
                      : 'border-sas-border'
                  } hover:border-sas-gold/60`}
                >
                  <div className="flex items-start gap-5">
                    {/* 类型图标 */}
                    <div className={`mt-0.5 p-3 rounded-xl shrink-0 ${config.bg} ${config.color}`}>
                      <Icon size={20} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-4 mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-black text-sas-text-main">
                            {!n.read && (
                              <span className="inline-block w-2 h-2 rounded-full bg-sas-gold mr-2 animate-pulse" />
                            )}
                            {n.title}
                          </h3>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${config.badge}`}>
                            {config.label}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-sas-text-muted font-bold shrink-0">{n.time}</span>
                      </div>
                      <p className="text-sm text-sas-text-muted leading-relaxed">{n.desc}</p>

                      {/* Action hover */}
                      <div className="mt-3 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        {n.type === 'critical' && (
                          <Link href="/app/risk" className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1">
                            查看风控规则 <ExternalLink size={12} />
                          </Link>
                        )}
                        {n.type === 'market' && (
                          <Link href="/app/stock/NVDA" className="text-xs font-bold text-sas-gold hover:underline flex items-center gap-1">
                            查看标的详情 <ExternalLink size={12} />
                          </Link>
                        )}
                        {n.type === 'system' && (
                          <Link href="/app/profile" className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
                            前往设置 <ExternalLink size={12} />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
