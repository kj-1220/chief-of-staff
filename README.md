# Chief of Staff

A calendar-first personal planning app, using Next.js App Router, React, TypeScript and CSS. The design follows the last calendar mockup: white sidebar, light gray workspace, calendar and weekly checklist; no summary cards, planning-period sidebar panel, KJ branding or milestones.

## Run locally

Requires Node.js 20+ and npm.

```sh
npm install
npm run dev
```

Open http://localhost:3000. `npm run build` creates a production build; `npm run typecheck` checks TypeScript.

## Deploy to Vercel

Push updates to `main` in [kj-1220/chief-of-staff](https://github.com/kj-1220/chief-of-staff) to deploy to production. Build logs and deployment history are available in the [Vercel project](https://vercel.com/kj-bf6f/chief-of-staff).

## Current scope

- Eight pages: Calendar, Project Roadmap, Work Projects, AI Projects, AI Learning, Fitness, Diet, Bass.
- Monthly, weekly and daily calendar views; previous/next navigation; category filters; weekly checklist.
- Filterable 21-week roadmap (Dec 7, 2026 through May 2, 2027).
- Shared activity creation, editing, deletion, completion and notes.
- Exact fitness phases from the user's plan. December learning dates are proposed; unspecified categories are empty.
- Browser-local persistence via localStorage. Data does not sync between devices or users. No authentication or database yet. Do not enter sensitive work information into a publicly accessible deployment. 
- Category pages currently share a basic activity list; Fitness has a dedicated workout workspace; specialized diet, bass and project workflows remain to be defined.

## Source structure

- `app/data.ts`: activity types, initial data, categories and date helpers.
- `app/page.tsx`: interactive application and navigation.
- `app/globals.css`: design and responsive layout.
- `app/layout.tsx`: root layout and metadata.

## Next development boundaries

Keep Calendar as the landing page. Do not add milestones, summary cards, a planning-period sidebar panel, or KJ branding. Avoid inventing schedules or deliverables. Preserve existing visual layout unless explicitly requested to change it. Replace browser-local persistence with authenticated database storage before multi-device or sensitive-data use.

## Fitness workspace (v0.3)
Four training tabs: 45/45 Shred and Arin Babian Blocks A, B and C. Cut and clean and Florida remain on Calendar and Roadmap only. The four programs contain 20 named workout templates and 128 prescribed exercise entries, with cardio activity and duration above the five-column exercise table. Exercise prescriptions are preloaded from the supplied routines; current weights are editable free-text fields, independently saved for each exercise in each workout and phase using localStorage. The table expands to accommodate longer workouts. No cardio intensity field, graphics, day-number labels or extra fitness statistics are included. Old matching weights are migrated from v0.2 when available; old custom exercise prescriptions remain in the old storage key and are not imported over the approved routines. All other pages and activity data are unchanged.

## v0.4 — Diet workspace

Four diet phases, each with Breakfast, Lunch, Dinner, Snacks and Grocery List tabs. The seven distinct recipes are included with ingredients and methods. Grocery lists represent seven days for one person; purchased checkboxes persist locally, separately per phase, and can be reset or copied. Daily and meal totals are derived from food rows, not hard-coded summary numbers. Nutrition estimates are inherited from the approved preview, not independently verified against product labels. Assumptions: 1% milk, three eggs total, brown rice and TVP in Block A, optional yogurt in Block C, no additional oil. Block A smoothie uses Block B ingredient quantities. The first phase uses water-packed tuna and raw turkey weight; its tuna intake warrants a mercury caution. Grocery quantities are consumption quantities rather than rounded package sizes. Cut and Clean and Florida have no diet tabs. Existing fitness routines and storage keys are unchanged.

## v0.5 — AI Learning workspace
Five course tabs with the approved date ranges, chapter/module checklists, progress bar, expandable course topics, and source links. Module completion checks all its topics; completing each topic also completes its module. Progress is saved locally under `chief-of-staff-learning-v1`. The five course periods appear on the Calendar and Roadmap; existing saved schedules receive a one-time migration that shortens the original unmodified book dates and adds the four new courses. Existing harness activities remain separate on Calendar/Roadmap. Course checklist completion and calendar activity completion are independent. Course topics are summaries from the planning discussion, not a lecture-by-lecture verified syllabus; FDE practice/review dates are supplemental, and Production module ordering is approximate. Fitness and Diet files and persistence keys are unchanged.

## v0.6 — AI Projects

The AI Projects workspace now shows the nine approved tasks on a 21-week roadmap, with All, NCAA Tournament, and Legal AI filters. Click a task or its bar to edit its dates, title, group, or notes. New entries use the existing shared activity editor and appear in Calendar and Project Roadmap. Existing local activity data receives the nine seed tasks once without overwriting matching IDs. The two Legal AI placeholders remain separate records. Dates outside the planning window are clipped or omitted in the roadmap; the underlying activities remain intact.

## v0.7 — Bass Practice

The Bass workspace imports the supplied `bass-practice-module` directory unchanged. All 147 dates, 11 blocks, 43 exercises, 8 repertoire entries, assessment definitions, rhythm patterns and original daily task assignments are included. The seed source is read-only at runtime; practice logs use `chief-of-staff-bass-progress-v1`. There is no server database or authentication in v0.6, so this version retains the single-browser local user rather than introducing either. No external calendars or network audio sources are written/read by the tools.

### Using Bass

- Today: select any curriculum date, expand a task, follow the original instructions and patterns, use the timer or manually record actual minutes, record measurements and notes, and mark tasks or the session complete. Skips are separate. One timer may run at a time. It continues across view changes and reloads until paused; the stored start timestamp is used to recover elapsed time. Pause before closing the app if you do not want closed-browser time included. Use manual adjustments when necessary.
- Roadmap: open a block, read weekly objectives and advancement criteria, and select a session date.
- Exercise Library: search and filter the supplied exercises. Review recorded measurements separately by technique and subdivision.
- Repertoire: inspect all assigned songs, record your own reference/tuning/tempo, enter section notes and mastery, and review practice history. No song audio or copyrighted transcriptions are included.
- Practice Tools: explicit-start Web Audio metronome with a look-ahead scheduler, mute, click subdivisions and sparse modes; rhythm grids, EADG scale map and note recall/exact pitch quizzes, synthetic ear training and manual transcription notes. Tools can also be opened in applicable daily tasks. The audio scheduler requires a running browser; background audio timing is subject to browser/OS throttling.
- Progress: actual vs planned minutes, quiz accuracy with denominators, separate drill measurements, baseline/final assessment values, and repertoire mastery.

The existing calendar and roadmap receive one stable activity per day (`bass-practice:local:YYYY-MM-DD`). Opening a seeded Bass activity navigates to the appropriate session. The session status and calendar checkbox synchronize in both directions, while task-level completion and actual duration are independent. Repeated imports preserve saved local logs. Dates and advancement criteria are not shifted by missed practice. User-accepted tempo overrides do not change the underlying seed.

### Validation

Run `npm install`, then `npm test`, `npm run typecheck`, `npm run dev` or `npm run build`. See `BASS-IMPLEMENTATION-REPORT.md` for verified outcomes and outstanding manual acceptance checks. Production deployment requires the normal Next.js dependencies. The module does not implement authenticated per-user storage, cross-device sync or external calendar integration because these are not present in the existing application.

### v0.8 — AI Learning supplements
The existing five phase tabs remain. LearnGenAI RAG has five units and 15 components within the LLM phase. LegalQuants preparation is distributed across the first four phases (seven modules, 72 hours, 43 checklist tasks); it includes study methods, exemplar references, resources, a 90-minute mock protocol and a proposed self-scoring rubric. Checklist progress uses the existing learning storage key with independent IDs. Mock scores are session-only. Eight new activities seed the calendar and roadmap; one-time migration preserves existing entries and does not duplicate them. Work Projects is unchanged in this release. Current assessment weights, eligibility and dates are unverified; this is the approved study plan, not an official admission guarantee.

## v0.9 — LegalQuants guided study
Each of the 43 existing topics now contains a timed reading checklist, focused sections and a practical completion assignment. Reading progress uses separate stable `legal-reading:` keys in the existing learning store. All original topic IDs, dates and 72-hour budget remain unchanged. Sources are public research references, not guaranteed permanent URLs; historical assessments are not current scoring rules. Work Projects remains unchanged.

### v0.10 — Project Backlog
The AI Projects page includes an unscheduled KJ Legal Lab backlog of 14 proposals, with original project specifications and portfolio context retained in `kj-legal-lab/`. Search, category filtering, expandable scope and local-storage review decisions, priority and notes are supported. No proposals are automatically scheduled, merged or removed. Original estimates are not independently validated.
