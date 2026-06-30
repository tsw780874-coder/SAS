'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Lock, Eye, EyeOff, ArrowRight, User, ShieldCheck, AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const { login, register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isLogin) {
        await login(username || email, password);
      } else {
        await register(username, password, email);
      }
      router.push('/app/dashboard');
    } catch (err: any) {
      setError(err.message || '认证失败，请重试');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex font-sans selection:bg-[#C5A059] selection:text-white">
      {/* Left panel: brand (desktop) */}
      <div className="hidden lg:flex w-[42%] bg-[#0F172A] relative overflow-hidden flex-col justify-between p-12">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 30%, rgba(197,160,89,0.4) 0.5px, transparent 0.5px)`,
            backgroundSize: '24px 24px',
          }}
        />
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-[#C5A059] flex items-center justify-center">
              <span className="text-white font-black text-sm">S</span>
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              SAS<span className="text-[#C5A059]">.</span>
            </span>
          </Link>
        </div>
        <div className="relative z-10 space-y-5">
          <p className="text-[26px] font-bold text-white leading-tight tracking-tight">
            智能体协同决策平台
          </p>
          <p className="text-sm text-white/60 leading-relaxed max-w-sm">
            登录您的账户以访问多 Agent 量化分析工作台。
          </p>
        </div>
        <div className="relative z-10 text-[10px] text-white/35 font-medium uppercase tracking-widest">
          Neura Nova Quant &copy; 2026
        </div>
      </div>

      {/* Right panel: form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-16">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[420px]"
        >
          {/* Mobile logo */}
          <div className="lg:hidden mb-10">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0F172A] flex items-center justify-center">
                <span className="text-white font-black text-sm">S</span>
              </div>
              <span className="text-lg font-bold tracking-tight text-[#0F172A]">
                SAS<span className="text-[#C5A059]">.</span>
              </span>
            </Link>
          </div>

          <div className="mb-8">
            <h2 className="text-[28px] font-bold text-[#0F172A] tracking-tight leading-tight mb-2">
              {isLogin ? '欢迎回来' : '创建账户'}
            </h2>
            <p className="text-[15px] text-[#6B7280] leading-relaxed">
              {isLogin ? '请输入凭据以访问智能体协同网络。' : '注册以配置您的专属 LLM 与风控策略。'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E8EA] shadow-[0_1px_3px_rgba(0,0,0,0.03),0_8px_24px_rgba(0,0,0,0.04)] p-8">
            {/* Tab switcher */}
            <div className="flex p-1 bg-[#F5F5F5] rounded-xl mb-8 relative">
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-2 text-[13px] font-semibold rounded-lg z-10 transition-colors ${
                  isLogin ? 'text-[#0F172A] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]' : 'text-[#9CA3AF] hover:text-[#6B7280]'
                }`}
              >
                登录
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-2 text-[13px] font-semibold rounded-lg z-10 transition-colors ${
                  !isLogin ? 'text-[#0F172A] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]' : 'text-[#9CA3AF] hover:text-[#6B7280]'
                }`}
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.form
                key={isLogin ? 'login' : 'register'}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                {/* Register: username */}
                {!isLogin && (
                  <div>
                    <label className="block text-xs font-semibold text-[#4B5563] mb-1.5">
                      用户名 / 机构名称
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9CA3AF]">
                        <User size={17} />
                      </div>
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => { setUsername(e.target.value); setError(''); }}
                        placeholder="输入您的名称"
                        className="w-full pl-10 pr-4 py-2.5 bg-[#F9F9FB] border border-[#E8E8EA] rounded-xl text-[14px] text-[#0F172A] placeholder-[#C4C4CA] focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]/20 transition-all"
                      />
                    </div>
                  </div>
                )}

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-[#4B5563] mb-1.5">邮箱地址</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9CA3AF]">
                      <Mail size={17} />
                    </div>
                    <input
                      type={isLogin ? 'text' : 'email'}
                      required
                      value={isLogin ? username : email}
                      onChange={(e) => { isLogin ? setUsername(e.target.value) : setEmail(e.target.value); setError(''); }}
                      placeholder={isLogin ? '用户名' : 'admin@example.com'}
                      className="w-full pl-10 pr-4 py-2.5 bg-[#F9F9FB] border border-[#E8E8EA] rounded-xl text-[14px] text-[#0F172A] placeholder-[#C4C4CA] focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]/20 transition-all"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-semibold text-[#4B5563]">密码</label>
                    {isLogin && (
                      <Link href="/forgot-password" className="text-xs font-medium text-[#C5A059] hover:underline">
                        忘记密码?
                      </Link>
                    )}
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9CA3AF]">
                      <Lock size={17} />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(''); }}
                      placeholder="········"
                      className="w-full pl-10 pr-10 py-2.5 bg-[#F9F9FB] border border-[#E8E8EA] rounded-xl text-[14px] text-[#0F172A] placeholder-[#C4C4CA] focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]/20 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#9CA3AF] hover:text-[#4B5563] transition-colors"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {/* Register: shield hint */}
                {!isLogin && (
                  <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                    <ShieldCheck size={13} className="text-[#6B7280]" />
                    <span>密码端到端加密保护</span>
                  </div>
                )}

                {/* Error message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
                    >
                      <AlertCircle size={16} className="shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-6 bg-[#0F172A] text-white font-semibold py-3 rounded-xl flex justify-center items-center gap-2 hover:bg-[#C5A059] transition-colors disabled:opacity-60"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      {isLogin ? '登录' : '创建免费账户'}
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </motion.form>
            </AnimatePresence>

            {/* Footer link */}
            <div className="mt-6 pt-5 border-t border-[#F0F0F2] text-center">
              {isLogin ? (
                <p className="text-[13px] text-[#9CA3AF]">
                  还没有账户?{' '}
                  <button onClick={() => setIsLogin(false)} className="font-semibold text-[#0F172A] hover:text-[#C5A059] transition-colors">
                    创建账户
                  </button>
                </p>
              ) : (
                <p className="text-[13px] text-[#9CA3AF]">
                  已有账户?{' '}
                  <button onClick={() => setIsLogin(true)} className="font-semibold text-[#0F172A] hover:text-[#C5A059] transition-colors">
                    登录
                  </button>
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
