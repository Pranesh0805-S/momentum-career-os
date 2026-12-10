# Momentum redesign changelog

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
