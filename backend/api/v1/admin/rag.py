"""
Admin RAG endpoints — manage knowledge base.

POST   /api/v1/admin/rag/ingest    — Ingest documents
GET    /api/v1/admin/rag/stats     — Get RAG stats
POST   /api/v1/admin/rag/search    — Search with filters
DELETE /api/v1/admin/rag/clear     — Clear collection
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, List
from auth.dependencies import require_admin
from rag.pipeline import RAGPipeline

router = APIRouter(prefix="/api/v1/admin/rag", tags=["admin:rag"])

# Global pipeline instance (shared with chat)
_pipeline: Optional[RAGPipeline] = None


def get_pipeline() -> RAGPipeline:
    global _pipeline
    if _pipeline is None:
        _pipeline = RAGPipeline()
    return _pipeline


# ── Request schemas ──

class IngestRequest(BaseModel):
    text: str = Field(..., min_length=1)
    ticker: str = Field(default="")
    doc_type: str = Field(default="report")
    section: str = Field(default="")
    date: str = Field(default="")
    source: str = Field(default="")


class IngestBatchRequest(BaseModel):
    documents: List[IngestRequest]


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1)
    top_k: int = Field(default=5, ge=1, le=20)
    filter_ticker: Optional[str] = None
    filter_doc_type: Optional[str] = None


# ── Endpoints ──

@router.get("/stats")
async def rag_stats(admin: dict = Depends(require_admin)):
    """Get RAG system statistics."""
    pipeline = get_pipeline()
    return {"success": True, "data": pipeline.stats}


@router.post("/ingest")
async def ingest_document(req: IngestRequest, admin: dict = Depends(require_admin)):
    """Ingest a single document into the knowledge base."""
    pipeline = get_pipeline()
    count = pipeline.ingest_document(
        text=req.text,
        ticker=req.ticker,
        doc_type=req.doc_type,
        section=req.section,
        date=req.date,
        source=req.source,
    )
    return {"success": True, "data": {"chunks_created": count}}


@router.post("/ingest/batch")
async def ingest_batch(req: IngestBatchRequest, admin: dict = Depends(require_admin)):
    """Ingest multiple documents."""
    pipeline = get_pipeline()
    docs = [d.model_dump() for d in req.documents]
    total = pipeline.ingest_batch(docs)
    return {"success": True, "data": {"total_chunks": total}}


@router.post("/search")
async def search_knowledge(req: SearchRequest, admin: dict = Depends(require_admin)):
    """Search the knowledge base with filters."""
    pipeline = get_pipeline()
    results = pipeline.search(
        query=req.query,
        top_k=req.top_k,
        filter_ticker=req.filter_ticker,
        filter_doc_type=req.filter_doc_type,
    )
    context = pipeline.build_context(results)
    return {"success": True, "data": {**results, "context": context}}


@router.post("/ingest-seed")
async def ingest_seed_data(admin: dict = Depends(require_admin)):
    """Ingest all 103 seed financial documents into RAG knowledge base."""
    from rag.seed_data import get_all_seed_documents, get_seed_stats

    pipeline = get_pipeline()
    stats_before = pipeline.stats
    docs = get_all_seed_documents()
    total_chunks = pipeline.ingest_batch(docs)
    stats_after = pipeline.stats

    seed_stats = get_seed_stats()
    return {
        "success": True,
        "data": {
            "documents_ingested": len(docs),
            "chunks_created": total_chunks,
            "total_chunks_before": stats_before["total_chunks"],
            "total_chunks_after": stats_after["total_chunks"],
            "by_type": seed_stats["by_type"],
            "by_ticker": seed_stats["by_ticker"],
        },
    }


@router.delete("/clear")
async def clear_knowledge(admin: dict = Depends(require_admin)):
    """Clear the knowledge base (dangerous)."""
    global _pipeline
    _pipeline = RAGPipeline()
    return {"success": True, "message": "Knowledge base reset"}
