'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');

function text(value, max = 4000) {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

function activate(ctx) {
  ctx.handle('export-learning-progress', async () => {
    const summaries = ctx.learning.listSessions();
    const sessions = summaries.map((item) => ({
      id: text(item.id, 256),
      title: text(item.title, 300) || 'Untitled session',
      kind: item.kind === 'practice' ? 'practice' : 'teaching',
      createdAt: text(item.createdAt, 80),
      updatedAt: text(item.updatedAt, 80),
      messageCount: Number.isFinite(item.messageCount) ? item.messageCount : 0,
      phase: text(item.phase, 40),
      pendingQuestion: Boolean(item.pendingQuestion),
      pendingProblem: Boolean(item.pendingProblem)
    })).filter((item) => item.id);

    const graph = ctx.learning.graph();
    const concepts = (Array.isArray(graph.propositions) ? graph.propositions : []).map((node) => ({
      id: text(node.id, 256),
      name: text(node.name, 300),
      statement: text(node.statement, 4000),
      createdAt: text(node.createdAt, 80),
      sessionIds: Array.isArray(graph.nodeSessions?.[node.id]) ? graph.nodeSessions[node.id].map((id) => text(id, 256)) : []
    })).filter((node) => node.id);

    const chains = (Array.isArray(graph.chains) ? graph.chains : []).map((chain) => ({
      id: text(chain.id, 256),
      premises: Array.isArray(chain.premises) ? chain.premises.map((id) => text(id, 256)) : [],
      conclusion: text(chain.conclusion, 256),
      createdAt: text(chain.createdAt, 80)
    })).filter((chain) => chain.id);

    return {
      schema: 'momentum-learnharness-progress',
      version: 1,
      source: 'LearnHarness',
      exportedAt: new Date().toISOString(),
      sessions,
      concepts,
      chains,
      graphCounts: {
        propositions: concepts.length,
        reasoningChains: chains.length
      }
    };
  });

  ctx.handle('get-momentum-plan', async () => {
    const file = path.join(ctx.dataDirectory, 'momentum-learning-plan.json');
    try {
      const raw = await fs.readFile(file, 'utf8');
      const plan = JSON.parse(raw);
      if (plan?.schema !== 'momentum-learning-plan' || plan?.version !== 1) {
        throw new Error('Saved Momentum plan has an unsupported format.');
      }
      return plan;
    } catch (error) {
      if (error && error.code === 'ENOENT') return null;
      throw error;
    }
  });

  ctx.handle('save-momentum-plan', async (input) => {
    if (!input || input.schema !== 'momentum-learning-plan' || input.version !== 1) {
      throw new Error('Expected a Momentum learning plan export (schema v1).');
    }
    if (!Array.isArray(input.focus) || !Array.isArray(input.learning) || !Array.isArray(input.topics)) {
      throw new Error('The Momentum plan is missing required learning sections.');
    }
    const plan = {
      schema: 'momentum-learning-plan',
      version: 1,
      exportedAt: text(input.exportedAt, 80) || new Date().toISOString(),
      programme: input.programme && typeof input.programme === 'object' ? input.programme : {},
      focus: input.focus.slice(0, 100),
      learning: input.learning.slice(0, 100),
      topics: input.topics.slice(0, 200),
      importedAt: new Date().toISOString()
    };
    await fs.mkdir(ctx.dataDirectory, { recursive: true });
    const file = path.join(ctx.dataDirectory, 'momentum-learning-plan.json');
    const temp = file + '.tmp';
    await fs.writeFile(temp, JSON.stringify(plan, null, 2), { encoding: 'utf8', mode: 0o600 });
    await fs.rename(temp, file);
    return {
      saved: true,
      focusItems: plan.focus.length,
      learningItems: plan.learning.length,
      topics: plan.topics.length,
      importedAt: plan.importedAt
    };
  });
}

module.exports = { activate };
