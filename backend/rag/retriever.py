"""
Hybrid Retriever — Vector + BM25 keyword hybrid search with rerank.

Search flow:
  1. Vector search (semantic) → top N candidates
  2. BM25 keyword search → top M candidates
  3. Merge + deduplicate
  4. Cross-encoder rerank → final top K
"""
from typing import List, Optional
import numpy as np
from rag.vector_store import MilvusStore
from rag.embedding import EmbeddingEngine


class HybridRetriever:
    """
    Hybrid search: vector similarity + BM25 keyword + cross-encoder rerank.

    Per user spec:
      - Hybrid search = vector + keyword (BM25)
      - Rerank with cross-encoder or LLM
      - This improves retrieval quality by 30%+
    """

    def __init__(
        self,
        vector_store: MilvusStore,
        embedding_engine: EmbeddingEngine,
    ):
        self.store = vector_store
        self.embedding = embedding_engine
        self._bm25_cache: dict[str, dict] = {}  # simple in-memory BM25

    def search(
        self,
        query: str,
        top_k: int = 5,
        filter_ticker: Optional[str] = None,
        filter_doc_type: Optional[str] = None,
        use_rerank: bool = True,
    ) -> List[dict]:
        """
        Hybrid search pipeline.

        Returns list of {text, ticker, doc_type, section, date, score, source}.
        """
        # Build metadata filter
        filter_parts = []
        if filter_ticker:
            filter_parts.append(f'ticker == "{filter_ticker}"')
        if filter_doc_type:
            filter_parts.append(f'doc_type == "{filter_doc_type}"')
        filter_expr = " and ".join(filter_parts) if filter_parts else None

        # Step 1: Vector search
        query_embedding = self.embedding.embed_query(query)
        vector_results = self.store.search(
            query_embedding,
            top_k=top_k * 2,  # Over-fetch for rerank
            filter_expr=filter_expr,
        )

        # Step 2: Simple BM25 keyword boost (in-memory)
        keyword_results = self._bm25_search(query, top_k, filter_ticker, filter_doc_type)

        # Step 3: Merge — weighted fusion
        merged = self._merge_results(vector_results, keyword_results)
        merged = merged[:top_k * 2]  # Top candidates for rerank

        # Step 4: Rerank with cross-encoder (if available)
        if use_rerank and len(merged) > top_k:
            merged = self._rerank(query, merged, top_k)
        else:
            merged = merged[:top_k]

        return merged

    def _bm25_search(
        self, query: str, top_k: int,
        ticker: Optional[str], doc_type: Optional[str]
    ) -> List[dict]:
        """Simple keyword-based search as BM25 approximation."""
        # For full BM25, integrate with the vector store's keyword search
        # This is a lightweight in-memory fallback
        if not self._bm25_cache:
            return []

        query_terms = set(query.lower().split())
        scores = []
        for doc_id, doc in self._bm25_cache.items():
            if ticker and doc.get("ticker") != ticker:
                continue
            if doc_type and doc.get("doc_type") != doc_type:
                continue
            text = doc.get("text", "").lower()
            score = sum(1 for term in query_terms if term in text)
            if score > 0:
                scores.append({**doc, "score": score / len(query_terms)})

        scores.sort(key=lambda x: x["score"], reverse=True)
        return scores[:top_k]

    def _merge_results(self, vector: List[dict], keyword: List[dict]) -> List[dict]:
        """Fusion: 70% vector + 30% keyword."""
        merged = {r.get("text", "")[:100]: r for r in vector}
        for r in keyword:
            key = r.get("text", "")[:100]
            if key in merged:
                merged[key]["score"] = merged[key]["score"] * 0.7 + r["score"] * 0.3
            else:
                merged[key] = {**r, "score": r["score"] * 0.3}

        results = list(merged.values())
        results.sort(key=lambda x: x["score"], reverse=True)
        return results

    def _rerank(self, query: str, candidates: List[dict], top_k: int) -> List[dict]:
        """
        Cross-encoder rerank. Uses a lightweight model to re-score
        (query, document) pairs for better precision.
        Falls back to vector scores on any error.
        """
        try:
            from sentence_transformers import CrossEncoder
            model = CrossEncoder("BAAI/bge-reranker-base")
            pairs = [[query, c["text"][:2000]] for c in candidates]
            scores = model.predict(pairs)
            for i, c in enumerate(candidates):
                c["rerank_score"] = float(scores[i])
            candidates.sort(key=lambda x: x.get("rerank_score", 0), reverse=True)
        except Exception:
            pass  # Network error, missing model, etc. — keep vector scores

        return candidates[:top_k]
