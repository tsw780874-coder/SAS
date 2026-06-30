'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, UserX, UserCheck, Mail, Plus, Trash2, Shield
} from 'lucide-react';
import { adminApi } from '@/lib/api';

interface BackendUser {
  user_id: string;
  username: string;
  role: string;
  email: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<BackendUser[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'user', email: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    setIsLoading(true);
    try {
      const res = await adminApi.listUsers();
      setUsers(res.data);
      setError('');
    } catch (err: any) {
      setError(err.message);
    }
    setIsLoading(false);
  }

  async function handleCreate() {
    if (!newUser.username || !newUser.password) return;
    setCreating(true);
    try {
      await adminApi.createUser(newUser.username, newUser.password, newUser.role, newUser.email);
      setShowCreate(false);
      setNewUser({ username: '', password: '', role: 'user', email: '' });
      await loadUsers();
    } catch (err: any) {
      setError(err.message);
    }
    setCreating(false);
  }

  async function handleDelete(username: string) {
    if (!confirm(`确认删除用户 "${username}"？`)) return;
    try {
      await adminApi.deleteUser(username);
      await loadUsers();
    } catch (err: any) {
      setError(err.message);
    }
  }

  const filtered = users.filter((u) => {
    const matchSearch = u.username.includes(search) || u.email.includes(search);
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-[#0F172A]">用户管理</h1>
          <p className="text-gray-500 text-sm font-medium mt-1">
            {isLoading ? '加载中...' : `共 ${users.length} 位用户`}
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="px-5 py-2.5 bg-[#0F172A] text-white rounded-xl text-sm font-bold hover:bg-[#C5A059] transition-all flex items-center gap-2"
        >
          <Plus size={16} /> 创建用户
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
          <Shield size={14} /> {error}
          <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600">×</button>
        </div>
      )}

      {/* Create user modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 z-50 flex items-center justify-center"
            onClick={() => setShowCreate(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-8 w-full max-w-md shadow-xl border border-[#E2E4E9]"
            >
              <h3 className="text-lg font-black mb-6">创建新用户</h3>
              <div className="space-y-4">
                <input
                  placeholder="用户名" value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  className="w-full p-3 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-bold"
                />
                <input
                  type="password" placeholder="密码" value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="w-full p-3 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-bold"
                />
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="w-full p-3 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm font-bold"
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
                <input
                  placeholder="邮箱 (可选)" value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full p-3 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-sm"
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowCreate(false)} className="flex-1 py-2.5 border border-[#E2E4E9] rounded-xl text-sm font-bold">取消</button>
                <button
                  onClick={handleCreate} disabled={creating}
                  className="flex-1 py-2.5 bg-[#0F172A] text-white rounded-xl text-sm font-bold hover:bg-[#C5A059] disabled:opacity-50"
                >
                  {creating ? '创建中...' : '确认创建'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search + Filter */}
      <div className="flex gap-3 mb-6">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索用户名或邮箱..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E2E4E9] rounded-xl text-sm font-medium focus:outline-none focus:border-[#C5A059]"
          />
        </div>
        <select
          value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
          className="px-4 py-2.5 bg-white border border-[#E2E4E9] rounded-xl text-sm font-bold"
        >
          <option value="all">全部角色</option>
          <option value="admin">admin</option>
          <option value="user">user</option>
        </select>
      </div>

      {/* User table */}
      <div className="bg-white rounded-2xl border border-[#E2E4E9] shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-[#F6F7F9] border-b border-[#E2E4E9] text-xs font-bold text-gray-500 uppercase tracking-wider">
              <th className="p-4 pl-6">用户ID</th>
              <th className="p-4">用户名</th>
              <th className="p-4">角色</th>
              <th className="p-4">邮箱</th>
              <th className="p-4 pr-6 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E4E9] text-sm">
            {filtered.map((user) => (
              <tr key={user.user_id} className="hover:bg-[#F6F7F9]/50 transition-colors">
                <td className="p-4 pl-6 font-mono text-xs text-gray-400">{user.user_id}</td>
                <td className="p-4 font-bold text-[#0F172A]">{user.username}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase ${
                    user.role === 'admin' ? 'bg-[#C5A059]/10 text-[#C5A059]' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="p-4 text-gray-500 text-xs">{user.email || '—'}</td>
                <td className="p-4 pr-6 text-right">
                  <button
                    onClick={() => handleDelete(user.username)}
                    className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all"
                    title="删除用户"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
