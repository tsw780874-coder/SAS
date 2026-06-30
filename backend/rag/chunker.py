"""
Financial Chunker — Section-aware text splitting for financial documents.

Chunking strategy (per user spec):
  - 10-K / Annual reports: 500-1000 tokens, overlap 100, section-aware
  - News / RSS: 200-500 tokens, overlap 50
  - Knowledge (Investopedia/etc): 300-600 tokens, overlap 50-100
  - PDF reports: 400-800 tokens, overlap 100-150, structure+chunk hybrid

Metadata REQUIRED per chunk:
  - ticker: stock symbol
  - doc_type: "10-K" | "10-Q" | "news" | "knowledge" | "report"
  - section: document section name
  - date: document date
"""
from dataclasses import dataclass, field
from typing import List, Optional
import re


@dataclass
class ChunkMetadata:
    ticker: str = ""
    doc_type: str = ""  # 10-K, 10-Q, news, knowledge, report
    section: str = ""
    date: str = ""
    source: str = ""
    tags: List[str] = field(default_factory=list)


@dataclass
class Chunk:
    text: str
    metadata: ChunkMetadata
    chunk_index: int
    token_count: int


class FinancialChunker:
    """
    Section-aware financial document chunker.

    Chunking priority:
      1. Split by financial sections (Item 1, Item 1A, Item 7, etc. for 10-K)
      2. Split by paragraph within sections
      3. Apply token limit as fallback
    """

    # SEC 10-K/10-Q section markers
    SEC_SECTIONS = [
        r"Item\s+1[\.\s]*Business",
        r"Item\s+1A[\.\s]*Risk\s+Factors",
        r"Item\s+1B[\.\s]*Unresolved",
        r"Item\s+2[\.\s]*Properties",
        r"Item\s+3[\.\s]*Legal\s+Proceedings",
        r"Item\s+5[\.\s]*Market",
        r"Item\s+7[\.\s]*Management.*Discussion",
        r"Item\s+7A[\.\s]*Quantitative",
        r"Item\s+8[\.\s]*Financial\s+Statements",
        r"Item\s+9[\.\s]*Changes",
        r"Item\s+15[\.\s]*Exhibits",
        # Chinese equivalents
        r"第[一二三四五六七八九十]节",
        r"风险因素",
        r"管理层讨论与分析",
        r"财务报表",
        r"经营情况",
    ]

    def __init__(
        self,
        default_chunk_size: int = 500,
        default_overlap: int = 100,
        news_chunk_size: int = 350,
        news_overlap: int = 50,
        knowledge_chunk_size: int = 450,
        knowledge_overlap: int = 75,
        report_chunk_size: int = 600,
        report_overlap: int = 125,
    ):
        self.default_chunk_size = default_chunk_size
        self.default_overlap = default_overlap
        self.news_chunk_size = news_chunk_size
        self.news_overlap = news_overlap
        self.knowledge_chunk_size = knowledge_chunk_size
        self.knowledge_overlap = knowledge_overlap
        self.report_chunk_size = report_chunk_size
        self.report_overlap = report_overlap

    def chunk(
        self,
        text: str,
        metadata: ChunkMetadata,
    ) -> List[Chunk]:
        """Main entry: chunk text by document type."""
        chunk_size, overlap = self._get_params(metadata.doc_type)

        # Step 1: Try section-based splitting
        sections = self._split_by_sections(text)

        # Step 2: Chunk each section
        chunks: List[Chunk] = []
        for section_name, section_text in sections:
            section_chunks = self._chunk_text(
                section_text, chunk_size, overlap
            )
            for i, chunk_text in enumerate(section_chunks):
                meta = ChunkMetadata(
                    ticker=metadata.ticker,
                    doc_type=metadata.doc_type,
                    section=section_name or metadata.section,
                    date=metadata.date,
                    source=metadata.source,
                    tags=metadata.tags,
                )
                chunks.append(Chunk(
                    text=chunk_text,
                    metadata=meta,
                    chunk_index=len(chunks),
                    token_count=self._estimate_tokens(chunk_text),
                ))

        return chunks

    def _get_params(self, doc_type: str) -> tuple[int, int]:
        """Get chunk size and overlap for document type."""
        if doc_type in ("news", "rss"):
            return self.news_chunk_size, self.news_overlap
        elif doc_type in ("knowledge", "wiki", "investopedia"):
            return self.knowledge_chunk_size, self.knowledge_overlap
        elif doc_type in ("report", "pdf", "research"):
            return self.report_chunk_size, self.report_overlap
        else:
            return self.default_chunk_size, self.default_overlap

    def _split_by_sections(self, text: str) -> List[tuple[str, str]]:
        """
        Split text by financial section markers.
        Returns list of (section_name, section_text).
        """
        # Build combined regex
        pattern = "|".join(f"({s})" for s in self.SEC_SECTIONS)
        matches = list(re.finditer(pattern, text, re.IGNORECASE))

        if not matches:
            return [("", text)]

        sections = []
        for i, match in enumerate(matches):
            start = match.end()
            end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
            section_name = match.group(0).strip()
            section_text = text[start:end].strip()
            if section_text:
                sections.append((section_name, section_text))

        return sections

    def _chunk_text(self, text: str, chunk_size: int, overlap: int) -> List[str]:
        """
        Split text into overlapping chunks.
        Priority: paragraph boundaries → sentence boundaries → character split.
        """
        paragraphs = text.split("\n\n")
        chunks: List[str] = []
        current = ""

        for para in paragraphs:
            para = para.strip()
            if not para:
                continue

            candidate = current + ("\n\n" if current else "") + para

            if self._estimate_tokens(candidate) <= chunk_size:
                current = candidate
            else:
                # Current chunk is full — save it
                if current:
                    chunks.append(current)
                # If single paragraph exceeds limit, split by sentences
                if self._estimate_tokens(para) > chunk_size:
                    sub_chunks = self._split_long_paragraph(para, chunk_size, overlap)
                    chunks.extend(sub_chunks)
                    current = ""
                else:
                    current = para

        if current:
            chunks.append(current)

        # Add overlap between consecutive chunks
        if overlap > 0 and len(chunks) > 1:
            overlapped = [chunks[0]]
            for i in range(1, len(chunks)):
                prev_end = chunks[i - 1][-overlap:] if len(chunks[i - 1]) > overlap else chunks[i - 1]
                overlapped.append(prev_end + "\n" + chunks[i])
            chunks = overlapped

        return chunks

    def _split_long_paragraph(self, text: str, chunk_size: int, overlap: int) -> List[str]:
        """Split an overlong paragraph into sentence-aware chunks."""
        sentences = re.split(r'(?<=[。！？.!?])\s+', text)
        chunks = []
        current = ""
        for sent in sentences:
            candidate = current + sent
            if self._estimate_tokens(candidate) <= chunk_size:
                current = candidate
            else:
                if current:
                    chunks.append(current)
                current = sent
        if current:
            chunks.append(current)
        return chunks

    def _estimate_tokens(self, text: str) -> int:
        """Rough token count: ~1.3 tokens per Chinese char, ~0.75 per English word."""
        chinese_chars = len(re.findall(r'[一-鿿]', text))
        english_words = len(re.findall(r'[a-zA-Z]+', text))
        return int(chinese_chars * 1.3 + english_words * 0.75)
