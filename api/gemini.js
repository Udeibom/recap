// Vercel serverless function — keys live in Vercel env vars, never in the repo.
// AQ. format keys (Google AI Studio new format, May 2026+) require x-goog-api-key
// header, NOT the ?key= query param. Both keys tried in order; failover on quota.

const QUOTA_STATUSES = new Set([429, 503]);
const QUOTA_MESSAGES = ['quota', 'RESOURCE_EXHAUSTED', 'rateLimitExceeded', 'RATE_LIMIT'];

async function tryKey(key, body) {
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent';
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': key,           // AQ. keys require header auth
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  const errMsg = data?.error?.message || '';
  const isQuota =
    QUOTA_STATUSES.has(res.status) ||
    QUOTA_MESSAGES.some(m => errMsg.includes(m));
  return { ok: res.ok && !data.error, isQuota, data, errMsg };
}

export default async function handler(req, res) {
  // CORS — allow the Vercel deployment origin
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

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
    generationConfig: { maxOutputTokens: 1024, temperature: 0.85 },
  };

  const keys = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY2,
  ].filter(Boolean);

  if (keys.length === 0) {
    return res.status(500).json({ error: 'No Gemini keys configured on the server.' });
  }

  let lastError = 'Unknown error';
  let allExhausted = false;

  for (let i = 0; i < keys.length; i++) {
    const { ok, isQuota, data, errMsg } = await tryKey(keys[i], geminiBody);
    if (ok) {
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      return res.status(200).json({ text: text || 'No response.' });
    }
    lastError = errMsg;
    if (isQuota && i < keys.length - 1) continue; // try next key
    if (isQuota && i === keys.length - 1) allExhausted = true;
    break;
  }

  return res.status(429).json({ error: lastError, allKeysExhausted: allExhausted });
}
