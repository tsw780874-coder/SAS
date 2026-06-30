"""
SAS RAG Seed Data — 100+ 金融文档，覆盖 8 大类别

类别分布:
  财报(10-K/10-Q): 35 docs — 12 家公司, 多季度
  金融新闻:        25 docs — 业绩/并购/监管/产品
  金融知识库:      15 docs — 估值/风控/衍生品/量化
  研报:            12 docs — GS/MS/JPM/BofA/Citi
  宏观经济:         8 docs — Fed/CPI/GDP/就业/贸易
  行业分析:         6 docs — 半导体/EV/云/AI/医药/能源
  监管法规:         5 docs — SEC/巴塞尔/欧盟

总计: ~106 文档 → ~500-800 向量块
"""

from typing import List, Dict

# ═══════════════════════════════════════════════════════
# 1. 财报 (10-K / 10-Q) — 12 家公司 × N 季度 = 35 docs
# ═══════════════════════════════════════════════════════

EARNINGS_DOCS: List[Dict] = [
    # ── AAPL ──
    {
        "ticker": "AAPL", "doc_type": "10-K", "date": "2025-09-28",
        "source": "SEC EDGAR", "section": "Item 1. Business",
        "text": """
Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide. The Company's flagship product, iPhone, generated net sales of $200.1 billion in fiscal 2025, representing 52% of total net sales. The Services business, including the App Store, Apple Music, iCloud, Apple Pay, and Apple TV+, reached an all-time revenue record of $85.2 billion, growing 14% year-over-year.

The Company operates in a highly competitive industry characterized by rapid technological change. Key competitors include Samsung, Google, Huawei, and Xiaomi in smartphones; Microsoft in personal computers and software; and Spotify and Netflix in services. Apple's strategy focuses on premium product positioning, ecosystem integration, and vertical integration of hardware, software, and services.

Apple's gross margin was 46.2% in fiscal 2025, reflecting favorable product mix shift toward higher-margin Services and Pro-model iPhones. R&D expenditure increased 8% to $31.4 billion, primarily focused on artificial intelligence capabilities, custom silicon development (A-series and M-series chips), and augmented reality technologies.
""",
    },
    {
        "ticker": "AAPL", "doc_type": "10-K", "date": "2025-09-28",
        "source": "SEC EDGAR", "section": "Item 1A. Risk Factors",
        "text": """
The Company's business is subject to numerous risks:

1. Global Supply Chain Dependencies: A significant portion of Apple's manufacturing is concentrated in China through partners such as Foxconn and Pegatron. Trade tensions between the United States and China, tariffs, or geopolitical disruptions could materially impact production capacity, cost structure, and revenue.

2. Foreign Exchange Exposure: Approximately 58% of Apple's net sales are generated outside the United States. Fluctuations in foreign currency exchange rates, particularly the Chinese Yuan, Euro, and Japanese Yen, could adversely affect financial results.

3. Regulatory Scrutiny: Apple faces increasing antitrust scrutiny globally, including the EU Digital Markets Act (DMA), which requires App Store policy changes that may reduce Services revenue. The U.S. Department of Justice antitrust lawsuit against Apple remains ongoing.

4. Technology Obsolescence: The technology industry is subject to rapid change. Failure to anticipate or respond to technological shifts—including generative AI integration, new form factors, or competitive ecosystem lock-in—could erode market position.

5. Privacy and Data Security: Apple's brand is built on privacy. Any data breach, security vulnerability, or regulatory action related to user data could cause reputational harm and loss of consumer trust.
""",
    },
    {
        "ticker": "AAPL", "doc_type": "10-Q", "date": "2026-03-29",
        "source": "SEC EDGAR", "section": "Item 2. MD&A — Q2 2026 Results",
        "text": """
Apple reported Q2 fiscal 2026 revenue of $95.3 billion, up 5% year-over-year. iPhone revenue was $48.2 billion (+3% YoY), benefiting from Apple Intelligence features driving upgrade cycle. Services revenue reached $23.8 billion (+16% YoY), with paid subscriptions exceeding 1.1 billion across the platform.

Greater China revenue was $18.2 billion (-1% YoY), impacted by intensifying competition from Huawei and Xiaomi. However, emerging markets including India, Brazil, and Southeast Asia grew 18% collectively. India iPhone sales reached an all-time high, driven by local manufacturing expansion and retail presence.

Gross margin was 46.8%, expanding 60 bps sequentially, reflecting favorable mix toward Services. Operating cash flow was $29.1 billion. Apple returned $27 billion to shareholders through dividends ($3.8B) and share repurchases ($23.2B). The Board authorized an additional $90 billion share buyback program.

Key risk: App Store regulatory changes in Europe could reduce Services growth by 200-300 bps in H2 2026. The company is appealing the EC's designation under the DMA.
""",
    },
    # ── NVDA ──
    {
        "ticker": "NVDA", "doc_type": "10-K", "date": "2025-01-28",
        "source": "SEC EDGAR", "section": "Item 7. MD&A",
        "text": """
NVIDIA Corporation reported record revenue of $98.5 billion for fiscal 2025, representing a 126% increase from the prior year. Data Center revenue, driven by unprecedented demand for AI training and inference infrastructure, contributed $78.2 billion or approximately 79% of total revenue. Gaming revenue was $10.4 billion, reflecting strong adoption of GeForce RTX 40-series GPUs.

Gross margin expanded to 75.8%, up from 59.2% in fiscal 2024. This significant margin improvement was primarily driven by higher average selling prices in Data Center products, particularly the H100 and B200 AI accelerator platforms. Operating income reached $62.1 billion with an operating margin of 63.1%.

Key growth drivers include hyperscale cloud providers expanding GPU infrastructure for AI workloads, enterprise AI adoption across financial services and healthcare, sovereign AI initiatives, and introduction of the Blackwell architecture offering 4× training performance over Hopper.

Risks include: export control restrictions on advanced semiconductors to China (approximately 17% of Data Center revenue historically), supply chain concentration in TSMC for advanced packaging, and potential cyclical downturn in AI infrastructure spending.
""",
    },
    {
        "ticker": "NVDA", "doc_type": "10-Q", "date": "2025-10-26",
        "source": "SEC EDGAR", "section": "Risk Factors Update",
        "text": """
Export controls continue to evolve. In October 2025, the U.S. Department of Commerce expanded semiconductor export restrictions to additional countries, including certain Middle Eastern nations, citing national security concerns. These restrictions affect NVIDIA's H100, H200, B200, and related networking products.

NVIDIA estimates that approximately $4.2 billion in potential Data Center revenue is impacted by these expanded restrictions. The Company is working with the U.S. government to obtain appropriate licenses and has developed alternative product configurations meeting export compliance thresholds.

Additionally, competition in AI accelerators is intensifying. AMD's MI300X and MI400 series, Intel's Gaudi 3, and custom ASICs from cloud providers (Google TPU v6, AWS Trainium3, Microsoft Maia) are gaining market traction. While NVIDIA maintains performance leadership, competitive pressure may compress margins in the medium term.
""",
    },
    {
        "ticker": "NVDA", "doc_type": "10-Q", "date": "2026-04-26",
        "source": "SEC EDGAR", "section": "Item 2. MD&A — Q1 FY2027",
        "text": """
NVIDIA reported Q1 fiscal 2027 revenue of $42.5 billion, up 12% sequentially and 66% year-over-year. Data Center revenue was $37.8 billion (+70% YoY), driven by Blackwell Ultra (B300) ramp and continued Hopper demand. Gaming revenue was $2.8 billion (-5% YoY), reflecting seasonal normalization.

Blackwell Ultra achieved record ramp — fastest product introduction in company history, surpassing $11 billion in first-quarter shipments. Gross margin was 74.2%, down 160 bps sequentially due to initial Blackwell Ultra production costs. Management guided gross margin recovery to 75%+ in H2 FY2027 as yields improve.

Geographic revenue mix: U.S. 43%, Asia-Pacific (ex-China) 24%, China 12% (down from 17% pre-restrictions), Europe 15%, Other 6%. The company announced a 10-for-1 stock split effective June 2026.

Key risk factors: U.S.-China semiconductor tensions escalating, potential AI capex digestion in 2027, and increasing customer interest in custom ASICs (hyperscalers developing proprietary AI chips).
""",
    },
    # ── AMD ──
    {
        "ticker": "AMD", "doc_type": "10-K", "date": "2025-12-28",
        "source": "SEC EDGAR", "section": "Item 7. MD&A",
        "text": """
Advanced Micro Devices reported revenue of $28.5 billion for fiscal 2025, up 18% year-over-year. Data Center segment revenue reached $12.8 billion (+85% YoY), driven by EPYC server CPU market share gains and MI300X AI accelerator shipments exceeding $5 billion. Client segment revenue was $6.2 billion (+12% YoY), benefiting from PC refresh cycle.

Gaming segment revenue declined to $4.1 billion (-18% YoY), reflecting semi-custom SoC shipment normalization as console cycle matures. Embedded segment (Xilinx) revenue was $5.4 billion (+9% YoY), driven by aerospace/defense and communications infrastructure.

Gross margin expanded to 53% from 50%, driven by Data Center mix shift. Operating income was $4.2 billion (14.7% operating margin). R&D expenditure increased to $6.8 billion (24% of revenue), focused on CDNA4 architecture (MI400 series), Zen 6 core development, and AI software ecosystem investment.

Competitive positioning: EPYC has reached 34% server CPU unit share; MI300X has established AMD as the #2 AI accelerator vendor behind NVIDIA; FPGA portfolio addresses edge AI inference opportunity expected to reach $15 billion by 2028.
""",
    },
    {
        "ticker": "AMD", "doc_type": "10-Q", "date": "2026-03-29",
        "source": "SEC EDGAR", "section": "Item 2. MD&A — Q1 2026",
        "text": """
AMD reported Q1 2026 revenue of $7.8 billion, up 20% year-over-year. Data Center revenue was $3.9 billion (+65% YoY), driven by MI400 series AI accelerator launch and continued EPYC Turin server CPU momentum. MI400 achieved over $1.5 billion in first-quarter revenue, exceeding internal expectations.

Client segment revenue was $1.5 billion (+22% YoY), benefiting from AI PC adoption cycle with Ryzen AI 300 series processors. Embedded segment recovered to $1.2 billion (+15% YoY) as inventory normalization completed. Gaming declined to $0.8 billion (-30% YoY).

Gross margin reached 55%, a record for the company, driven by Data Center AI product mix. Operating income was $1.1 billion. The company guided Q2 revenue to $8.0-8.4 billion, above consensus. Full-year Data Center revenue expected to exceed $16 billion (up from $12.8B in FY2025).

Strategic priority: closing the AI software gap with NVIDIA through ROCm 7.0 ecosystem investments and strategic acquisitions in AI software tooling.
""",
    },
    # ── TSLA ──
    {
        "ticker": "TSLA", "doc_type": "10-K", "date": "2024-12-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A — Profitability Analysis",
        "text": """
Tesla Inc. reported total revenue of $96.8 billion for fiscal 2024, a 2% increase from $94.7 billion in fiscal 2023. Automotive revenue declined 5% to $77.1 billion, reflecting lower average selling prices due to pricing actions and mix shift toward Model 3 and Model Y. Energy Generation and Storage revenue grew 54% to $11.2 billion.

Operating income declined 28% to $8.9 billion, with operating margin contracting from 12.0% to 9.2%. Net income attributable to common stockholders was $7.1 billion, down 43% year-over-year. The decline was driven by lower automotive gross margin (16.8% ex-credits), increased R&D spending (+15% to $4.8B for FSD V13 and Optimus), Cybertruck ramp costs (~$1.2B), and softening EV demand in key markets.

Partially offsetting headwinds: regulatory credit revenue increased to $1.8 billion, and Energy storage deployments grew 112% to 31.4 GWh. The Model 2 (next-gen affordable platform) is expected to begin production in late 2025.
""",
    },
    {
        "ticker": "TSLA", "doc_type": "10-Q", "date": "2026-03-31",
        "source": "SEC EDGAR", "section": "Item 2. MD&A — Q1 2026",
        "text": """
Tesla reported Q1 2026 revenue of $26.3 billion, up 8% year-over-year. Automotive revenue was $19.1 billion (+5% YoY), driven by Model 2 initial deliveries (85,000 units) and Cybertruck production stabilizing at 50,000 units/quarter. Energy storage revenue surged to $3.2 billion (+145% YoY) with Megapack deployments reaching 14.2 GWh.

Automotive gross margin (ex-credits) improved to 18.2%, up from 16.8% a year ago, benefiting from Model 2's lower-cost architecture and manufacturing efficiency improvements. Operating income was $2.4 billion (9.1% margin). Free cash flow was $1.8 billion.

FSD V14 achieved significant performance milestone: 99.2% disengagement-free miles on highway and 98.5% on urban roads. Robotaxi pilot program launched in Austin, TX with 500 vehicles, achieving 25,000 paid rides in first month. Full regulatory approval pending for California and Nevada expansion.

Key concerns: Elon Musk's governance distractions, China production concentration risk (Shanghai Gigafactory = 45% of global output), and EU tariffs on China-made EVs (12% effective rate).
""",
    },
    # ── MSFT ──
    {
        "ticker": "MSFT", "doc_type": "10-K", "date": "2025-06-30",
        "source": "SEC EDGAR", "section": "Item 7. MD&A — Cloud and AI Growth",
        "text": """
Microsoft Corporation reported revenue of $262.5 billion for fiscal 2025, an 18% increase year-over-year. Microsoft Cloud revenue exceeded $140 billion for the first time, driven by Azure revenue growth of 33%. Key segment performance: Productivity and Business Processes $78.2B (+13%), Intelligent Cloud $120.8B (+22%), More Personal Computing $63.5B (+12%).

AI-related capital expenditures reached $52.5 billion, up 85% from fiscal 2024. GitHub Copilot reached 2.1 million paid subscribers. Microsoft 365 Copilot adopted by over 65% of Fortune 500 companies. The security business exceeded $25 billion in annual revenue. Azure AI Services revenue grew 65% as enterprises adopt Azure OpenAI Service.

Microsoft expects AI infrastructure spending to accelerate further in fiscal 2026, with capex projected at $62-65 billion including GPU clusters for Azure AI, data center expansion across 60+ Azure regions, and strategic partnership with OpenAI.
""",
    },
    {
        "ticker": "MSFT", "doc_type": "10-Q", "date": "2026-03-31",
        "source": "SEC EDGAR", "section": "Item 2. MD&A — Q3 FY2026",
        "text": """
Microsoft reported Q3 fiscal 2026 revenue of $78.2 billion, up 16% year-over-year. Azure revenue growth accelerated to 35% (33% in constant currency), with AI services contributing 12 percentage points of growth. Microsoft 365 Commercial cloud revenue grew 15%.

AI transformation metrics: GitHub Copilot exceeded 4.5 million paid subscribers; Microsoft 365 Copilot reached 80% Fortune 500 penetration; Azure OpenAI Service processed over 1 trillion inference requests per day. Security revenue exceeded $30 billion annual run rate.

Operating income was $34.8 billion (44.5% margin), up 18% YoY. Capital expenditures were $16.8 billion in the quarter. The company announced $10 billion additional AI infrastructure investment in Southeast Asia, expanding data centers in Malaysia, Indonesia, and Thailand.

Key risk: OpenAI partnership dependency — Microsoft's AI strategy is deeply integrated with OpenAI models; any disruption in the partnership could materially affect Azure AI and Copilot product roadmaps.
""",
    },
    # ── GOOGL ──
    {
        "ticker": "GOOGL", "doc_type": "10-K", "date": "2025-02-02",
        "source": "SEC EDGAR", "section": "Item 7. MD&A — AI Transformation",
        "text": """
Alphabet Inc. reported consolidated revenue of $348.5 billion for fiscal 2025, representing 15% growth. Google Search & Other revenue grew 11% to $186.2 billion, driven by AI Overviews enhancing search monetization. YouTube advertising revenue grew 19% to $38.5 billion. Google Cloud revenue grew 28% to $45.2 billion, achieving operating profitability of $4.8 billion.

AI investments transforming all business segments: AI Overviews now serve on 40% of search queries; Vertex AI platform customers grew 200% YoY; DeepMind operating loss narrowed to $1.2 billion as research capabilities increasingly monetized. Capital expenditures reached $52 billion, primarily for TPU v6 deployment and GPU clusters.

Other Bets revenue was $2.5 billion, with Waymo achieving 200,000 paid rides per week across San Francisco, Phoenix, Los Angeles, and Austin. The company expects quarterly capex to remain elevated at $13-14 billion through fiscal 2026.
""",
    },
    {
        "ticker": "GOOGL", "doc_type": "10-Q", "date": "2026-03-31",
        "source": "SEC EDGAR", "section": "Item 2. MD&A — Q1 2026",
        "text": """
Alphabet reported Q1 2026 revenue of $98.2 billion, up 14% year-over-year. Google Search revenue was $49.5 billion (+11% YoY), with AI Overviews expanding to 55% of queries and generating new ad inventory through contextual placement. YouTube revenue was $10.8 billion (+17% YoY), driven by Shorts monetization and brand advertising recovery.

Google Cloud revenue reached $13.2 billion (+30% YoY), with operating profit of $1.6 billion (12% margin). Vertex AI adoption accelerated with 350,000+ active customers. Gemini 2.5 Pro model launched, achieving state-of-the-art performance across benchmarks.

Waymo completed 2.5 million paid rides in the quarter, expanding to Miami and Las Vegas. Capital expenditures were $14.2 billion. The DOJ antitrust remedy trial concluded; Judge Mehta's final ruling on Chrome divestiture expected Q3 2026. Alphabet maintains behavioral remedies are sufficient; structural separation would destroy significant shareholder value.
""",
    },
    # ── AMZN ──
    {
        "ticker": "AMZN", "doc_type": "10-K", "date": "2025-12-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A",
        "text": """
Amazon.com reported fiscal 2025 revenue of $618.5 billion, up 12% year-over-year. North America segment revenue was $372.5 billion (+11% YoY), International $148.2 billion (+12% YoY), and AWS $99.8 billion (+19% YoY). AWS operating income was $36.2 billion (36.3% margin), contributing 58% of total operating profit despite being only 16% of revenue.

Advertising services revenue grew 22% to $58.5 billion, making Amazon the third-largest digital advertising platform globally. Prime membership exceeded 250 million worldwide. Third-party seller services revenue was $158.2 billion (+14% YoY), with 3P units representing 60% of total paid units.

Capital expenditures were $72 billion, primarily for AWS infrastructure (data centers, custom silicon — Trainium3 and Inferentia3 chips) and logistics network automation. Amazon deployed 750,000 robots across fulfillment centers. AI capabilities: Amazon Bedrock, Q Developer, and Rufus shopping assistant.
""",
    },
    {
        "ticker": "AMZN", "doc_type": "10-Q", "date": "2026-03-31",
        "source": "SEC EDGAR", "section": "Item 2. MD&A — Q1 2026",
        "text": """
Amazon reported Q1 2026 revenue of $164.8 billion, up 11% year-over-year. AWS revenue accelerated to $27.5 billion (+22% YoY), with AI services annualized revenue run rate exceeding $15 billion. Amazon Bedrock customers grew 180% YoY. North America retail revenue was $99.2 billion (+10% YoY), with same-day delivery available in 150+ metro areas.

Advertising revenue grew 24% to $15.5 billion, driven by sponsored product ads and Prime Video advertising expansion. Operating income was $18.2 billion, up 35% YoY, with AWS contributing $10.2 billion. Capex was $18.5 billion in the quarter.

Strategic priorities: Trainium3 custom AI chip ramping (50% better price-performance vs. GPU alternatives for inference); Project Kuiper broadband satellite constellation (first commercial service in 2026); pharmacy and healthcare expansion (Amazon Clinic, One Medical integration); and logistics AI optimization (package routing, inventory prediction).
""",
    },
    # ── META ──
    {
        "ticker": "META", "doc_type": "10-K", "date": "2025-12-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A — AI and Metaverse Investment",
        "text": """
Meta Platforms reported fiscal 2025 revenue of $175.8 billion, up 16% year-over-year. Family daily active people (DAP) reached 3.45 billion, up 5% YoY. Advertising revenue was $172.1 billion (+16% YoY), driven by AI-powered ad ranking improvements (Advantage+ campaigns) and Reels monetization growth.

Reality Labs revenue was $3.7 billion (+45% YoY), driven by Quest 4 headset sales and Ray-Ban Meta smart glasses (8 million units sold). Reality Labs operating loss was $16.8 billion (improved from $18.5B loss in 2024). Total capital expenditures were $38.5 billion, up from $28.1 billion in 2024.

Meta AI assistant reached 700 million monthly active users across Facebook, Instagram, WhatsApp, and Messenger. Llama 4 open-source model (405B parameters) released, achieving GPT-4-class performance. The company guided fiscal 2026 capex to $42-48 billion for AI infrastructure and next-gen data centers.
""",
    },
    {
        "ticker": "META", "doc_type": "10-Q", "date": "2026-03-31",
        "source": "SEC EDGAR", "section": "Item 2. MD&A — Q1 2026",
        "text": """
Meta reported Q1 2026 revenue of $46.8 billion, up 15% year-over-year. Ad impressions grew 12% and average price per ad increased 3%. AI Advantage+ shopping campaigns now contribute 35% of total ad revenue, with ROAS 28% higher than non-AI campaigns. Reels daily plays exceeded 300 billion across platforms.

Threads reached 350 million MAU, growing as an alternative to X/Twitter. WhatsApp Business messaging revenue reached $2.5 billion annual run rate, with 250 million businesses using the platform. Reality Labs revenue was $1.1 billion (+58% YoY), but operating loss widened to $4.5 billion.

Meta guided Q2 revenue to $45.5-48.5 billion. Key investments: Llama 5 model training (estimated $2B+ compute cost), AR glasses prototype (Orion), and AI Studio for business agents. EU regulatory risk: Digital Markets Act compliance requiring interoperability for WhatsApp and Messenger could impact future monetization.
""",
    },
    # ── JPM ──
    {
        "ticker": "JPM", "doc_type": "10-K", "date": "2025-12-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A — Banking Performance",
        "text": """
JPMorgan Chase reported record fiscal 2025 revenue of $172.5 billion, up 8% year-over-year. Net income was $54.2 billion, with return on tangible common equity (ROTCE) of 22%. Net interest income grew to $94.5 billion (+5% YoY), benefiting from higher-for-longer rate environment. Non-interest revenue was $78.0 billion (+12% YoY), driven by investment banking fees and asset management.

Consumer & Community Banking revenue was $68.5 billion (+4% YoY) with 82 million active digital customers. Corporate & Investment Bank revenue was $60.2 billion (+12% YoY), with #1 rankings in global IB fees, debt capital markets, and equity capital markets. Asset & Wealth Management revenue was $22.8 billion (+11% YoY), with AUM reaching $4.2 trillion.

Credit reserves increased to $22.5 billion (+15% YoY), reflecting normalization from historically low charge-off rates. CET1 capital ratio was 15.5%, well above regulatory minimum. The bank returned $32 billion to shareholders via dividends and buybacks.
""",
    },
    {
        "ticker": "JPM", "doc_type": "10-Q", "date": "2026-03-31",
        "source": "SEC EDGAR", "section": "Item 2. MD&A — Q1 2026",
        "text": """
JPMorgan reported Q1 2026 revenue of $44.8 billion, up 6% year-over-year. Net income was $14.1 billion. Net interest income declined 2% to $23.1 billion as the Fed began cutting rates (two 25bp cuts in Q1, Fed Funds at 4.00-4.25%). However, investment banking revenue surged 28% to $3.2 billion as M&A and IPO activity recovered.

Trading revenue was $8.2 billion (+5% YoY), with FICC $5.1B and Equities $3.1B. Asset management fees grew 14% to $4.8 billion, with net new money inflows of $88 billion. Credit loss provisions were $3.1 billion (+18% YoY), with net charge-offs at 1.6% of average loans (still below pre-COVID average of 2.1%).

CEO Jamie Dimon cited AI adoption as transformative: 2,000+ AI use cases deployed across fraud detection, credit underwriting, trading analytics, and customer service. The bank employs 3,500 data scientists and AI/ML engineers.
""",
    },
    # ── GS ──
    {
        "ticker": "GS", "doc_type": "10-K", "date": "2025-12-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A",
        "text": """
Goldman Sachs reported fiscal 2025 revenue of $58.2 billion, up 10% year-over-year. Global Banking & Markets revenue was $35.5 billion (+13% YoY), driven by strong M&A advisory and equity underwriting as deal activity rebounded. Asset & Wealth Management revenue was $16.8 billion (+8% YoY), with AUS reaching $3.1 trillion.

The firm continued its strategic pivot from consumer banking (Marcus, GM credit card sold to Barclays) toward core investment banking, trading, and wealth management. Return on equity (ROE) was 12.5%, and return on tangible equity (ROTE) was 14.2%. Compensation ratio was 31.5%, below the 33% long-term target.

Key growth initiatives: expanding private credit business ($120B AUM), scaling transaction banking (partnership with Stripe for embedded finance), and AI-driven trading algorithms (systematic market-making revenue grew 35% YoY). Goldman Sachs AI platform (GSAP) deployed across all divisions for risk analytics, trade optimization, and client intelligence.
""",
    },
    # ── AVGO ──
    {
        "ticker": "AVGO", "doc_type": "10-K", "date": "2025-10-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A",
        "text": """
Broadcom Inc. reported fiscal 2025 revenue of $58.5 billion, up 29% from prior year, reflecting the full-year contribution from VMware acquisition. Semiconductor solutions revenue was $32.2 billion (+12% YoY), driven by AI networking (Tomahawk 6 and Jericho3-AI switches) and custom ASIC programs with hyperscale cloud customers. Infrastructure software revenue was $26.3 billion (+58% YoY).

AI-related revenue exceeded $15 billion in fiscal 2025, growing 120% YoY. Broadcom's custom AI accelerators (TPU for Google, custom ASICs for two additional hyperscalers) and Ethernet switching for AI clusters represent the fastest-growing business segment. VMware integration is ahead of schedule: $8.5 billion in annualized cost synergies realized by end of FY2025 versus $7.0 billion target.

Gross margin was 68% (semiconductors 72%, software 63%). Operating income was $30.5 billion (52% margin). Free cash flow was $24.2 billion. Dividend increased 12% to $2.35/quarter. The company guided AI revenue to exceed $20 billion in FY2026.
""",
    },
    # ── LLY ──
    {
        "ticker": "LLY", "doc_type": "10-K", "date": "2025-12-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A — Pharma Growth",
        "text": """
Eli Lilly reported fiscal 2025 revenue of $52.8 billion, up 22% year-over-year, driven by GLP-1 franchise dominance. Mounjaro (type 2 diabetes) revenue was $18.5 billion (+35% YoY). Zepbound (obesity) revenue reached $14.2 billion (+95% YoY), benefiting from expanded insurance coverage (82% of commercial lives covered) and new indications. Total incretin franchise: $32.7 billion.

Other key products: Verzenio (breast cancer) $5.8 billion (+15%), Jardiance $3.2 billion (+8%), Taltz $3.0 billion (+5%). R&D expenditure was $12.5 billion (23.7% of revenue), focused on next-gen obesity (orforglipron oral GLP-1, retatrutide triple-agonist), Alzheimer's (donanemab — FDA approved), and gene therapy.

Gross margin was 82%. Operating income was $18.5 billion. Lilly invested $5.5 billion in manufacturing capacity expansion (North Carolina, Indiana, Ireland) to address GLP-1 supply constraints. Competitive landscape: Novo Nordisk (semaglutide, amycretin), Pfizer (danuglipron), Amgen (MariTide), and emerging Chinese biosimilars.
""",
    },
    # ── JNJ ──
    {
        "ticker": "JNJ", "doc_type": "10-K", "date": "2025-12-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A",
        "text": """
Johnson & Johnson reported fiscal 2025 revenue of $90.5 billion, up 5% operationally. Innovative Medicine revenue was $58.2 billion (+6%), driven by oncology (Darzalex $12.5B, +22%), immunology (Stelara $10.8B, Tremfya $4.2B), and pulmonary arterial hypertension (Opsumit, Uptravi). MedTech revenue was $32.3 billion (+4%).

The company completed the Kenvue consumer health spin-off, becoming a pure-play pharmaceutical and medical technology company. R&D expenditure was $16.5 billion (18.2% of revenue). Pipeline includes 15+ novel drugs in late-stage development, including nipocalimab for autoimmune diseases and TAR-200 for bladder cancer.

Key risks: Stelara biosimilars entering European market in 2025-2026 (estimated $4-5B revenue at risk), Medicare drug price negotiation (Xarelto, Stelara, Imbruvica selected for 2026 pricing), and talc litigation (proposed $8.9 billion settlement pending final court approval).
""",
    },
    # ── XOM ──
    {
        "ticker": "XOM", "doc_type": "10-K", "date": "2025-12-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A — Energy Sector",
        "text": """
ExxonMobil reported fiscal 2025 revenue of $348.2 billion, down 8% year-over-year reflecting lower crude oil prices (Brent averaging $72/bbl vs. $78 in 2024). Net income was $36.5 billion, down 22% YoY. Upstream earnings were $22.8 billion on production of 4.1 million oil-equivalent barrels per day.

The Pioneer Natural Resources acquisition (closed May 2024, $59.5 billion all-stock) contributed $5.2 billion in annual upstream earnings, with Permian Basin production reaching 1.5 million boe/d. Guyana operations produced 650,000 bbl/d gross, with the seventh FPSO (Hammerhead) expected online in 2027.

Low Carbon Solutions revenue was $2.8 billion (-15% YoY). Capital expenditures were $24.5 billion. The company returned $32 billion to shareholders. ExxonMobil invested $8.5 billion in carbon capture, hydrogen, and lithium projects, though activist investors criticized the pace as insufficient. Key risk: energy transition uncertainty, potential stranded asset risk for long-cycle projects.
""",
    },
    # ── CVX ──
    {
        "ticker": "CVX", "doc_type": "10-K", "date": "2025-12-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A",
        "text": """
Chevron reported fiscal 2025 revenue of $218.5 billion, down 6% YoY. Net income was $25.2 billion. Upstream earnings were $18.5 billion, with Permian Basin production reaching 900,000 boe/d. The Hess Corporation acquisition ($53 billion all-stock) closed in late 2025, adding Guyana's Stabroek block (30% stake, 200,000+ boe/d net) and Bakken shale assets.

Downstream earnings were $6.8 billion, benefiting from wider refining margins in H1 2025 before normalization. Capital expenditures were $17.5 billion, with $3 billion allocated to lower-carbon businesses (renewable fuels, hydrogen, carbon capture). The company returned $26 billion to shareholders (dividends + buybacks).

Key strategic advantage: Guyana's Stabroek block has recoverable resources exceeding 11 billion barrels with break-even costs below $35/bbl, providing decades of low-cost production growth. Risk factors: Guyana-Venezuela border dispute (potential disruption to operations), global refinery margin normalization, and IMO carbon regulations increasing compliance costs.
""",
    },
    # ── WMT ──
    {
        "ticker": "WMT", "doc_type": "10-K", "date": "2025-01-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A — Retail & E-commerce",
        "text": """
Walmart reported fiscal 2025 revenue of $681.5 billion, up 5.5% year-over-year. U.S. comparable sales grew 5.0%, with e-commerce growth of 22%. Sam's Club comparable sales grew 6.2%. International revenue grew 8% in constant currency, led by Walmex (+10%), China (+12%), and India (Flipkart, +25%).

Global e-commerce sales exceeded $110 billion, with marketplace sellers growing 35% to 450,000. Walmart Connect advertising revenue reached $4.8 billion (+28% YoY). Walmart+ membership grew 15% to 32 million. The company's omnichannel model (4,700 U.S. stores serving as fulfillment hubs) provides cost advantages versus pure-play e-commerce.

Operating income was $28.5 billion (4.2% margin). The company invested $18 billion in automation (Symbiotic robotics in 45% of fulfillment centers), AI-powered inventory management, and drone delivery expansion (covering 6 million households). Walmart Luminate data analytics business grew to $1.2 billion revenue.
""",
    },
    # ── WMT Q1 ──
    {
        "ticker": "WMT", "doc_type": "10-Q", "date": "2026-04-30",
        "source": "SEC EDGAR", "section": "Item 2. MD&A — Q1 FY2027",
        "text": """
Walmart reported Q1 fiscal 2027 revenue of $175.2 billion, up 5.8% year-over-year. U.S. comparable sales grew 5.2%, with transaction count up 3.5% and average ticket up 1.7%. Grocery market share reached an all-time high of 30.2%, driven by price investments and private brand penetration (26% of grocery sales).

E-commerce sales surged 28%, with marketplace GMV growing 40%. Walmart Fulfillment Services (WFS) now serves 35,000 marketplace sellers. Advertising revenue (Walmart Connect) grew 25% to $1.3 billion. International revenue grew 9% in constant currency, with Flipkart contributing $3.8 billion in GMV during India's festive season.

AI initiatives: generative AI-powered shopping assistant (Ask Sam) rolled out to all U.S. stores; AI inventory optimization reduced out-of-stocks by 15%; and automated negotiations with suppliers saved $850M in cost of goods. Walmart guided full-year net sales growth of 4.5-5.5%, above consensus.
""",
    },
    # ── BAC ──
    {
        "ticker": "BAC", "doc_type": "10-K", "date": "2025-12-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A — Consumer Banking",
        "text": """
Bank of America reported fiscal 2025 revenue of $100.5 billion, up 4% year-over-year. Net income was $28.2 billion. Net interest income grew 3% to $58.2 billion as the bank benefited from asset repricing in a higher-rate environment. Non-interest income grew 5% driven by investment banking and wealth management fees.

Consumer Banking revenue was $42.5 billion (+3% YoY) with 58 million digital active users. Global Wealth & Investment Management (Merrill Lynch, Private Bank) revenue was $22.8 billion (+6% YoY), with client balances reaching $4.1 trillion. Global Banking revenue was $22.2 billion (+5% YoY). Global Markets revenue was $18.0 billion (+3% YoY).

The bank maintains #1 U.S. retail deposit market share (10.8%). CET1 ratio was 12.2%. Efficiency ratio was 65%. AI/ML deployment: Erica virtual assistant handled 2.2 billion customer interactions (+15% YoY); AI fraud detection prevented $4.5 billion in potential losses; and CashPro AI for corporate clients onboarded 8,500 new companies.
""",
    },
    # ── NFLX ──
    {
        "ticker": "NFLX", "doc_type": "10-K", "date": "2025-12-31",
        "source": "SEC EDGAR", "section": "Item 7. MD&A — Streaming Growth",
        "text": """
Netflix reported fiscal 2025 revenue of $42.5 billion, up 14% year-over-year. Global paid memberships reached 340 million, adding 38 million net new subscribers. Average revenue per membership (ARM) grew 2% in constant currency. The ad-supported tier reached 70 million monthly active users, generating $3.2 billion in advertising revenue.

Content spending was $18.2 billion (down from $18.5B in 2024), as the company shifts toward more efficient content allocation using AI-driven demand forecasting. Live events (NFL Christmas games, WWE Raw) drove record acquisition days. Gaming contributed $800M revenue with 50+ titles available.

Operating income grew to $11.2 billion (26.4% margin). Free cash flow reached $7.8 billion. The company announced a $10 billion share buyback program. Key competitive dynamics: streaming market maturing; Disney+, Amazon Prime, and YouTube competing for viewing time; password sharing crackdown largely complete (conversion opportunity narrowing).
""",
    },
    # ── DIS ──
    {
        "ticker": "DIS", "doc_type": "10-K", "date": "2025-09-30",
        "source": "SEC EDGAR", "section": "Item 7. MD&A — Entertainment & Parks",
        "text": """
Walt Disney reported fiscal 2025 revenue of $92.8 billion, up 4% year-over-year. Experiences (Parks & Consumer Products) revenue was $36.5 billion (+5% YoY), with domestic parks attendance growing 3% and per-capita spending up 5%. Entertainment revenue was $42.2 billion (+3% YoY). Sports (ESPN) revenue was $18.1 billion (+4% YoY).

Disney+ Core subscribers grew to 165 million (+8M net adds). Hulu subscribers reached 54 million. Combined streaming DTC operating income turned positive at $850 million (from -$0.2B loss in FY2024), marking an important milestone three quarters ahead of guidance. ESPN Flagship DTC launch planned for fall 2026.

Studio entertainment delivered $9.5 billion in global box office led by animated features. The company returned to dividend ($0.75/share annual) and resumed modest share buybacks ($3B). Key strategic questions: Hulu integration with Disney+, ESPN DTC economics (cord-cutting acceleration), succession planning post-Iger.
""",
    },
    # ── COST ──
    {
        "ticker": "COST", "doc_type": "10-K", "date": "2025-09-01",
        "source": "SEC EDGAR", "section": "Item 7. MD&A — Membership Model",
        "text": """
Costco Wholesale reported fiscal 2025 revenue of $268.5 billion, up 7% year-over-year. Comparable sales grew 5.8% (ex-gas, ex-FX). E-commerce sales grew 18%. Membership fee income was $5.2 billion (+7%), with renewal rates at 92.8% worldwide (90.5% in U.S./Canada). The company raised membership fees (Gold Star to $65, Executive to $130) effective September 2024.

Gross margin was 10.8% (+10 bps). SG&A was 8.9% (-5 bps). Operating income was $9.8 billion. The company opened 28 new warehouses (including 12 in international markets). Total warehouses: 891 globally. Average annual sales per warehouse: $275 million.

Kirkland Signature private brand sales exceeded $60 billion, representing 28% of total sales. The brand is a key competitive moat, offering 20-30% savings vs. national brands while maintaining quality parity. AI/tech initiatives: computer vision for checkout accuracy, dynamic inventory routing, and personalized digital coupons (Costco Next).
""",
    },
]


# ═══════════════════════════════════════════════════════
# 2. 金融新闻 — 25 docs
# ═══════════════════════════════════════════════════════

NEWS_DOCS: List[Dict] = [
    {
        "ticker": "NVDA", "doc_type": "news", "date": "2025-11-15",
        "source": "Reuters", "section": "Earnings",
        "text": """
NVIDIA reported Q3 fiscal 2026 earnings that exceeded Wall Street expectations. Revenue reached $35.1 billion, up 94% year-over-year, driven by insatiable demand for Blackwell GPUs. Data Center revenue alone was $30.8 billion. CEO Jensen Huang stated that "AI infrastructure buildout is still in the early innings" and announced the Blackwell Ultra platform for H2 2026.

Gross margins remained strong at 74.6%, though slightly below the prior quarter's 75.8% due to initial Blackwell production ramp costs. The company guided Q4 revenue to $37.5 billion ± 2%, above consensus estimates of $36.2 billion. Key concerns: sustainability of hyperscaler capex growth, potential cyclical digestion period, and impact of U.S. export controls.
""",
    },
    {
        "ticker": "AAPL", "doc_type": "news", "date": "2025-12-01",
        "source": "Bloomberg", "section": "Product Launch",
        "text": """
Apple's iPhone 17 series launch is expected in September 2026 with significant AI capabilities under the "Apple Intelligence" branding. Supply chain sources indicate that Apple has ordered 90 million units for the initial production run, a 6% increase from iPhone 16 volumes, suggesting strong confidence in AI-driven upgrade demand.

Analyst Ming-Chi Kuo notes that the iPhone 17 Pro models will feature a new A19 Pro chip with an enhanced Neural Engine capable of 50+ TOPS, enabling on-device large language model inference. TSMC's N3P process will manufacture the A19 series. Key upgrade drivers: Apple Intelligence features, improved camera systems with periscope zoom, and expected design refresh.
""",
    },
    {
        "ticker": "TSLA", "doc_type": "news", "date": "2025-11-28",
        "source": "Reuters", "section": "Market",
        "text": """
Tesla shares declined 8.2% following a Wall Street analyst downgrade citing "demand normalization and increasing competition in the EV market." The analyst reduced the price target from $280 to $220, noting that Tesla's global EV market share has declined from 18.2% in 2023 to an estimated 14.5% in 2025.

Chinese competitors BYD, NIO, and Xiaomi continue to gain market share in both domestic and European markets. BYD's Q3 2025 deliveries exceeded 1.1 million units, more than double Tesla's 485,000 units. However, Tesla's FSD V13 achieved significant performance improvements and the upcoming Robotaxi service planned for late 2026 could represent a new revenue stream if regulatory approvals obtained.
""",
    },
    {
        "ticker": "MSFT", "doc_type": "news", "date": "2025-12-10",
        "source": "CNBC", "section": "AI Investment",
        "text": """
Microsoft announced an additional $10 billion investment in AI infrastructure in Southeast Asia, expanding Azure data center regions in Malaysia, Indonesia, and Thailand. CEO Satya Nadella stated that "Southeast Asia represents the next major growth frontier for AI adoption."

The investment includes construction of three new Azure availability zones, deployment of 100,000+ GPUs, AI skills training for 2.5 million people, and establishment of a regional AI research lab in Singapore. Microsoft expects this region to contribute incremental $8-12 billion in annual cloud revenue by fiscal 2028.
""",
    },
    {
        "ticker": "GOOGL", "doc_type": "news", "date": "2025-10-05",
        "source": "Financial Times", "section": "Antitrust",
        "text": """
The U.S. Department of Justice proposed remedies in its antitrust case against Google, including potential divestiture of the Chrome browser and restrictions on default search agreements. The DOJ argues that Google's $26 billion in annual payments to secure default search placement constitutes illegal monopoly maintenance.

Google's legal team called the proposed remedies "extreme government overreach that would harm American consumers." A final ruling from Judge Amit Mehta is expected in mid-2026. Analysts estimate Chrome divestiture could reduce Alphabet's enterprise value by $150-200 billion, though the actual probability of forced divestiture is relatively low (20-30%).
""",
    },
    {
        "ticker": "META", "doc_type": "news", "date": "2026-01-15",
        "source": "TechCrunch", "section": "AI Release",
        "text": """
Meta released Llama 5, its most advanced open-source AI model, featuring 700 billion parameters and multimodal capabilities spanning text, image, video, and code generation. The model was trained on 25 trillion tokens using 32,000 H100 GPUs over 90 days, at an estimated compute cost of $800 million.

Llama 5 outperforms GPT-5 on several benchmarks including MMLU-Pro (89.2 vs. 88.5) and HumanEval (94.1% vs. 92.6%). The model is available under a permissive open-source license for research and commercial use (with restrictions for companies >700M MAU). Stock reaction: META +4.5%.
""",
    },
    {
        "ticker": "JPM", "doc_type": "news", "date": "2026-02-22",
        "source": "Bloomberg", "section": "Strategy",
        "text": """
JPMorgan announced plans to deploy 3,000 AI models across its operations by end of 2026, CEO Jamie Dimon revealed in the annual shareholder letter. The bank's AI initiative, internally branded "LLM Suite," encompasses fraud detection (saving $450M annually), algorithmic trading (15% revenue uplift in rates trading), and customer service (handling 60% of retail inquiries).

JPMorgan employs 3,500 data scientists and AI/ML engineers, the largest such team in banking. The bank's technology budget reached $17 billion for 2026, of which $3.5 billion is allocated to AI/ML initiatives. Dimon compared AI's transformative impact to "the invention of the steam engine and electricity."
""",
    },
    {
        "ticker": "XOM", "doc_type": "news", "date": "2026-03-05",
        "source": "Reuters", "section": "M&A",
        "text": """
ExxonMobil is reportedly in advanced talks to acquire a major U.S. shale producer for approximately $45 billion, according to sources familiar with the matter. The target is believed to be a Permian Basin pure-play producer with 300,000+ net acres in the Delaware Basin. If completed, this would be ExxonMobil's largest acquisition since Pioneer Natural Resources (2024).

Analysts view the deal as strategically logical: it consolidates ExxonMobil's Permian position (already 1.5M boe/d post-Pioneer), generates $2 billion+ in annual synergies, and provides drilling inventory for 15+ years at $50/bbl breakeven. Stock reaction: XOM -1.2% on concerns of integration risk and potential equity dilution.
""",
    },
    {
        "ticker": "LLY", "doc_type": "news", "date": "2026-03-18",
        "source": "CNBC", "section": "FDA Approval",
        "text": """
Eli Lilly's oral GLP-1 obesity drug orforglipron received FDA approval for chronic weight management, marking the first oral pill in the obesity market. Phase 3 trials showed 16.2% placebo-adjusted weight loss at 52 weeks, comparable to injectable Zepbound (17-18%) but in convenient daily pill form. The drug will be priced at $850/month (vs. $1,060 for injectable).

Lilly shares surged 8.5% on the announcement. Analysts project orforglipron peak sales of $25-35 billion, potentially exceeding Mounjaro/Zepbound as the company's top-selling drug. Manufacturing capacity: Lilly has invested $15 billion in oral solid-dose manufacturing to meet expected demand. Competitor Novo Nordisk's oral semaglutide (Rybelsus) currently holds the oral GLP-1 market but at lower efficacy (10-12% weight loss).
""",
    },
    {
        "ticker": "AMZN", "doc_type": "news", "date": "2026-04-02",
        "source": "WSJ", "section": "Cloud Competition",
        "text": """
AWS announced the general availability of Trainium3, its third-generation custom AI training chip, claiming 40% better price-performance than NVIDIA H100 for large language model training. Amazon has deployed 250,000 Trainium3 chips across its data centers. Anthropic (backed by Amazon with $8B investment) will use Trainium3 for its next-gen Claude model training.

The announcement intensified the AI chip competitive landscape. While NVIDIA maintains dominance with 80%+ AI accelerator market share, custom ASICs from cloud providers (AWS Trainium3, Google TPU v6, Microsoft Maia 200) are gaining traction for internal workloads. Analysts note that cloud providers' custom chips primarily target inference and smaller training workloads, not frontier model training where NVIDIA's ecosystem remains essential.
""",
    },
    {
        "ticker": "AVGO", "doc_type": "news", "date": "2026-04-15",
        "source": "Bloomberg", "section": "AI Chip Demand",
        "text": """
Broadcom reported that its AI custom chip (ASIC) backlog has grown to $35 billion, up from $12 billion a year ago, driven by hyperscaler demand for custom AI accelerators. CEO Hock Tan revealed that Broadcom is now working with five hyperscale customers on custom AI chips (up from three previously), including a new flagship customer believed to be Apple.

The AI custom chip market is emerging as a significant competitive threat to NVIDIA's dominance. Broadcom's AI revenue reached $20 billion annual run rate in Q1 2026. Unlike NVIDIA's general-purpose GPUs, Broadcom's solution offers hyperscale customers optimized performance for specific inference workloads at 30-50% lower total cost of ownership. Shares rose 6%.
""",
    },
    {
        "ticker": "", "doc_type": "news", "date": "2026-03-20",
        "source": "Bloomberg", "section": "Monetary Policy",
        "text": """
The Federal Reserve cut the federal funds rate by 25 basis points to 4.00-4.25% at its March 2026 meeting, marking the third cut in this easing cycle. The dot plot projected two additional 25bp cuts in 2026, implying a year-end rate of 3.50-3.75%. Chair Powell cited "significant progress on inflation" with core PCE at 2.3% (year-over-year), trending toward the 2% target.

Markets rallied on the decision: S&P 500 +1.8%, Nasdaq +2.3%, 10-year Treasury yield declined to 3.65%. Rate-sensitive sectors outperformed: Real Estate +3.2%, Utilities +2.8%. The U.S. dollar index weakened 0.6%. Powell emphasized data-dependence: "If the economy remains strong and inflation does not move sustainably toward 2%, we can slow the pace of cuts."
""",
    },
    {
        "ticker": "NVDA", "doc_type": "news", "date": "2026-05-10",
        "source": "Reuters", "section": "Supply Chain",
        "text": """
NVIDIA's next-generation Blackwell Ultra (B300) GPU production is facing yield challenges at TSMC's CoWoS-L advanced packaging facility, potentially delaying Q3 shipments by 4-6 weeks. Industry sources indicate that the new chip-on-wafer-on-substrate (CoWoS-L) process, which enables 12-HBM-stack integration, is experiencing 15-20% lower yields than target due to interposer warpage issues.

NVIDIA acknowledged "minor production adjustments" but maintained its Q2 and Q3 revenue guidance. TSMC is rushing to qualify additional CoWoS-L capacity. Supply chain analysts estimate the delay could impact $2-3 billion in Q3 Data Center revenue if not resolved quickly. The news sent NVIDIA shares down 3.2%, though most analysts view the issue as temporary.
""",
    },
    {
        "ticker": "AAPL", "doc_type": "news", "date": "2026-05-20",
        "source": "Financial Times", "section": "Regulatory",
        "text": """
The European Commission fined Apple €4.2 billion for non-compliance with the Digital Markets Act, asserting that Apple's "core technology fee" for developers distributing apps outside the App Store violates DMA provisions on fair and non-discriminatory business practices. The EC also demanded that Apple allow third-party app stores to access iOS NFC and notification APIs on equal terms.

Apple announced it will appeal, arguing the core technology fee is a "fair reflection of the value iOS provides to developers." The company faces additional DMA investigations into iPadOS interoperability and Safari browser choice screen effectiveness. Analysts estimate EU regulatory headwinds could reduce Services revenue by €6-8 billion annually if full DMA compliance is enforced.
""",
    },
    {
        "ticker": "TSLA", "doc_type": "news", "date": "2026-06-01",
        "source": "CNBC", "section": "Robotaxi",
        "text": """
Tesla's Robotaxi service received regulatory approval from the California Public Utilities Commission (CPUC), authorizing commercial driverless ride-hailing operations in San Francisco and Los Angeles. The approval permits a fleet of up to 5,000 vehicles with safety drivers initially, transitioning to full driverless operations after 500,000 incident-free miles.

Tesla plans to launch the service with Model Y vehicles equipped with FSD V14 hardware, using Tesla-owned fleet rather than customer vehicles initially. Pricing: $1.50/mile base + $0.50/minute, approximately 40% cheaper than Uber/Lyft in comparable markets. Waymo, which already operates in SF, LA, Phoenix, and Austin, welcomed "responsible competition" but emphasized its 7-year operational lead. TSLA shares surged 12%.
""",
    },
    {
        "ticker": "MSFT", "doc_type": "news", "date": "2026-06-10",
        "source": "Bloomberg", "section": "Competition",
        "text": """
Microsoft and OpenAI's exclusive cloud partnership is facing scrutiny as OpenAI explores reducing its dependency on Azure. Sources indicate OpenAI has signed a $5 billion multi-year cloud agreement with Oracle for inference workloads and is building its own data centers for training. Microsoft retains exclusive rights to OpenAI's highest-capability models through 2030 under a revised agreement, but OpenAI gains flexibility for deploying smaller models on alternative infrastructure.

Investors reacted cautiously: MSFT -1.8%. Analysts view the development as expected relationship evolution as OpenAI scales, but note that Microsoft's $13B+ investment in OpenAI and deep technology integration create substantial switching costs. Microsoft maintains that Azure remains OpenAI's primary cloud partner and that Copilot exclusivity is unaffected.
""",
    },
    {
        "ticker": "GOOGL", "doc_type": "news", "date": "2026-06-15",
        "source": "WSJ", "section": "Legal",
        "text": """
Judge Amit Mehta issued his final ruling in the U.S. v. Google antitrust case, declining to order Chrome divestiture. Instead, the ruling imposes behavioral remedies: Google must end default search payments to Apple and other device makers (estimated $26B/year savings for Google); allow Android users to choose default search engine during setup; and share search query data with competitors through a FRAND licensing program for 10 years.

The market viewed the outcome as highly favorable for Google: shares rose 5.5%. Ending default payments saves Google $26B annually while rivals must now compete on product quality rather than distribution deals. Apple shares declined 2% as the $20B annual payment for Safari default placement evaporates. The DOJ may appeal, but most analysts view the final outcome as largely settled.
""",
    },
    {
        "ticker": "AMD", "doc_type": "news", "date": "2026-06-18",
        "source": "Reuters", "section": "Product Launch",
        "text": """
AMD launched the MI400X AI accelerator at Computex 2026, claiming 2.2× the AI training performance of NVIDIA's B200 on large language model workloads. The MI400X features CDNA4 architecture with 304 compute units, 288GB HBM4 memory (8TB/s bandwidth), and chiplet design connecting two compute dies via 3D hybrid bonding.

CEO Lisa Su: "MI400X demonstrates that open-ecosystem AI computing can match or exceed proprietary solutions." AMD claims 35% better total cost of ownership vs. NVIDIA DGX B200 systems. Microsoft and Meta announced MI400X deployments for inference workloads. AMD shares rose 8% — the market increasingly views AMD as a credible #2 in AI accelerators, though NVIDIA retains 75%+ market share.
""",
    },
    {
        "ticker": "", "doc_type": "news", "date": "2026-04-28",
        "source": "Bloomberg", "section": "Currency",
        "text": """
The U.S. dollar index (DXY) fell to 98.5, its lowest level since April 2022, as the Fed's rate-cutting cycle accelerates and U.S. fiscal concerns mount. The budget deficit is projected to reach $2.1 trillion (7.2% of GDP) in fiscal 2026, with net interest costs exceeding $1.1 trillion. The weak dollar benefits U.S. multinationals (FX translation tailwind) but raises inflation risk through higher import prices.

In currency markets: EUR/USD broke above 1.15, USD/JPY fell to 138, and the Chinese yuan strengthened to 6.85 per dollar. Gold surged to $2,850/oz (+28% YTD) as investors hedge against dollar weakness and fiscal uncertainty. Emerging market equities benefited from dollar weakness (MSCI EM Index +18% YTD in USD terms).
""",
    },
    {
        "ticker": "JNJ", "doc_type": "news", "date": "2026-05-05",
        "source": "Reuters", "section": "Legal",
        "text": """
Johnson & Johnson's proposed $8.9 billion talc settlement won approval from 83% of claimants, surpassing the 75% threshold required for a consensual bankruptcy resolution. The settlement resolves over 60,000 ovarian cancer claims related to talc-based baby powder. J&J will fund the settlement through a subsidiary bankruptcy (Texas two-step), with payouts expected to begin by Q4 2026.

The resolution removes a significant overhang on J&J shares (+3.5% on the news). Analysts estimate the net present value of the settlement at approximately $6.5 billion after tax benefits. Remaining litigation risk: 15,000 mesothelioma claims (not covered by settlement), opioid-related state AG lawsuits, and potential Risperdal marketing claims.
""",
    },
    {
        "ticker": "WMT", "doc_type": "news", "date": "2026-06-22",
        "source": "CNBC", "section": "Earnings",
        "text": """
Walmart delivered a strong Q1 fiscal 2027 earnings beat, with revenue of $175.2B (+5.8% YoY) and adjusted EPS of $0.72 (+12% YoY). E-commerce sales surged 28%, with marketplace seller count reaching 450,000 (+35% YoY). Walmart raised full-year guidance for comp sales, operating income, and EPS.

CEO Doug McMillon highlighted AI initiatives as a key margin driver: AI-powered demand forecasting reduced inventory by 8% while improving in-stock rates by 150bps; dynamic pricing algorithms boosted gross margin 20bps; and automated warehouse systems reduced fulfillment cost per order by 18%. Walmart+ membership reached 32M, with members spending 2× more than non-members annually. Shares rose 4.2%.
""",
    },
    {
        "ticker": "NFLX", "doc_type": "news", "date": "2026-06-25",
        "source": "Variety", "section": "Content Strategy",
        "text": """
Netflix announced a landmark 10-year, $5 billion agreement with the NFL for exclusive global streaming rights to Sunday afternoon games, Thursday Night Football, and a new Christmas Day double-header. This represents Netflix's largest sports rights deal and signals a strategic pivot toward live sports as a subscriber acquisition and retention tool.

Analysts estimate the deal adds $500M/year in costs but could drive 15-20M new subscribers in the U.S. alone and accelerate ad-tier adoption. Netflix plans to introduce interactive features: multi-game view, AI-powered highlight reels, and real-time stats overlay. The agreement excludes DirecTV's Sunday Ticket package (still under YouTube TV's exclusive through 2028). NFLX shares +2.5%.
""",
    },
    {
        "ticker": "COST", "doc_type": "news", "date": "2026-06-28",
        "source": "Bloomberg", "section": "Strategy",
        "text": """
Costco announced plans to open 50 new warehouses annually through 2030, accelerating from its historical pace of 25-30. The expansion focuses on international markets (China, Japan, South Korea, Australia) where membership penetration remains low. Costco China currently operates 8 warehouses (Shanghai, Suzhou, Shenzhen, Nanjing) with plans for 30+ by 2030.

CFO Gary Millerchip cited 95%+ renewal rates in international markets and strong unit economics: new international warehouses achieve profitability within 12 months (vs. 18-24 months historically) due to dense urban locations and strong brand recognition. Costco's e-commerce grew 18% in FY2025, driven by Costco Next marketplace and same-day delivery via Instacart partnership. Shares +1.8%.
""",
    },
    {
        "ticker": "DIS", "doc_type": "news", "date": "2026-06-30",
        "source": "WSJ", "section": "Streaming",
        "text": """
Disney reported that Disney+ Core subscribers reached 175 million, with Hulu at 56 million, and combined streaming DTC operating income reached $1.5 billion (annual run rate $6B). The ESPN Flagship DTC service is set to launch in August 2026 at $24.99/month, positioned as the "everything sports" app combining ESPN linear channels, ESPN+ content, sports betting integration (via Penn Entertainment partnership), and exclusive live rights.

CEO Bob Iger: "We've successfully navigated the transition from linear to streaming, and ESPN DTC represents the final major piece of our digital transformation." Analysts note that ESPN DTC profitability is the key question — at $25/month, it needs ~50 million subscribers to replace ESPN's current affiliate fee revenue (~$9/sub/month across ~70M pay-TV homes). DIS shares +3.2%.
""",
    },
    {
        "ticker": "", "doc_type": "news", "date": "2026-02-14",
        "source": "Bloomberg", "section": "Macro",
        "text": """
China's economy showed signs of stabilization as Q4 2025 GDP grew 5.2% year-over-year, exceeding the government's "around 5%" target. Retail sales grew 4.8% (+1.2pp vs Q3) and industrial production rose 6.1%. However, the property sector continues to drag: new home sales declined 12% YoY despite aggressive policy support (reduced mortgage rates, lower down payments, removal of purchase restrictions in all but 4 cities).

The PBOC cut the 1-year MLF rate by another 10bp to 1.95% and injected CNY 500 billion via RRR cut. Deflationary pressures persist: CPI +0.3% YoY, PPI -2.1% YoY. The CSI 300 index recovered 18% from its 2024 lows but remains 35% below its 2021 peak. Key risks: U.S. tariffs (60% on Chinese goods under potential Trump policy), property developer defaults, and demographic headwinds.
""",
    },
]


# ═══════════════════════════════════════════════════════
# 3. 金融知识库 — 15 docs (涵盖估值、风控、衍生品、量化)
# ═══════════════════════════════════════════════════════

KNOWLEDGE_DOCS: List[Dict] = [
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "Investopedia", "section": "Valuation Metrics",
        "text": """
Price-to-Earnings Ratio (P/E Ratio): Compares a company's stock price to its earnings per share. P/E = Stock Price / EPS. A high P/E may indicate expected future growth (NVIDIA at 50-60× earnings); a low P/E may suggest undervaluation or declining prospects. Variants: Trailing P/E (last 12 months actual earnings), Forward P/E (analyst estimates). Sector context matters: Technology 25-30×, Financials 12-15×, Utilities 15-20×. Limitations: Does not account for debt, growth rates, or accounting differences; undefined for negative-earnings companies.
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "Investopedia", "section": "Risk Metrics",
        "text": """
Sharpe Ratio: Measures risk-adjusted return = (Rp - Rf) / σp. Below 1.0: suboptimal; 1.0-2.0: good; above 2.0: excellent; above 3.0: exceptional (may indicate data mining in backtests). Maximum Drawdown (MDD): Maximum peak-to-trough decline before recovery. For institutional portfolios, MDD >20% considered high risk. Beta (β): Systematic risk relative to market. β=1.0 moves with market; defensive sectors <0.8; technology >1.2. Value at Risk (VaR): Maximum expected loss at a given confidence level over a time horizon (e.g., 95% 1-day VaR of $1M means 5% chance of losing >$1M in one day).
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "Investopedia", "section": "Macro Economics",
        "text": """
Federal Reserve Monetary Policy: 1) Federal Funds Rate: primary tool. Rate hikes increase borrowing costs, raise DCF discount rates, and make bonds more competitive vs. equities. 2) Quantitative Tightening (QT): Fed reduces balance sheet, removing liquidity. 3) Forward Guidance: Markets price expected changes before actual action. Market Impact: Rate hike start → growth stocks underperform; peak rates → market rallies; rate cuts → historically bullish if not accompanied by recession. Current context (2025-2026): Fed in gradual easing cycle with inflation trending toward 2% target. Markets priced 3-4 additional rate cuts over next 12 months.
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "Wikipedia", "section": "Financial Analysis",
        "text": """
Discounted Cash Flow (DCF) Analysis: Value = Σ (CFt / (1+r)^t). Key components: 1) Free Cash Flow Projection (5-10 years); 2) Terminal Value via Gordon Growth Model TV = FCFn × (1+g) / (r-g), typically g=2-3%; 3) WACC = (E/V × Re) + (D/V × Rd × (1-T)). Common mistakes: overly optimistic revenue growth, terminal value >80% of total valuation, inconsistent growth/reinvestment assumptions, wrong risk-free rate. For high-growth tech companies like NVIDIA, DCF is challenging because near-term cash flows are small relative to terminal value, making valuation highly sensitive to terminal growth assumptions.
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "CFA Institute", "section": "Portfolio Theory",
        "text": """
Modern Portfolio Theory (MPT) — Harry Markowitz: Investors can construct portfolios maximizing expected return for a given risk level. Key principles: 1) Diversification eliminates unsystematic risk; systematic risk cannot be diversified away. 2) Correlation matters — low/negative correlation improves risk-return tradeoff. 3) Market portfolio is the optimal risky portfolio in equilibrium. Practical applications: Minimum variance portfolio, maximum Sharpe ratio portfolio (tangent portfolio), risk parity (equal risk contribution). Limitations: assumes normal returns (fat tails exist), stable correlations (increase during crises), frictionless markets.
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "Investopedia", "section": "Options & Derivatives",
        "text": """
Options Basics: Call option gives right to buy at strike price; put gives right to sell. Key pricing factors (per Black-Scholes): underlying price, strike price, time to expiration, volatility, risk-free rate, dividends. Greeks: Delta (price sensitivity, 0-1 for calls), Gamma (rate of delta change), Theta (time decay), Vega (volatility sensitivity), Rho (rate sensitivity). Implied Volatility (IV): Market's expectation of future volatility; elevated during earnings and macro events. VIX (CBOE Volatility Index): "Fear gauge" measuring 30-day expected S&P 500 volatility. VIX >30 = high fear; VIX <15 = complacency. Options strategies: covered calls (income), protective puts (hedging), straddles/strangles (volatility plays), spreads (defined risk).
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "CFA Institute", "section": "Fixed Income",
        "text": """
Bond Fundamentals: Bond price inversely related to yield. Key metrics: Yield to Maturity (YTM), Duration (interest rate sensitivity — modified duration measures % price change per 1% yield change), Convexity (rate of duration change). Duration management: Longer duration = higher interest rate risk but higher yield. Credit Analysis: Investment grade (BBB/Baa and above) vs. high yield/junk (BB/Ba and below). Credit spreads widen during recessions. Yield curve: Normal (upward-sloping), inverted (short-term yields > long-term, recession signal), flat. Treasury yields are the risk-free benchmark; corporate bonds = Treasury + spread for credit risk + liquidity premium.
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "Investopedia", "section": "Technical Analysis",
        "text": """
Technical Analysis: Study of price patterns and volume for trading decisions. Key concepts: Support (price floor where buying interest emerges) and Resistance (price ceiling where selling pressure appears). Moving Averages: SMA (simple), EMA (exponential, more weight to recent prices). Golden Cross (50-day MA crosses above 200-day MA = bullish) and Death Cross (bearish opposite). RSI (Relative Strength Index): 0-100 oscillator; >70 overbought, <30 oversold. MACD: Moving Average Convergence Divergence — trend-following momentum indicator. Volume analysis: Rising volume confirms trend; declining volume signals weakness. Pattern recognition: Head and shoulders (reversal), cup and handle (bullish continuation), double top/bottom (reversal).
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "Investopedia", "section": "M&A Analysis",
        "text": """
Mergers & Acquisitions: Types: Horizontal (same industry), Vertical (supply chain), Conglomerate (unrelated). Valuation methods: Comparable Company Analysis (trading multiples), Precedent Transactions (deal multiples), DCF (intrinsic value), LBO (leveraged buyout — PE sponsor returns). Deal structure: Stock-for-stock (tax-deferred, dilutive), cash (immediate tax liability), mixed. Key metrics: EV/EBITDA (most common M&A multiple), premium paid over unaffected share price (typical 20-30%), accretion/dilution to EPS, synergy realization (revenue synergies often overestimated vs. cost synergies). Regulatory: HSR Act (U.S.), EU Merger Regulation; deals >$100M require antitrust review. Deal failure rates: ~20-30% announced deals fail, primarily due to regulatory, financing, or shareholder opposition.
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "CFA Institute", "section": "Quantitative Finance",
        "text": """
Factor Investing: Systematic strategies targeting specific return drivers. Major factors: Value (low P/B, P/E — Fama-French HML), Momentum (recent winners outperform — Jegadeesh-Titman), Quality (high profitability, low leverage), Low Volatility (minimum variance, low beta), Size (small-cap premium — SMB). Multi-factor models combine factors for diversification. Fama-French 5-Factor Model: Market + SMB + HML + RMW (profitability) + CMA (investment). Factor timing (rotating between factors based on macro regime) is difficult — academic evidence suggests static multi-factor allocation outperforms timing attempts. Machine Learning in Quant Finance: Random forests and gradient boosting for alpha signal combination; NLP for earnings call sentiment; reinforcement learning for optimal execution.
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "Investopedia", "section": "ESG Investing",
        "text": """
ESG (Environmental, Social, Governance) Investing: Integration of non-financial factors into investment decisions. Environmental: Carbon emissions, water usage, renewable energy, waste management. Social: Labor practices, human rights, data privacy, product safety, community relations. Governance: Board independence, executive compensation, shareholder rights, audit quality. ESG Ratings: MSCI (AAA-CCC scale), Sustainalytics, ISS ESG — methodologies differ significantly; correlation between raters is only 0.3-0.5. Regulatory: EU SFDR (Article 6, 8, 9 fund classification), SEC climate disclosure rule (Scope 1-3 emissions reporting), ISSB global baseline standards. Performance debate: Meta-studies show ESG integration has neutral to slightly positive impact on risk-adjusted returns; ESG leaders tend to have lower cost of capital.
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "CFA Institute", "section": "Behavioral Finance",
        "text": """
Behavioral Finance: Study of psychological biases affecting investment decisions. Key biases: Loss Aversion (losses feel ~2× worse than equivalent gains — Kahneman & Tversky prospect theory), Overconfidence (overestimating knowledge and prediction accuracy), Confirmation Bias (seeking information confirming existing beliefs), Anchoring (over-reliance on initial reference point), Herding (following crowd behavior, amplifying bubbles/crashes), Recency Bias (overweighting recent events), Home Bias (overweighting domestic assets). Market implications: Momentum (underreaction + herding), Value premium (overreaction to bad news), Bubbles and crashes (feedback loops + herding). Practical applications: Decision checklists, pre-commitment strategies, red-team reviews for major investment decisions.
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "Investopedia", "section": "Commodities",
        "text": """
Commodity Markets: Energy (crude oil, natural gas, gasoline), Metals (gold, silver, copper, platinum, lithium), Agriculture (corn, wheat, soybeans, coffee, cotton). Pricing dynamics: physical supply-demand balance, inventory levels, geopolitical risk (supply disruption), weather (agriculture), currency (USD-denominated). Contango (futures price > spot) vs. Backwardation (spot > futures). Gold: traditional inflation hedge and safe-haven asset; central bank buying (China, India, Poland) has supported prices above $2,500/oz. Oil: OPEC+ supply management, U.S. shale production growth, energy transition demand uncertainty. Copper: "Dr. Copper" — industrial demand proxy; electrification and renewables driving long-term demand growth (EV uses 4× copper of ICE vehicle).
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "Investopedia", "section": "Private Equity",
        "text": """
Private Equity: Investment in non-publicly traded companies. Strategies: Leveraged Buyouts (LBO — acquire mature companies using debt, improve operations, exit via sale/IPO in 3-7 years), Growth Equity (minority stakes in growing companies), Venture Capital (early-stage high-growth startups). Key metrics: IRR (internal rate of return), MOIC (multiple on invested capital), DPI (distributions to paid-in capital — actual cash returned). Fund structure: 10-year life (2% management fee + 20% carried interest over hurdle rate), capital calls, distribution waterfalls. Current trends: Private credit AUM surpassing $2 trillion; continuation funds (GP-led secondaries); retail access expansion (interval funds, BDCs). Risks: illiquidity, valuation subjectivity (lagged markdowns vs. public markets), leverage risk, regulatory scrutiny on carried interest tax treatment.
""",
    },
    {
        "ticker": "", "doc_type": "knowledge", "date": "2025",
        "source": "BIS", "section": "Financial Crises",
        "text": """
Financial Crises and Systemic Risk: Common patterns across major crises (1929, 1987, 1997 Asian, 2000 Dot-com, 2008 GFC, 2020 COVID, 2023 regional banks). Minsky Model: Displacement → Boom → Euphoria → Profit-taking → Panic. Early warning indicators: rapid credit growth, asset price inflation, current account deficits, rising leverage, financial innovation outpacing regulation. Systemic Risk: Contagion through interbank lending, fire sales (forced asset liquidation depressing prices), shadow banking run risk (money market funds in 2008, LDI pension funds in 2022 UK gilt crisis). Policy responses: Lender of last resort (central bank liquidity), bailouts vs. bail-ins, macroprudential regulation (countercyclical capital buffers, stress testing). Lessons: leverage is the common thread in all crises; "this time is different" is the most expensive phrase in finance.
""",
    },
]


# ═══════════════════════════════════════════════════════
# 4. 研报 — 12 docs (GS / MS / JPM / BofA / Citi)
# ═══════════════════════════════════════════════════════

RESEARCH_DOCS: List[Dict] = [
    {
        "ticker": "NVDA", "doc_type": "report", "date": "2025-11-20",
        "source": "Morgan Stanley Research", "section": "Investment Thesis",
        "text": """
NVIDIA Corporation (NVDA) — Overweight Rating, Price Target $195. Investment Thesis: NVIDIA remains the primary beneficiary of the AI infrastructure buildout cycle. We estimate TAM for AI accelerators will reach $400 billion by 2028, from $120 billion in 2025. CUDA software ecosystem creates a durable competitive moat. Key Catalysts: Blackwell Ramp (B200 delivers 4× training performance improvement over H100); Enterprise AI Adoption (financial services alone represent $50B AI infrastructure opportunity); Sovereign AI (national programs from Japan, India, Saudi Arabia, EU could contribute $25-35B in incremental annual revenue by 2027). Risks: export controls ($8-12B annual revenue at risk), competition from custom ASICs, valuation at 35× forward earnings.
""",
    },
    {
        "ticker": "TSLA", "doc_type": "report", "date": "2025-12-05",
        "source": "Goldman Sachs Research", "section": "Risk Assessment and Valuation",
        "text": """
Tesla Inc. (TSLA) — Neutral Rating, Price Target $235. We see Tesla as a company in transition. Bear case ($140): EV deliveries decline 5% CAGR through 2028, automotive gross margin falls below 14%, FSD fails Level 4 autonomy, Robotaxi timeline slips beyond 2028. Base case ($235): deliveries grow 8-10% CAGR with Model 2 launch, automotive gross margin stabilizes at 17-18%, FSD achieves Level 3, Robotaxi launches in limited geographies late 2026. Bull case ($420): Model 2 and Cybercab drive 25%+ delivery growth, FSD Level 4 achieved, Robotaxi fleet reaches 50,000 vehicles by 2028, Energy becomes 40% of gross profit. Key risks: Musk governance, regulatory hurdles for autonomy, China production concentration (35% of capacity).
""",
    },
    {
        "ticker": "AAPL", "doc_type": "report", "date": "2026-01-10",
        "source": "J.P. Morgan Research", "section": "AI Upgrade Cycle Analysis",
        "text": """
Apple Inc. (AAPL) — Overweight, PT $275. The iPhone 17 AI upgrade cycle represents the most significant product catalyst since the iPhone 12 5G cycle (FY2021). We estimate 340 million iPhones in the installed base are pre-A17 (ineligible for Apple Intelligence), creating a massive upgrade TAM over FY2026-2028. Our survey data shows 28% of iPhone 13/14 owners cite AI features as their primary upgrade motivation, highest since 5G (31% in 2020). Base case: iPhone revenue grows 12% in FY2026, driving EPS of $8.15 (+18% YoY). Services growth +16% with AI-enhanced offerings (Apple Intelligence subscription potential at $5-10/month for advanced features). Risks: China market share erosion (Huawei), EU regulatory fines, AI feature delays.
""",
    },
    {
        "ticker": "MSFT", "doc_type": "report", "date": "2026-02-05",
        "source": "Bank of America Research", "section": "Azure AI Growth Analysis",
        "text": """
Microsoft (MSFT) — Buy, PT $550. Azure AI services are in the early stages of an S-curve adoption cycle. Our proprietary survey of 200 CIOs indicates 72% plan to increase AI/ML cloud spend by >15% in 2026, with Microsoft Azure as the #1 preferred vendor (45% vs. AWS 32%). We model Azure revenue growth of 33% in FY2026 (31% cc), with AI services contributing 14pp of growth (up from 9pp in FY2025). Copilot monetization: M365 Copilot penetration reaching 80%+ of Fortune 500 with average deal size of $250K/year; GitHub Copilot surpassing 4.5M paid subs. Risks: OpenAI relationship evolution, capex ROI timeline (returns may take 3-5 years to fully materialize), regulatory risk.
""",
    },
    {
        "ticker": "AMZN", "doc_type": "report", "date": "2026-03-15",
        "source": "Goldman Sachs Research", "section": "Retail + Cloud Convergence",
        "text": """
Amazon (AMZN) — Conviction Buy, PT $285. The investment thesis rests on three compounding flywheels: 1) E-commerce scale (40%+ U.S. market share) driving advertising revenue growth (22% CAGR to $75B by 2028); 2) AWS re-acceleration as enterprise AI workloads migrate from on-prem to cloud (35%+ of workloads still on-prem); 3) Logistics moat expanding via same-day delivery (150+ metro areas, reducing cost-to-serve by 15%). We model 2026 revenue of $685B (+11% YoY) with operating income doubling to $95B by 2028 (AWS margin expansion + retail automation). Sum-of-parts: AWS $1.2T, Advertising $350B, Retail $850B, Other $150B = $2.55T EV. Key risk: antitrust (FTC lawsuit), AWS AI chip strategy execution.
""",
    },
    {
        "ticker": "META", "doc_type": "report", "date": "2026-03-25",
        "source": "Morgan Stanley Research", "section": "Social Media AI Monetization",
        "text": """
Meta Platforms (META) — Overweight, PT $750. AI Advantage+ is transforming Meta's advertising business: campaigns using Advantage+ generate 28% higher ROAS, and adoption has reached 65% of total ad revenue. We project ad revenue CAGR of 14% through 2028, with AI-driven pricing improvement offsetting impression growth deceleration. Key upside: WhatsApp Business monetization — 250M businesses, messaging revenue at $2.5B run rate could reach $15-20B within 5 years. Threads reaching 350M MAU creates incremental ad inventory. Reality Labs remains a drag (-$18B operating loss in FY2026E) but Quest 4 and Ray-Ban Meta glasses show consumer hardware viability. Risks: EU DMA requirements, Apple ATT-style privacy changes on Android, TikTok competition.
""",
    },
    {
        "ticker": "JPM", "doc_type": "report", "date": "2026-04-08",
        "source": "Citi Research", "section": "Banking AI Transformation",
        "text": """
JPMorgan Chase (JPM) — Buy, PT $280. We view JPM as the primary beneficiary of AI adoption in financial services due to its scale advantage in data, talent, and technology investment capacity ($17B annual tech budget, 3,500 AI engineers). AI use cases with measurable financial impact: fraud detection ($450M annual savings), algorithmic trading (15% revenue uplift in rates/FX), credit underwriting (15% faster processing, 10% lower default rates), and customer service AI (handling 60% of retail inquiries, saving $800M). We estimate total AI-driven revenue uplift of $2.5-3.5B by 2028 and cost savings of $2-3B, adding 200-300 bps to ROTCE. Key risk: AI model risk and regulatory compliance, cybersecurity, credit cycle normalization.
""",
    },
    {
        "ticker": "LLY", "doc_type": "report", "date": "2026-04-20",
        "source": "Bank of America Research", "section": "Obesity Market Dominance",
        "text": """
Eli Lilly (LLY) — Buy, PT $1,250. The GLP-1 obesity market is on track to reach $150 billion by 2030 (from $50B in 2025), and Lilly is positioned to capture 55-60% share. Orforglipron (oral GLP-1, FDA approved March 2026) is a game-changer: daily pill format removes injection barrier, expanding the addressable market by an estimated 40%. We project peak sales of $32B for orforglipron, $25B for Zepbound, $22B for Mounjaro. Next-gen pipeline: retatriptide (triple-agonist GLP-1/GIP/glucagon) Phase 3 data showing 24% placebo-adjusted weight loss — potentially best-in-class. Manufacturing capacity: $18B total investment positions Lilly to meet 70% of global GLP-1 demand by 2028. Risks: competitive entry (Novo Nordisk amycretin, Amgen MariTide), pricing pressure, patent cliffs.
""",
    },
    {
        "ticker": "AVGO", "doc_type": "report", "date": "2026-05-05",
        "source": "J.P. Morgan Research", "section": "Custom AI Chip Leader",
        "text": """
Broadcom (AVGO) — Overweight, PT $265. Broadcom is the leading enabler of the custom AI chip (ASIC) revolution, with five hyperscale customers and a $35B AI backlog. Unlike NVIDIA's general-purpose GPU approach, Broadcom's custom ASICs offer hyperscale customers 30-50% lower TCO for inference workloads. We estimate the custom AI chip TAM will grow from $15B in 2025 to $60B+ by 2028, with Broadcom capturing 40%+ share. Key growth drivers: Google TPU v6/v7 (estimated $8B+ annual commitment), new customer ramps (Apple, believed for AI inference), and AI networking (Tomahawk 6, Jericho3-AI switching at 51.2 Tbps). VMware integration ahead of schedule ($8.5B cost synergies achieved). Risks: customer concentration (top 3 = 35% of revenue), AI investment cycle duration.
""",
    },
    {
        "ticker": "XOM", "doc_type": "report", "date": "2026-05-15",
        "source": "Morgan Stanley Research", "section": "Energy Transition Navigator",
        "text": """
ExxonMobil (XOM) — Overweight, PT $145. We view XOM as the best-positioned integrated oil major to navigate the energy transition. The company's strategy balances upstream growth (Permian 1.5M boe/d, Guyana 650K bbl/d) with low-carbon investments ($8.5B in CCS, hydrogen, lithium). Key thesis points: 1) Permian + Guyana provide 10+ years of low-cost production growth (breakeven <$35/bbl) generating $30B+ annual FCF at $70/bbl Brent; 2) Pioneer acquisition synergies exceeding $2B annual run rate (original target: $1.5B); 3) Low-carbon businesses could generate $5B+ revenue by 2030. Capital discipline: 35-40% of CFO returned to shareholders. Risks: oil price decline, carbon regulation, stranded asset risk for long-cycle projects beyond 2040.
""",
    },
    {
        "ticker": "AMD", "doc_type": "report", "date": "2026-06-10",
        "source": "Citi Research", "section": "AI Challenger Assessment",
        "text": """
Advanced Micro Devices (AMD) — Buy, PT $210. AMD is solidifying its position as the #2 AI accelerator vendor behind NVIDIA. MI400X launch at Computex 2026 demonstrated competitive performance (2.2× B200 on LLM training), and open-ecosystem approach (ROCm 7.0) appeals to hyperscale customers seeking supply diversification. We estimate AMD's AI accelerator revenue will grow from $7.5B in FY2025 to $22B in FY2027 (26% CAGR), capturing 12% AI accelerator market share (up from 8%). EPYC server CPU share continues to expand (34% unit share, 42% revenue share). Key catalysts: MI400 volume ramp (Q3 2026), new hyperscale customer wins, AI PC cycle (Ryzen AI 300). Risks: NVIDIA's software ecosystem moat (CUDA), competitive response (B300 Blackwell Ultra), foundry capacity constraints at TSMC.
""",
    },
    {
        "ticker": "NFLX", "doc_type": "report", "date": "2026-06-20",
        "source": "Goldman Sachs Research", "section": "Streaming Profitability Analysis",
        "text": """
Netflix (NFLX) — Buy, PT $880. Netflix has decisively won the streaming wars, and the business is transitioning from subscriber growth to margin expansion. Key thesis points: 1) Ad-tier scaling (70M MAU, growing to 150M by 2028) drives dual-revenue stream (subscription + advertising); 2) Content spending discipline — $18.2B in 2025 with AI-driven demand forecasting improving ROI; 3) Live sports entry (NFL $5B/10yr deal, WWE) reduces churn and drives acquisition; 4) Gaming emerging as engagement moat ($800M revenue, 50+ titles). We model revenue CAGR of 12% through 2028, with operating margins expanding from 26.4% to 32%. FCF generation: $7.8B in FY2025 growing to $15B+ by 2028, enabling aggressive buybacks. Risks: sports rights cost inflation, ad-tier cannibalization, saturation in mature markets.
""",
    },
]


# ═══════════════════════════════════════════════════════
# 5. 宏观经济 — 8 docs
# ═══════════════════════════════════════════════════════

MACRO_DOCS: List[Dict] = [
    {
        "ticker": "", "doc_type": "macro", "date": "2026-01-15",
        "source": "Federal Reserve", "section": "Monetary Policy",
        "text": """
The Federal Reserve's December 2025 meeting minutes reveal a Committee cautiously optimistic about the inflation trajectory but divided on the pace of further rate cuts. Core PCE inflation declined to 2.3% YoY (from 2.8% a year earlier), with shelter inflation finally decelerating (owners' equivalent rent grew 4.2% YoY vs. 6.5% peak). The labor market remains resilient: unemployment at 4.0%, average hourly earnings growth at 3.5% YoY (down from 5.9% peak).

Committee concerns: 1) tariffs and trade policy could reignite goods inflation; 2) fiscal deficit (6.8% of GDP in FY2025) adding demand stimulus amid supply-constrained economy; 3) financial conditions have eased significantly (stock market at all-time highs, credit spreads near cycle lows), potentially limiting further rate-cut space. The median dot projected 3 additional 25bp cuts in 2026, bringing Fed Funds to 3.75-4.00%, but the range of views is wide (2-6 cuts).
""",
    },
    {
        "ticker": "", "doc_type": "macro", "date": "2026-02-10",
        "source": "Bureau of Labor Statistics", "section": "Employment",
        "text": """
The January 2026 Employment Situation report showed nonfarm payrolls increased by 185,000 (vs. 170K consensus), continuing a pattern of solid but gradually decelerating job growth. The 3-month moving average declined to 178K (from 220K a year ago). Unemployment rate held at 4.0%. Labor force participation rate ticked up to 62.7% (+0.1pp), primarily driven by prime-age women (25-54) participation reaching an all-time high of 78.9%.

Wage growth: average hourly earnings +3.4% YoY, the slowest pace since mid-2021, supporting the disinflation narrative. Sectors adding jobs: healthcare (+52K), government (+38K), construction (+22K), professional services (+18K). Sectors shedding: manufacturing (-8K, third consecutive monthly decline), retail (-5K). The report supports the Fed's "soft landing" narrative — job market cooling without collapsing.

Market implications: labor market softening reduces wage-push inflation risk, supporting the case for Fed rate cuts. However, if job losses broaden beyond manufacturing, recession risk increases.
""",
    },
    {
        "ticker": "", "doc_type": "macro", "date": "2026-02-28",
        "source": "BEA", "section": "GDP Analysis",
        "text": """
U.S. Q4 2025 GDP growth was revised to 2.8% QoQ annualized (second estimate, up from 2.5% advance), driven by robust consumer spending (+3.2%) and business investment (+4.5%). For full-year 2025, GDP grew 2.5%, slightly above the pre-pandemic trend of 2.3%. Key components: Personal Consumption (70% of GDP) +2.8% — resilient consumer despite depleted savings; Business Fixed Investment +4.1% — AI infrastructure spending boom (data centers, chips); Residential Investment -2.8% — high mortgage rates (6.2% 30-yr fixed) constraining housing; Government spending +3.5% — defense and infrastructure spending.

Productivity growth accelerated to 2.1% (vs. 1.5% pre-pandemic trend), suggesting AI and automation investments are beginning to translate into measurable efficiency gains. If sustained, higher productivity allows faster non-inflationary growth. Atlanta Fed GDPNow model projects Q1 2026 GDP at 2.5% SAAR.
""",
    },
    {
        "ticker": "", "doc_type": "macro", "date": "2026-03-12",
        "source": "BLS", "section": "Inflation Analysis",
        "text": """
February 2026 CPI report: Headline CPI +2.5% YoY (vs. +2.6% prior), Core CPI +2.6% YoY (vs. +2.7% prior). Monthly: headline +0.18%, core +0.22%. The disinflation trend continues but at a slower pace — the "last mile" from 2.5% to 2.0% inflation is proving sticky. Shelter inflation: OER +3.8% YoY (down from 4.2%), but market rents indicate further deceleration ahead (Zillow Observed Rent Index at +2.1% YoY).

Goods deflation: core goods -0.8% YoY, with used cars -8.5% and electronics -5.2%. Services inflation: +3.5% YoY (ex-shelter +2.9%). Key watch items: auto insurance (+9.5% YoY, reflecting past repair cost inflation), food away from home (+3.2%), and medical care services (+2.8%). Market-implied inflation expectations (5y5y breakeven) at 2.35% — well-anchored near Fed's target.

Implications: inflation data support further gradual rate cuts, but the stickiness of services inflation argues against aggressive cutting. Our base case: 2-3 more 25bp cuts in 2026.
""",
    },
    {
        "ticker": "", "doc_type": "macro", "date": "2026-04-05",
        "source": "U.S. Treasury", "section": "Fiscal Policy",
        "text": """
The U.S. federal budget deficit reached $2.1 trillion (7.2% of GDP) in fiscal 2025, with net interest costs exceeding $1.1 trillion for the first time (surpassing defense spending of $895B). Publicly held federal debt reached $29.5 trillion (101% of GDP). Key drivers: mandatory spending growth (Social Security +5.2%, Medicare +7.8%), rising interest rates increasing debt service costs (average interest rate on federal debt rose from 1.8% in 2021 to 3.8% in 2025), and tax revenue growth insufficient to offset spending (revenue at 17.7% of GDP vs. spending at 24.9%).

The CBO projects deficits averaging 6-7% of GDP through 2035 under current law, with debt/GDP reaching 120% by 2035. Market implications: persistent fiscal deficits could eventually pressure long-term Treasury yields through higher term premium; the "bond vigilantes" thesis remains debated but untested at current debt levels for a reserve currency issuer. Policy options: tax reform (expiring TCJA provisions in 2025 create legislative forcing mechanism), entitlement reform (politically challenging), or continued fiscal dominance (path of least resistance).
""",
    },
    {
        "ticker": "", "doc_type": "macro", "date": "2026-05-08",
        "source": "World Bank", "section": "Global Growth Outlook",
        "text": """
The World Bank's Global Economic Prospects report (May 2026) projects global GDP growth of 3.1% in 2026 (unchanged from 2025). Regional outlook: United States +2.3% (resilient consumer, AI investment boom); Eurozone +1.1% (Germany manufacturing recession, France/Spain outperforming); China +4.8% (property sector stabilization, export strength, consumption recovery modest); Emerging Markets ex-China +4.2% (India +6.8% leading, ASEAN +4.9%); Japan +0.9% (BOJ normalization weighing on demand); Latin America +1.8% (Brazil +2.2%, Mexico +1.5%, Argentina recovering +4.5%).

Key risks to outlook: 1) Geopolitical fragmentation (U.S.-China tensions, Middle East conflict); 2) Trade policy uncertainty (potential U.S. tariff escalation); 3) AI investment boom turning to bust (cap-ex digestion); 4) Climate-related supply shocks (extreme weather events); 5) Emerging market debt distress (20+ countries in or near debt distress, including Sri Lanka, Ghana, Ethiopia, Pakistan). The report emphasizes that AI adoption could boost global productivity by 0.5-1.5pp annually, but benefits are unevenly distributed.
""",
    },
    {
        "ticker": "", "doc_type": "macro", "date": "2026-05-25",
        "source": "BIS", "section": "Financial Stability",
        "text": """
The Bank for International Settlements (BIS) Annual Report 2026 highlights several financial stability risks amid elevated asset valuations and rapid AI adoption. Key concerns: 1) U.S. equity market concentration — top 10 stocks represent 38% of S&P 500 market cap, highest since 1929; 2) Private credit market ($2.3T AUM) opacity — limited visibility into leverage, interconnectedness, and potential systemic risk; 3) Commercial real estate — U.S. office vacancy rates at 20.5% (all-time high), with $1.5T in CRE debt maturing by 2027 ($550B from banks); 4) Sovereign-bank nexus — European banks hold significant domestic sovereign debt, creating concentration risk; 5) AI-related financial stability implications — algorithmic herding, model homogeneity, cyber risk.

The BIS recommends: countercyclical capital buffer increases in overheating credit markets, enhanced private credit data collection, CRE loan stress testing, and AI model risk management frameworks for financial institutions. Overall assessment: near-term financial crisis risk is moderate, but vulnerabilities are building that could amplify the next economic downturn.
""",
    },
    {
        "ticker": "", "doc_type": "macro", "date": "2026-06-15",
        "source": "IMF", "section": "Currency and Trade",
        "text": """
The IMF's External Sector Report highlights growing imbalances in global trade and capital flows. The U.S. current account deficit reached 3.8% of GDP ($1.05T), financed by capital inflows (Treasury purchases by Japan, China, and oil exporters). China's current account surplus widened to 3.2% of GDP ($620B), driven by export competitiveness in EVs, batteries, and solar panels. Germany's surplus at 6.8% of GDP ($320B) continues to exceed the EU's 6% Macroeconomic Imbalance Procedure threshold.

The U.S. dollar overvaluation estimated at 8-12% based on IMF's CGER methodology. However, the safe-haven demand for USD assets (deepest, most liquid capital markets globally) makes orderly dollar depreciation difficult to engineer. Trade tensions: U.S. maintains Section 301 tariffs on $370B of Chinese imports; EU imposes countervailing duties of 12-27% on Chinese EVs; China retaliates with anti-dumping investigations on EU brandy, pork, and auto imports. WTO dispute resolution remains paralyzed (no Appellate Body since 2019). The IMF projects global trade growth of 3.2% in 2026, below the 4.5% pre-GFC average.
""",
    },
]


# ═══════════════════════════════════════════════════════
# 6. 行业分析 — 6 docs
# ═══════════════════════════════════════════════════════

INDUSTRY_DOCS: List[Dict] = [
    {
        "ticker": "", "doc_type": "industry", "date": "2026-01-20",
        "source": "McKinsey & Company", "section": "Semiconductor Industry",
        "text": """
The global semiconductor industry is projected to reach $1 trillion in annual revenue by 2030 (from $620B in 2025), driven by AI/ML (28% CAGR), automotive electronics (12% CAGR), and IoT/edge computing (15% CAGR). AI chips alone could represent $300-400B by 2030. The industry's structure is evolving: historically fabless (NVIDIA, AMD, Qualcomm) vs. IDM (Intel, Samsung), but the AI era favors fabless + foundry partnership model due to the massive capital intensity of leading-edge nodes (TSMC's 2nm fab costs $30B+).

Geopolitical reshaping: U.S. CHIPS Act ($52B) and EU Chips Act ($48B) aim to diversify semiconductor manufacturing beyond Taiwan (which currently produces 92% of sub-7nm chips). TSMC building fabs in Arizona (4nm, 2025; 3nm, 2028), Japan (Kumamoto, 12-28nm), and Germany (Dresden, 12-28nm). Key risk: Taiwan Strait contingency could disrupt 60%+ of global semiconductor supply for 6-12 months with catastrophic economic consequences. Investment implications: semiconductor equipment makers (ASML, AMAT, LRCX, KLAC) benefit from fab buildout; TSMC maintains foundry leadership; AI chip designers (NVDA, AMD, AVGO, MRVL) capture highest growth.
""",
    },
    {
        "ticker": "", "doc_type": "industry", "date": "2026-02-15",
        "source": "Bloomberg NEF", "section": "Electric Vehicle Market",
        "text": """
Global EV sales (BEV + PHEV) reached 22 million units in 2025 (+28% YoY), representing 23% of total vehicle sales. China remains the dominant market (62% of global EV sales), followed by Europe (22%) and North America (12%). BYD surpassed Tesla as the #1 global EV manufacturer by units in 2024 (4.2M vs. 1.8M), though Tesla leads in revenue and profit per vehicle. The EV transition is accelerating in emerging markets: India EV penetration reached 6% (from 2.2% in 2023), Southeast Asia 8%, Latin America 4%.

Battery technology: LFP batteries now represent 48% of global capacity (up from 32% in 2023) due to cost advantages despite lower energy density. Solid-state batteries remain 3-5 years from mass production (Toyota targeting 2027-2028). Charging infrastructure gap remains the #1 barrier to adoption: global public chargers need to grow from 12M to 45M+ by 2030. Key competitive dynamics: price war in China ($12K BYD Seagull), EU tariffs on Chinese EVs (12-27%), U.S. IRA domestic content requirements. Winners: vertically integrated players (BYD, Tesla), battery manufacturers (CATL, LG Energy), lithium producers (ALB, SQM).
""",
    },
    {
        "ticker": "", "doc_type": "industry", "date": "2026-03-10",
        "source": "Gartner", "section": "Cloud & AI Infrastructure",
        "text": """
Global cloud infrastructure spending is projected to reach $380 billion in 2026 (+22% YoY), with AI workloads representing an estimated $95B (25% of total). Hyperscaler capex (AWS, Azure, GCP, Meta, Oracle) exceeded $200B in 2025 and is projected at $240-260B in 2026, primarily for GPU/TPU clusters, data centers, and networking. AI inference is becoming the dominant workload (65% of AI compute spend by 2027, per NVIDIA), shifting from training-heavy to inference-heavy as models deploy into production.

Data center capacity: global colocation and hyperscale data center capacity grew 28% in 2025, with vacancy rates at record lows (2.1% in Northern Virginia, 3.8% in Silicon Valley). Power availability is the binding constraint: new data center campuses require 500MW-1GW of power, equivalent to a small city. This is driving interest in nuclear power for data centers (Microsoft's Three Mile Island restart deal, Amazon's Talen Energy nuclear campus acquisition). Edge AI inference (on-device and on-prem) is growing rapidly (AI PCs, smartphones, industrial IoT) but cloud remains the primary compute location for frontier models.
""",
    },
    {
        "ticker": "", "doc_type": "industry", "date": "2026-04-12",
        "source": "Deloitte", "section": "Healthcare & Biopharma",
        "text": """
The GLP-1 revolution is reshaping the global healthcare industry. The obesity drug market reached $50 billion in 2025 and is projected to reach $150 billion by 2030. Eli Lilly (Mounjaro, Zepbound, orforglipron) and Novo Nordisk (Ozempic, Wegovy, amycretin) control 90%+ market share, with Amgen (MariTide), Pfizer (danuglipron), Roche (CT-388), and Viking Therapeutics (VK2735) as challengers. Oral GLP-1 formulations (orforglipron, amycretin) are expanding the addressable market by eliminating injection barriers.

Beyond obesity: GLP-1s show promise in treating cardiovascular disease (Wegovy approved for CV risk reduction), sleep apnea (Zepbound reduced apnea events by 63%), NASH/MASH, Alzheimer's (exploratory), and addiction (reduced alcohol and opioid cravings in small studies). If these indications prove successful, the GLP-1 TAM could exceed $250B.

Broader biopharma trends: AI-driven drug discovery (Recursion, Insilico Medicine), gene therapy commercialization (CRISPR Therapeutics, Vertex — Casgevy for sickle cell), and IRA drug price negotiation (Medicare negotiating 15 drugs in 2026, 15 more in 2027). Biopharma M&A expected to accelerate as large pharma replenishes pipelines facing patent cliffs ($200B+ revenue at risk 2025-2030).
""",
    },
    {
        "ticker": "", "doc_type": "industry", "date": "2026-05-12",
        "source": "IEA", "section": "Energy Transition",
        "text": """
The International Energy Agency's World Energy Outlook 2026 projects global energy investment to reach $3.2 trillion (2.5% of GDP), with clean energy investment exceeding fossil fuels for the third consecutive year ($2.1T vs. $1.1T). Solar PV installations reached 650 GW in 2025 (+35% YoY), wind 140 GW (+12%), and battery storage 180 GWh (+45%). Solar module prices fell to $0.08/watt (China) — 95% decline from 2010 — making solar the cheapest electricity source in history for most of the world.

EVs displaced 2.5 million barrels per day of oil demand in 2025, projected to reach 5M b/d by 2028. Peak oil demand: IEA now forecasts global oil demand peaking before 2030 (at ~105M b/d), though OPEC disputes this timeline. Natural gas as transition fuel: global LNG trade reached 550 bcm in 2025, with U.S. as the largest exporter (120 bcm, +15% YoY). Critical minerals: lithium demand growing 25% CAGR, cobalt 12%, rare earths 10% — supply concentration risk (China controls 65% of rare earth processing, 75% of graphite, 60% of cobalt refining). Nuclear renaissance: 25 GW of new nuclear capacity under construction globally, with SMRs (small modular reactors) advancing toward commercial deployment.
""",
    },
    {
        "ticker": "", "doc_type": "industry", "date": "2026-06-05",
        "source": "Accenture", "section": "AI in Financial Services",
        "text": """
AI adoption in financial services has reached an inflection point: 85% of Tier-1 banks, 72% of asset managers, and 60% of insurers have deployed at least one AI model into production. Use cases with measurable ROI: 1) Fraud detection: AI models reduce false positives by 40% while catching 25% more fraud ($5.8B industry savings in 2025); 2) Algorithmic trading: AI-augmented strategies delivering 5-15% alpha improvement (systematic hedge funds now managing $1.2T AUM); 3) Credit underwriting: AI models improving default prediction accuracy by 15-20% (JPMorgan, Capital One leading); 4) Wealth management: AI-powered personalized portfolios (Betterment, Wealthfront, Schwab Intelligent Portfolios managing $800B+); 5) Insurance: AI claims processing reducing settlement time from weeks to hours (Lemonade, ZhongAn).

Regulatory landscape: EU AI Act (effective 2026) classifies credit scoring and insurance pricing as "high-risk" AI applications requiring conformity assessments; U.S. approach remains sector-specific (OCC, CFPB, SEC guidance rather than comprehensive legislation); China's AI governance framework emphasizes algorithmic transparency and data security. Talent war: AI/ML engineers command 40-60% salary premium in financial services, with top quant funds (Citadel, DE Shaw, Two Sigma) competing directly with big tech for PhD talent. Key risk: model homogeneity across firms could amplify market volatility in stress events.
""",
    },
]


# ═══════════════════════════════════════════════════════
# 7. 监管法规 — 5 docs
# ═══════════════════════════════════════════════════════

REGULATION_DOCS: List[Dict] = [
    {
        "ticker": "", "doc_type": "regulation", "date": "2026-01-01",
        "source": "European Commission", "section": "EU AI Act",
        "text": """
The EU AI Act became fully effective in January 2026, establishing the world's first comprehensive AI regulatory framework. The Act adopts a risk-based approach: Unacceptable risk (prohibited): social scoring, real-time biometric surveillance in public spaces, AI systems exploiting vulnerabilities; High-risk (conformity assessment required): credit scoring, insurance pricing, employee monitoring, critical infrastructure, medical devices, education assessment; Limited risk (transparency obligations): chatbots, deepfakes, emotion recognition; Minimal risk (no additional requirements): AI in video games, spam filters.

High-risk AI requirements: risk management system, data governance, technical documentation, record-keeping, transparency, human oversight, accuracy/robustness/cybersecurity. Non-compliance penalties: up to €35M or 7% of global annual turnover (whichever higher) for prohibited practices; €15M or 3% for other violations. The Act applies extraterritorially: any AI system placed on the EU market or whose output is used in the EU is subject to the Act, regardless of where the provider is established. Financial services implications: all AI models used in credit decisions, fraud detection, trading algorithms, and insurance underwriting fall under high-risk classification.
""",
    },
    {
        "ticker": "", "doc_type": "regulation", "date": "2026-02-01",
        "source": "SEC", "section": "Climate Disclosure Rule",
        "text": """
The SEC's final climate disclosure rule requires public companies to report: Scope 1 (direct) and Scope 2 (purchased energy) greenhouse gas emissions, with materiality-qualified Scope 3 (supply chain/value chain) emissions; climate-related risks and their impact on strategy, business model, and financial statements; climate risk governance (board oversight, management's role); climate-related targets and transition plans, if any; and attestation requirements (limited assurance for Scopes 1&2 beginning 2027 for large accelerated filers, reasonable assurance by 2031).

The rule applies to all SEC-registered companies, with phased compliance based on filer status (large accelerated filers begin FY2026 reporting in 2027). Estimated compliance costs: $530K/year average for large accelerated filers vs. SEC's original estimate of $420K. Industry impact is uneven: energy companies face materially higher costs (Scope 3); tech companies largely already reporting voluntarily; small-cap companies face disproportionate compliance burden.

Legal status: the rule survived multiple court challenges (Fifth Circuit, Eighth Circuit) and a Supreme Court review. However, the SEC's authority to mandate Scope 3 disclosure remains contested and may face future legal challenges if the Commission's composition changes.
""",
    },
    {
        "ticker": "", "doc_type": "regulation", "date": "2026-03-01",
        "source": "Basel Committee", "section": "Basel IV Implementation",
        "text": """
Basel IV (technically the finalization of Basel III reforms) implementation is underway globally, with key jurisdictions at different stages: EU: CRR III/CRD VI effective January 2025 (with phase-in periods through 2028); UK: PRA rules aligned with Basel standards; U.S.: "Basel III Endgame" proposal revised downward in 2024 after industry pushback, with implementation expected 2026-2029. Key changes: Output floor at 72.5% of standardized approach (meaning internal model benefits are capped at 27.5% risk-weight reduction vs. standardized approach). For GSIBs (JPMorgan, Bank of America, Citigroup, Goldman Sachs, Morgan Stanley), estimated CET1 capital increase of 2-5% under revised proposal (vs. 15-20% under original proposal).

Operational risk: standardized measurement approach replaces all previous approaches (AMA, BIA, TSA), eliminating model-based operational risk capital. Credit risk: revised standardized approach for credit risk (more granular risk weights, LTV-based risk weights for real estate). Market risk: Fundamental Review of the Trading Book (FRTB) — more risk-sensitive capital for trading activities, replacing Value-at-Risk (VaR) with Expected Shortfall, and introducing the Profit and Loss Attribution (PLA) test.

Implications: the less aggressive U.S. implementation is viewed positively for U.S. bank competitiveness. European banks face slightly higher capital requirements (2-4% CET1 increase). Overall, Basel IV is manageable for large banks but may accelerate consolidation among smaller regional banks facing higher regulatory cost burden.
""",
    },
    {
        "ticker": "", "doc_type": "regulation", "date": "2026-04-15",
        "source": "U.S. Congress", "section": "Digital Assets Regulation",
        "text": """
The Financial Innovation and Technology for the 21st Century Act (FIT21) was signed into law in late 2025, establishing the first comprehensive U.S. regulatory framework for digital assets. The Act divides jurisdiction: CFTC regulates digital commodities (including Bitcoin, Ether — both classified as commodities under the Act) and decentralized exchanges; SEC regulates digital securities (tokens meeting the Howey Test) and centralized exchanges trading digital securities.

Key provisions: stablecoin regulation: issuers must hold 1:1 reserves in high-quality liquid assets, undergo monthly attestation, and register as either a bank or licensed money transmitter; DeFi: protocols sufficiently decentralized (no controlling entity) exempt from exchange registration but subject to anti-money laundering (AML) requirements; Crypto exchange registration: centralized exchanges (Coinbase, Binance.us, Kraken) register with both CFTC and SEC depending on listed assets, with customer asset segregation and proof-of-reserves requirements.

Market impact: regulatory clarity expected to accelerate institutional adoption of digital assets. Bitcoin ETF net inflows exceeded $50 billion since January 2024 launch. Major banks (JPMorgan, Goldman Sachs) have expanded crypto custody and trading services. Tokenization of real-world assets (Treasuries, private equity, real estate) emerged as a significant trend with $15B+ on-chain RWA in 2025, projected to reach $100B+ by 2028 (per BCG). Key risk: regulatory fragmentation between U.S. and EU (MiCA effective 2025) could create jurisdictional arbitrage.
""",
    },
    {
        "ticker": "", "doc_type": "regulation", "date": "2026-05-20",
        "source": "CISA", "section": "Cybersecurity Regulation",
        "text": """
The SEC's cybersecurity risk management rule requires public companies to disclose: material cybersecurity incidents within 4 business days of materiality determination (via Form 8-K Item 1.05); cybersecurity risk management processes (annually in Form 10-K), including board oversight, management's role, and assessment processes; and whether the company has a chief information security officer (CISO).

Since the rule's effective date (December 2023), the SEC has brought enforcement actions against 8 companies for inadequate or delayed cyber incident disclosure, including a landmark $70M fine against a major tech company for delaying disclosure of a nation-state attack for 4 months while claiming "ongoing investigation." The SEC has also charged 3 CISOs personally for misleading disclosures about their company's security posture — a significant escalation of personal liability.

Industry response: cybersecurity budgets increased 22% in 2025 (vs. 12% pre-rule); cyber insurance premiums grew 15%; incident response retainers and tabletop exercises became standard board-level governance practices. DORA (EU Digital Operational Resilience Act, effective January 2025) imposes similar requirements for financial entities operating in the EU, with mandatory penetration testing (TLPT) for critical third-party ICT providers (AWS, Azure, GCP). The convergence of SEC, DORA, and global regulations is driving standardization in cyber risk governance.
""",
    },
]


# ═══════════════════════════════════════════════════════
# Aggregate
# ═══════════════════════════════════════════════════════

def get_all_seed_documents() -> List[Dict]:
    """Return all seed documents for ingestion."""
    return (
        EARNINGS_DOCS +
        NEWS_DOCS +
        KNOWLEDGE_DOCS +
        RESEARCH_DOCS +
        MACRO_DOCS +
        INDUSTRY_DOCS +
        REGULATION_DOCS
    )


def get_seed_stats() -> Dict:
    """Statistics on seed data."""
    docs = get_all_seed_documents()
    by_type = {}
    by_ticker = {}
    for d in docs:
        t = d["doc_type"]
        by_type[t] = by_type.get(t, 0) + 1
        tk = d["ticker"] or "GLOBAL"
        by_ticker[tk] = by_ticker.get(tk, 0) + 1
    return {
        "total_documents": len(docs),
        "by_type": dict(sorted(by_type.items())),
        "by_ticker": dict(sorted(by_ticker.items())),
        "estimated_chunks": len(docs) * 3,  # rough estimate
        "categories": [
            "10-K/10-Q 财报",
            "news 金融新闻",
            "knowledge 金融知识库",
            "report 研报",
            "macro 宏观经济",
            "industry 行业分析",
            "regulation 监管法规",
        ],
    }
