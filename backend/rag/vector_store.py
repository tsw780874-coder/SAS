"""
Vector Store abstraction — ChromaDB (local dev) / Milvus (production).

Uses ChromaDB for Windows-compatible local development.
Switch to Milvus via config for production deployment.
"""
from typing import List, Optional
import numpy as np
from rag.chunker import Chunk, ChunkMetadata


class MilvusStore:
    """
    Vector store backed by ChromaDB (local dev) with Milvus-compatible API.

    Schema per chunk:
      - id: auto-generated
      - text: chunk content
      - embedding: float vector (1024-dim)
      - metadata: {ticker, doc_type, section, date, source, chunk_index}
    """

    COLLECTION_NAME = "sas_financial_docs"

    def __init__(self, uri: str = "./chroma_rag_db"):
        self.uri = uri
        self._client = None
        self._collection = None

    def _connect(self):
        """Lazy connect to ChromaDB."""
        if self._client is not None:
            return
        import chromadb
        self._client = chromadb.PersistentClient(path=self.uri)

    def _get_collection(self):
        """Get or create collection."""
        if self._collection is not None:
            return self._collection
        self._connect()
        self._collection = self._client.get_or_create_collection(
            name=self.COLLECTION_NAME,
            metadata={"description": "SAS Financial Documents — RAG Knowledge Base"},
        )
        return self._collection

    def insert(self, chunks: List[Chunk], embeddings: np.ndarray):
        """Insert chunks with embeddings."""
        collection = self._get_collection()
        ids = [f"chunk_{chunks[0].metadata.ticker}_{chunks[0].metadata.doc_type}_{c.chunk_index}" for c in chunks]
        # Ensure unique IDs
        import uuid
        ids = [f"{id_}_{uuid.uuid4().hex[:6]}" for id_ in ids]

        documents = [c.text for c in chunks]
        metadatas = [
            {
                "ticker": c.metadata.ticker,
                "doc_type": c.metadata.doc_type,
                "section": c.metadata.section,
                "date": c.metadata.date,
                "source": c.metadata.source,
                "chunk_index": c.chunk_index,
            }
            for c in chunks
        ]
        embeddings_list = embeddings.tolist()

        collection.add(
            ids=ids,
            documents=documents,
            metadatas=metadatas,
            embeddings=embeddings_list,
        )

    def search(
        self,
        query_embedding: np.ndarray,
        top_k: int = 5,
        filter_expr: Optional[str] = None,
    ) -> List[dict]:
        """
        Vector similarity search with optional metadata filter.

        ChromaDB filter format (different from Milvus):
          {"ticker": "AAPL"}
          {"$and": [{"ticker": "AAPL"}, {"doc_type": "10-K"}]}
        """
        collection = self._get_collection()

        # Convert Milvus-style filter to ChromaDB where clause
        where = self._parse_filter(filter_expr) if filter_expr else None

        results = collection.query(
            query_embeddings=[query_embedding.tolist()],
            n_results=top_k,
            where=where,
            include=["documents", "metadatas", "distances"],
        )

        output = []
        if results["ids"] and results["ids"][0]:
            for i in range(len(results["ids"][0])):
                meta = results["metadatas"][0][i] if results["metadatas"] else {}
                distance = results["distances"][0][i] if results["distances"] else 0
                # Convert distance to similarity score
                score = round(1.0 / (1.0 + distance), 3) if distance else 1.0
                output.append({
                    "text": results["documents"][0][i] if results["documents"] else "",
                    "ticker": meta.get("ticker", ""),
                    "doc_type": meta.get("doc_type", ""),
                    "section": meta.get("section", ""),
                    "date": meta.get("date", ""),
                    "source": meta.get("source", ""),
                    "score": score,
                })
        return output

    def _parse_filter(self, expr: str) -> Optional[dict]:
        """
        Parse simple Milvus-style filter to ChromaDB where clause.
        Supports: ticker == "AAPL", doc_type == "10-K", simple AND
        """
        import re
        conditions = []
        parts = expr.split(" and ")
        for part in parts:
            match = re.match(r'(\w+)\s*==\s*"([^"]+)"', part.strip())
            if match:
                conditions.append({match.group(1): match.group(2)})
        if len(conditions) == 0:
            return None
        if len(conditions) == 1:
            return conditions[0]
        return {"$and": conditions}

    def count(self) -> int:
        """Total chunks in collection."""
        try:
            collection = self._get_collection()
            return collection.count()
        except Exception:
            return 0
