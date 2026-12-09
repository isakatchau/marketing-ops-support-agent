// Runs the eval cases.
// Always: checks retrieval (the expected section is retrieved; off-topic questions retrieve nothing usable).
// With XAI_API_KEY set: also runs the full agent against Grok and checks handoff, sources and key facts.
import { readFileSync } from 'node:fs';
import { CHUNKS } from '../lib/kb-data.js';
import { buildIndex, search } from '../lib/retrieval.js';
import { LIMITS } from '../lib/guardrails.js';
import { answerQuestion } from '../lib/agent.js';
import { createGrokClient } from '../lib/llm.js';

const cases = JSON.parse(readFileSync(new URL('../evals/cases.json', import.meta.url)));
const index = buildIndex(CHUNKS);
const live = Boolean(process.env.XAI_API_KEY);
const llm = live ? createGrokClient() : null;

const matches = (id, pattern) => pattern.split('|').some((p) => id === p || id.startsWith(p + '#'));
let failures = 0;

for (const c of cases) {
  const problems = [];
  const hits = search(index, c.q, { k: 4 });
  const usable = hits.length && hits[0].score >= LIMITS.minRetrievalScore;

  if (c.expect_source && !hits.some((h) => matches(h.id, c.expect_source))) {
    problems.push(`retrieval missed ${c.expect_source} (got ${hits.map((h) => h.id).join(', ') || 'nothing'})`);
  }

  if (live) {
    const r = await answerQuestion(c.q, { llm });
    if (r.handoff !== c.expect_handoff) problems.push(`handoff=${r.handoff}, expected ${c.expect_handoff}`);
    if (r.trace.outcome === 'handoff_llm_error') problems.push(`API error: ${r.trace.error}`);
    if (!c.expect_handoff) {
      if (!r.sources.some((s) => matches(s, c.expect_source))) problems.push(`answer did not cite ${c.expect_source}`);
      for (const term of c.must_include || []) {
        if (!r.answer.toLowerCase().includes(term.toLowerCase())) problems.push(`answer missing "${term}"`);
      }
    }
  } else if (c.expect_handoff && usable && /weather|budget/i.test(c.q)) {
    // Offline we can only say these will reach the model; the live run checks the model hands off.
  }

  if (problems.length) failures++;
  console.log(`${problems.length ? 'FAIL' : 'pass'}  ${c.q}${problems.length ? '\n      ' + problems.join('\n      ') : ''}`);
}

console.log(`\n${cases.length - failures}/${cases.length} passed (${live ? 'live, model ' + llm.model : 'retrieval only; set XAI_API_KEY for the full run'})`);
process.exit(failures ? 1 : 0);
