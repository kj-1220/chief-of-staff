# Portfolio context

## Goals

- Build focused legal AI projects for KJ Legal Lab.
- Develop skills relevant to LegalQuants-style technical assessments and potential law firm AI leadership roles.
- Demonstrate reproducible data science, reliable retrieval, citations, attorney review and secure document handling rather than generic chatbot interfaces.

## Potential consolidation (not approved)

- Contract Review Workbench: Contract Redlining Agent, Contract Definition Checker, NDA Clause Finder, Legal Deadline Extractor.
- Matter Intelligence: Evidence Timeline Builder, Legal Deadline Extractor, AI Claim and Citation Verification.
- Shared infrastructure: Legal RAG Benchmark, AI Reliability and Audit Platform, AI Claim and Citation Verification, Secure Firm Knowledge access controls.
- Judge Intelligence, Collective Bargaining Intelligence and M&A Transaction Diligence can remain distinct while sharing infrastructure.

## Proposed technology direction (not mandatory)

Next.js / React / TypeScript frontend; Python / FastAPI backend; PostgreSQL / pgvector; structure-aware PDF and DOCX parsing; hybrid retrieval and reranking; reproducible Python evaluation; optional local inference experiments. Do not build shared infrastructure prematurely before selecting projects.

## Inspiration links

These are the original links supplied for the earlier evaluation. This handoff reproduces the project catalog; it does not independently verify article claims or vendor metrics.

- [Local RAG for complex legal documents](https://www.reddit.com/r/Rag/comments/1y3by9n/building_a_fully_local_rag_system_for_complex/) — Collective Bargaining Intelligence.
- [Uber redlining agent](https://www.uber.com/us/en/blog/building-ubers-redlining-agent/) — Contract Redlining Agent and Workbench.
- [Private LLM for a law firm](https://www.reddit.com/r/Rag/comments/1ybsooh/ever_built_a_private_llm_for_a_law_firm/) — Secure Firm Knowledge and audit infrastructure.
- [RAG efficiency on legal documents](https://www.reddit.com/r/Rag/comments/1ya34g9/rag_efficiency_on_legal_documents/) — Legal RAG Benchmark.

## Candidate public data resources

- [LegalBench-RAG](https://huggingface.co/datasets/awinml/legalbench-rag)
- [CUAD](https://www.atticusprojectai.org/cuad)
- [SEC EDGAR](https://www.sec.gov/edgar/search/)
- [CourtListener](https://www.courtlistener.com/)
- ContractNLI, MAUD, Federal Judicial Center, public collective bargaining agreements.

## Constraints

Public or synthetic documents can establish prototype performance, but cannot independently validate legal advice, production security, or real-world attorney workflows. Data access, licensing, attorney review, and actual available development hours remain unresolved. Judge Intelligence must retain the evidence-only boundary; no win-rate or outcome predictions.
