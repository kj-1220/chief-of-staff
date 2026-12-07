# Chief of Staff

A personal planning application for tracking scheduled work, AI projects and learning, fitness, meal plans and bass practice. The initial planning period is December 7, 2026–May 2, 2027.

## Run locally

Requirements: Node.js 22 LTS (recommended), npm, and a modern browser with Web Audio support.

```sh
npm install
npm run dev
```

Open http://localhost:3000. No API keys, external database or paid service are required by this source version. Network access is needed for installation and external learning links.

## Application structure

| Workspace | Function |
|---|---|
| Calendar | Month/week/day schedule, category filters and completion tracking |
| Project Roadmap | Shared activity timelines across categories |
| Work Projects | Editable scheduled activities (basic activity list in this source version) |
| AI Projects | Project timeline and unscheduled legal AI backlog |
| AI Learning | Course checklists, supplemental LearnGenAI and LegalQuants curriculum |
| Fitness | Four training programs with workout prescriptions and editable weights |
| Diet | Four meal plans, estimated macros, recipes and weekly grocery checklists |
| Bass | Guided two-week routines, exercise library, original audio and practice history |

## Architecture

Next.js App Router, React, TypeScript and CSS. The root page owns navigation, activities and Bass progress. There is no separate backend in this repository. The activity model is shared by the calendar and roadmap; specialized workspace state is stored separately.

| Path | Responsibility |
|---|---|
| `app/page.tsx`, `app/data.ts` | Application shell, shared activities, calendar and roadmap |
| `app/ai-projects.tsx`, `app/project-backlog.tsx`, `app/backlog-data.json` | AI roadmap and backlog |
| `app/learning*.ts*`, `app/legal-study-resources.ts` | Learning curriculum, checklists and resource links |
| `app/fitness*.ts*`, `app/diet*.ts*` | Fitness and diet data and interfaces |
| `app/bass.tsx` | Guided practice, curriculum, library and progress views |
| `app/bass-curriculum.json`, `app/bass-curriculum.ts` | Revised instructional data, block lookup and event-to-tab rendering |
| `app/bass-data.ts`, `app/bass-progress.ts` | Calendar integration, legacy data compatibility and timer state |
| `app/bass-tools.tsx` | Legacy metronome, fretboard and ear-training components; retained for compatibility |
| `public/bass-v2/audio/` | Original WAV examples referenced by the revised curriculum |
| `docs/bass-v2/` | Curriculum review, research, original validation and integration specification |
| `bass-practice-module/` | Archived original curriculum used for historical compatibility; not the active practice interface |
| `tests/` | Data, migration, timer and syntax regression tests |

## Bass practice

Practice opens the routine for the selected date. Each routine has seven segments totaling 60 minutes: warm-up (5), fingerstyle (12), pick (12), slap (10), musicianship (8), musical application (8), breaks (5). Ten two-week blocks are followed by a seven-day assessment. The base and conditional variation are shown with instructions, corrections, advancement criteria, tablature and synthetic audio. These audio files demonstrate pitch/rhythm, not playing mechanics. No commercial repertoire is required.

Progression is self-assessed: the instructions define when to advance; the application records clean takes and tempo but does not automatically judge your playing or unlock exercises. Completion is independent of elapsed time. Select a date or use a calendar activity to open its routine. Mark the individual segments complete or explicitly mark the whole session complete. The final assessment provides instructions and baseline examples; use practice history to choose mastered patterns for comparison.

## Persistence and compatibility

Data is stored in browser localStorage, scoped to the deployment origin and browser profile. It is not automatically synchronized across devices. Clearing site data deletes local progress. Back up browser storage before replacing a deployment.

Shared activities use `chief-of-staff-activities-v1`; Bass progress uses `chief-of-staff-bass-progress-v1`. Revised task IDs start with `v2:`; old task logs remain intact. The existing daily calendar ID `bass-practice:local:YYYY-MM-DD` is retained, with session completion synchronized both ways. The import only replaces untouched generated Bass notes; user-edited notes are preserved. Other workspaces retain their original storage keys: `chief-of-staff-fitness-weights-v2`, `chief-of-staff-diet-groceries-v1`, `chief-of-staff-learning-v1`, and `chief-of-staff-project-backlog-v1`. The standalone design preview used its own storage and its sample entries are not imported.

## Checks and deployment

```sh
npm test
npm run typecheck
npm run build
npm start
```

Tests cover curriculum data, calendar IDs, audio file references, timer state and migration; syntax checks are not a substitute for the full typecheck or browser tests. Before deploying, verify date selection, audio playback, timers, progress after reload, calendar completion, and the other workspace pages in a real browser.

The existing Vercel project builds from the repository root. Pushes to `main` trigger a production deployment. [GitHub repository](https://github.com/kj-1220/chief-of-staff) · [Vercel project and build logs](https://vercel.com/kj-bf6f/chief-of-staff).

## Known limitations

- No authentication, server-side persistence, multi-device sync or automatic audio-performance evaluation in this snapshot.
- Browser audio may require a user gesture and can be throttled in background tabs.
- External references may change; diet macros are estimates, not verified product-label measurements.
