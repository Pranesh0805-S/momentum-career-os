# Momentum × LearnHarness Bridge

Version: 1.0.0  
Protocol: JSON schema v1  
Mode: manual, local-first synchronization

## What it does

This integration keeps the two applications independent and exchanges only the learning data needed for a useful workflow.

### Momentum → LearnHarness

Momentum's **Export learning plan** button creates a JSON file with:

- programme name, start date and selected date;
- learning-related tasks scheduled for the selected day;
- learning tracker items and their current progress/status;
- the ordered topic queue.

The LearnHarness plugin imports that plan, displays the focus items and provides a button to copy a teaching prompt into a new Teach session.

### LearnHarness → Momentum

The plugin's **Export progress for Momentum** action creates a JSON file containing:

- saved session metadata (title, kind, dates, message count and phase);
- knowledge graph propositions (ID, short name, statement, creation date and linked session IDs);
- reasoning chains (ID, premise IDs, conclusion ID and creation date).

It intentionally does not export full chat messages/transcripts, image attachments, model settings, provider credentials, API keys or private local file contents.

**Important:** LearnHarness describes its knowledge graph as propositions and reasoning chains, not a mastery score. Momentum therefore labels these as captured concepts, not proficiency or completion.

## Install on Windows

1. In LearnHarness, open **Settings → Community plugins**.
2. Copy the plugins directory path shown there.
3. Inside that directory, create a folder named `momentum-bridge`.
4. Inside it, create a folder named `dist`.
5. Copy the four files from this repository's `dist/` folder into that new `dist/` folder:
   - `manifest.json`
   - `main.js`
   - `backend.cjs`
   - `styles.css`
6. In LearnHarness, refresh the Community plugins list.
7. Enable **Momentum Learning Bridge**.
8. Restart LearnHarness so the plugin code is reloaded.
9. Open **Momentum** from the LearnHarness sidebar.

The final installed layout must be:

```text
<LearnHarness plugins directory>/
  momentum-bridge/
    dist/
      manifest.json
      main.js
      backend.cjs
      styles.css
    data/                 # created/managed by LearnHarness
```

The plugin's declared minimum app version is 0.8.0. If your installed LearnHarness version is older, do not bypass compatibility checks; update LearnHarness or adjust the manifest only after checking that your version exposes the documented plugin API.

## Daily workflow

1. In Momentum → Learning tracker, select the day in the Daily planner and choose **Export learning plan**.
2. In LearnHarness → Momentum, choose **Import plan JSON** and select the exported file.
3. Review the focus, then copy the learning prompt and paste it into a Teach session.
4. Use LearnHarness Practice for recall and problem solving.
5. When finished, choose **Export progress for Momentum**.
6. In Momentum → Learning tracker, choose **Import LearnHarness progress** and select the new export.

Imports merge by stable IDs. Re-importing the same file updates existing records rather than duplicating them. The imported data is stored separately from course progress and does not change the user's learning percentages automatically.

## Protocol contracts

Momentum learning plan:

- `schema`: `momentum-learning-plan`
- `version`: `1`
- `programme`, `focus[]`, `learning[]`, `topics[]`

LearnHarness progress:

- `schema`: `momentum-learnharness-progress`
- `version`: `1`
- `sessions[]`, `concepts[]`, `chains[]`, `graphCounts`

## Privacy and trust

LearnHarness community plugins are trusted local code, not sandboxed extensions. The backend reads saved learning session summaries and graph projections through LearnHarness's documented read-only learning API. It writes only its own Momentum-plan JSON file under the plugin's own data directory. It does not modify LearnHarness core chats or graph ledgers.

The bridge does not create a cloud sync service. Files downloaded from LearnHarness and imported into Momentum remain under the user's control. Momentum's browser localStorage remains browser/device-specific. Do not place secrets, API keys or sensitive personal data in exported files.

## Troubleshooting

- **Plugin does not appear:** confirm the folder is named `momentum-bridge`, the manifest is at `momentum-bridge/dist/manifest.json`, then refresh Community plugins.
- **Plugin is incompatible:** check the installed LearnHarness version against `minAppVersion` in the manifest.
- **Changes do not appear after updating files:** restart LearnHarness; refreshing the plugin list does not hot-reload already loaded code.
- **Momentum rejects an import:** export a fresh file from the LearnHarness plugin; the import schema must be version 1.
- **No sessions/concepts appear:** confirm LearnHarness has saved sessions and extracted graph propositions. Graph extraction may be asynchronous and the graph is not a transcript archive.
