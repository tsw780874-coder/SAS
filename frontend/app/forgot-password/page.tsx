'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';

/** 提交状态枚举 */
type SubmitStatus = 'idle' | 'loading' | 'success' | 'error';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus('loading');
    setErrorMessage('');

    // 模拟 API 请求
    setTimeout(() => {
      // 演示：mock 邮箱未注册 / 网络错误
      // 正常流程走 success
      const isSuccess = true; // 改为 false 可测试 error 状态
      if (isSuccess) {
        setStatus('success');
      } else {
        setStatus('error');
        setErrorMessage('该邮箱未注册 SAS 账户，请检查输入或联系管理员。');
      }
    }, 1800);
  };

  const handleResend = () => {
    setStatus('loading');
    setTimeout(() => setStatus('success'), 1200);
  };

  return (
    <AuthLayout
      title="重置密码"
      subtitle="输入您的注册邮箱，我们将向您发送重置链接。"
      backLabel="返回登录"
      backHref="/login"
    >
      <AnimatePresence mode="wait">
        {status === 'success' ? (
          /* ── 发送成功态 ── */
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
              <h3 className="text-lg font-bold text-sas-text-main mb-1">邮件已发送</h3>
              <p className="text-sm text-sas-text-muted">
                请检查 <span className="font-semibold text-sas-text-main">{email}</span> 的收件箱，
                点击邮件中的链接完成密码重置。
              </p>
            </div>
            <div className="space-y-3">
              <p className="text-xs text-sas-text-muted">未收到邮件？</p>
              <button
                onClick={handleResend}
                className="text-sm font-semibold text-sas-gold hover:underline transition-colors"
              >
                重新发送验证邮件
              </button>
            </div>
          </motion.div>
        ) : (
          /* ── 表单态 (idle / loading / error) ── */
          <motion.form
            key="form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {/* Email 输入 */}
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
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  placeholder="admin@example.com"
                  disabled={status === 'loading'}
                  className="w-full pl-10 pr-4 py-3 bg-sas-bg border border-sas-border rounded-xl text-sm text-sas-text-main placeholder-sas-text-muted/60 focus:outline-none focus:border-sas-gold focus:ring-1 focus:ring-sas-gold transition-all disabled:opacity-50"
                />
              </div>
            </div>

            {/* 错误提示 */}
            <AnimatePresence>
              {status === 'error' && (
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
              disabled={status === 'loading' || !email.trim()}
              className="w-full mt-2 bg-gold-gradient text-white font-bold py-3.5 rounded-xl flex justify-center items-center gap-2 shadow-gold-glow hover:shadow-lg hover:scale-[1.02] transition-all duration-300 disabled:opacity-70 disabled:hover:scale-100"
            >
              {status === 'loading' ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>发送中...</span>
                </>
              ) : (
                <>
                  <span>发送重置链接</span>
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
