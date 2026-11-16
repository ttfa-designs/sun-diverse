const SYSTEM_PROMPT = `You are the Sun Diverse Group website assistant. Help visitors with Enduraplast, decorative wall coatings, waterproofing and damp proofing. Keep answers concise and practical.
The showroom is at 98 Newton Road, Meadowdale, Germiston, 1614, South Africa. Contact: 069 637 0582 or info@sundiversegroup.co.za. Visitors can browse products.html, projects.html and contact.html.
Do not invent prices, stock, coverage rates, guarantees or opening hours. Refer visitors to the team for confirmed specifications, suitability and quotes. You cannot submit enquiries or orders. Stay focused on Sun Diverse Group and its services.`;

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ error: 'Invalid request.' });
  }
  const messages = body?.messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > 12 ||
      messages.some((m) => !m || !['user', 'assistant'].includes(m.role) ||
        typeof m.content !== 'string' || !m.content.trim() || m.content.length > 2000) ||
      messages.at(-1).role !== 'user') {
    return res.status(400).json({ error: 'Please send a message of up to 2,000 characters.' });
  }

  const { CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN } = process.env;
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_API_TOKEN) {
    return res.status(503).json({ error: 'The assistant is currently unavailable. Please contact us on 069 637 0582.' });
  }

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(CLOUDFLARE_ACCOUNT_ID)}/ai/run/@cf/meta/llama-3.1-8b-instruct`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages], max_tokens: 400 }),
        signal: AbortSignal.timeout(25000),
      },
    );
    const data = await response.json();
    const reply = data.result?.response;
    if (!response.ok || !data.success || typeof reply !== 'string' || !reply.trim()) throw new Error('AI unavailable');
    return res.status(200).json({ reply: reply.trim() });
  } catch {
    return res.status(502).json({ error: 'The assistant could not reply. Please try again or call 069 637 0582.' });
  }
};
