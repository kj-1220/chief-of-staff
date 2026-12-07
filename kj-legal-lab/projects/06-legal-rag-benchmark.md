# Legal RAG Benchmark

## Project overview

- **ID:** 06
- **Category:** Research
- **Status:** Proposed / undecided
- **Estimated MVP timeline:** 2–4 weeks
- **Feasibility:** 9/10
- **Usefulness:** 9/10
- **Overall score:** 9.0/10

## Purpose

Experimentally determine which retrieval architectures work best for legal documents, especially where evidence spans definitions, exceptions and references.

## Intended users

Legal AI engineers, data scientists.

## Core functionality

- Compare fixed-size and structure-aware chunking
- Compare keyword, semantic and hybrid retrieval
- Evaluate embeddings and reranking
- Test hierarchical and cross-reference retrieval
- Compare local and hosted models
- Measure recall, ranking, citation accuracy, unsupported claims, latency and cost
- Conduct statistical comparisons and error analysis

## Data requirements

LegalBench-RAG, CUAD, ContractNLI, MAUD.

## Deliverable

Reproducible notebooks, technical research paper and interactive benchmark dashboard.

## Development timeline

1. Week 1: Dataset preparation and baseline experiments
2. Week 2: Alternative retrieval architectures
3. Week 3: Model comparisons and statistical evaluation
4. Week 4: Error analysis, documentation and dashboard

## Dependencies, limitations and overlap

Shared research foundation. Extracted-text benchmarks do not validate scanned PDF parsing or physical page citations; add original-document tests.

## Planning decision

- Decision: Undecided (keep / merge / remove / defer)
- Priority: Unassigned
- Scheduled dates: Unassigned
- Notes: To be determined during project planning.
