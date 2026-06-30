"""
RAG Tool — Retrieval-Augmented Generation for financial knowledge.
Stateless retrieval: loads vector store, queries, returns context.
"""
from typing import Any, Optional


class RAGRetriever:
    """
    Retrieves financial documents from vector store.

    Uses ChromaDB for local dev, switchable to Pinecone/Weaviate for production.
    Embedding model: sentence-transformers/all-MiniLM-L6-v2 (lightweight default).
    """

    def __init__(self, persist_dir: str = "./chroma_db"):
        self.persist_dir = persist_dir
        self._collection: Any = None

    def _get_collection(self):
        """Lazy-load ChromaDB collection."""
        if self._collection is None:
            try:
                import chromadb
                from chromadb.config import Settings

                client = chromadb.PersistentClient(
                    path=self.persist_dir,
                    settings=Settings(anonymized_telemetry=False),
                )
                self._collection = client.get_or_create_collection(
                    name="sas_financial_docs",
                    metadata={"description": "SAS financial research & earnings documents"},
                )
            except ImportError:
                self._collection = False  # Sentinel for unavailable
        return self._collection if self._collection is not False else None

    def query(
        self, query_text: str, n_results: int = 5
    ) -> dict[str, Any]:
        """
        Query the RAG knowledge base.

        Returns:
            dict with: chunks, scores, hit_rate approximation
        """
        collection = self._get_collection()
        if collection is None:
            return {
                "chunks": [],
                "scores": [],
                "hit_rate": 0.0,
                "status": "unavailable — install chromadb and add documents",
            }

        try:
            results = collection.query(
                query_texts=[query_text],
                n_results=n_results,
                include=["documents", "distances"],
            )

            documents = results.get("documents", [[]])[0]
            distances = results.get("distances", [[]])[0]

            # Convert distance to similarity score (cosine distance to similarity)
            scores = [round(1.0 - min(d, 2.0) / 2.0, 3) for d in distances] if distances else []

            # Approximate hit rate: % of results with reasonable similarity
            hit_count = sum(1 for s in scores if s > 0.5)
            hit_rate = round(hit_count / max(len(scores), 1), 3)

            return {
                "chunks": documents,
                "scores": scores,
                "hit_rate": hit_rate,
                "total_indexed": collection.count(),
                "status": "ok",
            }
        except Exception as e:
            return {"chunks": [], "scores": [], "hit_rate": 0.0, "status": f"error: {str(e)}"}

    def add_documents(self, documents: list[str], metadatas: Optional[list[dict]] = None, ids: Optional[list[str]] = None):
        """Add documents to the vector store."""
        collection = self._get_collection()
        if collection is None:
            return {"status": "error", "reason": "ChromaDB not available"}

        if ids is None:
            import uuid
            ids = [str(uuid.uuid4()) for _ in documents]

        collection.add(documents=documents, metadatas=metadatas, ids=ids)
        return {"status": "ok", "added": len(documents)}
