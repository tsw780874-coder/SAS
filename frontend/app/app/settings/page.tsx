'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Key, Database, Cpu, Globe, RefreshCw,
  Eye, EyeOff, Save, RotateCcw, CheckCircle2,
  Server, HardDrive, ChevronRight
} from 'lucide-react';
import Link from 'next/link';

/* ── 类型 ── */

interface ApiKeyEntry {
  id: string;
  label: string;
  prefix: string;
  value: string;
  masked: boolean;
}

interface ModelRoute {
  id: string;
  name: string;
  status: 'active' | 'standby' | 'disabled';
  weight: number;
}

/* ── 初始数据 ── */

const INITIAL_API_KEYS: ApiKeyEntry[] = [
  { id: 'openai', label: 'OPENAI_API_KEY', prefix: 'sk-', value: 'ProjX9kLm2N7A92pQwRt', masked: true },
  { id: 'binance', label: 'BINANCE_API_KEY', prefix: 'bnc-', value: 'A3fG8kL1mP2sZ7xY4wQ9', masked: true },
  { id: 'polygon', label: 'POLYGON_IO_KEY', prefix: 'pol-', value: 'D5hJ8nR2tW6yB1kM4pL7', masked: true },
  { id: 'alpaca', label: 'ALPACA_TRADING_KEY', prefix: 'alp-', value: 'X2cV7bN9mQ3wE5rT8yU1', masked: true },
];

const INITIAL_MODELS: ModelRoute[] = [
  { id: 'deepseek', name: 'DeepSeek-R1', status: 'active', weight: 40 },
  { id: 'gemini', name: 'Gemini-Pro-1.5', status: 'active', weight: 35 },
  { id: 'groq', name: 'Groq-Llama3-70B', status: 'standby', weight: 25 },
];

const DATA_SOURCES = [
  { id: 'websocket', label: '实时行情 WebSocket', desc: '低延迟 Level-2 数据推送', checked: true },
  { id: 'earnings', label: '历史财报聚合', desc: 'SEC EDGAR + 交易所公告', checked: true },
  { id: 'newsfeed', label: '新闻舆情 NLP 管道', desc: 'Bloomberg + Reuters 实时解析', checked: true },
  { id: 'social', label: '社交媒体情绪采集', desc: 'X/Reddit 金融板块情绪指数', checked: false },
];

/* ── 组件 ── */

export default function SystemSettingsPage() {
  const [apiKeys, setApiKeys] = useState<ApiKeyEntry[]>(INITIAL_API_KEYS);
  const [models, setModels] = useState<ModelRoute[]>(INITIAL_MODELS);
  const [sources, setSources] = useState(DATA_SOURCES);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggleKeyMask = (id: string) => {
    setApiKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, masked: !k.masked } : k))
    );
  };

  const toggleSource = (id: string) => {
    setSources((prev) =>
      prev.map((s) => (s.id === id ? { ...s, checked: !s.checked } : s))
    );
    setSaved(false);
  };

  const updateModelWeight = (id: string, delta: number) => {
    setModels((prev) => {
      const updated = prev.map((m) =>
        m.id === id ? { ...m, weight: Math.max(0, Math.min(100, m.weight + delta)) } : m
      );
      return updated;
    });
    setSaved(false);
  };

  const cycleModelStatus = (id: string) => {
    setModels((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const next: ModelRoute['status'][] = ['active', 'standby', 'disabled'];
        const idx = next.indexOf(m.status);
        return { ...m, status: next[(idx + 1) % next.length] };
      })
    );
    setSaved(false);
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }, 1200);
  };

  const handleReset = () => {
    setApiKeys(INITIAL_API_KEYS);
    setModels(INITIAL_MODELS);
    setSources(DATA_SOURCES);
    setSaved(false);
  };

  const statusBadge = (status: ModelRoute['status']) => {
    const map = {
      active: 'bg-green-100 text-green-700 border-green-200',
      standby: 'bg-amber-100 text-amber-700 border-amber-200',
      disabled: 'bg-gray-100 text-gray-400 border-gray-200',
    };
    const label = { active: 'Active', standby: 'Standby', disabled: 'Disabled' };
    return (
      <span
        className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider border ${map[status]}`}
      >
        {label[status]}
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

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#0F172A] font-sans p-6 md:p-10 relative selection:bg-[#C5A059] selection:text-white">
      {/* 背景网格 */}
      <div className="absolute inset-0 bg-grid-pattern [mask-image:linear-gradient(to_bottom,white,transparent)] pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* ── Header ── */}
        <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-2">
              系统全局配置
            </h1>
            <p className="text-lg text-gray-500 font-medium">
              配置量化引擎核心参数、外部数据源连接及模型路由策略
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/app/dashboard"
              className="px-5 py-2.5 bg-white border border-[#E2E4E9] rounded-xl text-sm font-bold shadow-sm hover:border-[#C5A059] hover:text-[#C5A059] transition-all"
            >
              返回工作台
            </Link>
          </div>
        </header>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          {/* ═══ 1. API 密钥管理 ═══ */}
          <motion.section
            variants={cardVariants}
            className="bg-white p-8 rounded-3xl border border-[#E2E4E9] shadow-saas-card"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 flex items-center justify-center">
                <Key size={20} className="text-[#C5A059]" />
              </div>
              <h2 className="text-xl font-black">API 授权池</h2>
            </div>

            <div className="space-y-3">
              {apiKeys.map((key) => (
                <div
                  key={key.id}
                  className="flex items-center justify-between p-4 bg-[#F6F7F9] rounded-xl font-mono text-sm group hover:bg-[#EEF0F3] transition-colors"
                >
                  <span className="text-xs font-bold text-gray-500">{key.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#0F172A] tracking-tight">
                      {key.masked
                        ? `${key.prefix}${'*'.repeat(16)}`
                        : `${key.prefix}${key.value}`}
                    </span>
                    <button
                      onClick={() => toggleKeyMask(key.id)}
                      className="p-1 rounded-lg hover:bg-white text-gray-400 hover:text-[#C5A059] transition-colors"
                    >
                      {key.masked ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button className="mt-4 w-full py-2.5 border border-dashed border-[#E2E4E9] rounded-xl text-sm font-bold text-gray-400 hover:border-[#C5A059] hover:text-[#C5A059] transition-all">
              + 添加 API 密钥
            </button>
          </motion.section>

          {/* ═══ 2. 数据流节点 ═══ */}
          <motion.section
            variants={cardVariants}
            className="bg-white p-8 rounded-3xl border border-[#E2E4E9] shadow-saas-card"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 flex items-center justify-center">
                <Database size={20} className="text-[#C5A059]" />
              </div>
              <h2 className="text-xl font-black">数据流节点</h2>
            </div>

            <div className="space-y-3">
              {sources.map((source) => (
                <label
                  key={source.id}
                  className={`flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all border ${
                    source.checked
                      ? 'bg-[#F6F7F9] border-[#E2E4E9]'
                      : 'bg-white border-[#E2E4E9]/50 opacity-60 hover:opacity-100'
                  }`}
                >
                  <div>
                    <span className="font-bold text-sm block">{source.label}</span>
                    <span className="text-xs text-gray-400 font-medium">{source.desc}</span>
                  </div>
                  <div
                    onClick={() => toggleSource(source.id)}
                    className={`relative w-12 h-7 rounded-full transition-colors duration-300 cursor-pointer ${
                      source.checked ? 'bg-[#C5A059]' : 'bg-gray-300'
                    }`}
                  >
                    <motion.div
                      className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      animate={{ left: source.checked ? '26px' : '4px' }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </div>
                </label>
              ))}
            </div>
          </motion.section>

          {/* ═══ 3. 模型推理路由 (全宽) ═══ */}
          <motion.section
            variants={cardVariants}
            className="lg:col-span-2 bg-white p-8 rounded-3xl border border-[#E2E4E9] shadow-saas-card"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 flex items-center justify-center">
                <Cpu size={20} className="text-[#C5A059]" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-black">模型推理路由 (Multi-LLM Router)</h2>
                <p className="text-xs text-gray-400 font-medium mt-0.5">
                  权重总和 100%，系统按权重比例分发推理请求
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {models.map((model) => (
                <div
                  key={model.id}
                  className={`p-6 rounded-2xl border transition-all ${
                    model.status === 'active'
                      ? 'bg-[#F6F7F9] border-[#E2E4E9]'
                      : model.status === 'standby'
                      ? 'bg-white border-amber-200/50'
                      : 'bg-white border-gray-200/50 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-black text-lg">{model.name}</div>
                    {statusBadge(model.status)}
                  </div>

                  {/* 权重显示 */}
                  <div className="mt-4 mb-2">
                    <div className="flex justify-between text-xs font-bold text-gray-400 mb-1.5">
                      <span>路由权重</span>
                      <span className="text-[#0F172A]">{model.weight}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#E2E4E9] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${model.weight}%` }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        className={`h-full rounded-full ${
                          model.status === 'active'
                            ? 'bg-[#C5A059]'
                            : model.status === 'standby'
                            ? 'bg-amber-400'
                            : 'bg-gray-300'
                        }`}
                      />
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => updateModelWeight(model.id, -5)}
                      disabled={model.weight <= 0}
                      className="flex-1 py-2 bg-white rounded-lg border border-[#E2E4E9] font-bold text-xs hover:border-[#C5A059] transition-all disabled:opacity-40"
                    >
                      -5%
                    </button>
                    <button
                      onClick={() => updateModelWeight(model.id, 5)}
                      disabled={model.weight >= 100}
                      className="flex-1 py-2 bg-white rounded-lg border border-[#E2E4E9] font-bold text-xs hover:border-[#C5A059] transition-all disabled:opacity-40"
                    >
                      +5%
                    </button>
                    <button
                      onClick={() => cycleModelStatus(model.id)}
                      className="flex-1 py-2 bg-white rounded-lg border border-[#E2E4E9] font-bold text-xs hover:border-[#C5A059] transition-all"
                    >
                      状态
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>

          {/* ═══ 4. 系统维护 ═══ */}
          <motion.section
            variants={cardVariants}
            className="bg-white p-8 rounded-3xl border border-[#E2E4E9] shadow-saas-card"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 flex items-center justify-center">
                <Server size={20} className="text-[#C5A059]" />
              </div>
              <h2 className="text-xl font-black">缓存与存储</h2>
            </div>

            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-bold text-sm block">向量索引缓存</span>
                  <span className="text-xs text-gray-400">Embedding 缓存 TTL</span>
                </div>
                <select className="px-4 py-2 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-bold focus:outline-none focus:border-[#C5A059]">
                  <option>24 小时</option>
                  <option>7 天</option>
                  <option>30 天</option>
                </select>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <span className="font-bold text-sm block">回测结果存储</span>
                  <span className="text-xs text-gray-400">历史回测数据保留</span>
                </div>
                <select className="px-4 py-2 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-bold focus:outline-none focus:border-[#C5A059]">
                  <option>90 天</option>
                  <option>180 天</option>
                  <option>永久保留</option>
                </select>
              </div>

              <button className="w-full py-3 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors flex items-center justify-center gap-2">
                <RefreshCw size={16} />
                清除所有缓存数据
              </button>
            </div>
          </motion.section>

          {/* ═══ 5. 全局参数 ═══ */}
          <motion.section
            variants={cardVariants}
            className="bg-white p-8 rounded-3xl border border-[#E2E4E9] shadow-saas-card"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 flex items-center justify-center">
                <Globe size={20} className="text-[#C5A059]" />
              </div>
              <h2 className="text-xl font-black">全局参数</h2>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">
                  默认交易时区
                </label>
                <select className="w-full px-4 py-3 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-bold focus:outline-none focus:border-[#C5A059]">
                  <option>US/Eastern (EST/EDT)</option>
                  <option>Asia/Shanghai (CST)</option>
                  <option>Europe/London (GMT/BST)</option>
                  <option>Asia/Tokyo (JST)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">
                  最大并发 Agent 数
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="1"
                    max="32"
                    defaultValue="8"
                    className="flex-1 accent-[#C5A059]"
                  />
                  <span className="w-10 text-center font-black text-lg">8</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">
                  风控熔断阈值
                </label>
                <div className="relative">
                  <input
                    type="number"
                    defaultValue={5.0}
                    step={0.5}
                    className="w-full px-4 py-3 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-bold focus:outline-none focus:border-red-400 transition-all"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                    % 回撤
                  </span>
                </div>
              </div>
            </div>
          </motion.section>
        </motion.div>

        {/* ── 底部操作栏 ── */}
        <div className="mt-10 flex items-center justify-between">
          <button
            onClick={handleReset}
            className="px-6 py-3 border border-[#E2E4E9] bg-white rounded-xl text-sm font-bold text-gray-500 hover:text-[#0F172A] hover:border-gray-400 transition-all flex items-center gap-2"
          >
            <RotateCcw size={16} />
            恢复默认
          </button>

          <div className="flex items-center gap-3">
            <AnimatePresence>
              {saved && (
                <motion.span
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex items-center gap-1.5 text-sm font-bold text-green-600"
                >
                  <CheckCircle2 size={16} />
                  配置已保存
                </motion.span>
              )}
            </AnimatePresence>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-8 py-3 bg-[#0F172A] text-white rounded-xl text-sm font-bold hover:bg-[#C5A059] transition-all flex items-center gap-2 shadow-lg hover:shadow-xl disabled:opacity-70"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  保存中...
                </>
              ) : (
                <>
                  <Save size={16} />
                  保存配置
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
