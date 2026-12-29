export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const configured = Boolean(process.env.APSDM_API_URL && process.env.APSDM_API_KEY);
  if (!configured) {
    return res.status(200).json({
      ok: false,
      configured: false,
      status: 'not_configured',
      message:
        'APSDM integration is not configured. Official APSDM API endpoint URL, credentials, and API documentation are required.',
      missing: ['APSDM_API_URL', 'APSDM_API_KEY', 'APSDM_API_DOCUMENTATION'],
    });
  }

  return res.status(200).json({
    ok: true,
    configured: true,
    status: 'configured',
    baseUrl: process.env.APSDM_API_URL,
  });
}
