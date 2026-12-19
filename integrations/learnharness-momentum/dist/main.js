const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

export function activate(ctx) {
  ctx.registerView({
    id: 'momentum-bridge',
    name: 'Momentum',
    mount(container, signal) {
      container.innerHTML = `
        <main class="mb-wrap">
          <header class="mb-heading">
            <div class="mb-kicker">CONNECTED WORKSPACE</div>
            <h1>Momentum <span>×</span> LearnHarness</h1>
            <p>Keep your learning plan close to the teaching and practice that make it real.</p>
          </header>
          <section class="mb-card" id="mb-live">
            <div class="mb-card-head"><div><div class="mb-kicker">LIVE CONNECTION</div><h2>Connect Momentum</h2></div><span class="mb-pill" id="mb-live-status">Starting…</span></div>
            <p class="mb-muted">Open Momentum → Learn · LearnHarness → <strong>Connect</strong> and type this code. After pairing, Momentum can sync with one click while LearnHarness is open on this computer.</p>
            <div class="mb-code" id="mb-code" aria-live="polite">——— ———</div>
            <p class="mb-note" id="mb-live-note"></p>
            <div class="mb-actions"><button id="mb-new-code" class="mb-secondary">New code</button><button id="mb-revoke" class="mb-secondary">Disconnect all browsers</button></div>
            <ul class="mb-list" id="mb-paired"></ul>
          </section>
          <section class="mb-card">
            <div class="mb-card-head"><div><div class="mb-kicker">FROM MOMENTUM</div><h2>Your learning focus</h2></div><span class="mb-pill" id="mb-plan-status">Checking plan</span></div>
            <div id="mb-plan-content" class="mb-muted">Loading your imported plan…</div>
            <div class="mb-actions"><button id="mb-copy-focus" disabled>Copy learning prompt</button><label class="mb-button mb-secondary" for="mb-plan-file">Import plan JSON</label><input id="mb-plan-file" type="file" accept=".json,application/json" hidden></div>
          </section>
          <section class="mb-card">
            <div class="mb-kicker">BACK TO MOMENTUM</div>
            <h2>Export learning progress</h2>
            <p class="mb-muted">Export saved session summaries and knowledge-graph propositions/reasoning chains. Full chat transcripts, attachments and provider credentials are not included.</p>
            <div class="mb-stats" id="mb-stats"><div><strong>—</strong><small>Sessions</small></div><div><strong>—</strong><small>Concepts</small></div><div><strong>—</strong><small>Reasoning chains</small></div></div>
            <button id="mb-export">Export progress for Momentum</button>
            <p class="mb-note" id="mb-message" role="status">Exports are created locally in this LearnHarness window.</p>
          </section>
          <footer>Local-first bridge · Manual sync · No cloud account connection</footer>
        </main>`;

      const planContent = container.querySelector('#mb-plan-content');
      const status = container.querySelector('#mb-plan-status');
      const copyButton = container.querySelector('#mb-copy-focus');
      const message = container.querySelector('#mb-message');
      let plan = null;

      function nextSegment() {
        const list = Array.isArray(plan?.segments) ? plan.segments : [];
        return list.find((seg) => !seg.done) || null;
      }

      function makePrompt() {
        if (!plan) return '';
        const next = nextSegment();
        if (next && next.prompt) return next.prompt;
        return [
          'Teach me the next learning task from my Momentum programme.',
          'Programme: ' + (plan.programme?.name || 'Momentum learning programme'),
          'Date: ' + (plan.programme?.selectedDate || 'not specified'),
          'Focus:',
          ...(plan.focus || []).map((item) => '- ' + (item.title || 'Learning task') + ': ' + (item.description || '') + (item.done ? ' [already completed]' : '')),
          'Use a probe → plan → teach approach. Check my understanding and finish with a small practical exercise.'
        ].join('\n');
      }

      function renderPlan(value) {
        plan = value;
        if (!value) {
          status.textContent = 'No plan imported';
          planContent.textContent = 'Export a learning plan from Momentum and import the JSON file here.';
          copyButton.disabled = true;
          return;
        }
        const focus = Array.isArray(value.focus) ? value.focus : [];
        const learning = Array.isArray(value.learning) ? value.learning : [];
        const topics = Array.isArray(value.topics) ? value.topics : [];
        status.textContent = 'Plan available';
        const title = document.createElement('p');
        title.className = 'mb-muted';
        title.textContent = (value.programme?.name || 'Momentum learning programme') + ' · ' + (value.programme?.selectedDate || 'Date not set');
        const list = document.createElement('ul');
        list.className = 'mb-list';
        focus.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = (item.time ? item.time + ' · ' : '') + (item.title || 'Learning task') + (item.done ? ' · completed in Momentum' : '');
          list.append(li);
        });
        if (!focus.length) {
          const li = document.createElement('li');
          li.textContent = 'No learning-specific tasks were scheduled for the exported date.';
          list.append(li);
        }
        const segments = Array.isArray(value.segments) ? value.segments : [];
        const segBox = document.createElement('div');
        segBox.className = 'mb-segments';
        if (value.programme?.theme) {
          const theme = document.createElement('p');
          theme.className = 'mb-muted';
          theme.textContent = 'Week ' + (value.programme.week || '') + ': ' + value.programme.theme;
          segBox.append(theme);
        }
        segments.forEach((seg) => {
          const card = document.createElement('div');
          card.className = 'mb-segment' + (seg.done ? ' mb-done' : '');
          const head = document.createElement('strong');
          head.textContent = (seg.done ? '✓ ' : '') + (seg.date || '') + ' · ' + seg.title + ' · ' + seg.minutes + ' min';
          card.append(head);
          const links = document.createElement('div');
          links.className = 'mb-links';
          (seg.resources || []).forEach((r) => {
            const a = document.createElement('a');
            a.href = r.url; a.target = '_blank'; a.rel = 'noreferrer noopener';
            a.textContent = r.title;
            links.append(a);
          });
          card.append(links);
          const copy = document.createElement('button');
          copy.className = 'mb-secondary';
          copy.textContent = 'Copy teach prompt';
          copy.addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(seg.prompt || ''); message.textContent = 'Teach prompt copied. Start a Teach session and paste it into the composer.'; }
            catch { message.textContent = 'Clipboard unavailable. Select the prompt text from the plan.'; }
          }, { signal });
          card.append(copy);
          segBox.append(card);
        });
        const summary = document.createElement('p');
        summary.className = 'mb-muted';
        summary.textContent = segments.length + ' learning segments · ' + learning.length + ' learning items · ' + topics.length + ' queued topics';
        const promptPreview = document.createElement('pre');
        promptPreview.className = 'mb-prompt';
        promptPreview.textContent = makePrompt();
        planContent.replaceChildren(title, segBox, list, summary, promptPreview);
        copyButton.disabled = false;
      }

      async function refreshPlan() {
        try { renderPlan(await ctx.call('get-momentum-plan', {})); }
        catch (error) { status.textContent = 'Could not load'; planContent.textContent = error.message || String(error); }
      }

      const planFile = container.querySelector('#mb-plan-file');
      planFile.addEventListener('change', async () => {
        const file = planFile.files?.[0];
        if (!file) return;
        try {
          const imported = JSON.parse(await file.text());
          const result = await ctx.call('save-momentum-plan', imported);
          await refreshPlan();
          message.textContent = 'Momentum plan imported: ' + result.focusItems + ' focus items, ' + (result.segments || 0) + ' segments, ' + result.learningItems + ' learning items.';
        } catch (error) {
          message.textContent = error.message || 'Could not import that plan.';
        } finally { planFile.value = ''; }
      }, { signal });

      copyButton.addEventListener('click', async () => {
        if (!plan) return;
        const prompt = makePrompt();
        try { await navigator.clipboard.writeText(prompt); message.textContent = 'Learning prompt copied. Start a Teach session and paste it into the composer.'; }
        catch { message.textContent = 'Clipboard unavailable. Select and copy the learning prompt from the plan details.'; }
      }, { signal });

      container.querySelector('#mb-export').addEventListener('click', async () => {
        const button = container.querySelector('#mb-export');
        button.disabled = true;
        try {
          const bundle = await ctx.call('export-learning-progress', {});
          const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'learnharness-progress-' + new Date().toISOString().slice(0, 10) + '.json';
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          container.querySelector('#mb-stats').innerHTML = [
            ['Sessions', bundle.sessions.length],
            ['Concepts', bundle.concepts.length],
            ['Reasoning chains', bundle.chains.length]
          ].map(([label, count]) => '<div><strong>' + count + '</strong><small>' + escapeHtml(label) + '</small></div>').join('');
          message.textContent = 'Progress export created. Import this JSON in Momentum → Learning tracker.';
        } catch (error) {
          message.textContent = error.message || 'Could not export learning progress.';
        } finally { button.disabled = false; }
      }, { signal });

      refreshPlan();
      const liveStatus = container.querySelector('#mb-live-status');
      const codeEl = container.querySelector('#mb-code');
      const liveNote = container.querySelector('#mb-live-note');
      const pairedList = container.querySelector('#mb-paired');
      function renderBridge(info) {
        if (!info || !info.running) {
          liveStatus.textContent = 'Offline';
          codeEl.textContent = '—';
          liveNote.textContent = info?.error ? 'Live sync could not start: ' + info.error + ' Manual file import/export still works.' : 'Live sync is not running. Manual file import/export still works.';
          pairedList.replaceChildren();
          return;
        }
        const paired = info.pairedBrowsers || [];
        liveStatus.textContent = paired.length ? 'Paired · ' + paired.length : 'Ready to pair';
        codeEl.textContent = info.code.slice(0, 3) + ' ' + info.code.slice(3);
        const minutes = Math.max(0, Math.round((new Date(info.codeExpiresAt) - Date.now()) / 60000));
        liveNote.textContent = 'Listening on 127.0.0.1:' + info.port + ' (this computer only). Code changes after each pairing and in about ' + minutes + ' min.';
        pairedList.replaceChildren(...paired.map((item) => {
          const li = document.createElement('li');
          li.textContent = item.origin + ' · paired ' + new Date(item.createdAt).toLocaleDateString() + (item.lastUsedAt ? ' · last sync ' + new Date(item.lastUsedAt).toLocaleString() : '');
          return li;
        }));
      }
      async function refreshBridge() {
        try { renderBridge(await ctx.call('get-bridge-info', {})); }
        catch (error) { renderBridge({ running: false, error: error.message || String(error) }); }
      }
      container.querySelector('#mb-new-code').addEventListener('click', async () => {
        try { renderBridge(await ctx.call('new-pairing-code', {})); } catch (error) { message.textContent = error.message || 'Could not create a new code.'; }
      }, { signal });
      container.querySelector('#mb-revoke').addEventListener('click', async () => {
        try { renderBridge(await ctx.call('revoke-all-browsers', {})); message.textContent = 'All paired browsers were disconnected.'; }
        catch (error) { message.textContent = error.message || 'Could not disconnect browsers.'; }
      }, { signal });
      const bridgeTimer = setInterval(refreshBridge, 5000);

      refreshBridge();
      return () => { clearInterval(bridgeTimer); container.replaceChildren(); };
    }
  });

  ctx.registerAction({
    id: 'open-momentum-bridge',
    name: 'Open Momentum bridge',
    run: () => ctx.app.openView('momentum-bridge')
  });
  ctx.placeAction({ id: 'momentum-bridge-sidebar', actionId: 'open-momentum-bridge', location: 'sidebar' });
}
