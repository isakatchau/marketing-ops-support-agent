// Minimal client for the xAI (Grok) Responses API with structured outputs.

const DEFAULT_URL = 'https://api.x.ai/v1/responses';

// JSON schema the model must follow. The code validates it again afterwards,
// because a schema guarantees shape, not that the cited sources were really retrieved.
export const ANSWER_SCHEMA = {
  type: 'object',
  properties: {
    answer: { type: 'string' },
    sources: { type: 'array', items: { type: 'string' } },
    confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
    handoff: { type: 'boolean' },
    handoff_reason: { type: ['string', 'null'] },
  },
  required: ['answer', 'sources', 'confidence', 'handoff', 'handoff_reason'],
  additionalProperties: false,
};

export function extractText(data) {
  if (typeof data?.output_text === 'string') return data.output_text;
  const message = data?.output?.find((item) => item.type === 'message');
  const text = message?.content?.find((c) => c.type === 'output_text');
  return text?.text ?? '';
}

export function createGrokClient({
  apiKey = process.env.XAI_API_KEY,
  model = process.env.XAI_MODEL || 'grok-4.3',
  reasoningEffort = process.env.XAI_REASONING_EFFORT || '',
  url = process.env.XAI_API_URL || DEFAULT_URL,
  timeoutMs = 25000,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (!apiKey) throw new Error('XAI_API_KEY is not set');

  return {
    model,
    async complete(messages) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const body = {
        model,
        input: messages,
        temperature: 0,
        store: false,
        text: { format: { type: 'json_schema', name: 'helpdesk_answer', schema: ANSWER_SCHEMA, strict: true } },
      };
      if (reasoningEffort) body.reasoning = { effort: reasoningEffort };
      try {
        const res = await fetchImpl(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        if (!res.ok) {
          const text = await res.text();
          const err = new Error(`xAI API ${res.status}: ${text.slice(0, 300)}`);
          err.status = res.status;
          // xAI's own safety filter answers 403 permission-denied (e.g. jailbreak attempts).
          err.blockedByProvider = res.status === 403 && text.includes('permission-denied');
          throw err;
        }
        const data = await res.json();
        return { content: extractText(data), usage: data.usage ?? null };
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
