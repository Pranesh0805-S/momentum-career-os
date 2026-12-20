# Momentum — Personal Career OS

A responsive, local-first dashboard for an eight-week AI/ML engineer roadmap: learning links with LearnHarness, builds, open source, interview prep and a job pipeline.

## What's included

- A week-by-week course site for the 8-week AI/ML roadmap: one page per week, a day card for every day with free lessons, the build step, tasks and interview questions
- No login, no accounts, no user list. Progress stays in your browser (`localStorage`)
- Job tracker: table or board, search, status, fit, date applied, follow-up date (with a "follow-ups due" count), contact, resume version, CSV import and export
- Skills page: Claude Academy courses and a seven-stage n8n automation path, also shown as a side lane on the relevant week pages
- LearnHarness page: teach prompt per lesson and live sync through the Momentum Learning Bridge plugin
- Weekly check-in (optionally sent to an n8n webhook), text-size control, light and dark theme
- Backup: JSON export and a validated import, plus a banner when your last backup is 7 or more days old

## Tests

```
npm install
npx playwright install chromium
npm test            # smoke test and axe accessibility check (also runs in GitHub Actions)
npm run links       # opens every link in curriculum.js (also runs weekly in GitHub Actions)
```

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

- Start date: 19 December 2026 (Week 1 starts 21 December)
- Target: 32 hours a week
- Language: Python only
- Coding target: 3 problems a week

The roadmap is a planning baseline and should be adjusted based on actual progress and job interviews.

## LearnHarness integration (V1)

A manual, local-first bridge is included under `integrations/learnharness-momentum/`.

- Momentum exports the selected day's learning focus and the current learning/topic tracker as `momentum-learning-plan-*.json`.
- The LearnHarness community plugin imports that plan, displays its learning focus and lets you copy a prompt into a Teach session.
- LearnHarness exports session metadata plus knowledge-graph propositions and reasoning chains as `learnharness-progress-*.json`.
- Momentum imports those records into a separate LearnHarness panel. Imports merge by stable session/concept/chain IDs and do not overwrite course progress.
- Full chat transcripts, attachments, provider credentials and model settings are not included in the progress export.

### Install the LearnHarness plugin

1. In LearnHarness, open Settings → Community plugins and copy the plugins directory path.
2. Create a folder named `momentum-bridge` inside that directory.
3. Copy the contents of `integrations/learnharness-momentum/dist/` into `momentum-bridge/dist/` so that `manifest.json`, `main.js`, `backend.cjs` and `styles.css` are directly inside `dist/`.
4. Return to Community plugins, refresh the list, enable **Momentum Learning Bridge**, then restart LearnHarness.
5. Open the Momentum sidebar action. Import a learning plan exported from Momentum.
6. After a learning session, choose **Export progress for Momentum** and import that JSON in Momentum → Learning tracker.

The plugin is trusted local code with the permissions LearnHarness grants to plugins. Review the three plugin files before enabling it. The integration is manual by design; it does not run a public endpoint or transmit data to Momentum's Vercel deployment. Each application retains its own local records.

See `integrations/learnharness-momentum/README.md` for the file contract, privacy notes and troubleshooting.
