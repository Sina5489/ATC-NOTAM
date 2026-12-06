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
const utcNow = () => new Date().toISOString();
const asText = v => Array.isArray(v) ? v.map(x => typeof x === 'object' ? x.code || x.label || '' : String(x)).filter(Boolean).join('') : (v == null ? '' : String(v));

const health = async (_req, res) => {
  let database = 'not_configured';
  if (pool) {
    try { await pool.query('select 1'); database = 'connected'; }
    catch { database = 'error'; }
  }
  res.status(database === 'error' ? 503 : 200).json({
    service: 'ATC NOTAM API', status: database === 'error' ? 'degraded' : 'ok',
    database, checkedAtUtc: utcNow()
  });
};
app.get('/health', health);
app.get('/', health);

// iBonav personal API token is sent server-to-server as access_token.
function getIbonavToken() {
  return process.env.IBONAV_API_TOKEN || null;
}

function normalizeIbonavNotam(n) {
  const q = n.qualifier || {};
  const qCode = q.q_code || (q.q23 && q.q45 ? 'Q' + q.q23 + q.q45 : '');
  const active = n.active !== false;
  const geometry = n.geometry || n.geojson?.geometry;
  let lat, lon;
  if (geometry?.type === 'Point' && Array.isArray(geometry.coordinates)) {
    lon = Number(geometry.coordinates[0]); lat = Number(geometry.coordinates[1]);
  }
  const validityEnd = n.permanent ? 'PERM' : (n.valid_to || (n.estimated ? 'EST' : ''));
  const messageType = String(n.message_type || 'NOTAM').toUpperCase();
  const subject = q.subject || q.tag || messageType;
  return {
    id: String(n.id || n.number || 'UNKNOWN'),
    series: String(n.series || ''),
    number: String(n.number || ''),
    notamType: String(n.type || ''),
    qCode,
    fir: String(n.fir || ''),
    locationIndicator: String(n.ad || n.fir || ''),
    trafficType: asText(n.traffic),
    purpose: asText(n.purpose),
    scope: asText(n.scope),
    lowerLimit: String(n.lower_limit ?? n.min_fl ?? '---'),
    upperLimit: String(n.upper_limit ?? n.max_fl ?? '---'),
    lat: Number.isFinite(lat) ? lat : undefined,
    lon: Number.isFinite(lon) ? lon : undefined,
    effectiveStartUtc: String(n.valid_from || ''),
    effectiveEndUtc: String(validityEnd),
    isEstimatedEnd: Boolean(n.estimated),
    schedule: String(n.schedule_display || n.schedule || ''),
    validity: active ? 'ACTIVE' : 'CANCELLED',
    severity: String(q.color || 'ADVISORY').toUpperCase(),
    categories: [String(subject)],
    messageType,
    isDemoData: false,
    source: 'iBonav AIS PIB API (FAA NOTAM Management Service)',
    retrievalTimestampUtc: utcNow(),
    originalText: String(n.icao_text || n.message || n.local_text || ''),
    rawNotamId: String(n.id || '')
  };
}

async function searchIbonav({ ad, fir }) {
  const token = getIbonavToken();
  if (!token) return null;
  const params = new URLSearchParams({ limit: '2000', status: 'active', type: 'international', access_token: token });
  if (ad) params.set('ad', ad);
  if (fir) params.set('fir', fir);
  const base = (process.env.IBONAV_API_BASE_URL || 'https://ais-pib-api.ibosoft.net.tr:2087/notam').replace(/\\/$/, '');
  const response = await fetch(base + '/search?' + params.toString(), {
    headers: { Accept: 'application/json', 'User-Agent': 'ATC-Aviation-NOTAM/1.0' },
    signal: AbortSignal.timeout(20000)
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.message || body.error || 'iBonav NOTAM search failed');
    error.status = response.status;
    throw error;
  }
  const rows = Array.isArray(body.notams) ? body.notams : [];
  return rows.map(normalizeIbonavNotam);
}

function providerUnavailable(queryTarget, queryType, message) {
  return {
    queryTarget, queryType, notams: [], isDemoData: false,
    source: 'No live provider response',
    noticeMessageEn: message || 'No authorized live NOTAM provider is configured. No NOTAM records are being fabricated.',
    noticeMessageFa: 'هنوز دسترسی مجاز به منبع زنده NOTAM برقرار نشده است. هیچ داده ساختگی نمایش داده نمی‌شود.',
    retrievalTimestampUtc: utcNow()
  };
}

async function handleAirport(req, res) {
  const icao = String(req.body?.icao || '').trim().toUpperCase();
  if (!code(icao) || icao.length !== 4) return res.status(400).json({ error: 'Valid four-letter ICAO airport code required' });
  if (icao.startsWith('OI')) return res.status(503).json({
    ...providerUnavailable(icao, 'AIRPORT', 'Iran NOTAM source is not configured.'),
    iranDisconnected: true
  });
  if (!process.env.IBONAV_API_TOKEN) return res.status(503).json(providerUnavailable(icao, 'AIRPORT'));
  try {
    const notams = await searchIbonav({ ad: icao });
    return res.json({
      queryTarget: icao, queryType: 'AIRPORT', title: icao,
      subtitle: 'Live international NOTAM data',
      notams, count: notams.length, isDemoData: false, iranDisconnected: false,
      source: 'iBonav AIS PIB API (FAA NMS data; ibonav.aero)',
      attribution: 'Data provided by ibonav.aero',
      retrievalTimestampUtc: utcNow()
    });
  } catch (error) {
    const status = error.status === 401 || error.status === 403 ? 503 : (error.status || 502);
    return res.status(status).json(providerUnavailable(icao, 'AIRPORT', 'Live NOTAM provider error: ' + error.message));
  }
}

async function handleFir(req, res) {
  const fir = String(req.body?.fir || '').trim().toUpperCase();
  if (!code(fir) || fir.length !== 4) return res.status(400).json({ error: 'Valid four-letter FIR code required' });
  if (fir.startsWith('OI')) return res.status(503).json({
    ...providerUnavailable(fir, 'FIR', 'Iran NOTAM source is not configured.'),
    iranDisconnected: true
  });
  if (!process.env.IBONAV_API_TOKEN) return res.status(503).json(providerUnavailable(fir, 'FIR'));
  try {
    const notams = await searchIbonav({ fir });
    return res.json({
      queryTarget: fir, queryType: 'FIR', title: fir,
      subtitle: 'Live international NOTAM data',
      notams, count: notams.length, isDemoData: false, iranDisconnected: false,
      source: 'iBonav AIS PIB API (FAA NMS data; ibonav.aero)',
      attribution: 'Data provided by ibonav.aero',
      retrievalTimestampUtc: utcNow()
    });
  } catch (error) {
    const status = error.status === 401 || error.status === 403 ? 503 : (error.status || 502);
    return res.status(status).json(providerUnavailable(fir, 'FIR', 'Live NOTAM provider error: ' + error.message));
  }
}

app.post('/api/notams/airport', handleAirport);
app.post('/api/notams/fir', handleFir);
app.post('/api/notams/country', (req, res) => {
  const country = typeof req.body?.country === 'string' ? req.body.country.trim() : '';
  if (!country || country.length > 100) return res.status(400).json({ error: 'Valid country name required' });
  return res.status(503).json(providerUnavailable(country, 'COUNTRY', 'Country-wide search requires a country-to-ICAO/FIR mapping.'));
});
app.get('/api/providers/ibonav/available', async (_req, res) => {
  const token = getIbonavToken();
  if (!token) return res.status(503).json({
    provider: 'iBonav AIS PIB API', configured: false,
    message: 'Set IBONAV_API_TOKEN in Railway service variables.',
    attribution: 'ibonav.aero'
  });
  try {
    const response = await fetch('https://ais-pib-api.ibosoft.net.tr:2087/notam/available?access_token=' + encodeURIComponent(token), {
      headers: { Accept: 'application/json', 'User-Agent': 'ATC-Aviation-NOTAM/1.0' },
      signal: AbortSignal.timeout(12000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return res.status(response.status === 401 || response.status === 403 ? 503 : response.status).json({
      provider: 'iBonav AIS PIB API', configured: true, authorized: false,
      error: data.message || data.error || 'Provider status check failed',
      attribution: 'ibonav.aero'
    });
    return res.json({
      provider: 'iBonav AIS PIB API', configured: true, authorized: true,
      total: data.total, active: data.active, stale: data.stale,
      lastSuccessAt: data.last_success_at, lastFetched: data.last_fetched,
      lastError: data.last_error, attribution: 'ibonav.aero'
    });
  } catch (error) {
    return res.status(502).json({
      provider: 'iBonav AIS PIB API', configured: true, authorized: null,
      error: error.message, attribution: 'ibonav.aero'
    });
  }
});
app.get('/api/providers/status', (_req, res) => res.json({
  checkedAtUtc: utcNow(),
  providers: [
    { id: 'ibonav', name: 'iBonav AIS PIB API (global NOTAM)', connected: Boolean(process.env.IBONAV_API_TOKEN), attributionRequired: true },
    { id: 'autorouter', name: 'Autorouter / EUROCONTROL EAD', connected: false, note: 'Not enabled without a separate API usage agreement.' },
    { id: 'faa', name: 'FAA NOTAM Management Service', connected: Boolean(process.env.FAA_CLIENT_ID && process.env.FAA_CLIENT_SECRET) },
    { id: 'iran_ais', name: 'Iran AIS', connected: Boolean(process.env.IRAN_AIS_API_URL && process.env.IRAN_AIS_API_KEY) }
  ]
}));
app.listen(port, '0.0.0.0', () => console.log('ATC NOTAM API listening on ' + port));
