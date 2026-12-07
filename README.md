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
| Bass | Daily guided studies, interactive fretboard, tablature and applied theory |

## Architecture

Next.js App Router, React, TypeScript and CSS. The root page owns navigation, activities and Bass progress. There is no separate backend in this repository. The activity model is shared by the calendar and roadmap; specialized workspace state is stored separately.

| Path | Responsibility |
|---|---|
| `app/page.tsx`, `app/data.ts` | Application shell, shared activities, calendar and roadmap |
| `app/ai-projects.tsx`, `app/project-backlog.tsx`, `app/backlog-data.json` | AI roadmap and backlog |
| `app/learning*.ts*`, `app/legal-study-resources.ts` | Learning curriculum, checklists and resource links |
| `app/fitness*.ts*`, `app/diet*.ts*` | Fitness and diet data and interfaces |
| `app/bass.tsx`, `app/bass-study.ts` | Connect the guided workspace to calendar dates and saved section completion and tempos |
| `app/bass-study-data.json`, `public/bass-v3/index.html` | Current curriculum and interactive lesson renderer |
| `docs/bass-v3/` | Curriculum, guided instruction and research |
| `app/bass-data.ts`, `app/bass-progress.ts` | Calendar integration and saved Bass records |
| `bass-practice-module/`, `app/bass-curriculum.*`, `public/bass-v2/audio/`, `docs/bass-v2/` | Earlier curricula and their supporting materials |
| `tests/` | Data, migration, timer and syntax regression tests |

## Bass practice

Open a Bass calendar entry or choose a date in the workspace. Ten two-week blocks and a final assessment week cover 147 days. Each daily routine includes Fretboard (12 minutes), Fingerstyle (12), Pick (12), Slap (10) and Applied Theory (14).

Select a fret to hear its pitch, follow the four-string tablature, or reveal a worked theory answer. The metronome remembers the BPM for each subject within a block. Marking a section complete adds its planned minutes to the daily total. Completing all five sections checks off the calendar session. You can also mark or reopen the whole session from the calendar.

Earlier task notes, elapsed times and tempos remain in browser storage. The current workspace shows section completion and uses a metronome for practice.

## Persistence and compatibility

Data is stored in browser localStorage, scoped to the deployment origin and browser profile. It is not automatically synchronized across devices. Clearing site data deletes local progress. Back up browser storage before replacing a deployment.

Shared activities use `chief-of-staff-activities-v1`; Bass progress uses `chief-of-staff-bass-progress-v1`. Current task IDs start with `v3:`. Earlier logs keep their original IDs. The existing daily calendar ID `bass-practice:local:YYYY-MM-DD` is retained, with session completion synchronized both ways. The import only replaces untouched generated Bass notes; user-edited notes are preserved. Other workspaces retain their original storage keys: `chief-of-staff-fitness-weights-v2`, `chief-of-staff-diet-groceries-v1`, `chief-of-staff-learning-v1`, and `chief-of-staff-project-backlog-v1`. The standalone design preview used its own storage and its sample entries are not imported.

## Checks and deployment

```sh
npm test
npm run typecheck
npm run build
npm start
```

Tests cover curriculum data, calendar IDs, audio file references, timer state and migration; syntax checks are not a substitute for the full typecheck or browser tests. Before deploying, verify date selection, fretboard pitch playback, metronome tempo, progress after reload, calendar completion, and the other workspace pages in a real browser.

The existing Vercel project builds from the repository root. Pushes to `main` trigger a production deployment. [GitHub repository](https://github.com/kj-1220/chief-of-staff) · [Vercel project and build logs](https://vercel.com/kj-bf6f/chief-of-staff).

## Known limitations

- No authentication, server-side persistence, multi-device sync or automatic audio-performance evaluation in this snapshot.
- Browser audio may require a user gesture and can be throttled in background tabs.
- External references may change; diet macros are estimates, not verified product-label measurements.
