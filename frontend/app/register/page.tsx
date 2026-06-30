'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Mail, Lock, Eye, EyeOff, ArrowRight,
  User, ShieldCheck, GitFork, Globe
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthLayout from '@/components/AuthLayout';

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push('/app/dashboard');
    }, 1500);
  };

  return (
    <AuthLayout
      title="开启智能量化之旅"
      subtitle="注册以配置您的专属大语言模型与风控策略。"
      backLabel="返回登录"
      backHref="/login"
    >
      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {/* 用户名 / 机构名称 */}
        <div>
          <label className="block text-xs font-semibold text-sas-text-main mb-1.5 ml-1">
            用户名 / 机构名称
          </label>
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

        {/* 邮箱 */}
        <div>
          <label className="block text-xs font-semibold text-sas-text-main mb-1.5 ml-1">
            邮箱地址
          </label>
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
          <label className="block text-xs font-semibold text-sas-text-main mb-1.5 ml-1">
            密码
          </label>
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

        {/* 安全提示 */}
        <div className="flex items-center gap-2 mt-2 ml-1 text-xs text-sas-text-muted">
          <ShieldCheck size={14} className="text-green-600" />
          <span>我们将对您的密码进行端到端加密保护</span>
        </div>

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
              创建免费账户
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </motion.form>

      {/* 分割线 */}
      <div className="flex items-center my-6">
        <div className="flex-grow h-px bg-sas-border"></div>
        <span className="px-3 text-xs text-sas-text-muted font-medium">或通过第三方继续</span>
        <div className="flex-grow h-px bg-sas-border"></div>
      </div>

      {/* OAuth 快捷注册 */}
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
        <Link href="#" className="text-sas-gold hover:underline">服务条款</Link> 与{' '}
        <Link href="#" className="text-sas-gold hover:underline">隐私政策</Link>
      </p>
    </AuthLayout>
  );
}
