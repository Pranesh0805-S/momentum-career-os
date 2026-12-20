# Momentum redesign changelog

## Hardening and polish (service worker v10)
- Data safety: a banner asks for a backup when none exists or the last one is 7+ days old; imports are validated (size, shape, safe links) and job fields are cleaned on load.
- DSA lane restored in a light form: the 3 weekly coding problems stay, plus a 45-minute timed DSA mock round every second Saturday (taken from that day's Build block, so weekly hours do not change).
- Job tracker: follow-up date (auto-set 7 days after you mark a job Applied), contact, resume version, "follow-ups due" count, CSV export and import.
- New Skills page: Claude Academy courses and an n8n path with progress ticks, plus a "side lane" box on the weeks where they apply. Optional n8n webhook for check-ins (Backup page).
- Service worker is now network-first, so a deploy shows on the next load; a banner offers a reload when a new service worker takes over. Counter now reads "daily lessons".
- Fixed: the text-size selector also matched the `<html data-size>` element (set a wrong aria attribute); low-contrast code-window labels.
- Added: Playwright smoke test with axe checks and a GitHub Actions workflow, a weekly link checker that opens an issue for dead links, a `<noscript>` message.
- Not done: splitting `app.js` into modules, optional cross-device sync, a proof-of-work page.

## Course-site redesign (service worker v9)
- New look modelled on a course site: hero with a live code window, a learning path of 8 weeks with an "x of 40 lessons complete" counter, one page per week, text-size control.
- No sign-in and no user list; everything is local to the browser.
- Kept: job tracker, LearnHarness page and plugin sync, weekly check-in, backup/restore.
- Removed: DSA library, Algo Lab, calendar, daily planner, portfolio/open-source/interview pages, sidebar, command palette, icon library. Their content now lives on the week pages. The 3 weekly coding problems stay as 30-minute tasks linking to LeetCode topic pages.
- Old styles and scripts replaced by one `site.css` and one `app.js`. Saved data migrates (plan version 5): jobs, reflections, LearnHarness sessions and ticked lessons are kept.

## AI/ML engineer roadmap (service worker v8)
- The old plan is gone. The 8-week plan now comes from `AI_ML_engineer_roadmap_8-week_and_4-week_plan.md` (19 Dec 2026): Sat 19 and Sun 20 Dec are set-up days, Week 1 starts Mon 21 Dec, Week 8 ends Sun 14 Feb 2027.
- Weekdays: Learn 80, Build 100, Aptitude 30, Interview 30 minutes. Saturday: deliverable plus the open-source action. Sunday: finish, README, 30-question mock, mock interview, check-in. Weeks 1 to 5 add up to exactly 32 hours; the 3 weekly coding problems are taken out of the Build block on Mon, Wed and Fri.
- New `curriculum.js` holds every week: topics for Mon to Fri, free links (YouTube, courses, official docs), build steps, interview questions, aptitude topics, open-source targets and portfolio data.
- Learn with LearnHarness: each Learn block is a segment with links and a ready teach prompt (copy button). The bridge now sends `segments` to the plugin (Momentum Learning Bridge 1.2.0).
- New pages: Open source (ladder, target repos, PR tracker, terminal flow) and Interview prep (aptitude schedule, question bank, 3-day redo log, mock scores). Weekly review has the weekly check-in from the document. Projects became Portfolio projects (4 flagship plus 6 pinned repos).
- Job pipeline is unchanged, plus a Date applied field and the weekly application routine from week 6.
- Old data: tasks from the old plan, the old learning items and the old project list are dropped on first load. Jobs, solved problems, reflections, LearnHarness imports and tasks you added yourself from 19 Dec on are kept.

## Cleanup (service worker v7)
- Deleted 4 files that were never loaded: `kinetic-motion.js`, `spatial-motion.js`, `glass-tokens.css`, `liquid-glass.css` (about 42 KB).
- Removed about 50 unused CSS rules, a dead `#mobileMenu` listener, an unused `viewRoot`, an unused `state.hours` default and an unused `.liquid-glass-card` class.
- Single source of truth: theme is applied only by the inline script in `index.html`; the page title and breadcrumb are set only by `syncNavigation`; palette commands now navigate through the normal nav buttons.
- Screenshots of all 9 views (dark and light, desktop and mobile) are pixel-identical before and after.

## Your 8-week plan, compact calendar (service worker v6)
- The roadmap and the day-by-day plan now follow your own 8-week plan (Mon-Sat, Sunday optional rest). Tasks show durations only, no clock times. Each day has 8 tasks: plan, learn, hands-on practice, LeetCode, project, DSA revision, career, review.
- Weeks now run Monday-Sunday: Dec 11-13 are set-up days, Week 1 starts Mon Dec 14 and Week 8 ends Sun Feb 7.
- LeetCode follows the topic of the week; DSA revision re-solves the problem from 2 days earlier (1 week earlier on Saturdays).
- Removed the separate horizontal day strip (it could get out of sync). The Programme calendar is now the day picker: compact Monday-first grid, with a "Show this week only" toggle.
- Existing unfinished generated tasks are replaced; ticked tasks and your own tasks are kept.

## Daily plan, DSA library and Algo Lab (service worker v5)
- Tasks now have a duration (e.g. "45 min") instead of a clock time. Old saved times are converted automatically. Each task is meant to be finished on its own day; unfinished tasks from earlier days show a "Move to today" banner.
- Programme calendar: all 8 weeks x 7 days on the Daily planner, with done/total per day. Click any day to open its plan. A generated plan (flagged `auto`) fills days that have no tasks; existing tasks are never overwritten.
- Built-in DSA library: about 125 problems with name, topic, difficulty and LeetCode link. Practice table gains Topic, Last practised and revisit counts, plus search, topic, difficulty and status filters.
- DSA "Study" tab embeds Algo Lab (byte-sized-algorithms.vercel.app) with an "Open in new tab" fallback and a lesson-link box (only that host is accepted).

## LearnHarness live sync (plugin v1.1.0)
- Plugin backend now runs a token-protected server on 127.0.0.1 (allowed origin: the Momentum site) with code-based pairing, hashed tokens, rate-limited pairing and Host/Origin checks.
- New Momentum `bridge.js`: Connect dialog, Sync now, auto-sync on open/every 5 minutes, and Disconnect. Manual JSON import/export is unchanged.
- Plugin view gains a "Connect Momentum" card (pairing code, paired browsers, new code, disconnect all).
- Added `integrations/learnharness-momentum/test/bridge.test.cjs` (10 tests: `node --test integrations/learnharness-momentum/test/bridge.test.cjs`).

## Performance and stability fixes
- Fixed an infinite icon-render loop that froze the page: `createIcons()` re-processed its own SVG output and re-triggered the MutationObservers. Icons now come from a local `icons.js` (8 KB) that only upgrades `<i data-lucide>` placeholders; icon refreshes are debounced.
- Removed the render-blocking, unpinned `unpkg.com/lucide@latest` script and the Google Fonts request. Inter and IBM Plex Mono (latin) are self-hosted in `fonts/`; scripts load with `defer`.
- Fixed a syntax error in `app.js` (literal `\n` in the check-in handler) that stopped the entire app script, leaving tables and lists empty.
- Fixed `section-enhancements.js` using `querySelector` where `querySelectorAll` was needed (roadmap cards).
- Service worker: versioned cache with stale-while-revalidate, `skipWaiting`/`clients.claim`, and old-cache cleanup, so users no longer get stuck on stale files. `vercel.json` now sets no-cache for `sw.js` and long-lived caching for fonts.
- Theme is applied before first paint to avoid a flash of the wrong theme.

## Layout fixes (`layout-fixes.css`)
- Empty toast pill no longer shows in the bottom-right corner.
- Brand name visible in light theme; button/link icons sized consistently; minimum 12px content text.
- Hero progress row styled; consistent spacing between hero and KPI cards.
- No horizontal overflow at 390px; tables become stacked cards on mobile.

## Design system
- Replaced the stacked glass/aurora layers with a restrained surface system: obsidian, elevated surfaces, one indigo accent and semantic status colors.
- Added dark/light themes, Inter + IBM Plex Mono, a consistent type scale, spacing, radius, elevation and reduced-motion rules.
- Standardized button, input, card, table, badge and focus states.

## Sidebar & navigation
- Grouped navigation into Plan, Grow and Career.
- Added collapsible 240px/64px sidebar, active accent rail, tooltips, local-save indicator and profile menu.
- Added mobile bottom navigation and a More sheet; removed the hamburger and redundant breadcrumb.
- Added Cmd/Ctrl+K command palette and N shortcut for new tasks.

## Overview
- Updated the global page header and card hierarchy; made headings and copy sentence case and clarified navigation actions.
- Retained existing KPI data, task plan, priority card and activity rhythm without changing the local data schema.

## Daily planner
- Added a Monday–Sunday week strip synchronized with the existing date input.
- Converted the five tangible outputs into a locally persisted checklist with a completion ring.
- Kept existing time blocks, task editing and date navigation intact.

## 8-week roadmap
- Improved week-card hierarchy and highlighted the current starting week while preserving the existing roadmap content.

## Learning tracker
- Improved card, metadata, and status contrast while retaining the LearnHarness import/export bridge and session/concept data.

## Projects & GitHub
- Added a grid/list density toggle and refined repository cards and external-link treatment.

## DSA practice
- Added search and difficulty filters, a labeled Actions column, and responsive table-to-card behavior.

## Job pipeline
- Added a Table/Board toggle that projects existing job records into Kanban columns; original status controls remain available.

## Weekly review
- Improved form hierarchy, validation feedback styling, history timeline and local-save messaging without changing reflection storage.

## Settings & backup
- Added last-export status, a sample-workspace loader, and typed RESET confirmation before local data deletion.

## Global
- Added favicon, Open Graph metadata, PWA manifest and same-origin offline shell caching.
- Existing localStorage schema and LearnHarness workflows remain unchanged.

## Validation
- Source-level updates committed. A real browser QA pass at 360, 768, 1024 and 1440px, screen-reader audit, and offline install test are still required before production release.
