// Vercel serverless function — keys live in Vercel env vars, never in the repo.
// Tries GEMINI_API_KEY first; on quota/rate-limit falls over to GEMINI_API_KEY2.

const QUOTA_STATUSES = new Set([429, 503]);
const QUOTA_MESSAGES = ['quota', 'RESOURCE_EXHAUSTED', 'rateLimitExceeded'];

async function tryKey(key, body) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  const isQuota =
    QUOTA_STATUSES.has(res.status) ||
    QUOTA_MESSAGES.some(m => data?.error?.message?.includes(m));
  return { ok: res.ok && !data.error, isQuota, data };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt, systemPrompt } = req.body || {};
  if (!prompt || !systemPrompt) {
    return res.status(400).json({ error: 'Missing prompt or systemPrompt' });
  }

  const geminiBody = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { maxOutputTokens: 400, temperature: 0.85 },
  };

  const keys = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY2,
  ].filter(Boolean);

  if (keys.length === 0) {
    return res.status(500).json({ error: 'No Gemini keys configured on the server.' });
  }

  let lastError = null;
  for (const key of keys) {
    const { ok, isQuota, data } = await tryKey(key, geminiBody);
    if (ok) {
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      return res.status(200).json({ text: text || 'No response.' });
    }
    lastError = data?.error?.message || 'Unknown error';
    if (!isQuota) break; // Non-quota error — don't try next key
  }

  // All keys exhausted or non-recoverable error
  const allExhausted = keys.length > 1;
  return res.status(429).json({
    error: lastError,
    allKeysExhausted: allExhausted,
  });
}
