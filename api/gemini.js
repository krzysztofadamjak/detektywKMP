export default async function handler(req, res) {
  // Zezwalamy wyłącznie na zapytania POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Klucz pobierany bezpiecznie ze zmiennych środowiskowych Vercel
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Brak zmiennej środowiskowej GEMINI_API_KEY na serwerze Vercel.' });
  }

  try {
    const { model = 'gemini-3.5-flash-lite', payload } = req.body || {};
    if (!payload) {
      return res.status(400).json({ error: 'Brak danych payload w zapytaniu.' });
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Błąd połączenia z Gemini API' });
  }
}