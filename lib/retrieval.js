// Splits the knowledge base into sections and ranks them with BM25.
// No embeddings: the knowledge base is small, keyword ranking is transparent,
// and it needs no second API key.

const STOPWORDS = new Set(
  'a an and are as at be by can do does for from how i if in is it its my of on or our should that the their them they this to was we what when where which who why will with you your'.split(' ')
);

export function tokenize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9_\-\s]/g, ' ')
    .split(/[\s\-]+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map(stem);
}

// Very light stemming so "workflows" matches "workflow" and "scoring" matches "score".
function stem(t) {
  if (t.length > 5 && t.endsWith('ing')) return t.slice(0, -3);
  if (t.length > 4 && t.endsWith('ies')) return t.slice(0, -3) + 'y';
  if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) return t.slice(0, -1);
  return t;
}

// One chunk per "## " section, with the document title kept as context.
export function chunkMarkdown(fileName, markdown) {
  const lines = markdown.split('\n');
  const title = (lines.find((l) => l.startsWith('# ')) || fileName).replace(/^# /, '').trim();
  const chunks = [];
  let current = null;
  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (current) chunks.push(current);
      current = { heading: line.slice(3).trim(), body: [] };
    } else if (current && line.trim()) {
      current.body.push(line.trim());
    }
  }
  if (current) chunks.push(current);
  const doc = fileName.replace(/\.md$/, '');
  return chunks.map((c, i) => ({
    id: `${doc}#${i + 1}`,
    doc: title,
    heading: c.heading,
    text: c.body.join(' '),
  }));
}

export function buildIndex(chunks) {
  const docs = chunks.map((c) => tokenize(`${c.doc} ${c.heading} ${c.heading} ${c.text}`));
  const df = new Map();
  for (const toks of docs) for (const t of new Set(toks)) df.set(t, (df.get(t) || 0) + 1);
  const avgLen = docs.reduce((s, d) => s + d.length, 0) / Math.max(docs.length, 1);
  return { chunks, docs, df, avgLen, n: docs.length };
}

export function search(index, query, { k = 4, k1 = 1.2, b = 0.75 } = {}) {
  const q = [...new Set(tokenize(query))];
  const scored = index.docs.map((toks, i) => {
    const tf = new Map();
    for (const t of toks) tf.set(t, (tf.get(t) || 0) + 1);
    let score = 0;
    for (const t of q) {
      const f = tf.get(t);
      if (!f) continue;
      const df = index.df.get(t);
      const idf = Math.log(1 + (index.n - df + 0.5) / (df + 0.5));
      score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * toks.length) / index.avgLen)));
    }
    return { ...index.chunks[i], score: Number(score.toFixed(3)) };
  });
  return scored.filter((c) => c.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
}
