# Momentum — Personal Career OS

A responsive, local-first productivity dashboard for an eight-week learning, project and job-search programme.

## What's included

- Daily planner with editable tasks and completion checkboxes
- Eight-week roadmap beginning **11 December 2026**
- Course and technical learning progress tracker
- Project portfolio tracker preloaded with the user's six priority projects
- C++ DSA problem log
- Job application pipeline with role, company, fit, status and original URL
- Daily reflections and focused-hour tracking
- JSON export/import for backups and manual device transfer
- Responsive laptop, tablet and mobile layouts

## Run locally

No build step or package installation is required.

1. Extract this folder.
2. Open `index.html` in a browser, or use VS Code Live Server.
3. Data is stored in the browser's `localStorage`.

## Deploy to Vercel

1. Create a **new private GitHub repository** (recommended name: `momentum-career-os`).
2. Upload all files from this folder to the repository root.
3. In Vercel, import that repository.
4. Use the **Other** framework preset / static deployment. No build command is required; the output directory is the project root (`.`).
5. Deploy.

`vercel.json` is included for clean static hosting.

## Important privacy and data limitations

This version is local-first. It does **not** send your planner data to a server:
- Your tasks, notes, applications and progress are stored in the current browser on the current device.
- A private GitHub repository keeps the source code private, but does not automatically restrict access to a deployed Vercel URL.
- Vercel deployment protection depends on the Vercel team's plan and project settings. Verify protection before entering personal information.
- Browser local storage does not sync between laptop and phone. Use **Settings & backup → Export backup** on one device and **Import backup** on the other.
- Do not store passwords, API keys, confidential employer information or sensitive personal data in this app.

For secure multi-device sync, add real authentication and a server-side database (for example, Supabase Auth + Postgres with row-level security). Do not rely on a password hard-coded into frontend JavaScript.

## Files

- `index.html` — application structure
- `styles.css` — responsive visual design
- `app.js` — planner state, rendering, local persistence and interactions
- `vercel.json` — static deployment configuration

## Programme assumptions

- Start date: 11 December 2026
- Working window: 9:00 AM–6:00 PM
- Focus target: 7–8 hours/day
- Primary DSA language: C++
- LeetCode target: approximately 40 problems over eight weeks

The roadmap is a planning baseline and should be adjusted based on actual progress and job interviews.
