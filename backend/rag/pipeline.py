"""
RAG Pipeline — End-to-end ingestion + retrieval for SAS Agent system.

Integrates: Chunker → Embedding → Milvus → Hybrid Search → LLM Context.
"""
from typing import List, Optional
from rag.embedding import EmbeddingEngine
from rag.chunker import FinancialChunker, ChunkMetadata
from rag.vector_store import MilvusStore
from rag.retriever import HybridRetriever


class RAGPipeline:
    """
    Complete RAG pipeline for SAS.

    Usage:
      pipeline = RAGPipeline()
      pipeline.ingest_document(text, metadata)  # Ingest one doc
      results = pipeline.search("query")         # Retrieve
      context = pipeline.build_context(results)  # Format for LLM
    """

    def __init__(
        self,
        milvus_uri: str = "./chroma_rag_db",
        embedding_model: str = "BAAI/bge-large-zh-v1.5",
    ):
        self.embedding = EmbeddingEngine(model_name=embedding_model)
        self.chunker = FinancialChunker()
        self.store = MilvusStore(uri=milvus_uri)
        self.retriever = HybridRetriever(self.store, self.embedding)

    def ingest_document(
        self,
        text: str,
        ticker: str = "",
        doc_type: str = "report",
        section: str = "",
        date: str = "",
        source: str = "",
    ) -> int:
        """
        Ingest a single document:
        text → chunk → embed → Milvus insert.

        Returns number of chunks created.
        """
        metadata = ChunkMetadata(
            ticker=ticker,
            doc_type=doc_type,
            section=section,
            date=date,
            source=source,
        )

        chunks = self.chunker.chunk(text, metadata)
        if not chunks:
            return 0

        texts = [c.text for c in chunks]
        embeddings = self.embedding.embed_documents(texts)
        self.store.insert(chunks, embeddings)

        return len(chunks)

    def ingest_batch(
        self,
        documents: List[dict],
    ) -> int:
        """
        Ingest multiple documents.

        Each doc: {text, ticker, doc_type, section, date, source}
        Returns total chunks ingested.
        """
        total = 0
        for doc in documents:
            total += self.ingest_document(
                text=doc["text"],
                ticker=doc.get("ticker", ""),
                doc_type=doc.get("doc_type", "report"),
                section=doc.get("section", ""),
                date=doc.get("date", ""),
                source=doc.get("source", ""),
            )
        return total

    def search(
        self,
        query: str,
        top_k: int = 5,
        filter_ticker: Optional[str] = None,
        filter_doc_type: Optional[str] = None,
    ) -> dict:
        """
        Full retrieval pipeline: vector + keyword + rerank.

        Returns:
          {
            "chunks": [...results...],
            "hit_rate": float,
            "total_indexed": int,
            "query": str,
          }
        """
        results = self.retriever.search(
            query=query,
            top_k=top_k,
            filter_ticker=filter_ticker,
            filter_doc_type=filter_doc_type,
            use_rerank=True,
        )

        total = self.store.count()
        hit_count = len([r for r in results if r.get("score", 0) > 0.5])
        hit_rate = round(hit_count / max(len(results), 1), 3)

        return {
            "chunks": results,
            "hit_rate": hit_rate,
            "total_indexed": total,
            "query": query,
        }

    def build_context(self, results: dict, max_tokens: int = 4000) -> str:
        """
        Format search results into LLM context string.
        Includes metadata for traceability.
        """
        chunks = results.get("chunks", [])
        if not chunks:
            return "（知识库中未找到相关内容）"

        parts = ["以下是知识库中检索到的相关金融文档片段：\n"]
        token_count = 0

        for i, chunk in enumerate(chunks):
            source_info = f"[来源: {chunk.get('ticker', 'N/A')} {chunk.get('doc_type', '')} {chunk.get('section', '')} {chunk.get('date', '')}]"
            snippet = f"--- 片段 {i + 1} {source_info} (相似度: {chunk.get('score', 0):.3f}) ---\n{chunk.get('text', '')}\n"
            parts.append(snippet)
            token_count += len(snippet) // 2  # rough estimate
            if token_count > max_tokens:
                parts.append(f"\n... (截断，共 {len(chunks)} 个片段，仅展示前 {i + 1} 个)")
                break

        parts.append(f"\n命中率: {results.get('hit_rate', 0) * 100:.1f}% | 总索引: {results.get('total_indexed', 0)} 个文档块")

        return "\n".join(parts)

    @property
    def stats(self) -> dict:
        return {
            "total_chunks": self.store.count(),
            "embedding_model": self.embedding.model_name,
            "embedding_dim": self.embedding.dimension,
        }
