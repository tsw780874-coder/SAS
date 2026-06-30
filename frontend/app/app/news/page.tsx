'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Clock, Search, Zap, Activity, Newspaper, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { stockApi, type NewsItem, type SentimentData, type StockData } from '@/lib/api';

const SYMBOLS = ['NVDA', 'AAPL', 'TSLA', 'GOOGL', 'MSFT', 'AMD', 'SPY'];

export default function NewsSentimentPage() {
  const [symbol, setSymbol] = useState('NVDA');
  const [stock, setStock] = useState<StockData | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [sentiment, setSentiment] = useState<SentimentData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function fetchData(sym: string) {
    setIsLoading(true);
    setError('');
    try {
      const res = await stockApi.get(sym);
      const stockData = res.data.stock;
      if (stockData.error) {
        setError('市场数据暂不可用（API 限流中），请稍后重试');
        setStock(null);
      } else {
        setStock(stockData);
      }
      setNews(res.data.news || []);
      setSentiment(res.data.sentiment);
    } catch (err: any) {
      setError('后端服务连接失败，请确认服务已启动');
      setStock(null);
      setNews([]);
      setSentiment(null);
    }
    setIsLoading(false);
  }

  // Load default on mount
  React.useEffect(() => { fetchData(symbol); }, []); // eslint-disable-line

  function handleSymbolChange(sym: string) {
    setSymbol(sym);
    fetchData(sym);
  }

  const avgSentiment = sentiment?.average_sentiment || 0;
  const sentimentLabel = sentiment?.sentiment_label || 'neutral';

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#0F172A] font-sans p-6 md:p-10 relative selection:bg-[#C5A059] selection:text-white">
      <div className="absolute inset-0 bg-grid-pattern [mask-image:linear-gradient(to_bottom,white,transparent)] pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto relative z-10">
        <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-2">舆情监测中心</h1>
            <p className="text-lg text-gray-500 font-medium">通过 NLP Agent 实时解构市场情绪与资产相关性</p>
          </div>
          <Link href="/app/dashboard" className="px-5 py-2.5 bg-white border border-[#E2E4E9] rounded-xl text-sm font-bold shadow-sm hover:border-[#C5A059] hover:text-[#C5A059] transition-all">
            返回工作台
          </Link>
        </header>

        {/* Symbol selector + search */}
        <div className="flex items-center gap-3 mb-8 flex-wrap">
          {SYMBOLS.map((s) => (
            <button
              key={s}
              onClick={() => handleSymbolChange(s)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                symbol === s ? 'bg-[#0F172A] text-white' : 'bg-white border border-[#E2E4E9] text-gray-500 hover:border-[#C5A059]'
              }`}
            >
              ${s}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-20 text-gray-400">
            <div className="w-8 h-8 border-2 border-[#C5A059]/30 border-t-[#C5A059] rounded-full animate-spin mr-3" />
            正在获取 {symbol} 新闻与情绪数据...
          </div>
        )}

        {!isLoading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Sentiment gauge */}
            <div className="bg-[#0F172A] text-white p-8 rounded-3xl shadow-xl flex flex-col items-center justify-center relative overflow-hidden">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-[#C5A059]/10 rounded-full blur-[60px] pointer-events-none" />
              <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-6 relative z-10">市场情绪</h3>
              <div className="relative z-10 mb-4">
                <span className={`text-5xl font-black tracking-tight capitalize ${avgSentiment > 0.2 ? 'text-[#C5A059]' : avgSentiment < -0.2 ? 'text-red-400' : 'text-gray-400'}`}>
                  {sentimentLabel}
                </span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden relative z-10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${((avgSentiment + 1) / 2) * 100}%` }}
                  className="h-full bg-[#C5A059] rounded-full"
                />
              </div>
              <div className="flex justify-between w-full mt-3 relative z-10 text-xs font-bold text-gray-500">
                <span>Bearish</span>
                <span>Bullish</span>
              </div>
              {sentiment && (
                <p className="mt-6 text-sm text-gray-400 relative z-10">
                  基于 {sentiment.items_analyzed} 篇新闻分析
                </p>
              )}
            </div>

            {/* Stock info */}
            {stock && (
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-[#E2E4E9]">
                  <span className="text-2xl font-black">{stock.symbol}</span>
                  <span className="text-2xl font-black">${stock.current_price?.toFixed(2)}</span>
                  <span className={`text-sm font-bold ${stock.change_pct >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {stock.change_pct >= 0 ? '+' : ''}{stock.change_pct?.toFixed(2)}%
                  </span>
                  <span className="text-xs text-gray-400">Vol: {(stock.volume || 0).toLocaleString()}</span>
                </div>

                {/* News items */}
                {news.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <Newspaper size={32} className="mx-auto mb-3 opacity-30" />
                    <p>暂无新闻数据（yfinance 未安装或该标的不支持新闻）</p>
                  </div>
                )}
                {news.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white p-5 rounded-2xl border border-[#E2E4E9] hover:border-[#C5A059] transition-all shadow-sm flex justify-between items-start gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-1.5">
                        <span className="bg-[#F6F7F9] px-2 py-0.5 rounded-lg">{item.source}</span>
                        <Clock size={12} /> {item.published || 'recent'}
                      </div>
                      <h3 className="font-bold text-sm">{item.title}</h3>
                      {item.summary && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.summary}</p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
