'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import AuthLayout from '@/components/AuthLayout';

/** Token 校验状态 */
type TokenStatus = 'validating' | 'valid' | 'invalid' | 'expired';
/** 提交状态 */
type SubmitStatus = 'idle' | 'loading' | 'success' | 'error';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [tokenStatus, setTokenStatus] = useState<TokenStatus>('validating');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  // 模拟 token 校验
  useEffect(() => {
    if (!token) {
      setTokenStatus('invalid');
      return;
    }

    setTokenStatus('validating');
    const timer = setTimeout(() => {
      // 演示逻辑：token 以 'expired-' 开头模拟过期
      if (token.startsWith('expired')) {
        setTokenStatus('expired');
      } else if (token.startsWith('bad')) {
        setTokenStatus('invalid');
      } else {
        setTokenStatus('valid');
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [token]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      setSubmitStatus('error');
      setErrorMessage('密码长度不能少于 8 位字符。');
      return;
    }
    if (newPassword !== confirmPassword) {
      setSubmitStatus('error');
      setErrorMessage('两次输入的密码不一致，请检查后重试。');
      return;
    }

    setSubmitStatus('loading');
    setErrorMessage('');

    setTimeout(() => {
      setSubmitStatus('success');
    }, 1500);
  };

  /* ── Token 校验中 ── */
  if (tokenStatus === 'validating') {
    return (
      <AuthLayout
        title="验证重置链接"
        subtitle="正在校验您的密码重置令牌..."
        backLabel="返回登录"
        backHref="/login"
      >
        <div className="flex flex-col items-center py-8 gap-4">
          <div className="w-10 h-10 border-2 border-sas-gold/30 border-t-sas-gold rounded-full animate-spin" />
          <p className="text-sm text-sas-text-muted">令牌校验中，请稍候...</p>
        </div>
      </AuthLayout>
    );
  }

  /* ── Token 无效 ── */
  if (tokenStatus === 'invalid') {
    return (
      <AuthLayout
        title="链接无效"
        subtitle="该重置链接无效或已被使用。"
        backLabel="重新发送重置邮件"
        backHref="/forgot-password"
      >
        <div className="flex flex-col items-center py-6 gap-4">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
            <AlertCircle size={36} className="text-red-600" />
          </div>
          <p className="text-sm text-sas-text-muted text-center">
            您的密码重置链接无效，请重新发起密码重置请求。
          </p>
        </div>
      </AuthLayout>
    );
  }

  /* ── Token 过期 ── */
  if (tokenStatus === 'expired') {
    return (
      <AuthLayout
        title="链接已过期"
        subtitle="该重置链接已超过有效期（24 小时）。"
        backLabel="重新发送重置邮件"
        backHref="/forgot-password"
      >
        <div className="flex flex-col items-center py-6 gap-4">
          <div className="w-16 h-16 rounded-full bg-yellow-50 flex items-center justify-center">
            <AlertCircle size={36} className="text-yellow-600" />
          </div>
          <p className="text-sm text-sas-text-muted text-center">
            出于安全考虑，密码重置链接在 24 小时后自动失效。请重新发起请求。
          </p>
        </div>
      </AuthLayout>
    );
  }

  /* ── Token 有效：展示重置表单 ── */
  return (
    <AuthLayout
      title="设置新密码"
      subtitle="请为您的 SAS 账户设置新的登录密码。"
      backLabel="返回登录"
      backHref="/login"
    >
      <AnimatePresence mode="wait">
        {submitStatus === 'success' ? (
          /* ── 重置成功态 ── */
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-center space-y-6"
          >
            <div className="mx-auto w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
              <CheckCircle2 size={36} className="text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-sas-text-main mb-1">密码重置成功</h3>
              <p className="text-sm text-sas-text-muted">
                您的新密码已生效，请使用新密码登录 SAS 工作台。
              </p>
            </div>
            <a
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gold-gradient text-white font-bold rounded-xl shadow-gold-glow hover:scale-[1.02] transition-transform"
            >
              前往登录 <ArrowRight size={18} />
            </a>
          </motion.div>
        ) : (
          /* ── 密码输入表单 ── */
          <motion.form
            key="form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {/* 新密码 */}
            <div>
              <label className="block text-xs font-semibold text-sas-text-main mb-1.5 ml-1">
                新密码
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sas-text-muted group-focus-within:text-sas-gold transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (submitStatus === 'error') setSubmitStatus('idle');
                  }}
                  placeholder="至少 8 位字符"
                  minLength={8}
                  disabled={submitStatus === 'loading'}
                  className="w-full pl-10 pr-10 py-3 bg-sas-bg border border-sas-border rounded-xl text-sm text-sas-text-main placeholder-sas-text-muted/60 focus:outline-none focus:border-sas-gold focus:ring-1 focus:ring-sas-gold transition-all disabled:opacity-50"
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

            {/* 确认密码 */}
            <div>
              <label className="block text-xs font-semibold text-sas-text-main mb-1.5 ml-1">
                确认密码
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sas-text-muted group-focus-within:text-sas-gold transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (submitStatus === 'error') setSubmitStatus('idle');
                  }}
                  placeholder="再次输入新密码"
                  disabled={submitStatus === 'loading'}
                  className="w-full pl-10 pr-10 py-3 bg-sas-bg border border-sas-border rounded-xl text-sm text-sas-text-main placeholder-sas-text-muted/60 focus:outline-none focus:border-sas-gold focus:ring-1 focus:ring-sas-gold transition-all disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-sas-text-muted hover:text-sas-text-main transition-colors"
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* 密码强度提示 */}
            <div className="flex items-center gap-2 ml-1 text-xs text-sas-text-muted">
              <ShieldCheck size={14} className="text-green-600" />
              <span>建议使用大小写字母、数字与特殊字符的组合</span>
            </div>

            {/* 错误提示 */}
            <AnimatePresence>
              {submitStatus === 'error' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
                >
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 提交按钮 */}
            <button
              type="submit"
              disabled={submitStatus === 'loading' || !newPassword.trim() || !confirmPassword.trim()}
              className="w-full mt-4 bg-gold-gradient text-white font-bold py-3.5 rounded-xl flex justify-center items-center gap-2 shadow-gold-glow hover:shadow-lg hover:scale-[1.02] transition-all duration-300 disabled:opacity-70 disabled:hover:scale-100"
            >
              {submitStatus === 'loading' ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>重置中...</span>
                </>
              ) : (
                <>
                  <span>重置密码</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
}

/* ── 外层页面：Suspense 包裹（Next.js 16 useSearchParams 要求） ── */
export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <AuthLayout
          title="载入中..."
          subtitle="正在加载页面..."
          backLabel="返回登录"
          backHref="/login"
        >
          <div className="flex flex-col items-center py-8 gap-4">
            <div className="w-10 h-10 border-2 border-sas-gold/30 border-t-sas-gold rounded-full animate-spin" />
          </div>
        </AuthLayout>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
