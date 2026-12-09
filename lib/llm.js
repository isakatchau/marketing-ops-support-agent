// Minimal client for the xAI (Grok) chat completions API, which is OpenAI-compatible.

const DEFAULT_URL = 'https://api.x.ai/v1/chat/completions';

export function createGrokClient({
  apiKey = process.env.XAI_API_KEY,
  model = process.env.XAI_MODEL || 'grok-3-mini',
  url = process.env.XAI_API_URL || DEFAULT_URL,
  timeoutMs = 20000,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (!apiKey) throw new Error('XAI_API_KEY is not set');

  return {
    model,
    async complete(messages) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetchImpl(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            model,
            messages,
            temperature: 0,
            response_format: { type: 'json_object' },
          }),
          signal: controller.signal,
        });
        if (!res.ok) {
          const body = await res.text();
          throw new Error(`xAI API ${res.status}: ${body.slice(0, 300)}`);
        }
        const data = await res.json();
        return {
          content: data.choices?.[0]?.message?.content ?? '',
          usage: data.usage ?? null,
        };
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
