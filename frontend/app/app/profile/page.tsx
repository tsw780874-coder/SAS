'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User, Bell, Lock, Shield, CreditCard, ChevronRight,
  Cpu, Zap, Eye, EyeOff,
} from 'lucide-react';
import Link from 'next/link';

const menuItems = [
  { id: 'profile', icon: User, label: '个人信息' },
  { id: 'security', icon: Lock, label: '安全与认证' },
  { id: 'notifications', icon: Bell, label: '通知偏好' },
  { id: 'billing', icon: CreditCard, label: '订阅与账单' },
];

export default function ProfileSettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="min-h-screen bg-sas-bg text-sas-text-main font-sans selection:bg-sas-gold selection:text-white">
      <div className="absolute inset-0 bg-grid-pattern [mask-image:linear-gradient(to_bottom,white,transparent)] pointer-events-none z-0 fixed" />

      <div className="max-w-6xl mx-auto p-6 md:p-12 relative z-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-3 mb-8">
          <Link href="/app/dashboard" className="text-sm font-medium text-sas-text-muted hover:text-sas-gold transition-colors">
            工作台
          </Link>
          <ChevronRight size={14} className="text-sas-border" />
          <span className="text-sm font-bold text-sas-text-main">账户设置</span>
        </div>

        <header className="mb-12">
          <h1 className="text-5xl font-black tracking-tight mb-2">账户设置</h1>
          <p className="text-sas-text-muted font-medium">管理您的身份、安全策略与量化订阅方案。</p>
        </header>

        <div className="grid grid-cols-12 gap-12">
          {/* 左侧导航栏 */}
          <aside className="col-span-12 md:col-span-3 space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between p-4 rounded-xl font-bold transition-all text-sm ${
                  activeTab === item.id
                    ? 'bg-white shadow-saas-card border border-sas-border text-sas-text-main'
                    : 'text-sas-text-muted hover:bg-white/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon size={18} />
                  {item.label}
                </div>
                <ChevronRight size={16} />
              </button>
            ))}

            {/* API 密钥卡片 */}
            <div className="mt-6 p-5 bg-sas-text-main text-white rounded-2xl">
              <div className="flex items-center gap-2 mb-3">
                <Cpu size={16} className="text-sas-gold" />
                <span className="text-xs font-bold uppercase tracking-widest">API 访问</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                管理您的 SAS Agent API 密钥与 Webhook 端点。
              </p>
              <button className="mt-4 w-full py-2.5 bg-sas-gold text-white text-xs font-bold rounded-xl hover:bg-sas-gold-light transition-colors">
                管理 API Keys
              </button>
            </div>
          </aside>

          {/* 右侧设置主体 */}
          <main className="col-span-12 md:col-span-9">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white p-10 rounded-3xl border border-sas-border shadow-saas-card"
            >
              {activeTab === 'profile' && (
                <section>
                  <h2 className="text-2xl font-black mb-8 flex items-center gap-2">
                    <User className="text-sas-gold" size={24} /> 个人基本资料
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-sas-text-muted uppercase tracking-widest">全名</label>
                      <input
                        type="text"
                        defaultValue="Alex Rivera"
                        className="w-full p-4 bg-sas-bg rounded-xl border border-sas-border font-bold text-sm focus:outline-none focus:border-sas-gold focus:ring-1 focus:ring-sas-gold transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-sas-text-muted uppercase tracking-widest">联系邮箱</label>
                      <input
                        type="email"
                        defaultValue="alex@quant.capital"
                        className="w-full p-4 bg-sas-bg rounded-xl border border-sas-border font-bold text-sm focus:outline-none focus:border-sas-gold focus:ring-1 focus:ring-sas-gold transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-sas-text-muted uppercase tracking-widest">机构名称</label>
                      <input
                        type="text"
                        defaultValue="Quantum Alpha Capital"
                        className="w-full p-4 bg-sas-bg rounded-xl border border-sas-border font-bold text-sm focus:outline-none focus:border-sas-gold focus:ring-1 focus:ring-sas-gold transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-sas-text-muted uppercase tracking-widest">职位</label>
                      <input
                        type="text"
                        defaultValue="Quantitative Analyst"
                        className="w-full p-4 bg-sas-bg rounded-xl border border-sas-border font-bold text-sm focus:outline-none focus:border-sas-gold focus:ring-1 focus:ring-sas-gold transition-all"
                      />
                    </div>
                  </div>

                  <div className="mt-10 pt-8 border-t border-sas-border">
                    <button className="px-8 py-4 bg-sas-text-main text-white font-bold rounded-xl hover:bg-sas-gold transition-all text-sm">
                      保存更改
                    </button>
                  </div>
                </section>
              )}

              {activeTab === 'security' && (
                <section>
                  <h2 className="text-2xl font-black mb-8 flex items-center gap-2">
                    <Shield className="text-sas-gold" size={24} /> 安全与认证
                  </h2>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-sas-text-muted uppercase tracking-widest">当前密码</label>
                      <div className="relative">
                        <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sas-text-muted" />
                        <input type="password" placeholder="••••••••" className="w-full pl-10 pr-4 py-3.5 bg-sas-bg rounded-xl border border-sas-border font-bold text-sm focus:outline-none focus:border-sas-gold transition-all" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-sas-text-muted uppercase tracking-widest">新密码</label>
                      <div className="relative">
                        <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sas-text-muted" />
                        <input type="password" placeholder="至少 8 位字符" className="w-full pl-10 pr-4 py-3.5 bg-sas-bg rounded-xl border border-sas-border font-bold text-sm focus:outline-none focus:border-sas-gold transition-all" />
                      </div>
                    </div>
                    <div className="pt-4">
                      <button className="px-8 py-4 bg-sas-text-main text-white font-bold rounded-xl hover:bg-sas-gold transition-all text-sm">
                        更新密码
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {activeTab === 'notifications' && (
                <section>
                  <h2 className="text-2xl font-black mb-8 flex items-center gap-2">
                    <Bell className="text-sas-gold" size={24} /> 通知偏好
                  </h2>
                  <div className="space-y-6">
                    {[
                      { label: '风控熔断警报', desc: '当策略触发止损或熔断时即时通知', enabled: true },
                      { label: 'AI 决策信号', desc: 'Analyst Agent 生成买入/卖出建议时', enabled: true },
                      { label: '市场异动提醒', desc: '标的波动超出设定阈值时', enabled: false },
                      { label: '系统更新公告', desc: '模型版本升级与维护通知', enabled: true },
                      { label: '每周量化报告', desc: '资产组合周度分析摘要', enabled: false },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center justify-between py-4 border-b border-sas-border">
                        <div>
                          <h4 className="font-bold text-sm text-sas-text-main">{item.label}</h4>
                          <p className="text-xs text-sas-text-muted mt-0.5">{item.desc}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" defaultChecked={item.enabled} className="sr-only peer" />
                          <div className="w-11 h-6 bg-sas-border rounded-full peer-checked:bg-sas-gold transition-colors peer-focus:ring-2 peer-focus:ring-sas-gold/20 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-transform peer-checked:after:translate-x-5" />
                        </label>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {activeTab === 'billing' && (
                <section>
                  <h2 className="text-2xl font-black mb-8 flex items-center gap-2">
                    <CreditCard className="text-sas-gold" size={24} /> 订阅与账单
                  </h2>
                  <div className="bg-sas-text-main text-white rounded-2xl p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-black text-lg">Professional Plan</h3>
                        <p className="text-gray-400 text-sm">$199/mo · 下次扣款 2026/07/15</p>
                      </div>
                      <Zap size={24} className="text-sas-gold" />
                    </div>
                    <div className="flex gap-3">
                      <button className="px-5 py-2.5 bg-sas-gold text-white text-sm font-bold rounded-xl hover:bg-sas-gold-light transition-colors">
                        升级方案
                      </button>
                      <button className="px-5 py-2.5 bg-white/10 text-white text-sm font-bold rounded-xl hover:bg-white/20 transition-colors">
                        取消订阅
                      </button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {[
                      { date: '2026/06/15', amount: '$199.00', status: '已支付' },
                      { date: '2026/05/15', amount: '$199.00', status: '已支付' },
                      { date: '2026/04/15', amount: '$199.00', status: '已支付' },
                    ].map((inv) => (
                      <div key={inv.date} className="flex justify-between items-center py-3 px-4 bg-sas-bg rounded-xl">
                        <span className="text-sm font-bold text-sas-text-main">{inv.date}</span>
                        <span className="text-sm font-mono font-bold text-sas-text-main">{inv.amount}</span>
                        <span className="text-xs font-bold text-green-600">{inv.status}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}
