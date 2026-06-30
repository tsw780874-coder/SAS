'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Check, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const tiers = [
  {
    name: 'Explorer',
    price: '0',
    period: '/月',
    description: '探索量化投资的基础能力',
    features: ['基础 Agent 访问', '延迟市场数据', '每日 5 次查询', '社区策略模板'],
    cta: '免费开始',
    href: '/register',
  },
  {
    name: 'Professional',
    price: '199',
    period: '/月',
    description: '专业交易者的全栈工具箱',
    features: [
      '全量 Agent 协同',
      '实时金融数据',
      '无限回测次数',
      '优先队列执行',
      'RAG 财报分析',
      'NLP 新闻情绪追踪',
    ],
    cta: '开始试用',
    href: '/register',
    highlight: true,
  },
  {
    name: 'Institutional',
    price: '999',
    period: '/月',
    description: '为机构量身定制的量化基础设施',
    features: [
      '专属策略开发',
      '极速 API 接口',
      '多用户协作席位',
      '风险定制引擎',
      '专属 LLM 节点部署',
      '7x24 运维支持',
    ],
    cta: '联系销售',
    href: '#',
  },
];

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
};

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0F172A] font-sans selection:bg-[#C5A059] selection:text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#FAFAFA]/80 backdrop-blur-xl border-b border-black/5">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[#0F172A] flex items-center justify-center">
              <span className="text-white font-black text-xs">S</span>
            </div>
            <span className="text-base font-bold tracking-tight">
              SAS<span className="text-[#C5A059]">.</span>
            </span>
          </Link>
          <Link
            href="/login"
            className="text-sm font-medium text-[#6B7280] hover:text-[#0F172A] transition-colors"
          >
            登录
          </Link>
        </div>
      </nav>

      {/* Header */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={stagger}
        className="max-w-[1200px] mx-auto px-6 pt-24 pb-16"
      >
        <motion.h1
          variants={fadeIn}
          className="text-[42px] leading-[1.08] lg:text-[52px] font-bold tracking-tight mb-4"
        >
          构建您的
          <span className="text-[#C5A059]"> 智力杠杆</span>
        </motion.h1>
        <motion.p variants={fadeIn} className="text-[17px] text-[#6B7280] leading-relaxed max-w-[480px]">
          从探索者到决策者，选择最匹配您资产规模的量化方案。所有方案均包含 14 天免费试用。
        </motion.p>
      </motion.div>

      {/* Pricing cards */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
        className="max-w-[1200px] mx-auto px-6 pb-24 grid grid-cols-1 md:grid-cols-3 gap-5 items-start"
      >
        {tiers.map((tier) => (
          <motion.div
            key={tier.name}
            variants={fadeIn}
            className={`rounded-2xl border p-8 flex flex-col ${
              tier.highlight
                ? 'bg-[#0F172A] border-[#0F172A] text-white shadow-[0_1px_3px_rgba(0,0,0,0.04),0_16px_40px_rgba(0,0,0,0.12)]'
                : 'bg-white border-[#E8E8EA] shadow-[0_1px_3px_rgba(0,0,0,0.02)]'
            }`}
          >
            {/* Tier name */}
            <div
              className={`text-xs font-semibold uppercase tracking-widest mb-3 ${
                tier.highlight ? 'text-white/50' : 'text-[#9CA3AF]'
              }`}
            >
              {tier.name}
            </div>

            {/* Price */}
            <div className="mb-4">
              <span className={`text-[44px] font-bold tracking-tight ${tier.highlight ? 'text-white' : 'text-[#0F172A]'}`}>
                ${tier.price}
              </span>
              <span className={`text-[15px] ml-1 ${tier.highlight ? 'text-white/40' : 'text-[#9CA3AF]'}`}>
                {tier.period}
              </span>
            </div>

            {/* Description */}
            <p className={`text-[14px] leading-relaxed mb-8 ${tier.highlight ? 'text-white/60' : 'text-[#6B7280]'}`}>
              {tier.description}
            </p>

            {/* Features */}
            <ul className="space-y-3 mb-10 flex-1">
              {tier.features.map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-[14px]">
                  <Check
                    size={15}
                    className={`shrink-0 ${tier.highlight ? 'text-[#C5A059]' : 'text-[#9CA3AF]'}`}
                  />
                  <span className={tier.highlight ? 'text-white/80' : 'text-[#4B5563]'}>{f}</span>
                </li>
              ))}
            </ul>

            {/* CTA */}
            <Link
              href={tier.href}
              className={`inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl text-[14px] font-semibold transition-colors ${
                tier.highlight
                  ? 'bg-[#C5A059] text-white hover:bg-white hover:text-[#0F172A]'
                  : 'bg-[#0F172A] text-white hover:bg-[#C5A059]'
              }`}
            >
              {tier.cta}
              <ArrowRight size={15} />
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Footer */}
      <div className="border-t border-black/5 bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-8 text-center">
          <p className="text-[13px] text-[#9CA3AF]">
            所有方案均支持 14 天无条件退款。如需定制方案，请联系{' '}
            <a href="#" className="text-[#C5A059] font-semibold hover:underline">
              销售团队
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
