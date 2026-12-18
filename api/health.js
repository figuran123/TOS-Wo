export default function handler(req, res) {
  if (req.method && req.method !== 'GET') {
    return res.status(405).json({ error: 'Metode tidak diizinkan.' });
  }
  return res.status(200).json({
    status: 'ok',
    service: 'TOS-Wo (Template Otomatis Surat Wokey)',
    aiConfigured: Boolean(
      process.env.GEMINI_API_KEY?.trim() &&
        process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY'
    ),
  });
}
