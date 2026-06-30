# SAS — 星火智能体协同决策系统

**S**park-**A**gent-**S**ynergy — 机构级金融多智能体协同决策系统。

基于 Multi-Agent 协作架构，集成实时行情、RAG 知识库、多模型路由和风控引擎，为量化投研提供端到端 AI 决策支持。

---

## 系统架构

```
用户输入 → Planner(DeepSeek) → Tools(AKShare+RAG) → Analyst(Qwen) → Risk(DeepSeek) → 决策输出
              任务分解            数据采集              三维分析          风控否决          BUY/SELL/HOLD
```

| Agent | 模型 | 职责 |
|-------|------|------|
| **Planner** | DeepSeek Pro | 任务分解，确定执行步骤和数据源 |
| **Tools** | AKShare + BGE Embedding | 实时行情采集 + 143 块金融知识检索 |
| **Analyst** | Qwen Plus | 技术面 + 基本面 + 情绪面三维分析 |
| **Risk** | DeepSeek Pro | 风控硬检查 + LLM 软评估，拥有最终否决权 |

---

## 核心特性

### 实时市场数据
- **数据源**: AKShare（东方财富/新浪财经，国内直连）
- **覆盖**: 美股全量标的，日线 OHLCV + 均线 + 52周高低
- **延迟**: ~2s（单次 API 调用）

### RAG 金融知识库
- **103 份**金融专业文档，**143 个**向量块
- **7 大类别**: 财报 10-K/10-Q (32)、研报 (12)、新闻 (25)、金融知识 (15)、宏观经济 (8)、行业分析 (6)、监管法规 (5)
- **21 家公司**: NVDA, AAPL, TSLA, MSFT, GOOGL, AMZN, META, AMD, JPM, GS, AVGO, LLY, JNJ, XOM, CVX, WMT, BAC, NFLX, DIS, COST, SPY
- **Embedding**: BAAI/bge-large-zh-v1.5 (1024维，中英双语)
- **检索**: 向量 + BM25 混合检索 + Cross-Encoder Rerank

### Multi-LLM 路由
| 提供商 | 模型 | 用途 | 状态 |
|--------|------|------|------|
| DeepSeek | deepseek-chat (v4-pro) | Planner / Risk | ✅ |
| 阿里云百炼 | qwen-plus | Analyst | ✅ |
| Groq | llama-3.3-70b-versatile | 快速响应 | ⚠️ 网络限制 |

### 风控引擎
- 数据充分性硬检查
- 置信度阈值控制 (< 0.4 强制否决)
- 仓位上限 (≤20%) + 止损上限 (≤10%)
- LLM 风控二次评估
- 保守优先，资本保全

### 配额管理
- 普通用户: **20 次**免费 AI 推理
- 管理员: **无限制**
- 配额持久化到文件，重启不丢失

---

## 快速启动

### 环境要求

- Python ≥ 3.14
- Node.js ≥ 20
- Windows / Linux / macOS

### 1. 克隆项目

```bash
cd D:\11_Agent\SAS
```

### 2. 后端

```bash
# 创建虚拟环境
python -m venv .venv
.venv\Scripts\activate   # Windows
# source .venv/bin/activate  # Linux/Mac

# 安装依赖
pip install -r backend/requirements.txt

# 配置 API Keys（编辑 backend/.env）
# DEEPSEEK_API_KEY=sk-xxx
# QWEN_API_KEY=sk-xxx
# QWEN_API_HOST=xxx.maas.aliyuncs.com
# GROQ_API_KEY=gsk_xxx

# 启动后端 (端口 8000)
cd backend
python -m uvicorn main:app --reload --port 8000
```

### 3. 前端

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

### 4. 导入知识库

访问 `http://localhost:3000/admin/rag`（管理员登录: `admin` / `admin123`），点击「导入 103 份种子文档」。

或命令行:
```bash
cd backend
python scripts/ingest_seed.py
```

---

## 项目结构

```
SAS/
├── backend/
│   ├── main.py                 # FastAPI 入口
│   ├── config.py               # 配置 (pydantic-settings)
│   ├── .env                    # API Keys (不提交)
│   ├── agents/
│   │   ├── __init__.py         # BaseAgent (LangChain + HTTP fallback)
│   │   ├── planner.py          # 任务分解 Agent
│   │   ├── analyst.py          # 金融分析 Agent
│   │   └── risk.py             # 风控否决 Agent
│   ├── router/
│   │   └── multi_llm.py        # Multi-LLM 路由 (DeepSeek/Qwen/Groq)
│   ├── tools/
│   │   ├── stock_data.py       # AKShare 行情采集
│   │   ├── news.py             # 新闻获取
│   │   └── sentiment.py        # 情绪分析
│   ├── workflows/
│   │   └── sas_workflow.py     # Agent 协作编排
│   ├── rag/
│   │   ├── pipeline.py         # RAG 完整管线
│   │   ├── chunker.py          # 财报分段切割
│   │   ├── embedding.py        # BGE 向量化
│   │   ├── vector_store.py     # ChromaDB 存储
│   │   ├── retriever.py        # 混合检索 + Rerank
│   │   └── seed_data.py        # 103 份种子文档
│   ├── api/v1/
│   │   ├── chat.py             # AI 推理 (含配额)
│   │   ├── stock.py            # 行情数据
│   │   ├── auth.py             # 认证
│   │   ├── sessions.py         # 会话管理
│   │   ├── strategy.py         # 策略生成
│   │   ├── backtest.py         # 回测
│   │   └── admin/              # 管理后台 (用户/RAG/仪表盘)
│   ├── auth/
│   │   ├── jwt.py              # JWT Token
│   │   ├── models.py           # 用户模型
│   │   ├── dependencies.py     # RBAC 依赖
│   │   └── quota.py            # 配额管理
│   ├── schemas/                # Pydantic 数据模型
│   ├── core/                   # 日志/异常
│   └── tests/                  # 测试
├── frontend/
│   ├── app/
│   │   ├── page.tsx            # 着陆页
│   │   ├── login/              # 登录
│   │   ├── register/           # 注册
│   │   ├── app/
│   │   │   ├── dashboard/      # 工作台 (实时行情)
│   │   │   ├── chat/           # AI 协同推理
│   │   │   ├── knowledge/      # RAG 知识库
│   │   │   ├── stock/          # 个股详情
│   │   │   ├── portfolio/      # 资产全景
│   │   │   ├── backtest/       # 回测实验室
│   │   │   ├── risk/           # 风控中心
│   │   │   ├── news/           # 新闻情绪
│   │   │   └── watchlist/      # 自选监控
│   │   └── admin/              # 管理后台
│   └── lib/api.ts              # 统一 API 客户端
└── pyproject.toml
```

---

## API 端点

### 公开
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/v1/health` | 健康检查 |
| GET | `/api/v1/stock/{symbol}/quick` | 快速行情 |
| GET | `/api/v1/stock/{symbol}?period=6mo` | 完整行情+新闻+情绪 |
| POST | `/api/v1/auth/login` | 登录 |
| POST | `/api/v1/auth/register` | 注册 |

### 需认证
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/v1/auth/me` | 当前用户信息 |
| POST | `/api/v1/chat` | AI 协同推理 (含配额) |
| GET | `/api/v1/quota` | 查看推理配额 |
| GET/POST | `/api/v1/sessions` | 会话管理 |
| POST | `/api/v1/strategy` | 策略生成 |
| POST | `/api/v1/backtest` | 回测 |

### 管理员
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/v1/admin/dashboard` | 系统仪表盘 |
| GET/POST/DELETE | `/api/v1/admin/users` | 用户管理 |
| GET | `/api/v1/admin/rag/stats` | RAG 统计 |
| POST | `/api/v1/admin/rag/search` | RAG 检索 |
| POST | `/api/v1/admin/rag/ingest` | 导入文档 |
| POST | `/api/v1/admin/rag/ingest-seed` | 一键导入种子数据 |
| DELETE | `/api/v1/admin/rag/clear` | 清空知识库 |

---

## 测试账号

| 用户名 | 密码 | 角色 | 配额 |
|--------|------|------|------|
| `admin` | `admin123` | 管理员 | 无限 |
| `user` | `user123` | 普通用户 | 20 次 |

---

## 技术栈

### 后端
- **FastAPI** + Pydantic — REST API
- **LangChain** + LangChain-OpenAI — Multi-LLM Agent
- **AKShare** — 实时行情 (东方财富/新浪)
- **ChromaDB** — 向量存储
- **Sentence-Transformers** (BGE) — Embedding
- **httpx** — HTTP 客户端

### 前端
- **Next.js 16** (Turbopack) + React 19
- **TailwindCSS 4** + Framer Motion
- **Recharts** — 图表
- **dnd-kit** — 拖拽排序
- **Lucide React** — 图标

### LLM 提供商
- DeepSeek (API: `api.deepseek.com`)
- 阿里云百炼 Qwen (MAAS)
- Groq (API: `api.groq.com`)

---

## 已知限制

1. **Groq 模型**: 网络环境限制，可能不可达
2. **Qwen Max**: MAAS 端点不支持 `qwen-max` 模型，已降级为 `qwen-plus`
3. **新闻源**: AKShare 美股新闻接口稳定性有限，依赖外部数据源
4. **基本面数据**: 市值/PE 等字段暂不可用（东方财富接口被网络代理拒绝）
5. **回测**: 使用模拟数据（待接入真实回测引擎）

---

## 验证结果 (2026-06-30)

```
═══ 系统缺陷检测: 32/32 全部通过 (100%) ═══

行情数据: NVDA $194.97 | AAPL $281.74 | TSLA $411.84
         MSFT $368.57 | GOOGL $353.65 | AMD $539.49

认证鉴权: Login ✅ | Token ✅ | 403 拒绝 ✅ | 401 拒绝 ✅
管理后台: Dashboard ✅ | RAG 143 chunks ✅ | Quota ✅
AI 推理: BUY conf=0.74, Risk=APPROVED, 中文输出 ✅
前端页面: 14/14 HTTP 200 ✅
数据一致性: Stock ✅ | RAG ✅ | Dashboard ✅
```
