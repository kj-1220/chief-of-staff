# Instructions for the coding agent

1. Inspect existing repository, routing, authentication, persistence, design system, task/calendar integrations, test conventions and migrations. Report the integration plan and actual files to change. Do not create a new app or impose a stack. Follow existing repository instructions. Preserve unrelated work.
2. Validate/import JSON as versioned seed content, idempotently. Add a personal Bass Practice module to the existing navigation. Use existing user identity and local timezone. Seed date boundaries are local dates, not UTC instants.
3. Implement Today, Roadmap, Exercise Library, Repertoire, Practice Tools and Progress; prioritize Today and persistence first. See specifications. No placeholder content for supplied drills. Display exercise instructions, pattern, current week's focus and technique-specific variation.
4. Implement interactive metronome, fretboard recall, rhythm grids and ear training, then tracking and assessments. Do not add song audio or tabs not supplied by user. Treat unverified BPM/tuning as unknown.
5. Integrate existing task/calendar systems with stable external key bass-practice:<user-id>:<date>. Do not create duplicate tasks on refresh or import; no external calendar writes without explicit user action. Completion syncs both ways where supported. Do not mark future tasks complete automatically.
6. Run repo tests, add unit/integration tests, and manually verify user flow. Document any integration limitations. Do not claim a feature works if not tested.

## Acceptance criteria
- Import yields exactly 147 unique sessions of 60 planned minutes, 11 contiguous blocks, eight repertoire entries; first date Dec 7 and last May 2. Every reference resolves.
- Dec 7 shows baseline assessment; April 26–May 2 shows final assessments; other dates show correct block, day, focus and rotation. Session tasks have persistent completion, actual duration, notes and optional measured results; reloading retains them.
- User can navigate dates, complete individual tasks, pause/resume timer, enter baseline, review old sessions and mark skipped sessions without rewriting curriculum.
- Exercise details display original instructions and patterns; scale and fretboard mappings are computed correctly for EADG. Rhythm grids distinguish rest, attack, ghost and accents. No decorative nonfunctional controls.
- Metronome remains stable while UI renders, supports quarter/eighth/sixteenth and sparse click modes; explicit start/stop and mute; no audio autoplay.
- Ear trainer generates reference/target sounds only after user starts, hides answer, records results, supports replay and pitch/interval quizzes. Song transcription is manual with user recording; no fake automatic grading.
- Progress shows actual minutes versus planned minutes, accuracy with denominators, BPM separated by technique/pattern/subdivision, mastery 0–5, and baseline/final comparisons. Missing values are null, not zero.
- Suggested tempo changes require explicit acceptance; advancement criteria are shown but missed criteria do not automatically shift dates or block access.
- Import is repeatable and preserves user progress. Task sync is idempotent. Mobile and desktop views accessible by keyboard; timers do not require constant foreground interaction.
- Report test outcomes and unimplemented capabilities. Provide launch instructions appropriate to existing repo.
