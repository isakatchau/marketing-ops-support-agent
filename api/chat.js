// Vercel serverless function: POST /api/chat { "question": "..." }
import { randomUUID } from 'node:crypto';
import { answerQuestion } from '../lib/agent.js';
import { createGrokClient } from '../lib/llm.js';

let llm;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST' });
  }
  const requestId = randomUUID();
  if (!process.env.XAI_API_KEY) {
    return res.status(503).json({ requestId, error: 'The AI service is not configured yet (XAI_API_KEY missing).' });
  }
  try {
    llm ??= createGrokClient();
    const question = req.body?.question;
    const result = await answerQuestion(question, {
      llm,
      // Structured log line per request (visible in the Vercel function logs).
      // The question itself is not logged, only what happened.
      log: (trace) => console.log(JSON.stringify({ requestId, model: llm.model, ...trace })),
    });
    if (result.handoff) {
      // Demo: the ticket is only logged. In production this would create a ticket
      // in the help desk or post to the Marketing Ops Slack channel.
      console.log(JSON.stringify({ requestId, event: 'handoff_ticket', reason: result.handoff_reason }));
    }
    const { trace, ...publicResult } = result;
    return res.status(200).json({
      requestId,
      ...publicResult,
      debug: { retrieved: trace.retrieved, attempts: trace.attempts, outcome: trace.outcome, piiRemoved: trace.pii, upstreamError: trace.error ? trace.error.slice(0, 160) : undefined },
    });
  } catch (err) {
    console.error(JSON.stringify({ requestId, error: String(err.message || err) }));
    return res.status(500).json({ requestId, error: 'Internal error' });
  }
}
