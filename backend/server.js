import express from 'express';
import { Pool } from 'pg';

const app = express();
const port = Number(process.env.PORT || 3000);
const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 5
}) : null;

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  next();
});

const code = v => typeof v === 'string' && /^[A-Z0-9]{3,8}$/i.test(v.trim());
const health = async (_req, res) => {
  let database = 'not_configured';
  if (pool) {
    try { await pool.query('select 1'); database = 'connected'; }
    catch { database = 'error'; }
  }
  res.status(database === 'error' ? 503 : 200).json({
    service: 'ATC NOTAM API', status: database === 'error' ? 'degraded' : 'ok',
    database, checkedAtUtc: new Date().toISOString()
  });
};
app.get('/health', health);
app.get('/', health);

function providerUnavailable(queryTarget, queryType) {
  return {
    queryTarget, queryType, notams: [], isDemoData: false,
    source: 'No live provider configured',
    noticeMessageEn: 'The Railway backend is online, but no authorized live NOTAM provider has been configured yet. No NOTAM records are being fabricated.',
    noticeMessageFa: 'بک‌اند فعال است، اما هنوز سرویس‌دهنده مجاز اطلاعات زنده NOTAM پیکربندی نشده است. هیچ داده ساختگی نمایش داده نمی‌شود.',
    retrievalTimestampUtc: new Date().toISOString()
  };
}

app.post('/api/notams/airport', (req, res) => {
  if (!code(req.body?.icao)) return res.status(400).json({ error: 'Valid ICAO airport code required' });
  return res.status(503).json(providerUnavailable(req.body.icao.trim().toUpperCase(), 'AIRPORT'));
});
app.post('/api/notams/fir', (req, res) => {
  if (!code(req.body?.fir)) return res.status(400).json({ error: 'Valid FIR code required' });
  return res.status(503).json(providerUnavailable(req.body.fir.trim().toUpperCase(), 'FIR'));
});
app.post('/api/notams/country', (req, res) => {
  const country = typeof req.body?.country === 'string' ? req.body.country.trim() : '';
  if (!country || country.length > 100) return res.status(400).json({ error: 'Valid country name required' });
  return res.status(503).json(providerUnavailable(country, 'COUNTRY'));
});
app.get('/api/providers/status', (_req, res) => res.json({
  checkedAtUtc: new Date().toISOString(),
  providers: [
    { id: 'autorouter', name: 'EUROCONTROL EAD via Autorouter', connected: Boolean(process.env.AUTOROUTER_API_TOKEN) },
    { id: 'faa', name: 'FAA NOTAM API', connected: Boolean(process.env.FAA_CLIENT_ID && process.env.FAA_CLIENT_SECRET) },
    { id: 'iran_ais', name: 'Iran AIS', connected: Boolean(process.env.IRAN_AIS_API_URL) },
    { id: 'ibonav', name: 'iBonav', connected: Boolean(process.env.IBONAV_API_BASE_URL && process.env.IBONAV_API_TOKEN) }
  ]
}));
app.listen(port, '0.0.0.0', () => console.log('ATC NOTAM API listening on ' + port));
