// Checks that run before and after the model. The model proposes; these decide.

export const LIMITS = {
  maxQuestionChars: 800,
  maxAnswerChars: 1200,
  minRetrievalScore: 1.5, // below this, no section is relevant enough to answer from
};

const PII_PATTERNS = [
  { name: 'email', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g },
  { name: 'phone', re: /(?:\+?\d[\d\s().-]{7,}\d)/g },
];

// Personal data is replaced before the question reaches the model or the logs.
export function redactPII(text) {
  let redacted = text;
  const found = [];
  for (const { name, re } of PII_PATTERNS) {
    redacted = redacted.replace(re, () => {
      found.push(name);
      return `[${name} removed]`;
    });
  }
  return { text: redacted, found };
}

export function checkInput(question) {
  if (typeof question !== 'string' || !question.trim()) {
    return { ok: false, reason: 'empty_question' };
  }
  if (question.length > LIMITS.maxQuestionChars) {
    return { ok: false, reason: 'question_too_long' };
  }
  return { ok: true };
}

// Validates the model's JSON against the contract and against what was retrieved.
// Returns { ok, value } or { ok: false, errors }.
export function validateAnswer(raw, retrievedIds) {
  const errors = [];
  let data;
  try {
    data = typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return { ok: false, errors: ['response is not valid JSON'] };
  }
  if (!data || typeof data !== 'object') return { ok: false, errors: ['response is not an object'] };

  const { answer, sources, confidence, handoff, handoff_reason } = data;
  if (typeof handoff !== 'boolean') errors.push('handoff must be a boolean');
  if (!['high', 'medium', 'low'].includes(confidence)) errors.push('confidence must be high, medium or low');
  if (!Array.isArray(sources)) errors.push('sources must be an array');
  if (typeof answer !== 'string') errors.push('answer must be a string');
  else if (answer.length > LIMITS.maxAnswerChars) errors.push(`answer is longer than ${LIMITS.maxAnswerChars} characters`);

  if (Array.isArray(sources)) {
    const unknown = sources.filter((s) => !retrievedIds.includes(s));
    if (unknown.length) errors.push(`sources not in the provided sections: ${unknown.join(', ')}`);
  }
  if (handoff === false && Array.isArray(sources) && sources.length === 0) {
    errors.push('an answer without handoff must cite at least one source');
  }
  if (handoff === true && typeof handoff_reason !== 'string') {
    errors.push('handoff_reason is required when handoff is true');
  }
  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    value: {
      answer: answer.trim(),
      sources,
      confidence,
      handoff,
      handoff_reason: handoff ? handoff_reason : null,
    },
  };
}
