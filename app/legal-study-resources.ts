export type StudyReading = {id:string;title:string;url:string;focus:string};
export type StudyTopic = {minutes:number;readings:StudyReading[];assignment:string};
export const legalStudyResources: Record<string, StudyTopic[]> = {
  "harness": [
    {
      "minutes": 75,
      "readings": [
        {
          "id": "harness-0-claude",
          "title": "Claude Code — how it works",
          "url": "https://code.claude.com/docs/en/how-claude-code-works",
          "focus": "Memory and extensions"
        },
        {
          "id": "harness-0-codex",
          "title": "OpenAI — iterating development workflows",
          "url": "https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex",
          "focus": "Agents and plans"
        }
      ],
      "assignment": "Create minimal global and repo instructions; test that each tool discovers them."
    },
    {
      "minutes": 75,
      "readings": [
        {
          "id": "harness-1-context",
          "title": "OpenAI — rethinking skills and prompts",
          "url": "https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra",
          "focus": "Skills and AGENTS.md"
        },
        {
          "id": "harness-1-claude",
          "title": "Claude Code — how it works",
          "url": "https://code.claude.com/docs/en/how-claude-code-works",
          "focus": "Search and file operations"
        }
      ],
      "assignment": "Compare targeted file discovery with a full-repo prompt; record files read and context use."
    },
    {
      "minutes": 75,
      "readings": [
        {
          "id": "harness-2-codex",
          "title": "OpenAI — iterating development workflows",
          "url": "https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex",
          "focus": "Goals, build files and verification"
        }
      ],
      "assignment": "Write a bounded definition-check task with three executable acceptance tests."
    },
    {
      "minutes": 75,
      "readings": [
        {
          "id": "harness-3-agents",
          "title": "Anthropic — building effective agents",
          "url": "https://www.anthropic.com/research/building-effective-agents",
          "focus": "Orchestrator-workers and evaluator-optimizer"
        },
        {
          "id": "harness-3-claude",
          "title": "Claude Code — how it works",
          "url": "https://code.claude.com/docs/en/how-claude-code-works",
          "focus": "Tools and permissions"
        }
      ],
      "assignment": "Run a read-only reviewer and a bounded implementation agent; log permitted actions."
    },
    {
      "minutes": 90,
      "readings": [
        {
          "id": "harness-4-codex",
          "title": "OpenAI — iterating development workflows",
          "url": "https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex",
          "focus": "Workflow postmortem and repair"
        }
      ],
      "assignment": "Break a test deliberately; repair with evidence and record the failure and fix."
    },
    {
      "minutes": 90,
      "readings": [
        {
          "id": "harness-5-base",
          "title": "LegalQuants — machine baseline runs",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/",
          "focus": "Inspect OQ-030 transcript and workdir"
        },
        {
          "id": "harness-5-ex",
          "title": "LegalQuants — passing exemplars",
          "url": "https://assess.legalquants.com/exemplars",
          "focus": "Find OQ-030 exemplar"
        }
      ],
      "assignment": "Run the same task in both tools and identify three useful or wasteful interventions."
    }
  ],
  "retrieval": [
    {
      "minutes": 90,
      "readings": [
        {
          "id": "retrieval-0-base",
          "title": "LegalQuants — machine baseline runs",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/",
          "focus": "OQ-124: inspect direct-reading approach"
        }
      ],
      "assignment": "Implement direct search/read over five local agreements; retain file and page IDs."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "retrieval-1-rag",
          "title": "LearnGenAI — RAG course",
          "url": "https://www.learngenai.space/rag",
          "focus": "Basic pipeline and hybrid retrieval units"
        }
      ],
      "assignment": "Build keyword, vector and hybrid baselines over the same chunks."
    },
    {
      "minutes": 90,
      "readings": [
        {
          "id": "retrieval-2-cuad",
          "title": "Atticus Project — CUAD dataset and handbook",
          "url": "https://www.atticusprojectai.org/cuad/",
          "focus": "Inspect labeled evidence spans"
        },
        {
          "id": "retrieval-2-rag",
          "title": "LearnGenAI — RAG course",
          "url": "https://www.learngenai.space/rag",
          "focus": "Citations component"
        }
      ],
      "assignment": "Verify exact source quotations and record page or section references."
    },
    {
      "minutes": 90,
      "readings": [
        {
          "id": "retrieval-3-contracts",
          "title": "Common Paper — standard contracts",
          "url": "https://commonpaper.com/standards/",
          "focus": "Use NDA and cloud service agreement"
        },
        {
          "id": "retrieval-3-rag",
          "title": "LearnGenAI — RAG course",
          "url": "https://www.learngenai.space/rag",
          "focus": "Metadata filter and multi-query"
        }
      ],
      "assignment": "Create five questions needing two documents; flag contradictions without guessing."
    },
    {
      "minutes": 90,
      "readings": [
        {
          "id": "retrieval-4-rag",
          "title": "LearnGenAI — RAG course",
          "url": "https://www.learngenai.space/rag",
          "focus": "Relevance gate and grounded answer"
        }
      ],
      "assignment": "Create five unanswerable queries and score false answers versus abstentions."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "retrieval-5-eval",
          "title": "OpenAI — evaluation best practices",
          "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices",
          "focus": "Task-specific evaluations"
        },
        {
          "id": "retrieval-5-ex",
          "title": "LegalQuants — passing exemplars",
          "url": "https://assess.legalquants.com/exemplars",
          "focus": "Study OQ-124"
        }
      ],
      "assignment": "Compare the four methods on held-out queries, evidence recall, answer accuracy, time and cost."
    }
  ],
  "legal": [
    {
      "minutes": 120,
      "readings": [
        {
          "id": "legal-0-contracts",
          "title": "Common Paper — standard contracts",
          "url": "https://commonpaper.com/standards/",
          "focus": "Read Mutual NDA and Cloud Service Agreement"
        },
        {
          "id": "legal-0-geo",
          "title": "Georgetown Law — writing guides and handouts",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/",
          "focus": "Tips for Achieving Clarity in Contract Drafting"
        }
      ],
      "assignment": "Mark parties, definitions, operative clauses and cross-references by hand."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "legal-1-usc",
          "title": "USC Gould — contract drafting essentials",
          "url": "https://gould.usc.edu/news/contract-drafting-essentials-for-business-professionals/",
          "focus": "Read all foundational contract concepts"
        }
      ],
      "assignment": "Classify ten clauses by legal function; identify obligor, trigger and beneficiary."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "legal-2-cuad",
          "title": "Atticus Project — CUAD dataset and handbook",
          "url": "https://www.atticusprojectai.org/cuad/",
          "focus": "Handbook: risk and termination clause categories"
        },
        {
          "id": "legal-2-contracts",
          "title": "Common Paper — standard contracts",
          "url": "https://commonpaper.com/standards/",
          "focus": "Cloud Service Agreement risk provisions"
        }
      ],
      "assignment": "Build a table of indemnity, liability caps, exceptions and termination triggers with clause references."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "legal-3-civil",
          "title": "US Courts — civil cases",
          "url": "https://www.uscourts.gov/about-federal-courts/types-cases/civil-cases",
          "focus": "Civil case lifecycle"
        },
        {
          "id": "legal-3-rules",
          "title": "US Courts — federal civil procedure rules",
          "url": "https://www.uscourts.gov/forms-rules/current-rules-practice-procedure/federal-rules-civil-procedure",
          "focus": "Rules 8, 12, 26 and 56"
        }
      ],
      "assignment": "Draw a litigation timeline and explain complaint, discovery, motion, order and judgment."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "legal-4-geo",
          "title": "Georgetown Law — writing guides and handouts",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/",
          "focus": "Binding vs. persuasive authority; Using Cases in Legal Analysis"
        }
      ],
      "assignment": "Read an opinion using the guide; separate facts, issue, holding, reasoning and assumptions."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "legal-5-priv",
          "title": "Cornell LII — attorney-client privilege",
          "url": "https://www.law.cornell.edu/wex/attorney-client_privilege",
          "focus": "Privilege and exceptions"
        },
        {
          "id": "legal-5-aba",
          "title": "ABA — AI ethics guidance",
          "url": "https://www.americanbar.org/advocacy/governmental_legislative_work/publications/washingtonletter/august-24-wl/ai-ethics-guidance-0824wl/",
          "focus": "Competence, confidentiality and oversight"
        }
      ],
      "assignment": "Write a one-page safe-data checklist; distinguish privilege from confidentiality."
    }
  ],
  "documents": [
    {
      "minutes": 120,
      "readings": [
        {
          "id": "documents-0-pdf",
          "title": "PyMuPDF — text extraction recipes",
          "url": "https://github.com/pymupdf/PyMuPDF/blob/main/docs/recipes-text.rst",
          "focus": "Text, blocks, natural reading order and tables"
        },
        {
          "id": "documents-0-page",
          "title": "PyMuPDF — Page API",
          "url": "https://pymupdf.readthedocs.io/en/latest/page.html",
          "focus": "get_text and find_tables"
        }
      ],
      "assignment": "Extract PDF text with page IDs; extract DOCX paragraphs/tables using python-docx and compare with original."
    },
    {
      "minutes": 90,
      "readings": [
        {
          "id": "documents-1-page",
          "title": "PyMuPDF — Page API",
          "url": "https://pymupdf.readthedocs.io/en/latest/page.html",
          "focus": "Words, blocks and bounding boxes"
        },
        {
          "id": "documents-1-ex",
          "title": "LegalQuants — passing exemplars",
          "url": "https://assess.legalquants.com/exemplars",
          "focus": "OQ-126 page reconciliation"
        }
      ],
      "assignment": "Test printed page labels versus physical PDF indexes, section hierarchy and paragraph IDs."
    },
    {
      "minutes": 90,
      "readings": [
        {
          "id": "documents-2-skills",
          "title": "LegalQuants — skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md",
          "focus": "Find definition and cross-reference review skills"
        }
      ],
      "assignment": "Build rules for quoted definitions, missing references and unused terms; include negative cases."
    },
    {
      "minutes": 90,
      "readings": [
        {
          "id": "documents-3-skills",
          "title": "LegalQuants — skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md",
          "focus": "Find redlining and reviewer-feedback workflows"
        },
        {
          "id": "documents-3-contracts",
          "title": "Common Paper — standard contracts",
          "url": "https://commonpaper.com/standards/",
          "focus": "Download two agreement versions"
        }
      ],
      "assignment": "Modify three clauses and produce a source-linked diff with missing sections flagged."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "documents-4-schema",
          "title": "OpenAI — structured outputs",
          "url": "https://developers.openai.com/api/docs/guides/structured-outputs",
          "focus": "JSON schema and refusal handling"
        }
      ],
      "assignment": "Extract party, obligation, date, trigger and evidence span; validate schema and exact quotation."
    },
    {
      "minutes": 90,
      "readings": [
        {
          "id": "documents-5-pdf",
          "title": "PyMuPDF — text extraction recipes",
          "url": "https://github.com/pymupdf/PyMuPDF/blob/main/docs/recipes-text.rst",
          "focus": "Reading-order limitations"
        },
        {
          "id": "documents-5-eval",
          "title": "OpenAI — evaluation best practices",
          "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices",
          "focus": "Edge cases and regression tests"
        }
      ],
      "assignment": "Test an empty PDF, reordered columns, missing dates, duplicate terms and ambiguous references; report uncertainty."
    }
  ],
  "eval": [
    {
      "minutes": 90,
      "readings": [
        {
          "id": "eval-0-cuad",
          "title": "Atticus Project — CUAD dataset and handbook",
          "url": "https://www.atticusprojectai.org/cuad/",
          "focus": "Download sample labeled contracts"
        },
        {
          "id": "eval-0-bench",
          "title": "LegalBench — datasets and tasks",
          "url": "https://github.com/HazyResearch/legalbench",
          "focus": "Definition extraction and rule QA tasks"
        }
      ],
      "assignment": "Create a held-out set of 20 examples with human-checked labels."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "eval-1-agents",
          "title": "Anthropic — building effective agents",
          "url": "https://www.anthropic.com/research/building-effective-agents",
          "focus": "Workflow versus agent selection"
        },
        {
          "id": "eval-1-ex",
          "title": "LegalQuants — passing exemplars",
          "url": "https://assess.legalquants.com/exemplars",
          "focus": "OQ-042"
        }
      ],
      "assignment": "Compare rules and model extraction on the same cases; record false positives and misses."
    },
    {
      "minutes": 90,
      "readings": [
        {
          "id": "eval-2-eval",
          "title": "OpenAI — evaluation best practices",
          "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices",
          "focus": "Task-specific graders and human calibration"
        }
      ],
      "assignment": "Write a rubric with observable pass/fail checks and calibrate on known good/bad outputs."
    },
    {
      "minutes": 90,
      "readings": [
        {
          "id": "eval-3-skills",
          "title": "LegalQuants — skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md",
          "focus": "Citation verification and adversarial QC"
        },
        {
          "id": "eval-3-eval",
          "title": "OpenAI — evaluation best practices",
          "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices",
          "focus": "Typical, edge and adversarial cases"
        }
      ],
      "assignment": "Seed wrong quotations, wrong authorities and omitted clauses; measure each failure type."
    },
    {
      "minutes": 90,
      "readings": [
        {
          "id": "eval-4-owasp",
          "title": "OWASP — prompt injection prevention",
          "url": "https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html",
          "focus": "Agent-specific defenses and smoke tests"
        }
      ],
      "assignment": "Use synthetic harmless document injections; verify denied tool actions and regression behavior."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "eval-5-base",
          "title": "LegalQuants — machine baseline runs",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/",
          "focus": "Select a matching historical problem; inspect metadata and run logs"
        },
        {
          "id": "eval-5-protocol",
          "title": "LegalQuants — historical judging protocol",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/blob/main/judging/PROTOCOL.md",
          "focus": "Historical scoring procedure"
        }
      ],
      "assignment": "Run autonomous and human-directed attempts under comparable constraints; compare observable results."
    }
  ],
  "client": [
    {
      "minutes": 60,
      "readings": [
        {
          "id": "client-0-geo",
          "title": "Georgetown Law — writing guides and handouts",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/",
          "focus": "How to Handle an Assignment at your Summer Job; strategic legal research"
        }
      ],
      "assignment": "Write a client brief with objective, constraints, deliverable and unresolved questions."
    },
    {
      "minutes": 60,
      "readings": [
        {
          "id": "client-1-geo",
          "title": "Georgetown Law — writing guides and handouts",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/",
          "focus": "Concise is Nice; Checklist for the Memorandum"
        }
      ],
      "assignment": "Draft a one-page issue/risk table ranked by client impact."
    },
    {
      "minutes": 60,
      "readings": [
        {
          "id": "client-2-geo",
          "title": "Georgetown Law — writing guides and handouts",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/",
          "focus": "Using Cases in Legal Analysis; binding versus persuasive authority"
        }
      ],
      "assignment": "Mark each conclusion as verified fact, interpretation or unresolved question."
    },
    {
      "minutes": 60,
      "readings": [
        {
          "id": "client-3-geo",
          "title": "Georgetown Law — writing guides and handouts",
          "url": "https://www.law.georgetown.edu/academics/academic-resources/the-writing-center/guides-and-handouts/",
          "focus": "How to Write a Client Advice Letter"
        }
      ],
      "assignment": "Write options, tradeoffs and attorney-review escalation points for a fictional client."
    },
    {
      "minutes": 60,
      "readings": [
        {
          "id": "client-4-assess",
          "title": "LegalQuants — current assessment",
          "url": "https://www.legalquants.com/assess",
          "focus": "Review expected working tool and client deliverable"
        }
      ],
      "assignment": "Record a five-minute demo with one real test and one failure case."
    },
    {
      "minutes": 60,
      "readings": [
        {
          "id": "client-5-ex",
          "title": "LegalQuants — passing exemplars",
          "url": "https://assess.legalquants.com/exemplars",
          "focus": "OQ-011 and OQ-042"
        }
      ],
      "assignment": "Explain architecture, alternative choices and limitations from your own notes."
    }
  ],
  "mock": [
    {
      "minutes": 120,
      "readings": [
        {
          "id": "mock-0-contracts",
          "title": "Common Paper — standard contracts",
          "url": "https://commonpaper.com/standards/",
          "focus": "Mutual NDA"
        },
        {
          "id": "mock-0-skills",
          "title": "LegalQuants — skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md",
          "focus": "Definition and cross-reference checks"
        }
      ],
      "assignment": "90-minute unseen definition-check challenge; 30-minute transcript review."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "mock-1-contracts",
          "title": "Common Paper — standard contracts",
          "url": "https://commonpaper.com/standards/",
          "focus": "Mutual NDA and a separately modified copy"
        }
      ],
      "assignment": "90-minute comparison; report material differences, missing clauses and sources; review 30 minutes."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "mock-2-bench",
          "title": "LegalBench — datasets and tasks",
          "url": "https://github.com/HazyResearch/legalbench",
          "focus": "Select evidence-oriented tasks"
        },
        {
          "id": "mock-2-skills",
          "title": "LegalQuants — skills catalog",
          "url": "https://github.com/LegalQuants/lq-skills/blob/main/README.md",
          "focus": "Citation verification"
        }
      ],
      "assignment": "90-minute evidence challenge; independently verify every citation; review 30 minutes."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "mock-3-contracts",
          "title": "Common Paper — standard contracts",
          "url": "https://commonpaper.com/standards/",
          "focus": "Cloud Service Agreement"
        }
      ],
      "assignment": "90-minute deadline and obligation extraction; manually verify trigger logic; review 30 minutes."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "mock-4-base",
          "title": "LegalQuants — machine baseline runs",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/",
          "focus": "OQ-124"
        },
        {
          "id": "mock-4-ex",
          "title": "LegalQuants — passing exemplars",
          "url": "https://assess.legalquants.com/exemplars",
          "focus": "OQ-124"
        }
      ],
      "assignment": "90-minute architecture comparison; review 30 minutes against matching baseline."
    },
    {
      "minutes": 240,
      "readings": [
        {
          "id": "mock-5-assess",
          "title": "LegalQuants — current assessment",
          "url": "https://www.legalquants.com/assess",
          "focus": "Current fictional matter format"
        },
        {
          "id": "mock-5-protocol",
          "title": "LegalQuants — historical judging protocol",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/blob/main/judging/PROTOCOL.md",
          "focus": "Historical rubric, not current weights"
        }
      ],
      "assignment": "Two 90-minute runs on distinct synthetic client matters; 60 minutes reviewing tools, evidence and advice."
    },
    {
      "minutes": 120,
      "readings": [
        {
          "id": "mock-6-base",
          "title": "LegalQuants — machine baseline runs",
          "url": "https://github.com/LegalQuants/lq-assess-machine-baselines/",
          "focus": "Run logs and transcripts"
        },
        {
          "id": "mock-6-ex",
          "title": "LegalQuants — passing exemplars",
          "url": "https://assess.legalquants.com/exemplars",
          "focus": "Compare human interventions"
        }
      ],
      "assignment": "Review all seven runs, identify highest-impact errors and select remediation tasks."
    }
  ]
};
