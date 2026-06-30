'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Server, Lock, Unlock, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function ModernRiskPage() {
  const [breakerActive, setBreakerActive] = useState(false);

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#0F172A] font-sans p-6 md:p-10 relative selection:bg-[#C5A059] selection:text-white">
      <div className="absolute inset-0 bg-grid-pattern [mask-image:linear-gradient(to_bottom,white,transparent)] pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Loeven Morcel 风格巨型标题 */}
        <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-2">
              动态风控中心
            </h1>
            <p className="text-lg text-gray-500 font-medium">
              SAS Global Risk Command & Rule Interceptor
            </p>
          </div>
          <Link href="/app/dashboard" className="px-5 py-2.5 bg-white border border-[#E2E4E9] rounded-xl text-sm font-bold shadow-sm hover:border-[#C5A059] hover:text-[#C5A059] transition-all">
            返回工作台
          </Link>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

          {/* 左侧：状态与熔断器 */}
          <div className="flex flex-col gap-6">

            {/* 全局熔断开关 */}
            <div className={`rounded-3xl p-8 border transition-all duration-500 shadow-saas-card relative overflow-hidden ${breakerActive ? 'bg-red-50 border-red-200' : 'bg-white border-[#E2E4E9]'}`}>
              <h2 className={`text-xl font-bold flex items-center gap-2 mb-4 ${breakerActive ? 'text-red-700' : 'text-[#0F172A]'}`}>
                {breakerActive ? <Lock size={24} /> : <Unlock size={24} />} 全局交易断路器
              </h2>
              <p className={`text-sm font-medium mb-8 ${breakerActive ? 'text-red-600/80' : 'text-gray-500'}`}>
                警告：激活熔断器将立刻冻结所有 Agent 的执行权限，并启动紧急平仓协议。
              </p>

              <div
                className={`w-full h-16 rounded-full p-1.5 cursor-pointer flex relative transition-colors duration-500 ${breakerActive ? 'bg-red-500' : 'bg-gray-200'}`}
                onClick={() => setBreakerActive(!breakerActive)}
              >
                <motion.div
                  className="w-1/2 h-full bg-white rounded-full shadow-md flex items-center justify-center text-sm font-bold"
                  animate={{ x: breakerActive ? '100%' : '0%' }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                >
                  {breakerActive ? <span className="text-red-600">已熔断 (HALTED)</span> : <span className="text-gray-600">正常 (SECURE)</span>}
                </motion.div>
              </div>
            </div>

            {/* 系统敞口风险仪 */}
            <div className="bg-white border border-[#E2E4E9] rounded-3xl p-8 shadow-saas-card flex-1">
              <h2 className="text-xl font-bold flex items-center gap-2 mb-8 text-[#0F172A]">
                <ShieldAlert size={24} className="text-[#C5A059]" /> 系统风险敞口
              </h2>

              <div className="space-y-8">
                <div>
                  <div className="flex justify-between text-sm font-bold mb-3">
                    <span className="text-gray-600">总杠杆率 (Gross Leverage)</span>
                    <span className="text-[#0F172A]">1.24x</span>
                  </div>
                  <div className="w-full h-3 bg-[#F6F7F9] rounded-full overflow-hidden">
                    <div className="w-[62%] h-full bg-gold-gradient rounded-full"></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm font-bold mb-3">
                    <span className="text-gray-600">最大回撤 VAR (95%)</span>
                    <span className="text-red-500">配置持仓后计算</span>
                  </div>
                  <div className="w-full h-3 bg-[#F6F7F9] rounded-full overflow-hidden">
                    <div className="w-[85%] h-full bg-red-400 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 右侧：规则引擎矩阵与日志 */}
          <div className="xl:col-span-2 flex flex-col gap-6">

            {/* 现代规则配置表 */}
            <div className="bg-white border border-[#E2E4E9] rounded-3xl shadow-saas-card overflow-hidden">
              <div className="p-6 border-b border-[#E2E4E9] flex justify-between items-center bg-[#F6F7F9]/50">
                <h2 className="text-xl font-bold flex items-center gap-2 text-[#0F172A]">
                  <Server size={24} className="text-[#C5A059]" /> 规则引擎矩阵 (Rule Matrix)
                </h2>
                <button className="px-4 py-2 bg-[#0F172A] text-white text-sm font-bold rounded-xl hover:bg-[#C5A059] transition-colors">
                  + 新增规则
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-white border-b border-[#E2E4E9] text-xs font-bold text-gray-500 uppercase tracking-wider">
                      <th className="p-5">规则编号</th>
                      <th className="p-5">监控目标</th>
                      <th className="p-5">触发条件</th>
                      <th className="p-5">执行动作</th>
                      <th className="p-5 text-right">状态</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm font-medium divide-y divide-[#E2E4E9]">
                    <tr className="hover:bg-[#F6F7F9] transition-colors">
                      <td className="p-5 font-bold text-[#0F172A]">RE-01A</td>
                      <td className="p-5 text-gray-600">Global_Position</td>
                      <td className="p-5">回撤 &gt; 5.0% (1H)</td>
                      <td className="p-5 text-red-600 font-bold">强制平仓</td>
                      <td className="p-5 text-right"><span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold">生效中</span></td>
                    </tr>
                    <tr className="hover:bg-[#F6F7F9] transition-colors">
                      <td className="p-5 font-bold text-[#0F172A]">RE-02B</td>
                      <td className="p-5 text-gray-600">Analyst_Agent</td>
                      <td className="p-5">置信度 &lt; 0.6</td>
                      <td className="p-5 text-[#0F172A] font-bold">拒绝信号</td>
                      <td className="p-5 text-right"><span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold">生效中</span></td>
                    </tr>
                    <tr className="hover:bg-[#F6F7F9] transition-colors">
                      <td className="p-5 font-bold text-[#0F172A]">RE-03C</td>
                      <td className="p-5 text-gray-600">Symbol_NVDA</td>
                      <td className="p-5">新闻情绪 == &quot;Panic&quot;</td>
                      <td className="p-5 text-red-600 font-bold">暂停买入</td>
                      <td className="p-5 text-right"><span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-lg text-xs font-bold">已静音</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 暗底日志终端 */}
            <div className="flex-1 bg-[#0F172A] rounded-3xl p-6 shadow-xl border border-gray-800 font-mono text-[13px] leading-relaxed relative overflow-hidden flex flex-col">
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-800 text-gray-400 font-bold text-xs uppercase tracking-wider">
                <AlertTriangle size={14} className="text-[#C5A059]" /> 实时拦截链路日志
              </div>

              <div className="space-y-4 overflow-y-auto pr-4 flex-1">
                <div className="flex gap-4">
                  <span className="text-gray-600 shrink-0">[14:32:01]</span>
                  <span className="text-blue-400 font-bold shrink-0">[INFO]</span>
                  <span className="text-gray-300">Analyst Agent 提交 AAPL 买入信号 (权重: 0.12).</span>
                </div>
                <div className="flex gap-4">
                  <span className="text-gray-600 shrink-0">[14:32:02]</span>
                  <span className="text-green-400 font-bold shrink-0">[PASS]</span>
                  <span className="text-gray-300">规则引擎 RE-04D 校验通过。信号已路由至执行层。</span>
                </div>

                <div className="w-full h-px bg-gray-800 my-2"></div>

                <div className="flex gap-4">
                  <span className="text-gray-600 shrink-0">[14:45:12]</span>
                  <span className="text-blue-400 font-bold shrink-0">[INFO]</span>
                  <span className="text-gray-300">Planner Agent 请求上调 TSLA 策略杠杆。</span>
                </div>
                <div className="flex gap-4">
                  <span className="text-gray-600 shrink-0">[14:45:12]</span>
                  <span className="text-red-400 font-bold shrink-0">[REJECT]</span>
                  <span className="text-red-400 font-bold">规则引擎 RE-01A 触发。总杠杆率超限。操作已拦截。</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
