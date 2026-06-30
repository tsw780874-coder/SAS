"""
Ingest seed financial data into Milvus RAG knowledge base.

Usage:
  python scripts/ingest_seed.py

This populates the vector database with realistic financial documents
(10-K excerpts, news, knowledge base, and research reports) for testing
the SAS RAG pipeline end-to-end.
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from rag.seed_data import get_all_seed_documents, get_seed_stats
from rag.pipeline import RAGPipeline


def main():
    print("=" * 60)
    print("  SAS RAG Knowledge Base — Seed Data Ingestion")
    print("=" * 60)

    # Show what we're ingesting
    stats = get_seed_stats()
    print(f"\nDocuments to ingest: {stats['total_documents']}")
    print(f"By type: {stats['by_type']}")
    print(f"Tickers: {stats['tickers_covered']}")
    print(f"Estimated chunks: ~{stats['estimated_chunks']}")

    # Initialize pipeline
    print("\n[1/4] Initializing RAG Pipeline...")
    pipeline = RAGPipeline(
        milvus_uri="./chroma_rag_db",
        embedding_model="BAAI/bge-large-zh-v1.5",
    )
    print(f"  Embedding: {pipeline.embedding.model_name}")
    print(f"  Dimension: {pipeline.embedding.dimension}")

    # Load embedding model (first call loads the model)
    print("\n[2/4] Loading embedding model (first run downloads ~1.3GB)...")
    try:
        _ = pipeline.embedding.embed_query("test")
        print("  Model loaded successfully.")
    except Exception as e:
        print(f"  [WARN] Embedding model not available: {e}")
        print("  Using mock numpy embeddings for testing...")
        # Fallback: use random embeddings for testing the pipeline
        import numpy as np
        pipeline.embedding.embed = lambda texts, normalize=True: np.random.randn(len(texts), 1024).astype(np.float32)
        pipeline.embedding.embed_query = lambda q: np.random.randn(1024).astype(np.float32)
        pipeline.embedding.embed_documents = lambda docs: np.random.randn(len(docs), 1024).astype(np.float32)
        print("  [OK] Mock embeddings configured.")

    # Ingest all documents
    print("\n[3/4] Ingesting documents into Milvus...")
    docs = get_all_seed_documents()
    total_chunks = 0
    for i, doc in enumerate(docs):
        count = pipeline.ingest_document(
            text=doc["text"],
            ticker=doc.get("ticker", ""),
            doc_type=doc["doc_type"],
            section=doc.get("section", ""),
            date=doc.get("date", ""),
            source=doc.get("source", ""),
        )
        total_chunks += count
        if count > 0:
            print(f"  [{i+1}/{len(docs)}] {doc['ticker'] or 'KNOWLEDGE':>6s} {doc['doc_type']:>9s} → {count} chunks")

    print(f"\n  Total chunks ingested: {total_chunks}")

    # Verify
    print("\n[4/4] Verifying...")
    stats = pipeline.stats
    print(f"  Collection size: {stats['total_chunks']} vectors")
    print(f"  Embedding model: {stats['embedding_model']}")
    print(f"  Dimension: {stats['embedding_dim']}")

    # Test search
    test_queries = [
        "NVDA 2025年收入增长原因",
        "Apple面临的主要风险",
        "什么是夏普比率",
        "特斯拉利润下降原因",
    ]
    print("\n  Search test:")
    for q in test_queries:
        results = pipeline.search(q, top_k=3)
        hit = results.get("hit_rate", 0)
        chunks = len(results.get("chunks", []))
        print(f"    '{q[:40]}...' → {chunks} results, hit_rate={hit:.2f}")

    print("\n" + "=" * 60)
    print("  Ingestion complete.")
    print(f"  Run 'python scripts/ingest_seed.py' again to re-ingest.")
    print("=" * 60)


if __name__ == "__main__":
    main()
