'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Plus, MessageSquare, ChevronLeft, Trash2,
  Cpu, ShieldCheck, TrendingUp, BarChart3, Clock
} from 'lucide-react';
import Link from 'next/link';
import { chatApi, sessionApi, type AgentDecision, type ChatSession } from '@/lib/api';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  data?: AgentDecision | null;
  timestamp: string;
  isLoading?: boolean;
}

export default function ChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [quota, setQuota] = useState<{ remaining: number; limit: number | null; used: number }>({ remaining: -1, limit: null, used: 0 });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load sessions + quota on mount
  useEffect(() => {
    loadSessions();
    loadQuota();
  }, []);

  async function loadQuota() {
    try {
      const { chatApi } = await import('@/lib/api');
      const res = await chatApi.quota();
      setQuota(res.data);
    } catch { /* ignore */ }
  }

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function loadSessions() {
    try {
      const res = await sessionApi.list();
      setSessions(res.data);
    } catch {
      // Backend unavailable — start with empty state
    }
  }

  async function createNewSession() {
    try {
      const res = await sessionApi.create('新对话');
      setSessions((prev) => [res.data, ...prev]);
      setActiveSessionId(res.data.id);
      setMessages([]);
    } catch {
      // Offline mode — use local ID
      const localId = `local_${Date.now()}`;
      setActiveSessionId(localId);
      setMessages([]);
    }
  }

  async function selectSession(sessionId: string) {
    setActiveSessionId(sessionId);
    try {
      const res = await sessionApi.get(sessionId);
      setMessages(
        res.data.messages.map((m: any) => ({
          id: `${m.timestamp}`,
          role: m.role,
          content: m.content,
          data: m.data || null,
          timestamp: new Date(m.timestamp * 1000).toLocaleTimeString(),
        }))
      );
    } catch {
      setMessages([]);
    }
  }

  async function deleteSession(sessionId: string) {
    try {
      await sessionApi.delete(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (activeSessionId === sessionId) {
        setActiveSessionId(null);
        setMessages([]);
      }
    } catch { /* ignore */ }
  }

  async function handleSend() {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString(),
    };

    const loadingMsg: Message = {
      id: `loading_${Date.now()}`,
      role: 'assistant',
      content: 'Agent 分析中...',
      timestamp: '',
      isLoading: true,
    };

    setMessages((prev) => [...prev, userMsg, loadingMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const symbol = extractSymbol(input);
      const res = await chatApi.send(input, symbol || undefined, true);

      // Update quota
      if (res.quota_remaining !== undefined) {
        setQuota(prev => ({ ...prev, remaining: res.quota_remaining, used: (prev.limit || 20) - res.quota_remaining }));
      }

      // Replace loading message with real response
      const agentData = res.data;
      const summary = formatAgentResponse(agentData);

      setMessages((prev) =>
        prev
          .filter((m) => m.id !== loadingMsg.id)
          .concat({
            id: `assistant_${Date.now()}`,
            role: 'assistant',
            content: summary,
            data: agentData,
            timestamp: new Date().toLocaleTimeString(),
          })
      );
    } catch (err: any) {
      setMessages((prev) =>
        prev
          .filter((m) => m.id !== loadingMsg.id)
          .concat({
            id: `error_${Date.now()}`,
            role: 'assistant',
            content: `后端连接失败: ${err.message}。请确保后端服务已启动 (localhost:8000)。`,
            timestamp: new Date().toLocaleTimeString(),
          })
      );
    } finally {
      setIsLoading(false);
    }
  }

  function extractSymbol(text: string): string | null {
    const patterns = [
      /\b(NVDA|AAPL|TSLA|GOOGL|MSFT|AMD|AMZN|META|SPY|QQQ)\b/i,
      /\b分析\s*(\w+)\b/,
      /\$(\w+)\b/,
    ];
    for (const p of patterns) {
      const match = text.match(p);
      if (match) return match[1].toUpperCase();
    }
    return null;
  }

  function formatAgentResponse(data: AgentDecision): string {
    const lines: string[] = [];
    lines.push(`**${data.symbol}** — ${actionLabel(data.action)} (置信度: ${(data.confidence * 100).toFixed(0)}%)`);

    if (data.reasoning?.length) {
      lines.push('');
      data.reasoning.forEach((r) => lines.push(`- ${r}`));
    }

    if (data.entry_price > 0) {
      lines.push('');
      lines.push(`入场: $${data.entry_price} | 止盈: $${data.take_profit} | 止损: $${data.stop_loss}`);
    }

    lines.push('');
    lines.push(
      `风控: ${data.risk_control.approved ? '已批准' : '已拒绝'} | 风险等级: ${data.risk_level} | 模型: ${data.model_used}`
    );

    return lines.join('\n');
  }

  function actionLabel(a: string): string {
    switch (a) {
      case 'BUY': return '买入';
      case 'SELL': return '卖出';
      case 'HOLD': return '观望';
      default: return a;
    }
  }

  return (
    <div className="flex h-screen bg-[#F6F7F9]">
      {/* Sidebar — session history */}
      <AnimatePresence>
        {showSidebar && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="bg-white border-r border-[#E2E4E9] flex flex-col shrink-0 overflow-hidden"
          >
            <div className="p-4 border-b border-[#E2E4E9] flex items-center justify-between">
              <Link href="/app/dashboard" className="text-xs font-bold text-gray-400 hover:text-[#C5A059] transition-colors">
                ← 返回工作台
              </Link>
              <button
                onClick={createNewSession}
                className="p-2 rounded-lg hover:bg-[#F6F7F9] text-gray-500 hover:text-[#C5A059] transition-colors"
                title="新建对话"
              >
                <Plus size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {sessions.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-8">暂无历史对话</p>
              )}
              {sessions.map((s) => (
                <div
                  key={s.id}
                  onClick={() => selectSession(s.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') selectSession(s.id); }}
                  className={`w-full text-left p-3 rounded-xl text-sm transition-all flex items-center justify-between group cursor-pointer ${
                    activeSessionId === s.id
                      ? 'bg-[#F6F7F9] font-bold text-[#0F172A]'
                      : 'text-gray-500 hover:bg-[#F6F7F9]/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MessageSquare size={15} className="shrink-0" />
                    <span className="truncate">{s.title}</span>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteSession(s.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                    aria-label="删除会话"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="h-14 border-b border-[#E2E4E9] bg-white flex items-center px-4 gap-3">
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="p-1.5 rounded-lg hover:bg-[#F6F7F9] text-gray-400"
          >
            <ChevronLeft size={18} className={`transition-transform ${showSidebar ? '' : 'rotate-180'}`} />
          </button>
          <div className="flex items-center gap-2">
            <Cpu size={16} className="text-[#C5A059]" />
            <span className="text-sm font-bold text-[#0F172A]">SAS Agent 协同推理</span>
          </div>
          <div className="flex-1" />
          <span className="text-[10px] text-gray-400 font-medium bg-[#F6F7F9] px-2 py-1 rounded-full">
            {messages.length} 条消息
          </span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <Cpu size={48} className="mb-4 opacity-20" />
              <p className="font-bold text-lg mb-1">SAS Agent 协同推理引擎</p>
              <p className="text-sm">输入股票代码或分析问题开始对话</p>
              <div className="flex gap-2 mt-6">
                {['NVDA 当前投资价值分析', 'TSLA 风险评估', 'AAPL 财报解读'].map((q) => (
                  <button
                    key={q}
                    onClick={() => { setInput(q); }}
                    className="px-4 py-2 bg-white border border-[#E2E4E9] rounded-xl text-sm font-medium hover:border-[#C5A059] transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[75%] ${msg.role === 'user' ? 'order-1' : ''}`}>
                {/* User message */}
                {msg.role === 'user' && (
                  <div className="bg-[#0F172A] text-white px-4 py-2.5 rounded-2xl rounded-br-md text-[14px]">
                    {msg.content}
                  </div>
                )}

                {/* Assistant message */}
                {msg.role === 'assistant' && (
                  <div className="space-y-2">
                    <div className="bg-white border border-[#E2E4E9] px-4 py-3 rounded-2xl rounded-bl-md text-[14px] shadow-sm">
                      {msg.isLoading ? (
                        <div className="flex items-center gap-2 text-gray-400">
                          <div className="w-4 h-4 border-2 border-[#C5A059]/30 border-t-[#C5A059] rounded-full animate-spin" />
                          {msg.content}
                        </div>
                      ) : (
                        <div className="whitespace-pre-wrap text-[#0F172A] leading-relaxed">
                          {msg.content.split('\n').map((line, i) => {
                            if (line.startsWith('**') && line.includes('**')) {
                              return <p key={i} className="font-bold text-[15px] mb-1">{line.replace(/\*\*/g, '')}</p>;
                            }
                            if (line.startsWith('- ')) {
                              return <p key={i} className="text-[13px] text-[#4B5563] ml-2 mb-0.5">{line}</p>;
                            }
                            if (line.startsWith('入场:') || line.startsWith('风控:')) {
                              return <p key={i} className="text-[12px] text-[#6B7280] mt-2 font-mono">{line}</p>;
                            }
                            return <p key={i} className="text-[13px] mb-0.5">{line || ' '}</p>;
                          })}
                        </div>
                      )}
                    </div>

                    {/* Agent data cards */}
                    {msg.data && !msg.isLoading && (
                      <div className="flex gap-2 flex-wrap">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${
                          msg.data.action === 'BUY' ? 'bg-green-100 text-green-700' :
                          msg.data.action === 'SELL' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-500'
                        }`}>
                          {actionLabel(msg.data.action)}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-[#C5A059]/10 text-[#C5A059]">
                          {(msg.data.confidence * 100).toFixed(0)}% confidence
                        </span>
                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-gray-100 text-gray-600">
                          {msg.data.risk_level}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-medium bg-gray-100 text-gray-400">
                          trace: {msg.data.trace_id}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <p className="text-[10px] text-gray-400 mt-1 px-1">{msg.timestamp}</p>
              </div>
            </motion.div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-[#E2E4E9] bg-white">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex items-center gap-3 max-w-4xl mx-auto"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="输入股票代码或分析问题..."
              disabled={isLoading}
              className="flex-1 px-4 py-3 bg-[#F6F7F9] border border-[#E2E4E9] rounded-xl text-[14px] focus:outline-none focus:border-[#C5A059] transition-colors disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-3 bg-[#0F172A] text-white rounded-xl hover:bg-[#C5A059] transition-colors disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </form>
          <p className="text-center text-[10px] text-gray-400 mt-2">
            基于多 Agent 协同 (Planner → Analyst → Risk) · 数据驱动 · 可审计
          </p>
        </div>
      </div>
    </div>
  );
}
