"""
SAS (Spark-Agent-Synergy) — 星火智能体协同决策系统
FastAPI Application Entry Point

Start: uvicorn main:app --reload --port 8000
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import get_settings
from api.v1.chat import router as chat_router
from api.v1.stock import router as stock_router
from api.v1.strategy import router as strategy_router
from api.v1.auth import router as auth_router
from api.v1.admin.users import router as admin_users_router
from api.v1.sessions import router as sessions_router
from api.v1.admin.rag import router as admin_rag_router
from api.v1.admin.dashboard import router as admin_dashboard_router
from api.v1.backtest import router as backtest_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle."""
    settings = get_settings()
    print(f"  SAS v{settings.app_version} — 星火智能体协同决策系统")
    print(f"  Models: DeepSeek-Pro | Qwen-Max | Groq")
    print(f"  Docs: http://localhost:8000/docs")
    yield
    print("  SAS shutting down.")


app = FastAPI(
    title="SAS — Spark-Agent-Synergy",
    description="机构级金融多智能体协同决策系统 API",
    version="2.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(auth_router)
app.include_router(chat_router)
app.include_router(stock_router)
app.include_router(strategy_router)
app.include_router(admin_users_router)
app.include_router(sessions_router)
app.include_router(admin_dashboard_router)
app.include_router(admin_rag_router)
app.include_router(backtest_router)


@app.get("/api/v1/health")
async def health_check():
    """Health check endpoint."""
    settings = get_settings()
    return {
        "status": "ok",
        "app": settings.app_name,
        "version": settings.app_version,
        "models_available": [
            "deepseek-v4-pro",
            "deepseek-v4-flash",
            "qwen3.7-max",
            "qwen3.7-plus",
            "groq",
        ],
    }
