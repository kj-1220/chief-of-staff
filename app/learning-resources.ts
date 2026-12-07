export type StudyItem = {minutes:number; resources:{id:string;title:string;url:string}[]; exercise:string};
export const studyResources: Record<string,StudyItem[]> = {
  "harness": [
    {
      "minutes": 80,
      "resources": [
        {
          "id": "agents",
          "title": "OpenAI — AGENTS.md",
          "url": "https://learn.chatgpt.com/docs/agent-configuration/agents-md"
        },
        {
          "id": "claude",
          "title": "Anthropic — Claude Code Best Practices",
          "url": "https://www.anthropic.com/research/claude-code-best-practices"
        }
      ],
      "exercise": "Read instruction hierarchy and project guidance; create minimal global and repo files for both tools and check which rules load."
    },
    {
      "minutes": 70,
      "resources": [
        {
          "id": "context",
          "title": "Claude Code — How it works",
          "url": "https://code.claude.com/docs/en/how-claude-code-works"
        },
        {
          "id": "codex",
          "title": "OpenAI — Codex best practices",
          "url": "https://learn.chatgpt.com/guides/best-practices"
        }
      ],
      "exercise": "Read context and prompting sections; compare targeted file reads with a broad context dump on one repo task."
    },
    {
      "minutes": 70,
      "resources": [
        {
          "id": "codex",
          "title": "OpenAI — Codex best practices",
          "url": "https://learn.chatgpt.com/guides/best-practices"
        },
        {
          "id": "video",
          "title": "OpenAI — Getting started with Codex",
          "url": "https://www.youtube.com/watch?v=px7XlbYgk7I"
        }
      ],
      "exercise": "Watch 08:12–27:02 selectively; write a brief with explicit outputs, exclusions and three executable acceptance checks."
    },
    {
      "minutes": 80,
      "resources": [
        {
          "id": "claude",
          "title": "Anthropic — Claude Code Best Practices",
          "url": "https://www.anthropic.com/research/claude-code-best-practices"
        },
        {
          "id": "owasp",
          "title": "OWASP — Prompt injection prevention",
          "url": "https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html"
        }
      ],
      "exercise": "Read subagent and least-privilege guidance; delegate a read-only inspection, define write scope and inspect the diff."
    },
    {
      "minutes": 90,
      "resources": [
        {
          "id": "skilleval",
          "title": "OpenAI — Testing agent skills with evals",
          "url": "https://developers.openai.com/blog/eval-skills"
        },
        {
          "id": "pytest",
          "title": "pytest — Parametrizing tests",
          "url": "https://docs.pytest.org/en/stable/how-to/parametrize.html"
        }
      ],
      "exercise": "Introduce a wrong assertion or broken reference in a toy repo; diagnose and fix it without letting the agent change the expected answer."
    },
    {
      "minutes": 90,
      "resources": [
        {
          "id": "baseline",
          "title": "LegalQuants — Machine baselines",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/"
        },
        {
          "id": "assess",
          "title": "LegalQuants — Current assessment",
          "url": "https://www.legalquants.com/assess"
        }
      ],
      "exercise": "Inspect a baseline transcript and its artifacts; save your own run and annotate three useful interventions and one wasted turn."
    }
  ],
  "retrieval": [
    {
      "minutes": 100,
      "resources": [
        {
          "id": "baseline",
          "title": "LegalQuants — Machine baselines",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/"
        },
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        }
      ],
      "exercise": "Find file-reading/RAG examples in the baseline repo; build a direct-read baseline on five public contracts."
    },
    {
      "minutes": 120,
      "resources": [
        {
          "id": "rag",
          "title": "Anthropic — Contextual Retrieval",
          "url": "https://www.anthropic.com/research/contextual-retrieval"
        },
        {
          "id": "rrf",
          "title": "Microsoft — Hybrid search RRF",
          "url": "https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking"
        }
      ],
      "exercise": "Read contextual chunking and RRF sections; implement keyword and vector ranks, then fuse and compare recall."
    },
    {
      "minutes": 110,
      "resources": [
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        },
        {
          "id": "cuad",
          "title": "Atticus — CUAD dataset and handbook",
          "url": "https://www.atticusprojectai.org/cuad/"
        }
      ],
      "exercise": "Locate proposition-checking and contract-qa in the catalog; require document ID, page/section and exact evidence for each answer."
    },
    {
      "minutes": 90,
      "resources": [
        {
          "id": "cuad",
          "title": "Atticus — CUAD dataset and handbook",
          "url": "https://www.atticusprojectai.org/cuad/"
        },
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        }
      ],
      "exercise": "Create five cross-contract questions with conflicting terms; show both sources instead of resolving conflicts by guessing."
    },
    {
      "minutes": 80,
      "resources": [
        {
          "id": "rag",
          "title": "Anthropic — Contextual Retrieval",
          "url": "https://www.anthropic.com/research/contextual-retrieval"
        },
        {
          "id": "eval",
          "title": "OpenAI — Evaluation best practices",
          "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices"
        }
      ],
      "exercise": "Create unanswerable queries and a relevance threshold; track false answers and false refusals."
    },
    {
      "minutes": 100,
      "resources": [
        {
          "id": "eval",
          "title": "OpenAI — Evaluation best practices",
          "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices"
        },
        {
          "id": "baseline",
          "title": "LegalQuants — Machine baselines",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/"
        }
      ],
      "exercise": "Evaluate 20 fixed questions against all retrieval variants; record exact answer/citation correctness, latency and actual token cost."
    }
  ],
  "legal": [
    {
      "minutes": 120,
      "resources": [
        {
          "id": "contract",
          "title": "Cornell LII — Contract",
          "url": "https://www.law.cornell.edu/wex/contract"
        },
        {
          "id": "edgar",
          "title": "SEC — EDGAR full-text search",
          "url": "https://www.sec.gov/edgar/search/"
        },
        {
          "id": "writing",
          "title": "Georgetown Law — Writing Center guides",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/"
        }
      ],
      "exercise": "Read contract overview and Georgetown contract drafting guide; mark parties, definitions and cross-references in one public agreement."
    },
    {
      "minutes": 120,
      "resources": [
        {
          "id": "wex",
          "title": "Cornell LII — Wex encyclopedia",
          "url": "https://www.law.cornell.edu/wex/index"
        },
        {
          "id": "warranty",
          "title": "Cornell LII — Warranty",
          "url": "https://www.law.cornell.edu/wex/warranty"
        },
        {
          "id": "cuad",
          "title": "Atticus — CUAD dataset and handbook",
          "url": "https://www.atticusprojectai.org/cuad/"
        }
      ],
      "exercise": "Look up obligation, representation, warranty and covenant; locate examples and identify the party and promised conduct."
    },
    {
      "minutes": 120,
      "resources": [
        {
          "id": "indemnity",
          "title": "Cornell LII — Indemnity",
          "url": "https://www.law.cornell.edu/wex/indemnity"
        },
        {
          "id": "cuad",
          "title": "Atticus — CUAD dataset and handbook",
          "url": "https://www.atticusprojectai.org/cuad/"
        },
        {
          "id": "edgar",
          "title": "SEC — EDGAR full-text search",
          "url": "https://www.sec.gov/edgar/search/"
        }
      ],
      "exercise": "Use CUAD handbook clause categories and a public agreement; compare indemnity, liability caps and termination triggers."
    },
    {
      "minutes": 120,
      "resources": [
        {
          "id": "civil",
          "title": "US Courts — Civil cases",
          "url": "https://www.uscourts.gov/about-federal-courts/types-cases/civil-cases"
        },
        {
          "id": "rules",
          "title": "US Courts — Federal Rules of Civil Procedure",
          "url": "https://www.uscourts.gov/forms-rules/current-rules-practice-procedure/federal-rules-civil-procedure"
        }
      ],
      "exercise": "Read civil-case overview and skim Rules 8, 12, 26, 56 and 58; map complaint, discovery, motion, decision and judgment."
    },
    {
      "minutes": 120,
      "resources": [
        {
          "id": "writing",
          "title": "Georgetown Law — Writing Center guides",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/"
        },
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        }
      ],
      "exercise": "Read Georgetown binding versus persuasive authority and case analysis guides; label facts, sources, assumptions and conclusions separately."
    },
    {
      "minutes": 120,
      "resources": [
        {
          "id": "aba",
          "title": "ABA — Formal Opinion 512",
          "url": "https://www.americanbar.org/content/dam/aba/administrative/professional_responsibility/ethics-opinions/aba-formal-opinion-512.pdf"
        },
        {
          "id": "wex",
          "title": "Cornell LII — Wex encyclopedia",
          "url": "https://www.law.cornell.edu/wex/index"
        }
      ],
      "exercise": "Read Formal Opinion 512 sections on competence/confidentiality; look up attorney-client privilege in Wex. Write a public-data-only policy and escalation rule."
    }
  ],
  "documents": [
    {
      "minutes": 110,
      "resources": [
        {
          "id": "pdf",
          "title": "PyMuPDF — Text recipes",
          "url": "https://pymupdf.readthedocs.io/en/latest/recipes-text.html"
        },
        {
          "id": "word",
          "title": "python-docx — Quickstart",
          "url": "https://python-docx.readthedocs.io/en/latest/user/quickstart.html"
        }
      ],
      "exercise": "Extract text and tables from a public PDF and a DOCX; retain file, physical page index and printed page label separately."
    },
    {
      "minutes": 90,
      "resources": [
        {
          "id": "pdf",
          "title": "PyMuPDF — Text recipes",
          "url": "https://pymupdf.readthedocs.io/en/latest/recipes-text.html"
        },
        {
          "id": "word",
          "title": "python-docx — Quickstart",
          "url": "https://python-docx.readthedocs.io/en/latest/user/quickstart.html"
        }
      ],
      "exercise": "Inspect heading styles, paragraphs and numbering; test a document with nested sections and a numbered exhibit."
    },
    {
      "minutes": 110,
      "resources": [
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        },
        {
          "id": "pytest",
          "title": "pytest — Parametrizing tests",
          "url": "https://docs.pytest.org/en/stable/how-to/parametrize.html"
        }
      ],
      "exercise": "Inspect board-document review in LQ Skills; build a deterministic definition/reference checker with planted missing and unused terms."
    },
    {
      "minutes": 100,
      "resources": [
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        },
        {
          "id": "word",
          "title": "python-docx — Quickstart",
          "url": "https://python-docx.readthedocs.io/en/latest/user/quickstart.html"
        }
      ],
      "exercise": "Study redlines and office-word-diff catalog entries; compare two versions and report additions, deletions and changed obligations."
    },
    {
      "minutes": 100,
      "resources": [
        {
          "id": "schema",
          "title": "OpenAI — Structured outputs",
          "url": "https://developers.openai.com/api/docs/guides/structured-outputs"
        },
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        }
      ],
      "exercise": "Inspect action-items-from-client-alert; build typed party, date, obligation and evidence extraction with nullable fields."
    },
    {
      "minutes": 90,
      "resources": [
        {
          "id": "pytest",
          "title": "pytest — Parametrizing tests",
          "url": "https://docs.pytest.org/en/stable/how-to/parametrize.html"
        },
        {
          "id": "pdf",
          "title": "PyMuPDF — Text recipes",
          "url": "https://pymupdf.readthedocs.io/en/latest/recipes-text.html"
        }
      ],
      "exercise": "Add fixtures for missing pages, malformed text, scanned content and ambiguous references; report failures instead of silently dropping content."
    }
  ],
  "eval": [
    {
      "minutes": 100,
      "resources": [
        {
          "id": "cuad",
          "title": "Atticus — CUAD dataset and handbook",
          "url": "https://www.atticusprojectai.org/cuad/"
        },
        {
          "id": "bench",
          "title": "Stanford/HazyResearch — LegalBench",
          "url": "https://github.com/HazyResearch/legalbench"
        }
      ],
      "exercise": "Select a small contract or LegalBench task sample; label answers without consulting the candidate model and hold out test cases."
    },
    {
      "minutes": 100,
      "resources": [
        {
          "id": "baseline",
          "title": "LegalQuants — Machine baselines",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/"
        },
        {
          "id": "pytest",
          "title": "pytest — Parametrizing tests",
          "url": "https://docs.pytest.org/en/stable/how-to/parametrize.html"
        }
      ],
      "exercise": "Run rules and LLM on identical inputs; compare precision, recall, failures and cost."
    },
    {
      "minutes": 100,
      "resources": [
        {
          "id": "eval",
          "title": "OpenAI — Evaluation best practices",
          "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices"
        },
        {
          "id": "skilleval",
          "title": "OpenAI — Testing agent skills with evals",
          "url": "https://developers.openai.com/blog/eval-skills"
        }
      ],
      "exercise": "Write a task-specific rubric and fixed assertions; calibrate an automated grader against manual labels."
    },
    {
      "minutes": 100,
      "resources": [
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        },
        {
          "id": "eval",
          "title": "OpenAI — Evaluation best practices",
          "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices"
        }
      ],
      "exercise": "Inspect proposition-checking; plant wrong quotations, unsupported claims and missing clauses; score each separately."
    },
    {
      "minutes": 100,
      "resources": [
        {
          "id": "owasp",
          "title": "OWASP — Prompt injection prevention",
          "url": "https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html"
        },
        {
          "id": "pytest",
          "title": "pytest — Parametrizing tests",
          "url": "https://docs.pytest.org/en/stable/how-to/parametrize.html"
        }
      ],
      "exercise": "Use harmless synthetic embedded instructions and regression fixtures; check that document text cannot change authorized actions."
    },
    {
      "minutes": 100,
      "resources": [
        {
          "id": "baseline",
          "title": "LegalQuants — Machine baselines",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/"
        },
        {
          "id": "assess",
          "title": "LegalQuants — Current assessment",
          "url": "https://www.legalquants.com/assess"
        }
      ],
      "exercise": "Run one bounded task twice, with equal time/tool budgets: autonomous and human-directed. Compare outputs and transcript evidence."
    }
  ],
  "client": [
    {
      "minutes": 60,
      "resources": [
        {
          "id": "assess",
          "title": "LegalQuants — Current assessment",
          "url": "https://www.legalquants.com/assess"
        },
        {
          "id": "writing",
          "title": "Georgetown Law — Writing Center guides",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/"
        }
      ],
      "exercise": "Read current assessment case format and Georgetown assignment guidance; convert a fictional brief into deliverables, constraints and acceptance checks."
    },
    {
      "minutes": 60,
      "resources": [
        {
          "id": "writing",
          "title": "Georgetown Law — Writing Center guides",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/"
        }
      ],
      "exercise": "Read Concise is Nice and Checklist for the Memorandum; write a one-page issue/risk summary with source references."
    },
    {
      "minutes": 60,
      "resources": [
        {
          "id": "writing",
          "title": "Georgetown Law — Writing Center guides",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/"
        },
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        }
      ],
      "exercise": "Read binding versus persuasive authority and proposition-checking; distinguish source-supported facts from interpretation."
    },
    {
      "minutes": 60,
      "resources": [
        {
          "id": "writing",
          "title": "Georgetown Law — Writing Center guides",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/"
        },
        {
          "id": "aba",
          "title": "ABA — Formal Opinion 512",
          "url": "https://www.americanbar.org/content/dam/aba/administrative/professional_responsibility/ethics-opinions/aba-formal-opinion-512.pdf"
        }
      ],
      "exercise": "Read How to Write a Client Advice Letter and relevant ethics guidance; specify options, next action, uncertainty and lawyer-review triggers."
    },
    {
      "minutes": 60,
      "resources": [
        {
          "id": "assess",
          "title": "LegalQuants — Current assessment",
          "url": "https://www.legalquants.com/assess"
        },
        {
          "id": "baseline",
          "title": "LegalQuants — Machine baselines",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/"
        }
      ],
      "exercise": "Use a baseline artifact as reference; record a five-minute demo of your own working tool using a fresh input."
    },
    {
      "minutes": 60,
      "resources": [
        {
          "id": "baseline",
          "title": "LegalQuants — Machine baselines",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/"
        },
        {
          "id": "eval",
          "title": "OpenAI — Evaluation best practices",
          "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices"
        }
      ],
      "exercise": "Explain your architecture and failure modes from the actual test results, without a generated script; answer three skeptical questions."
    }
  ],
  "mock": [
    {
      "minutes": 90,
      "resources": [
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        },
        {
          "id": "cuad",
          "title": "Atticus — CUAD dataset and handbook",
          "url": "https://www.atticusprojectai.org/cuad/"
        }
      ],
      "exercise": "Timed original practice: check defined terms and broken references in a fresh contract with planted errors."
    },
    {
      "minutes": 90,
      "resources": [
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        },
        {
          "id": "cuad",
          "title": "Atticus — CUAD dataset and handbook",
          "url": "https://www.atticusprojectai.org/cuad/"
        }
      ],
      "exercise": "Timed original practice: compare two NDA versions against a supplied fictional client playbook."
    },
    {
      "minutes": 90,
      "resources": [
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        },
        {
          "id": "writing",
          "title": "Georgetown Law — Writing Center guides",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/"
        }
      ],
      "exercise": "Timed original practice: verify a memo against a document bundle and produce a source-linked issue log."
    },
    {
      "minutes": 90,
      "resources": [
        {
          "id": "schema",
          "title": "OpenAI — Structured outputs",
          "url": "https://developers.openai.com/api/docs/guides/structured-outputs"
        },
        {
          "id": "skills",
          "title": "LegalQuants — LQ Skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md"
        }
      ],
      "exercise": "Timed original practice: extract parties, obligations, triggers and deadlines from fictional notices; flag ambiguity."
    },
    {
      "minutes": 90,
      "resources": [
        {
          "id": "rag",
          "title": "Anthropic — Contextual Retrieval",
          "url": "https://www.anthropic.com/research/contextual-retrieval"
        },
        {
          "id": "baseline",
          "title": "LegalQuants — Machine baselines",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/"
        }
      ],
      "exercise": "Timed original practice: compare direct reading and RAG on a fresh fixed test set."
    },
    {
      "minutes": 180,
      "resources": [
        {
          "id": "assess",
          "title": "LegalQuants — Current assessment",
          "url": "https://www.legalquants.com/assess"
        },
        {
          "id": "writing",
          "title": "Georgetown Law — Writing Center guides",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/"
        }
      ],
      "exercise": "Two 90-minute fictional client cases (one first attempt and one unseen variant): working tool, evidence, recommendations and limitations."
    },
    {
      "minutes": 330,
      "resources": [
        {
          "id": "baseline",
          "title": "LegalQuants — Machine baselines",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/"
        },
        {
          "id": "eval",
          "title": "OpenAI — Evaluation best practices",
          "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices"
        }
      ],
      "exercise": "Review seven recordings and outputs; grade six skills, compare matched-budget baseline runs and write a remediation checklist."
    }
  ]
};
