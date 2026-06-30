/**
 * SAS API Client — unified backend communication layer.
 *
 * Every page uses this client instead of hardcoded mock data.
 * Automatically injects JWT Bearer token from localStorage.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

/* ── Types matching backend Pydantic schemas ── */

export interface AgentDecision {
  symbol: string;
  action: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  entry_price: number;
  take_profit: number;
  stop_loss: number;
  position_size: number;
  risk_level: 'low' | 'medium' | 'high';
  strategy_type: string;
  reasoning: string[];
  data_sources: string[];
  risk_control: {
    approved: boolean;
    reason: string;
    risk_level: string;
    max_position_pct?: number;
    stop_loss_pct?: number;
  };
  backtest_metrics?: {
    sharpe_ratio: number;
    max_drawdown: number;
    win_rate: number;
    total_trades?: number;
    total_return_pct?: number;
  } | null;
  model_used: string;
  execution_time_ms: number;
  trace_id: string;
}

export interface StockData {
  symbol: string;
  error?: string;
  current_price: number;
  previous_close: number;
  change_pct: number;
  day_high: number;
  day_low: number;
  volume: number;
  market_cap?: number;
  pe_ratio?: number;
  beta?: number;
  sector?: string;
  price_series?: { date: string; value: number }[];
}

export interface NewsItem {
  title: string;
  source: string;
  published: string;
  summary: string;
  url: string;
}

export interface SentimentData {
  average_sentiment: number;
  sentiment_label: 'bullish' | 'bearish' | 'neutral';
  items_analyzed: number;
}

export interface ChatSession {
  id: string;
  title: string;
  created_at: string;
  message_count: number;
  last_message: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  data?: AgentDecision | null;
  timestamp: string;
}

/* ── Helper: get stored token ── */

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('sas_token');
}

/* ── Generic fetch wrapper ── */

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail?.reason || err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

/* ── Auth API ── */

export const authApi = {
  login: (username: string, password: string) =>
    request<{ access_token: string; user_id: string; username: string; role: string }>(
      '/api/v1/auth/login',
      { method: 'POST', body: JSON.stringify({ username, password }) }
    ),

  register: (username: string, password: string, email?: string) =>
    request<{ access_token: string; user_id: string; username: string; role: string }>(
      '/api/v1/auth/register',
      { method: 'POST', body: JSON.stringify({ username, password, email: email || '' }) }
    ),

  me: () => request<{ user_id: string; username: string; role: string; email: string }>(
    '/api/v1/auth/me'
  ),
};

/* ── Stock API ── */

export const stockApi = {
  get: (symbol: string, period = '6mo') =>
    request<{ success: boolean; data: { stock: StockData; news: NewsItem[]; sentiment: SentimentData } }>(
      `/api/v1/stock/${symbol}?period=${period}`
    ),

  quick: (symbol: string) =>
    request<{ success: boolean; data: { stock: StockData } }>(
      `/api/v1/stock/${symbol}/quick`
    ),
};

/* ── Chat API ── */

export const chatApi = {
  send: (message: string, symbol?: string, useRag = true) =>
    request<{ success: boolean; data: AgentDecision; trace_id: string; quota_remaining: number }>(
      '/api/v1/chat',
      {
        method: 'POST',
        body: JSON.stringify({ message, symbol: symbol || null, use_rag: useRag }),
      }
    ),

  quota: () =>
    request<{ success: boolean; data: { used: number; limit: number | null; remaining: number; role: string } }>(
      '/api/v1/quota'
    ),

  /** SSE streaming chat — returns a ReadableStream for real-time display */
  stream: (message: string, symbol?: string) => {
    const token = getToken();
    return fetch(`${API_BASE}/api/v1/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ message, symbol: symbol || null }),
    });
  },
};

/* ── Strategy / Backtest API ── */

export const strategyApi = {
  generate: (params: {
    symbol: string;
    strategy_type?: string;
    period_days?: number;
    initial_capital?: number;
    position_size_pct?: number;
    stop_loss_pct?: number;
    take_profit_pct?: number;
    run_backtest?: boolean;
  }) =>
    request<{ success: boolean; data: AgentDecision; trace_id: string }>(
      '/api/v1/strategy',
      { method: 'POST', body: JSON.stringify(params) }
    ),
};

/* ── Admin API ── */

export const adminApi = {
  dashboard: () =>
    request<{ success: boolean; data: AdminDashboard }>(
      '/api/v1/admin/dashboard'
    ),

  listUsers: () =>
    request<{ success: boolean; data: { user_id: string; username: string; role: string; email: string }[] }>(
      '/api/v1/admin/users'
    ),

  createUser: (username: string, password: string, role: string, email?: string) =>
    request<{ success: boolean; data: any }>(
      '/api/v1/admin/users',
      { method: 'POST', body: JSON.stringify({ username, password, role, email: email || '' }) }
    ),

  deleteUser: (username: string) =>
    request<{ success: boolean }>(
      `/api/v1/admin/users/${username}`,
      { method: 'DELETE' }
    ),
};

export interface AdminDashboard {
  users: { total: number; admins: number; regular: number };
  rag: { total_chunks: number; embedding_model: string; embedding_dim: number };
  models: { available: number; list: string[] };
  system: { timestamp: string };
}

/* ── Admin RAG API ── */

export const adminRagApi = {
  stats: () =>
    request<{ success: boolean; data: { total_chunks: number; embedding_model: string; embedding_dim: number } }>(
      '/api/v1/admin/rag/stats'
    ),

  search: (query: string, topK = 5, ticker?: string, docType?: string) =>
    request<{ success: boolean; data: any }>(
      '/api/v1/admin/rag/search',
      {
        method: 'POST',
        body: JSON.stringify({ query, top_k: topK, filter_ticker: ticker, filter_doc_type: docType }),
      }
    ),

  ingest: (text: string, ticker: string, docType: string, section?: string, date?: string, source?: string) =>
    request<{ success: boolean; data: { chunks_created: number } }>(
      '/api/v1/admin/rag/ingest',
      {
        method: 'POST',
        body: JSON.stringify({ text, ticker, doc_type: docType, section: section || '', date: date || '', source: source || '' }),
      }
    ),

  ingestSeed: () =>
    request<{ success: boolean; data: {
      documents_ingested: number; chunks_created: number;
      total_chunks_before: number; total_chunks_after: number;
      by_type: Record<string, number>; by_ticker: Record<string, number>;
    } }>(
      '/api/v1/admin/rag/ingest-seed',
      { method: 'POST' }
    ),

  clear: () =>
    request<{ success: boolean; message: string }>(
      '/api/v1/admin/rag/clear',
      { method: 'DELETE' }
    ),
};

/* ── Session / History API ── */

export const sessionApi = {
  list: () =>
    request<{ success: boolean; data: ChatSession[] }>('/api/v1/sessions'),

  get: (sessionId: string) =>
    request<{ success: boolean; data: { session: ChatSession; messages: ChatMessage[] } }>(
      `/api/v1/sessions/${sessionId}`
    ),

  create: (title?: string) =>
    request<{ success: boolean; data: ChatSession }>(
      '/api/v1/sessions',
      { method: 'POST', body: JSON.stringify({ title: title || '新对话' }) }
    ),

  delete: (sessionId: string) =>
    request<{ success: boolean }>(
      `/api/v1/sessions/${sessionId}`,
      { method: 'DELETE' }
    ),
};
