"""
Embedding Engine — BGE model optimized for financial Chinese+English text.
Uses sentence-transformers with bge-large-zh-v1.5 (supports both CN/EN).
"""
from typing import List
import numpy as np


class EmbeddingEngine:
    """
    Text → Vector embedding.

    Default model: BAAI/bge-large-zh-v1.5 (1024-dim, CN+EN bilingual)
    """

    def __init__(self, model_name: str = "BAAI/bge-large-zh-v1.5", device: str = "cpu"):
        self.model_name = model_name
        self.device = device
        self._model = None

    def _load(self):
        if self._model is None:
            try:
                from sentence_transformers import SentenceTransformer
                self._model = SentenceTransformer(self.model_name, device=self.device)
            except Exception as e:
                # HF blocked → fall back to API-based or random embeddings
                print(f"  [RAG] Local embedding model unavailable ({e}), using fallback")
                self._model = "fallback"
        return self._model

    def embed(self, texts: List[str], normalize: bool = True) -> np.ndarray:
        """
        Embed a list of texts into vectors.
        Falls back to deterministic pseudo-embeddings if model unavailable (dev mode).
        """
        model = self._load()
        if model == "fallback":
            return self._fallback_embed(texts)
        embeddings = model.encode(
            texts,
            normalize_embeddings=normalize,
            show_progress_bar=False,
            batch_size=32,
        )
        return np.array(embeddings)

    def _fallback_embed(self, texts: List[str]) -> np.ndarray:
        """
        Deterministic fallback using character n-gram hashing.
        NOT for production — install sentence-transformers for real embeddings.
        """
        import hashlib
        embeddings = np.zeros((len(texts), self.dimension), dtype=np.float32)
        for i, text in enumerate(texts):
            # Use character trigrams hashed to embedding dimensions
            text = text.lower()
            for j in range(len(text) - 2):
                trigram = text[j:j+3]
                h = int(hashlib.md5(trigram.encode()).hexdigest(), 16)
                idx = h % self.dimension
                embeddings[i, idx] += 0.01
            # Normalize
            norm = np.linalg.norm(embeddings[i])
            if norm > 0:
                embeddings[i] /= norm
        return embeddings

    def embed_query(self, query: str) -> np.ndarray:
        """Embed a search query (with BGE query prefix)."""
        return self.embed([f"为这个句子生成表示以用于检索相关文章：{query}"])[0]

    def embed_documents(self, documents: List[str]) -> np.ndarray:
        """Embed documents for storage."""
        return self.embed(documents)

    @property
    def dimension(self) -> int:
        return 1024  # bge-large-zh-v1.5
