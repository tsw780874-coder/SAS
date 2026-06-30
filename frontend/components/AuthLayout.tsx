'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  backLabel?: string;
  backHref?: string;
  children: React.ReactNode;
}

/**
 * AuthLayout - 统一认证页包装器
 *
 * Design principles:
 * - Asymmetric composition: logo top-left, card offset right on desktop
 * - Clean backgrounds: no grid pattern, no radial glow
 * - Restrained rounding: rounded-2xl (16px) not rounded-[32px]
 * - Subtle shadow tinted to background hue, never pure black
 */
export default function AuthLayout({
  title,
  subtitle,
  backLabel = '返回登录',
  backHref = '/login',
  children,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex font-sans selection:bg-[#C5A059] selection:text-white">
      {/* Left panel: brand mark + ambient text (desktop only) */}
      <div className="hidden lg:flex w-[42%] bg-[#0F172A] relative overflow-hidden flex-col justify-between p-12">
        {/* Subtle texture overlay */}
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
            基于大语言模型的多 Agent 架构，融合市场分析、情绪追踪与风险控制的量化基础设施。
          </p>
        </div>

        <div className="relative z-10 text-[10px] text-white/35 font-medium uppercase tracking-widest">
          Neura Nova Quant &copy; 2026
        </div>
      </div>

      {/* Right panel: auth card */}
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

          {/* Card header */}
          <div className="mb-8">
            <h2 className="text-[28px] font-bold text-[#0F172A] tracking-tight leading-tight mb-2">
              {title}
            </h2>
            <p className="text-[15px] text-[#6B7280] leading-relaxed">{subtitle}</p>
          </div>

          {/* Content slot */}
          <div className="bg-white rounded-2xl border border-[#E8E8EA] shadow-[0_1px_3px_rgba(0,0,0,0.03),0_8px_24px_rgba(0,0,0,0.04)] p-8">
            {children}

            {/* Divider + back link */}
            <div className="mt-8 pt-6 border-t border-[#F0F0F2] text-center">
              <Link
                href={backHref}
                className="text-[13px] font-medium text-[#9CA3AF] hover:text-[#C5A059] transition-colors"
              >
                {backLabel}
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
