'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield, ShieldAlert, ShieldCheck, Lock, Key,
  AlertTriangle, CheckCircle2, Eye, EyeOff, RefreshCw,
  UserX, Globe, Fingerprint
} from 'lucide-react';

interface SecurityEvent {
  id: number;
  time: string;
  type: 'login_failed' | 'api_key_rotated' | 'rbac_modified' | '2fa_enabled' | 'ip_blocked';
  user: string;
  ip: string;
  detail: string;
}

const EVENTS: SecurityEvent[] = [
  { id: 1, time: '14:35:22', type: 'login_failed', user: '—', ip: '103.45.187.22', detail: '连续 5 次登录失败，IP 已自动封禁 30 分钟' },
  { id: 2, time: '12:10:05', type: 'api_key_rotated', user: '陈思远', ip: '10.0.1.42', detail: 'OPENAI_API_KEY 已轮换，旧密钥立即失效' },
  { id: 3, time: '09:45:18', type: '2fa_enabled', user: '李沐阳', ip: '10.0.2.18', detail: 'TOTP 双因素认证已开启' },
  { id: 4, time: '昨日 18:22', type: 'rbac_modified', user: 'Super Admin', ip: '10.0.1.1', detail: '用户 张昊天 角色从 Analyst 变更为 Viewer' },
  { id: 5, time: '昨日 08:15', type: 'ip_blocked', user: '—', ip: '58.218.204.35', detail: '恶意扫描端口 — 永久封禁' },
];

const typeBadge = (type: SecurityEvent['type']) => {
  const map = {
    login_failed: 'bg-red-100 text-red-700',
    api_key_rotated: 'bg-blue-100 text-blue-700',
    rbac_modified: 'bg-amber-100 text-amber-700',
    '2fa_enabled': 'bg-green-100 text-green-700',
    ip_blocked: 'bg-red-100 text-red-700',
  };
  const label = {
    login_failed: '登录失败',
    api_key_rotated: '密钥轮换',
    rbac_modified: '权限变更',
    '2fa_enabled': '2FA 开启',
    ip_blocked: 'IP 封禁',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${map[type]}`}>
      {label[type]}
    </span>
  );
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export default function SecurityPage() {
  const [showKeys, setShowKeys] = useState(false);

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8">
      {/* Header */}
      <motion.div variants={cardVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-[#0F172A]">系统安全</h2>
          <p className="text-gray-500 font-medium mt-1">RBAC 权限管理 · 密钥轮换 · 安全审计日志</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-xl text-xs font-bold text-green-700">
          <ShieldCheck size={14} />
          安全评分: A+
        </div>
      </motion.div>

      {/* 安全状态面板 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { icon: Lock, label: 'TLS 1.3', status: '已启用', color: 'text-green-600', bg: 'bg-green-50' },
          { icon: Fingerprint, label: '2FA 强制', status: '已开启', color: 'text-green-600', bg: 'bg-green-50' },
          { icon: Key, label: '密钥轮换', status: '距到期 72 天', color: 'text-[#C5A059]', bg: 'bg-[#C5A059]/10' },
          { icon: ShieldAlert, label: '威胁拦截', status: '本周: 47 次', color: 'text-red-600', bg: 'bg-red-50' },
        ].map((item) => (
          <motion.div
            key={item.label}
            variants={cardVariants}
            className="bg-white p-6 rounded-2xl border border-[#E2E4E9] shadow-sm"
          >
            <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center mb-3`}>
              <item.icon size={20} className={item.color} />
            </div>
            <div className="text-xs text-gray-400 uppercase tracking-widest font-bold">{item.label}</div>
            <div className={`text-lg font-black mt-1 ${item.color}`}>{item.status}</div>
          </motion.div>
        ))}
      </div>

      {/* 密钥管理 + RBAC 策略 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 密钥管理 */}
        <motion.div variants={cardVariants} className="bg-white p-6 rounded-2xl border border-[#E2E4E9] shadow-sm">
          <h3 className="font-black text-lg flex items-center gap-2 mb-5">
            <Key size={18} className="text-[#C5A059]" /> API 密钥清单
          </h3>
          <div className="space-y-2">
            {[
              { key: 'DEEPSEEK_API_KEY', val: 'sk-d66a3e3c...0ec0', lastRotated: '2026-06-30' },
              { key: 'GROQ_API_KEY', val: 'gsk_PEjFc2W...eqUI', lastRotated: '2026-06-30' },
              { key: 'QWEN_API_KEY', val: 'sk-ws-H.RXMD...p-Eo', lastRotated: '2026-06-30' },
            ].map((k) => (
              <div key={k.key} className="flex items-center justify-between p-3 bg-[#F6F7F9] rounded-xl font-mono text-sm">
                <div>
                  <span className="text-xs font-bold text-gray-500 block">{k.key}</span>
                  <span className="font-bold text-[#0F172A] text-xs">
                    {showKeys ? k.val : k.val.slice(0, 6) + '•'.repeat(20)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-400">{k.lastRotated}</span>
                  <button
                    onClick={() => setShowKeys(!showKeys)}
                    className="p-1.5 rounded-lg hover:bg-white text-gray-400 hover:text-[#C5A059] transition-colors"
                  >
                    {showKeys ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button className="mt-4 w-full py-2.5 border border-dashed border-[#E2E4E9] rounded-xl text-sm font-bold text-gray-400 hover:border-[#C5A059] hover:text-[#C5A059] transition-all flex items-center justify-center gap-2">
            <RefreshCw size={14} /> 批量轮换所有密钥
          </button>
        </motion.div>

        {/* RBAC 策略 */}
        <motion.div variants={cardVariants} className="bg-white p-6 rounded-2xl border border-[#E2E4E9] shadow-sm">
          <h3 className="font-black text-lg flex items-center gap-2 mb-5">
            <Globe size={18} className="text-[#C5A059]" /> IP 访问控制
          </h3>
          <div className="space-y-3">
            {[
              { range: '10.0.0.0/8', label: '内网管理段', status: 'allow', desc: '完全访问权限' },
              { range: '192.168.1.0/24', label: 'VPN 接入段', status: 'allow', desc: 'App 路由访问' },
              { range: '103.45.187.22/32', label: '可疑 IP', status: 'block', desc: '暴力破解 — 封禁至 15:05' },
              { range: '58.218.204.35/32', label: '恶意扫描', status: 'block', desc: '端口扫描 — 永久封禁' },
            ].map((rule) => (
              <div key={rule.range} className="flex items-center justify-between p-3 rounded-xl bg-[#F6F7F9]">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono text-sm font-bold text-[#0F172A]">{rule.range}</span>
                    {rule.status === 'block' ? (
                      <UserX size={14} className="text-red-500" />
                    ) : (
                      <CheckCircle2 size={14} className="text-green-500" />
                    )}
                  </div>
                  <span className="text-xs text-gray-400">{rule.desc}</span>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${
                  rule.status === 'allow' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {rule.status === 'allow' ? '允许' : '拒绝'}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* 安全审计日志 */}
      <motion.div variants={cardVariants} className="bg-white rounded-2xl border border-[#E2E4E9] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#E2E4E9] flex items-center justify-between">
          <h3 className="font-black text-lg flex items-center gap-2">
            <Shield size={18} className="text-[#C5A059]" /> 安全审计日志
          </h3>
          <span className="text-xs text-gray-400 font-bold">最近 5 条</span>
        </div>
        <div className="divide-y divide-[#E2E4E9]">
          {EVENTS.map((evt) => (
            <div key={evt.id} className="flex items-start gap-4 p-4 hover:bg-[#F6F7F9]/50 transition-colors">
              <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                evt.type === 'login_failed' || evt.type === 'ip_blocked' ? 'bg-red-500' : 'bg-green-500'
              }`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  {typeBadge(evt.type)}
                  <span className="text-xs text-gray-400 font-mono">{evt.time}</span>
                </div>
                <p className="text-sm font-bold text-[#0F172A]">{evt.detail}</p>
                <div className="flex items-center gap-3 mt-1 text-[10px] text-gray-400 font-mono">
                  <span>User: {evt.user}</span>
                  <span>IP: {evt.ip}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
