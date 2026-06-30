'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

/* ── Animation variants ── */

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const } },
};

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

/* ── Components ── */

function LabelLine({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-4 mb-4">
      <span className="block w-20 h-px bg-[#C5A059]/40" />
      <span className="text-[13px] font-medium text-[#6B7280] tracking-wide">{label}</span>
    </div>
  );
}

function BackgroundLines() {
  return (
    <div className="absolute inset-0 flex justify-evenly pointer-events-none z-0">
      {Array.from({ length: 6 }).map((_, i) => (
        <span key={i} className="block w-px h-full bg-[#C5A059]/[0.06]" />
      ))}
    </div>
  );
}

/* ── Page ── */

export default function HomePage() {
  return (
    <div className="bg-[#0F172A] text-white font-sans selection:bg-[#C5A059] selection:text-[#0F172A]">
      {/* ═══════ Navigation ═══════ */}
      <nav className="sticky top-0 z-50 bg-[#0F172A]/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <span className="text-2xl font-[family-name:var(--font-parisienne)] text-white">
              SAS
            </span>
          </Link>
          <div className="flex items-center gap-8">
            <a href="#features" className="text-[13px] font-medium text-white/60 hover:text-white transition-colors flex items-center gap-1.5 group">
              功能
              <ArrowRight size={12} className="text-[#C5A059] rotate-[315deg] opacity-0 group-hover:opacity-100 transition-all" />
            </a>
            <a href="#stats" className="text-[13px] font-medium text-white/60 hover:text-white transition-colors flex items-center gap-1.5 group">
              数据
              <ArrowRight size={12} className="text-[#C5A059] rotate-[315deg] opacity-0 group-hover:opacity-100 transition-all" />
            </a>
            <Link
              href="/login"
              className="text-[13px] font-medium text-white/60 hover:text-white transition-colors"
            >
              登录
            </Link>
            <Link
              href="/register"
              className="text-[13px] font-semibold bg-white text-[#0F172A] px-4 py-2 rounded-lg hover:bg-[#C5A059] hover:text-white transition-colors"
            >
              开始使用
            </Link>
          </div>
        </div>
      </nav>

      {/* ═══════ Hero ═══════ */}
      <section className="relative overflow-hidden">
        <BackgroundLines />

        <div className="max-w-[1200px] mx-auto px-6 pt-28 pb-36 lg:pt-40 lg:pb-48 relative z-10">
          <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-[860px]">
            {/* Meta info */}
            <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-x-6 gap-y-2 mb-12 text-[13px] text-white/40 font-medium">
              <span>SAS (Spark-Agent-Synergy) — 星火智能体协同决策系统</span>
              <span className="hidden sm:inline w-1 h-1 rounded-full bg-white/20" />
              <span className="whitespace-nowrap">v2.0</span>
            </motion.div>

            {/* Hero headline — 建筑感大标题 */}
            <motion.div variants={fadeUp} className="mb-8">
              <h1 className="text-[56px] leading-[0.95] lg:text-[80px] font-serif font-bold tracking-tight text-white">
                AI赋能投资
              </h1>
              <h1 className="text-[56px] leading-[0.95] lg:text-[80px] font-serif font-bold tracking-tight text-[#C5A059]">
                重塑量化决策
              </h1>
            </motion.div>

            {/* Subtext + CTA */}
            <motion.div variants={fadeUp} className="max-w-[520px]">
              <p className="text-[16px] text-white/50 leading-relaxed mb-10">
                基于大语言模型的多 Agent 架构，在一个自动化平台中无缝融合市场分析、情绪追踪与风险控制。
              </p>

              <div className="flex items-center gap-5">
                {/* 主 CTA — 液态玻璃按钮 */}
                <Link
                  href="/register"
                  className="relative isolate inline-flex items-center gap-2.5 px-6 py-3 rounded-full font-semibold text-[15px] text-white transition-all duration-500 group"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.18), rgba(255,255,255,0.04)), rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(20px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.25), 0 0 0 1px rgba(255,255,255,0.02), 0 4px 16px rgba(0,0,0,0.2)',
                  }}
                >
                  立即开始
                  <ArrowRight size={16} className="opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </Link>

                {/* 次级 CTA — 液态玻璃 */}
                <Link
                  href="/pricing"
                  className="relative isolate inline-flex items-center gap-2 px-5 py-3 rounded-full font-medium text-[14px] text-white/70 hover:text-white transition-all duration-500"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    backdropFilter: 'blur(16px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  查看方案
                </Link>
              </div>
            </motion.div>
          </motion.div>

          {/* Hero visual: abstract quant terminal ASCII-style */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 1 }}
            className="absolute right-0 top-1/2 -translate-y-1/2 hidden lg:block w-[420px]"
          >
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 font-mono text-[11px] leading-relaxed">
              <div className="text-white/20 mb-3">
                <span className="text-[#C5A059]">planner</span>@sas:~$ dispatch --task analyze
              </div>
              <div className="text-white/15 space-y-1">
                <div>[14:32:01] Routing to Analyst Agent...</div>
                <div>[14:32:02] <span className="text-green-400/60">NVDA</span> earnings sentiment: <span className="text-[#C5A059]/60">0.94</span></div>
                <div>[14:32:03] Risk check: <span className="text-green-400/60">PASS</span> (drawdown {`<`} 5%)</div>
                <div>[14:32:04] Position size: <span className="text-white/30">2,400 shares</span></div>
                <div className="mt-2 pt-2 border-t border-white/[0.04]">
                  <span className="text-white/20">Sharpe: 2.14 | MaxDD: -4.2% | Win Rate: 62.4%</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════ About / Features ═══════ */}
      <section id="features" className="bg-[#FAFAFA] text-[#0F172A] py-32 lg:py-40">
        <div className="max-w-[1200px] mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={stagger}
          >
            <motion.div variants={fadeUp}>
              <LabelLine label="核心能力" />
              <h2 className="text-[40px] lg:text-[56px] font-serif font-bold tracking-tight leading-[1.05] mb-20">
                为量化时代
                <br />
                <span className="text-[#C5A059]">而生。</span>
              </h2>
            </motion.div>

            {/* Feature blocks — alternating layout */}
            <div className="space-y-24">
              {/* Planner */}
              <div className="lg:grid lg:grid-cols-2 gap-16 items-center">
                <motion.div variants={fadeUp}>
                  <div className="text-[12px] font-semibold text-[#C5A059] uppercase tracking-widest mb-4">01 / 认知引擎</div>
                  <h3 className="text-[28px] font-bold tracking-tight mb-4">规划智能体 Planner</h3>
                  <p className="text-[15px] text-[#6B7280] leading-relaxed max-w-[420px]">
                    多模型路由智能拆解复杂交易目标，将任务动态分配给最优专业智能体执行链。
                  </p>
                </motion.div>
                <motion.div variants={fadeUp} className="mt-8 lg:mt-0">
                  <div className="bg-[#0F172A] rounded-2xl p-6 font-mono text-[13px] leading-relaxed text-[#A0AEC0]">
                    <div className="flex gap-2 mb-4 pb-3 border-b border-white/10">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" /><span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" /><span className="w-2.5 h-2.5 rounded-full bg-[#28CA41]" />
                    </div>
                    <span className="text-[#9B7ED8]">const</span> <span className="text-[#63B3ED]">strategy</span> = <span className="text-[#9B7ED8]">await</span> Router.dispatch(&#123;<br/>
                    <span className="ml-4">goal: <span className="text-[#68D391]">"Maximize Alpha"</span>,</span><br/>
                    <span className="ml-4">models: [<span className="text-[#68D391]">"DeepSeek-R1"</span>, <span className="text-[#68D391]">"Gemini-Pro"</span>]</span><br/>
                    &#125;);
                  </div>
                </motion.div>
              </div>

              {/* Risk — full-width dark */}
              <motion.div variants={fadeUp} className="bg-[#0F172A] text-white rounded-2xl p-10 lg:p-16 lg:grid lg:grid-cols-[1fr_auto] gap-12 items-center">
                <div>
                  <div className="text-[12px] font-semibold text-[#C5A059] uppercase tracking-widest mb-4">02 / 风控中枢</div>
                  <h3 className="text-[28px] font-bold tracking-tight mb-4">动态风控引擎 Risk</h3>
                  <p className="text-[15px] text-white/60 leading-relaxed max-w-[420px]">
                    毫秒级规则引擎拦截异常信号，严格执行仓位管理与动态止损，确保每笔交易在可控风险边界内执行。
                  </p>
                </div>
                <div className="mt-8 lg:mt-0 flex gap-4">
                  <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-6 w-44">
                    <div className="text-[10px] text-white/30 uppercase tracking-widest font-semibold mb-2">风险评分</div>
                    <div className="text-3xl font-bold text-[#C5A059]">92</div>
                    <div className="text-xs text-white/20 mt-1">安全区间</div>
                  </div>
                  <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-6 w-44">
                    <div className="text-[10px] text-white/30 uppercase tracking-widest font-semibold mb-2">活跃规则</div>
                    <div className="text-3xl font-bold text-white">12</div>
                    <div className="text-xs text-white/20 mt-1">条已生效</div>
                  </div>
                </div>
              </motion.div>

              {/* RAG */}
              <div className="lg:grid lg:grid-cols-2 gap-16 items-center">
                <motion.div variants={fadeUp} className="order-2 lg:order-1 mt-8 lg:mt-0 flex gap-3">
                  <div className="flex-1 h-44 rounded-2xl bg-[#E8E8EA]" />
                  <div className="flex-1 h-52 rounded-2xl bg-[#C5A059]/10 border border-[#C5A059]/10 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-[#C5A059]">482K</div>
                      <div className="text-xs text-[#C5A059]/50 mt-1">向量块已索引</div>
                    </div>
                  </div>
                  <div className="flex-1 h-44 rounded-2xl bg-[#E8E8EA]" />
                </motion.div>
                <div className="order-1 lg:order-2">
                  <motion.div variants={fadeUp}>
                    <div className="text-[12px] font-semibold text-[#C5A059] uppercase tracking-widest mb-4">03 / 知识库</div>
                    <h3 className="text-[28px] font-bold tracking-tight mb-4">企业级 RAG 知识库</h3>
                    <p className="text-[15px] text-[#6B7280] leading-relaxed max-w-[420px]">
                      上传财报与研报，基于高级嵌入的语义搜索将非结构化文档转化为可被 Agent 实时调用的结构化知识。
                    </p>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════ Stats ═══════ */}
      <section id="stats" className="relative bg-[#0F172A] py-32 lg:py-40 overflow-hidden">
        <BackgroundLines />
        <div className="max-w-[1200px] mx-auto px-6 relative z-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="mb-20">
              <LabelLine label="数据说话" />
            </motion.div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
              {[
                { value: '842K', label: '月均 Agent 调用' },
                { value: '98.2%', label: 'RAG 检索命中率' },
                { value: '2.14', label: '平均夏普比率' },
                { value: '$12.8M', label: '分析资产规模' },
              ].map((stat) => (
                <motion.div key={stat.label} variants={fadeUp}>
                  <div className="text-[40px] lg:text-[52px] font-serif font-bold tracking-tight text-white mb-2">
                    {stat.value}
                  </div>
                  <p className="text-[13px] text-white/40 font-medium">{stat.label}</p>
                </motion.div>
              ))}
            </div>

            <motion.div variants={fadeUp} className="mt-16 flex items-center gap-4 text-[13px] text-white/30 font-medium">
              <span>2026 年 Q2</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span>每小时更新</span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════ CTA ═══════ */}
      <section className="relative bg-[#FAFAFA] text-[#0F172A] py-32 lg:py-40 overflow-hidden">
        <BackgroundLines />
        <div className="max-w-[1200px] mx-auto px-6 relative z-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={stagger}
            className="max-w-[700px]"
          >
            <motion.div variants={fadeUp}>
              <LabelLine label="立即开始" />
            </motion.div>

            <motion.h2
              variants={fadeUp}
              className="text-[40px] lg:text-[56px] font-serif font-bold tracking-tight leading-[1.05] mb-8"
            >
              准备好部署
              <br />
              <span className="text-[#C5A059]">智能体了吗？</span>
            </motion.h2>

            <motion.p variants={fadeUp} className="text-[16px] text-[#6B7280] leading-relaxed mb-12 max-w-[480px]">
              无论您管理系统化基金还是构建量化策略，SAS 提供将交易想法转化为可执行 Alpha 的完整基础设施。
            </motion.p>

            <motion.div variants={fadeUp} className="flex items-center gap-5">
              {/* 主 CTA — 液态玻璃按钮 */}
              <Link
                href="/register"
                className="relative isolate inline-flex items-center gap-2.5 px-6 py-3 rounded-full font-semibold text-[15px] text-[#0F172A] transition-all duration-500 group"
                style={{
                  background: 'linear-gradient(135deg, rgba(15,23,42,0.10), rgba(15,23,42,0.03)), rgba(15,23,42,0.04)',
                  backdropFilter: 'blur(20px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                  border: '1px solid rgba(15,23,42,0.12)',
                  boxShadow: 'inset 0 1px 0 rgba(15,23,42,0.06), 0 4px 16px rgba(0,0,0,0.05)',
                }}
              >
                开始免费试用
                <ArrowRight size={16} className="opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
              </Link>

              <Link
                href="/pricing"
                className="relative isolate inline-flex items-center gap-2 px-5 py-3 rounded-full font-medium text-[14px] text-[#6B7280] hover:text-[#0F172A] transition-all duration-500"
                style={{
                  background: 'rgba(15,23,42,0.03)',
                  backdropFilter: 'blur(16px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                  border: '1px solid rgba(15,23,42,0.08)',
                }}
              >
                方案对比
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════ Footer ═══════ */}
      <footer className="bg-[#0F172A] border-t border-white/[0.06]">
        <div className="max-w-[1200px] mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
            <div>
              <h4 className="text-[13px] font-semibold text-white/30 tracking-widest mb-6">平台</h4>
              <div className="space-y-3">
                {['功能特性', '定价方案', '技术文档', 'API 参考'].map((l) => (
                  <Link key={l} href="#" className="block text-[14px] text-white/60 hover:text-white transition-colors">{l}</Link>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-[13px] font-semibold text-white/30 tracking-widest mb-6">关于</h4>
              <div className="space-y-3">
                {['团队介绍', '博客', '招聘', '联系我们'].map((l) => (
                  <Link key={l} href="#" className="block text-[14px] text-white/60 hover:text-white transition-colors">{l}</Link>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-[13px] font-semibold text-white/30 tracking-widest mb-6">法律</h4>
              <div className="space-y-3">
                {['隐私政策', '服务条款', '免责声明'].map((l) => (
                  <Link key={l} href="#" className="block text-[14px] text-white/60 hover:text-white transition-colors">{l}</Link>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-8 border-t border-white/[0.06]">
            <div className="flex items-center gap-2">
              <span className="text-xl font-[family-name:var(--font-parisienne)] text-white">
                SAS
              </span>
              <span className="text-[12px] text-white/25">星火智能体协同</span>
            </div>
            <span className="text-[12px] text-white/25">&copy; 2026 SAS. 为量化而建。</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
