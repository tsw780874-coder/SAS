"""
SAS RAG Module — Milvus-powered financial knowledge retrieval.

Architecture:
  Documents → Chunker (section-aware) → Embedding (BGE) → Milvus → Hybrid Search → Rerank → LLM

Supports: SEC filings (10-K/10-Q), financial news, knowledge base, PDF reports.
"""
from rag.embedding import EmbeddingEngine
from rag.chunker import FinancialChunker, ChunkMetadata
from rag.vector_store import MilvusStore
from rag.retriever import HybridRetriever
from rag.pipeline import RAGPipeline

__all__ = [
    "EmbeddingEngine",
    "FinancialChunker",
    "ChunkMetadata",
    "MilvusStore",
    "HybridRetriever",
    "RAGPipeline",
]
