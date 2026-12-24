# Implementation notes for Days 19–34

Use BUILD.md for the two worked games and release tests. This file gives the specific handoffs between the local updater, search, writer and existing UI. The SQL in lexical-check.sql is a repeatable exercise in a disposable database. Only the small search exercise has been run.

## Day 19 • load the first game

Open pilot.json. Treat id as a local block identifier and source_day as an illustrative game or publication day. Resolve teams through the project crosswalk. Join D1 to D2 by game. D2 is a discrepancy record, never a positive scoring source. D3 and D4 are separate passages from the same recap with different claims. Preserve their common parent URL so they cannot masquerade as independent confirmations. Normalize D1 to two team rows. Keep an exact locator for each input to a ratio.

    fact_id          event        side     measure     value    parent
    D1.drake_orb     DRA-BRAD     DRA      ORB           11     D1
    D1.bradley_drb   DRA-BRAD     BRAD     DRB           16     D1
    O1               DRA-BRAD     DRA      ORB_SHARE  11/27     both above

A team’s pace-adjusted rank, scoring margin, rebounding share and opponent history are different features. Define the metric precisely in the app’s existing glossary. When a question asks for “extra possessions,” explain that an offensive board usually extends the same possession. Do not label every board an extra possession or assume second-chance points.

## Day 20 • build the source registry and extraction path

Use a local release folder. Write the following logical tables in the current storage engine. A small SQLite sidecar is sufficient for the text experiment. Keep source and derived tables separate from fitted feature inputs.

- release(release_id, division, season_end, as_of_utc, field_revision, model_set, mode)
- team_map(provider, provider_team_key, division, season_end, team_id, alias, review_status)
- document(doc_id, url, source_kind, publisher, published_at, first_seen_at, content_hash, revision, rights, superseded_at)
- passage(block_id, doc_revision, section, page_or_row, subject_id, opponent_id, game_id, topic, scope, body, valid_from, valid_until)
- game_stat(game_id, team_id, opponent_id, ended_at, stat_key, value, units, block_id)
- claim(claim_id, subject_id, scope, metric, numerator, denominator, window, approved_text, review_state)
- claim_source(claim_id, block_id, source_field) and card_claim(card_id, claim_id, role)
- trace(request_id, release_id, intent, side, query, blocked_reasons, top_ids, kept_ids, validator, elapsed_ms, cost)

Create one game from two imported team rows. Verify unique sides, equal opponent IDs in reverse and score ties to the official final. Join only at team-season and game granularity. Validate home/neutral and overtime fields. Check a box with separate team rebounds. Flag differences between provider and official team totals. Never add team rebounds twice.

For notes, extract article body under the heading. Keep speaker and attribution. Split where the game or topic changes. Pin the date and opponent to every excerpt. For a paragraph mentioning both teams, write two subject links to one source block rather than cloning independent evidence. Keep paragraphs such as D3 (frequency) and D4 (half-specific margin) separate. Never use an LLM to invent a missing header, table column or team ID. Apply usage permissions separately to private processing and public display.

## Days 22–24 • use the selected matchup as the query

Build a question object before touching the writer.

    { "division":"M", "season":2025, "stage":"R64",
      "team":"M:DRA", "opponent":"M:MIZ", "field":"F1",
      "through_day":"2025-03-15", "intent":"scout",
      "topic":"offensive_rebounding", "mode":"illustrative" }

Example language is “Did Drake’s work on the glass travel?” Resolve as at least three subquestions. Ask what Drake recovered, whether it happened regularly, and how often Missouri’s opponent recovered misses. A claim about away games also needs an explicit site split. The included evidence cannot answer the literal road-performance part. Mark it missing.

| Topic | Side A retrieval | Side B retrieval | Test against overclaiming |
|---|---|---|---|
| Second chances | ORB / (ORB + opposing DRB), game notes on crashing the glass | Opponent ORB / (opponent ORB + DRB), defensive rebounding passages | Second-chance points need their own evidence |
| Ball pressure | Offensive turnovers per verified possession, guard usage | Opponent turnovers forced per possession and dated references to pressing | Turnovers alone cannot prove a press caused them |
| Foul pressure | FTA/FGA, player usage and game context | Opponent FTA/FGA and context for intentional fouls | Free throws are attempts, one trip can contain several |
| Tempo | Dated adjusted tempo plus analogous opponents | Same measure, date and provider | No predicted pace without a fitted estimate |
| Rotation | Verified minutes and dated role notes | Bench usage with the same window | A missing appearance cannot establish availability |

**Exact queries.** Resolve the released facts first. Select the team’s eligible games strictly before the information cutoff. Use one approved revision per game. Compute ratios of sums over the same window. Return sample size and both parts of every ratio. A “last five” request with three verified games must say three. For analogs, select historical opponents by a pregame attribute such as opponent defensive rebounding percentile. Freeze the comparison rule before looking at outcomes. Use a predeclared minimum such as five eligible games per side. Smaller samples get individual examples only.

**Text queries.** Build a release-specific FTS index from permitted records whose division, season and availability match. For a strict run a document must have verifiable time provenance and its effective version at the cutoff. Exclude withdrawn records at serving time too. Bind user inputs through allowed topic terms and IDs. Order BM25 ascending in SQLite. Run each side independently, then collapse duplicated facts. Never fetch the global top ten and filter afterward. In the pilot, this is the corresponding query against the fixture table.

    SELECT id, body, bm25(evidence) AS rank_score
    FROM evidence
    WHERE evidence MATCH :approved_query
      AND division = :division AND subject = :team
      AND season = :year AND scope = 'pilot' AND source_day <= :through
    ORDER BY rank_score ASC, id LIMIT 10

For this exercise use the phrase "second chances" OR "offensive rebounds". D1 supports the game share. D3 supports the cumulative count. Retrieve D4 for the 19–8 split through the terms "halftime" OR "outrebounded". Subject M:MIZ returns M1 for the first query. The text relevance score does not decide whether a player's statistic is usable for a team metric.

**Semantic experiment.** For an English-only local trial use a small retrieval model such as [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) after checking its terms and pinning the revision. Format the passage as school, season, opponent, date, topic, heading and short body. Check the encoder truncation limit with its tokenizer. Use encode_document and encode_query, normalized vectors and exact matrix multiplication over eligible IDs. Rebuild if the encoder or input text changes. For each topic keep at most ten lexical and ten semantic candidates per side. Sum reciprocal rank weights as specified in BUILD.md. Reject incompatible scope, deduplicate and admit a maximum of three per side. Prioritize season aggregate, relevant game and a genuine conflicting example when available. Prefer short, checked evidence over filling six slots.

**Comparison sheet.** For every question write route, gold_ids, keyword_ids, expanded_ids, dense_ids, fused_ids, complete_at_3, missing_side, elapsed_ms, reviewer_error. Hold inputs constant. Compare complete evidence sets on scouting questions, report exact lookups and refusals separately. Only add a semantic ranker for an improvement that survives a new wording and the hard negatives. The pilot by itself is too small to settle the choice.

## Days 25–28 • turn retrieved passages into an argument

Follow Q19, Q20 and Q21 in development-cases.json. A reader wants to know whether Drake's glass advantage repeated and whether Missouri's late defensive run undermines it.

1. D1 fixes the box totals. D3 says the Bradley game brought the count of double-digit offensive board games to 20. D4’s 19–8 is all rebounds after halftime. Store three different claim types.
2. M1 provides the opponent share. M4 describes a stretch with no opposing field goal. It gives no offensive rebound split. If the question is about late rebounding, require time-stamped missed shots and ensuing rebounds. M2’s player total cannot substitute.
3. Produce a packet containing only eligible claims. Bind each claim to actor, opponent, metric, sample, source IDs and allowed wording. The generated card might read “Drake reached ten offensive boards for the twentieth time against Bradley [D3]. Missouri held Mississippi State without a field goal for more than four late minutes [M4]. That stretch does not tell us how many second shots Missouri allowed. Check the late play by play.” Show M1 separately if discussing the full game.
4. Validate exact subject, metric, placeholders and citation membership. Require the original locators on click. If a claim says “defended well” after retrieving only a field-goal drought, the reviewer must remove the causal implication. No corrected prose goes live without review.

Use the prompt from page 7 and writer-example.json. Allow status supported, partial or insufficient. Both role fields are required for supported and each has exactly id and text. For partial, one may be null with a known gap code. For insufficient, both are null. Allow only predeclared gap codes. Resolve IDs server-side during export. Block HTML, external links, unexpected numerals and unknown placeholders. Do not send raw web pages to a tool-enabled model. One deterministic template fallback is preferable to looping until a validator accepts. Cache a reviewer signature only for the exact approved text and evidence revision.

## Days 29–35 • prove freshness and reuse

Track three independent versions for predictive scores, evidence and scoring rules. Serialize a short profile for each eligible team. Export only reviewed pair text and compact source metadata to the browser. The private search index, private source captures, credentials and answer keys stay out of static assets. When the selected model changes, recalculate the numeric panel and invalidate model-specific prose. Facts remain reusable. When the opponent changes, drop the old opposing evidence before loading the next. Persistently identify withdrawn blocks and remove them even from cached cards. If an offline client cannot verify the latest release, show its last published date.

Test an unchanged rerun, a new more relevant note, an updated stat, a withdrawn page, a switched site and a changed model. Record affected IDs, calls, expected results and actual results. Compare a full rebuild with incremental outputs using content hashes. Invalidate prior reviewer signatures if the evidence, ordering or text changes. In a failed update keep a dated safe release or show an explicit unavailable state.

For Day 31 use four unused matchups, two per division. For each ask a box or scope question and a two-sided scouting question. Add one unsupported availability or future-result question per division. Store expected sources before evaluation. If time runs short, preserve fewer reviewed cards and the numerical product. Never relabel the public pilot as a blind test.
