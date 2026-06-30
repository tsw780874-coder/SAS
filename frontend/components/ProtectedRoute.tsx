'use client';

/**
 * ProtectedRoute — Role-based route guard.
 *
 * Usage:
 *   <ProtectedRoute requiredRole="admin">
 *     <AdminDashboard />
 *   </ProtectedRoute>
 *
 * Behavior:
 *   - Not logged in → redirect to /login
 *   - Wrong role → show 403 forbidden page
 *   - Correct role → render children
 */
import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
  fallback?: React.ReactNode;
}

export default function ProtectedRoute({
  children,
  requiredRole = 'user',
  fallback,
}: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin, isLoading, user } = useAuth();
  const router = useRouter();

  // Loading state — show nothing while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <div className="w-8 h-8 border-2 border-[#C5A059]/30 border-t-[#C5A059] rounded-full animate-spin" />
      </div>
    );
  }

  // Not logged in — redirect to login
  if (!isAuthenticated) {
    if (typeof window !== 'undefined') {
      router.replace('/login');
    }
    return null;
  }

  // Wrong role — 403
  if (requiredRole === 'admin' && !isAdmin) {
    if (fallback) return <>{fallback}</>;
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <div className="text-center max-w-md p-8">
          <div className="text-5xl font-black text-[#0F172A] mb-4">403</div>
          <h2 className="text-xl font-bold text-[#0F172A] mb-2">访问被拒绝</h2>
          <p className="text-[#6B7280] text-sm mb-6">
            您的角色是 <span className="font-bold text-[#C5A059]">{user?.role}</span>，
            此页面需要 <span className="font-bold text-[#0F172A]">admin</span> 权限。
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

  return <>{children}</>;
}
