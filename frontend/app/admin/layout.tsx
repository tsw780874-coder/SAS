'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Users, Cpu, Bot, Database, BarChart3, Terminal, Shield,
  LayoutDashboard, ChevronRight, LogOut
} from 'lucide-react';
import { useAuth } from '@/lib/auth';

const navItems = [
  { icon: LayoutDashboard, label: '管理总览', path: '/admin' },
  { icon: Users, label: '用户管理', path: '/admin/users' },
  { icon: Cpu, label: '模型控制台', path: '/admin/models' },
  { icon: Bot, label: 'Agent 监控', path: '/admin/agents' },
  { icon: Database, label: 'RAG 管理', path: '/admin/rag' },
  { icon: BarChart3, label: '成本监控', path: '/admin/cost' },
  { icon: Terminal, label: '日志中心', path: '/admin/logs' },
  { icon: Shield, label: '系统安全', path: '/admin/security' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, isAdmin, isLoading } = useAuth();

  const isActive = (path: string) => {
    if (path === '/admin') return pathname === '/admin';
    return pathname.startsWith(path);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F7F9]">
        <div className="w-8 h-8 border-2 border-[#C5A059]/30 border-t-[#C5A059] rounded-full animate-spin" />
      </div>
    );
  }

  // Not authenticated — redirect
  if (!isAuthenticated) {
    if (typeof window !== 'undefined') router.replace('/login');
    return null;
  }

  // Not admin — 403
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F7F9]">
        <div className="text-center max-w-md p-8">
          <div className="text-5xl font-black text-[#0F172A] mb-4">403</div>
          <h2 className="text-xl font-bold text-[#0F172A] mb-2">访问被拒绝</h2>
          <p className="text-[#6B7280] text-sm mb-6">
            此页面仅限管理员访问。
          </p>
          <button
            onClick={() => router.push('/app/dashboard')}
            className="px-5 py-2.5 bg-[#0F172A] text-white rounded-xl text-sm font-bold hover:bg-[#C5A059] transition-colors"
          >
            返回工作台
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F6F7F9] font-sans">
      {/* ═══ 黑曜石侧边栏 ═══ */}
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col shrink-0 relative overflow-hidden">
        {/* 背景微光 */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-[#C5A059]/5 rounded-full blur-[80px] pointer-events-none" />

        {/* 品牌 */}
        <div className="p-8 pb-6 relative z-10">
          <Link href="/admin" className="inline-block">
            <h1 className="text-xl font-black tracking-tight">
              <span className="text-white">NEURA</span>{' '}
              <span className="text-[#C5A059]">ADMIN</span>
            </h1>
          </Link>
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">
            System Control Plane
          </p>
        </div>

        {/* 导航 */}
        <nav className="flex-1 px-4 space-y-1 relative z-10">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold transition-all relative group ${
                  active
                    ? 'text-[#C5A059] bg-[#C5A059]/10'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
                {active && (
                  <motion.div
                    layoutId="admin-active"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#C5A059]"
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* 底部：用户 & 退出 */}
        <div className="p-4 border-t border-white/10 relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[#C5A059] flex items-center justify-center text-xs font-black text-white">
              SA
            </div>
            <div>
              <div className="text-sm font-bold text-white">Super Admin</div>
              <div className="text-[10px] text-gray-500 font-medium">admin@sasquant.io</div>
            </div>
          </div>
          <Link
            href="/app/dashboard"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-all"
          >
            <LogOut size={14} />
            退出管理后台
          </Link>
        </div>
      </aside>

      {/* ═══ 右侧内容区 ═══ */}
      <main className="flex-1 overflow-y-auto relative">
        {/* 顶部状态条 */}
        <div className="sticky top-0 z-20 bg-[#F6F7F9]/80 backdrop-blur-xl border-b border-[#E2E4E9] px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-400">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            系统运行中 · Uptime 99.97%
          </div>
          <div className="flex items-center gap-4 text-xs font-bold text-gray-400">
            <span>CPU 23%</span>
            <span>MEM 47%</span>
            <span>GPU 12%</span>
          </div>
        </div>

        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
