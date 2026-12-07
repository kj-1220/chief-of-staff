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
