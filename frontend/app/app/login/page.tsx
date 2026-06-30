'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Lock, Eye, EyeOff, ArrowRight,
  Cpu, GitFork, Globe, ShieldCheck, User
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // 模拟 JWT 登录/注册
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push('/app/dashboard');
    }, 1500);
  };

  const fadeUpVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
  };

  return (
    <div className="min-h-screen bg-sas-bg flex items-center justify-center p-6 relative overflow-hidden font-sans selection:bg-sas-gold selection:text-white">

      {/* 科技网格背景 */}
      <div className="absolute inset-0 bg-grid-pattern [mask-image:radial-gradient(ellipse_at_center,white,transparent_80%)] pointer-events-none z-0" />

      {/* 动态香槟金环境光晕 */}
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sas-gold/20 rounded-full blur-[100px] pointer-events-none z-0"
      />

      {/* 返回首页 */}
      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-sas-text-main hover:text-sas-gold transition-colors z-20 group">
        <div className="w-8 h-8 rounded-lg bg-gold-gradient flex items-center justify-center shadow-gold-glow">
          <Cpu size={16} className="text-white" />
        </div>
        <span className="font-bold tracking-tight text-xl">SAS<span className="text-sas-gold">.</span></span>
      </Link>

      {/* 居中认证卡片 */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-white/80 backdrop-blur-xl border border-sas-border rounded-3xl shadow-saas-card p-8 relative z-10"
      >
        {/* Tab 切换器 */}
        <div className="flex p-1 bg-sas-bg border border-sas-border rounded-xl mb-8 relative">
          <button
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg z-10 transition-colors ${isLogin ? 'text-sas-text-main' : 'text-sas-text-muted hover:text-sas-text-main'}`}
          >
            登录系统
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg z-10 transition-colors ${!isLogin ? 'text-sas-text-main' : 'text-sas-text-muted hover:text-sas-text-main'}`}
          >
            创建账户
          </button>
          {/* Tab 选中滑块 */}
          <motion.div
            className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-lg shadow-sm border border-sas-border z-0"
            animate={{ left: isLogin ? '4px' : 'calc(50% + 0px)' }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
          />
        </div>

        {/* 表单头部 */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-sas-text-main mb-2">
            {isLogin ? '欢迎回到 SAS 工作台' : '开启智能量化之旅'}
          </h2>
          <p className="text-sm text-sas-text-muted">
            {isLogin ? '请输入您的凭据以访问智能体协同网络。' : '注册以配置您的专属大语言模型与风控策略。'}
          </p>
        </div>

        {/* 动态表单 */}
        <AnimatePresence mode="wait">
          <motion.form
            key={isLogin ? 'login' : 'register'}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {/* 仅注册：用户名 */}
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-sas-text-main mb-1.5 ml-1">用户名 / 机构名称</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sas-text-muted group-focus-within:text-sas-gold transition-colors">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="输入您的名称"
                    className="w-full pl-10 pr-4 py-3 bg-sas-bg border border-sas-border rounded-xl text-sm text-sas-text-main placeholder-sas-text-muted/60 focus:outline-none focus:border-sas-gold focus:ring-1 focus:ring-sas-gold transition-all"
                  />
                </div>
              </div>
            )}

            {/* 邮箱 */}
            <div>
              <label className="block text-xs font-semibold text-sas-text-main mb-1.5 ml-1">邮箱地址</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sas-text-muted group-focus-within:text-sas-gold transition-colors">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  required
                  placeholder="admin@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-sas-bg border border-sas-border rounded-xl text-sm text-sas-text-main placeholder-sas-text-muted/60 focus:outline-none focus:border-sas-gold focus:ring-1 focus:ring-sas-gold transition-all"
                />
              </div>
            </div>

            {/* 密码 */}
            <div>
              <div className="flex justify-between items-center mb-1.5 ml-1 mr-1">
                <label className="block text-xs font-semibold text-sas-text-main">密码</label>
                {isLogin && (
                  <Link href="/forgot-password" className="text-xs font-medium text-sas-gold hover:underline">
                    忘记密码？
                  </Link>
                )}
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sas-text-muted group-focus-within:text-sas-gold transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-3 bg-sas-bg border border-sas-border rounded-xl text-sm text-sas-text-main placeholder-sas-text-muted/60 focus:outline-none focus:border-sas-gold focus:ring-1 focus:ring-sas-gold transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-sas-text-muted hover:text-sas-text-main transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* 注册安全提示 */}
            {!isLogin && (
              <div className="flex items-center gap-2 mt-2 ml-1 text-xs text-sas-text-muted">
                <ShieldCheck size={14} className="text-green-600" />
                <span>我们将对您的密码进行端到端加密保护</span>
              </div>
            )}

            {/* 提交按钮 */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-6 bg-gold-gradient text-white font-bold py-3.5 rounded-xl flex justify-center items-center gap-2 shadow-gold-glow hover:shadow-lg hover:scale-[1.02] transition-all duration-300 disabled:opacity-70 disabled:hover:scale-100"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? '安全登录' : '创建免费账户'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </motion.form>
        </AnimatePresence>

        {/* 分割线 */}
        <div className="flex items-center my-6">
          <div className="flex-grow h-px bg-sas-border"></div>
          <span className="px-3 text-xs text-sas-text-muted font-medium">或通过第三方继续</span>
          <div className="flex-grow h-px bg-sas-border"></div>
        </div>

        {/* OAuth 快捷登录 */}
        <div className="grid grid-cols-2 gap-3">
          <button className="flex items-center justify-center gap-2 py-2.5 border border-sas-border rounded-xl text-sm font-semibold text-sas-text-main hover:bg-sas-bg hover:border-sas-gold/50 transition-colors">
            <Globe size={18} /> Google
          </button>
          <button className="flex items-center justify-center gap-2 py-2.5 border border-sas-border rounded-xl text-sm font-semibold text-sas-text-main hover:bg-sas-bg hover:border-sas-gold/50 transition-colors">
            <GitFork size={18} /> GitHub
          </button>
        </div>

        {/* 底部协议 */}
        <p className="mt-8 text-center text-[11px] text-sas-text-muted leading-relaxed">
          继续操作即表示您同意我们的 <br />
          <Link href="#" className="text-sas-gold hover:underline">服务条款</Link> 与 <Link href="#" className="text-sas-gold hover:underline">隐私政策</Link>
        </p>
      </motion.div>
    </div>
  );
}
