import { AIRPORTS, findAirport, findFir } from './airports-db.js';
import { getCachedBriefing, getSettings, saveBriefingCache } from './storage.js';

export function utcNowString() {
  return new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

const DEMO_SOURCE = 'DEMO MODE — Sample ICAO Briefing Records (Not Live)';

export const DEMO_NOTAMS = [
  // OMDB (3)
  {
    id: 'A4102/26', series: 'A', number: '4102/26', qCode: 'QMRLC', fir: 'OMAE', locationIndicator: 'OMDB',
    trafficType: 'IV', purpose: 'NBO', scope: 'A', lowerLimit: '000', upperLimit: '999',
    coordinatesRaw: '2515N05522E', lat: 25.2528, lon: 55.3644, radiusNm: 5,
    effectiveStartUtc: '2026-12-06 00:00 UTC', effectiveEndUtc: '2026-12-08 04:00 UTC',
    schedule: 'DAILY 0000-0400', validity: 'ACTIVE', severity: 'CRITICAL',
    categories: ['RUNWAY_CLOSURE'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A4102/26 NOTAMN\nQ) OMAE/QMRLC/IV/NBO/A/000/999/2515N05522E005\nA) OMDB B) 2612060000 C) 2612080400\nD) DAILY 0000-0400\nE) RWY 12L/30R CLSD DUE TO SCHEDULED MAINTENANCE AND RUBBER REMOVAL.'
  },
  {
    id: 'A4115/26', series: 'A', number: '4115/26', qCode: 'QICAU', fir: 'OMAE', locationIndicator: 'OMDB',
    trafficType: 'I', purpose: 'NBO', scope: 'A', lowerLimit: '000', upperLimit: '999',
    coordinatesRaw: '2515N05522E', lat: 25.2590, lon: 55.3710, radiusNm: 5,
    effectiveStartUtc: '2026-12-06 05:00 UTC', effectiveEndUtc: '2026-12-10 18:00 UTC', isEstimatedEnd: true,
    validity: 'ACTIVE', severity: 'CAUTION', categories: ['ILS_APPROACH_RESTRICTION'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A4115/26 NOTAMN\nQ) OMAE/QICAU/I/NBO/A/000/999/2515N05522E005\nA) OMDB B) 2612060500 C) 2612101800 EST\nE) ILS RWY 30L CAT II/III NOT AVBL DUE TO GP CALIBRATION. CAT I OPS AVBL.'
  },
  {
    id: 'A4120/26', series: 'A', number: '4120/26', qCode: 'QOBCE', fir: 'OMAE', locationIndicator: 'OMDB',
    trafficType: 'IV', purpose: 'M', scope: 'AE', lowerLimit: '000', upperLimit: '004',
    coordinatesRaw: '2514N05521E', lat: 25.2390, lon: 55.3510, radiusNm: 2,
    effectiveStartUtc: '2026-12-07 06:00 UTC', effectiveEndUtc: '2026-12-20 14:00 UTC',
    schedule: '0600-1400', validity: 'FUTURE', severity: 'ADVISORY',
    categories: ['OBSTACLE_CRANE'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A4120/26 NOTAMN\nQ) OMAE/QOBCE/IV/M/AE/000/004/2514N05521E002\nA) OMDB B) 2612070600 C) 2612201400\nD) 0600-1400\nE) CRANE ERECTED 1420M SOUTH OF RWY 12R THR, ELEV 248FT AMSL. DAY/NIGHT MARKED AND LGTD.'
  },
  // OMAA
  {
    id: 'A2091/26', series: 'A', number: '2091/26', qCode: 'QMXLC', fir: 'OMAE', locationIndicator: 'OMAA',
    trafficType: 'IV', purpose: 'M', scope: 'A', lowerLimit: '000', upperLimit: '999',
    coordinatesRaw: '2426N05439E', lat: 24.4330, lon: 54.6511, radiusNm: 5,
    effectiveStartUtc: '2026-12-06 02:00 UTC', effectiveEndUtc: '2026-12-12 22:00 UTC',
    validity: 'ACTIVE', severity: 'CRITICAL', categories: ['TAXIWAY_CLOSURE'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A2091/26 NOTAMN\nQ) OMAE/QMXLC/IV/M/A/000/999/2426N05439E005\nA) OMAA B) 2612060200 C) 2612122200\nE) TWY K BTN TWY K2 AND TWY K4 CLSD DUE TO PAVEMENT RESURFACING.'
  },
  // OMAE FIR
  {
    id: 'A4088/26', series: 'A', number: '4088/26', qCode: 'QRRCA', fir: 'OMAE', locationIndicator: 'OMAE',
    trafficType: 'IV', purpose: 'BO', scope: 'W', lowerLimit: '000', upperLimit: '180',
    coordinatesRaw: '2450N05545E', lat: 24.8333, lon: 55.7500, radiusNm: 18,
    effectiveStartUtc: '2026-12-06 04:00 UTC', effectiveEndUtc: '2026-12-09 16:00 UTC',
    schedule: '0400-1600', validity: 'ACTIVE', severity: 'CRITICAL',
    categories: ['RESTRICTED_PROHIBITED_AREA', 'AIRSPACE_RESTRICTION', 'MILITARY_ACTIVITY'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A4088/26 NOTAMN\nQ) OMAE/QRRCA/IV/BO/W/000/180/2450N05545E018\nA) OMAE B) 2612060400 C) 2612091600\nD) 0400-1600\nE) RESTRICTED AREA OMR54 ACT SFC TO FL180. MIL FLIGHT TRAINING.'
  },
  // EGLL (2)
  {
    id: 'A7740/26', series: 'A', number: '7740/26', qCode: 'QNVAS', fir: 'EGTT', locationIndicator: 'EGLL',
    trafficType: 'IV', purpose: 'NBO', scope: 'AE', lowerLimit: '000', upperLimit: '999',
    coordinatesRaw: '5129N00028W', lat: 51.4872, lon: -0.4667, radiusNm: 25,
    effectiveStartUtc: '2026-12-06 01:00 UTC', effectiveEndUtc: '2026-12-11 23:59 UTC',
    validity: 'ACTIVE', severity: 'CAUTION', categories: ['NAVAID_OUTAGE'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A7740/26 NOTAMN\nQ) EGTT/QNVAS/IV/NBO/AE/000/999/5129N00028W025\nA) EGLL B) 2612060100 C) 2612112359\nE) LON VOR/DME 113.600MHZ U/S DUE TO TECHNICAL MAINTENANCE.'
  },
  {
    id: 'A7701/26', series: 'A', number: '7701/26', qCode: 'QWBHX', fir: 'EGTT', locationIndicator: 'EGLL',
    trafficType: 'IV', purpose: 'BO', scope: 'A', lowerLimit: '000', upperLimit: '005',
    coordinatesRaw: '5128N00027W', lat: 51.4700, lon: -0.4543, radiusNm: 5,
    effectiveStartUtc: '2026-12-05 06:00 UTC', effectiveEndUtc: '2026-12-20 18:00 UTC',
    validity: 'ACTIVE', severity: 'ADVISORY', categories: ['WILDLIFE_HAZARD'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A7701/26 NOTAMN\nQ) EGTT/QWBHX/IV/BO/A/000/005/5128N00027W005\nA) EGLL B) 2612050600 C) 2612201800\nE) INCREASED BIRD CONCENTRATION IN VICINITY OF AD AND RWY 27L/09R APPROACH.'
  },
  // EDDF (2: SNOWTAM + Cancelled)
  {
    id: 'SW0412/26', series: 'SW', number: '0412/26', qCode: 'QWWXX', fir: 'EDGG', locationIndicator: 'EDDF',
    trafficType: 'IV', purpose: 'NBO', scope: 'A', lowerLimit: '000', upperLimit: '999',
    coordinatesRaw: '5002N00834E', lat: 50.0333, lon: 8.5706, radiusNm: 5,
    effectiveStartUtc: '2026-12-06 06:15 UTC', effectiveEndUtc: '2026-12-06 14:15 UTC',
    validity: 'ACTIVE', severity: 'CAUTION', categories: ['SNOWTAM', 'RUNWAY_RESTRICTION', 'WEATHER_WARNING'], isDemoData: true, source: DEMO_SOURCE,
    snowtam: {
      runwayId: '07C/25C',
      rwycc: '5/5/5',
      conditionDescription: 'WET/WET/WET — chemically treated, standing water patches',
      contaminantType: 'WET',
      coveragePercent: '100/100/100%',
      depthMm: 'NR (Not Reported)',
      brakingAction: 'GOOD/GOOD/GOOD',
      observationTimeUtc: '2026-12-06 06:15 UTC',
      validityPeriod: 'Valid 8 hours until 2026-12-06 14:15 UTC'
    },
    originalText: 'SWED 0412 EDDF 12060615\n(SNOWTAM 0412\nA) EDDF\nB) 12060615 C) 07C D) 5/5/5 E) 100/100/100 F) WET/WET/WET G) NR/NR/NR\nH) GOOD/GOOD/GOOD\nT) RWY 07C/25C CHEMICALLY TREATED. STANDING WATER PATCHES.)'
  },
  {
    id: 'A5190/26', series: 'A', number: '5190/26', qCode: 'QMRLC', fir: 'EDGG', locationIndicator: 'EDDF',
    trafficType: 'IV', purpose: 'NBO', scope: 'A', lowerLimit: '000', upperLimit: '999',
    coordinatesRaw: '5002N00834E', lat: 50.0410, lon: 8.5600, radiusNm: 5,
    effectiveStartUtc: '2026-12-04 22:00 UTC', effectiveEndUtc: '2026-12-05 04:00 UTC',
    validity: 'CANCELLED', severity: 'NEUTRAL', cancelsId: 'A5182/26',
    categories: ['RUNWAY_CLOSURE'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A5190/26 NOTAMC A5182/26\nQ) EDGG/QMRLC/IV/NBO/A/000/999/5002N00834E005\nA) EDDF B) 2612050310\nE) CANCELLED: RWY 07R/25L REOPENED FOR NORMAL OPS.'
  },
  // KJFK (2: Active + Expired)
  {
    id: 'A0921/26', series: 'A', number: '0921/26', qCode: 'QLRAS', fir: 'KZNY', locationIndicator: 'KJFK',
    trafficType: 'IV', purpose: 'BO', scope: 'A', lowerLimit: '000', upperLimit: '999',
    coordinatesRaw: '4038N07346W', lat: 40.6398, lon: -73.7789, radiusNm: 5,
    effectiveStartUtc: '2026-12-06 00:00 UTC', effectiveEndUtc: '2026-12-15 23:59 UTC',
    validity: 'ACTIVE', severity: 'CAUTION', categories: ['LIGHTING_OUTAGE'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A0921/26 NOTAMN\nQ) KZNY/QLRAS/IV/BO/A/000/999/4038N07346W005\nA) KJFK B) 2612060000 C) 2612152359\nE) RWY 04R/22L PAPI AND TDZ LGT U/S.'
  },
  {
    id: 'A0904/26', series: 'A', number: '0904/26', qCode: 'QFUAU', fir: 'KZNY', locationIndicator: 'KJFK',
    trafficType: 'IV', purpose: 'BO', scope: 'A', lowerLimit: '000', upperLimit: '999',
    coordinatesRaw: '4038N07346W', lat: 40.6440, lon: -73.7820, radiusNm: 5,
    effectiveStartUtc: '2026-12-01 00:00 UTC', effectiveEndUtc: '2026-12-03 23:59 UTC',
    validity: 'EXPIRED', severity: 'NEUTRAL', categories: ['FUEL_SERVICE_RESTRICTION'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A0904/26 NOTAMN\nQ) KZNY/QFUAU/IV/BO/A/000/999/4038N07346W005\nA) KJFK B) 2612010000 C) 2612032359\nE) AVGAS 100LL NOT AVBL AT NORTH CARGO RAMP.'
  },
  // LFPG
  {
    id: 'A6310/26', series: 'A', number: '6310/26', qCode: 'QCSAS', fir: 'LFFF', locationIndicator: 'LFPG',
    trafficType: 'I', purpose: 'NBO', scope: 'AE', lowerLimit: '000', upperLimit: '245',
    coordinatesRaw: '4900N00233E', lat: 49.0097, lon: 2.5478, radiusNm: 30,
    effectiveStartUtc: '2026-12-06 03:00 UTC', effectiveEndUtc: '2026-12-09 20:00 UTC',
    validity: 'ACTIVE', severity: 'CAUTION', categories: ['SURVEILLANCE_RADAR'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A6310/26 NOTAMN\nQ) LFFF/QCSAS/I/NBO/AE/000/245/4900N00233E030\nA) LFPG B) 2612060300 C) 2612092000\nE) SECONDARY SURVEILLANCE RADAR MODE-S SECTOR NORTH DEGRADED. EXPECT INCREASED SPACING.'
  },
  // WSSS (unreliable QXXXX fallback)
  {
    id: 'A3318/26', series: 'A', number: '3318/26', qCode: 'QXXXX', fir: 'WSJC', locationIndicator: 'WSSS',
    trafficType: 'IV', purpose: 'M', scope: 'A', lowerLimit: '000', upperLimit: '999',
    coordinatesRaw: '0121N10359E', lat: 1.3502, lon: 103.9944, radiusNm: 5,
    effectiveStartUtc: '2026-12-06 00:00 UTC', effectiveEndUtc: '2026-12-18 23:59 UTC',
    validity: 'ACTIVE', severity: 'NEUTRAL', categories: ['AERODROME_RESTRICTION'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A3318/26 NOTAMN\nQ) WSJC/QXXXX/IV/M/A/000/999/0121N10359E005\nA) WSSS B) 2612060000 C) 2612182359\nE) STANDS E5 THROUGH E9 SUBJECT TO TOW-BARLESS PUSHBACK RESTRICTIONS PER AIP SUP 112/26.'
  },
  // RJTT + RJJJ ASHTAM
  {
    id: 'A8812/26', series: 'A', number: '8812/26', qCode: 'QCMAS', fir: 'RJJJ', locationIndicator: 'RJTT',
    trafficType: 'IV', purpose: 'NBO', scope: 'A', lowerLimit: '000', upperLimit: '999',
    coordinatesRaw: '3533N13946E', lat: 35.5523, lon: 139.7797, radiusNm: 10,
    effectiveStartUtc: '2026-12-06 04:00 UTC', effectiveEndUtc: '2026-12-07 12:00 UTC',
    validity: 'ACTIVE', severity: 'CAUTION', categories: ['COMMUNICATION_FAILURE'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A8812/26 NOTAMN\nQ) RJJJ/QCMAS/IV/NBO/A/000/999/3533N13946E010\nA) RJTT B) 2612060400 C) 2612071200\nE) ATIS FREQ 128.800MHZ U/S. USE BACKUP FREQ 126.200MHZ.'
  },
  {
    id: 'VA0089/26', series: 'VA', number: '0089/26', qCode: 'QWWXX', fir: 'RJJJ', locationIndicator: 'RJJJ',
    trafficType: 'IV', purpose: 'NBO', scope: 'E', lowerLimit: '000', upperLimit: '350',
    coordinatesRaw: '3135N13039E', lat: 31.5930, lon: 130.6570, radiusNm: 45,
    effectiveStartUtc: '2026-12-06 05:30 UTC', effectiveEndUtc: '2026-12-06 18:00 UTC',
    validity: 'ACTIVE', severity: 'CAUTION', categories: ['ASHTAM', 'AIRSPACE_RESTRICTION', 'WEATHER_WARNING'], isDemoData: true, source: DEMO_SOURCE,
    ashtam: {
      volcanoName: 'Sakurajima (282080)',
      affectedFir: 'RJJJ (Fukuoka FIR)',
      alertLevel: 'ORANGE',
      ashCloudInfo: 'Volcanic ash plume observed moving East at 25 kt',
      flightLevels: 'SFC to FL350',
      observationValidityUtc: '2026-12-06 05:30 UTC'
    },
    originalText: 'ASHTAM 0089 RJJJ\nA) RJJJ\nB) 2612060530\nC) SAKURAJIMA 282080\nD) 3135N13039E\nE) ORANGE\nF) SFC/FL350 MOVING E 25KT\nG) NEXT ADVISORY BY 2612061130\nK) VOLCANIC ASH PLUME OBSERVED TO FL350. AVOID AFFECTED SECTOR.'
  },
  // ORBB & LTAA
  {
    id: 'A1104/26', series: 'A', number: '1104/26', qCode: 'QRTCA', fir: 'ORBB', locationIndicator: 'ORBB',
    trafficType: 'IV', purpose: 'NBO', scope: 'E', lowerLimit: '200', upperLimit: '460',
    coordinatesRaw: '3319N04422E', lat: 33.3152, lon: 44.3661, radiusNm: 35,
    effectiveStartUtc: '2026-12-06 00:00 UTC', effectiveEndUtc: '2026-12-14 23:59 UTC',
    validity: 'ACTIVE', severity: 'CRITICAL', categories: ['AIRSPACE_RESTRICTION'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A1104/26 NOTAMN\nQ) ORBB/QRTCA/IV/NBO/E/200/460/3319N04422E035\nA) ORBB B) 2612060000 C) 2612142359\nE) TEMPO RESTRICTED AREA OR-R12 ACT FL200-FL460. ALL TRAFFIC REROUTE VIA UM688.'
  },
  {
    id: 'A3019/26', series: 'A', number: '3019/26', qCode: 'QFAXX', fir: 'LTAA', locationIndicator: 'LTAA',
    trafficType: 'IV', purpose: 'BO', scope: 'E', lowerLimit: '245', upperLimit: '660',
    coordinatesRaw: '3955N03251E', lat: 39.9334, lon: 32.8597, radiusNm: 40,
    effectiveStartUtc: '2026-12-06 02:00 UTC', effectiveEndUtc: '2026-12-10 22:00 UTC',
    validity: 'ACTIVE', severity: 'NEUTRAL', categories: ['AIRSPACE_RESTRICTION', 'AERODROME_RESTRICTION'], isDemoData: true, source: DEMO_SOURCE,
    originalText: 'A3019/26 NOTAMN\nQ) LTAA/QFAXX/IV/BO/E/245/660/3955N03251E040\nA) LTAA B) 2612060200 C) 2612102200\nE) ATS ROUTE UL601 BTN BUKIG AND SIVRI SEGMENT FL245-FL660 CONDITIONAL ROUTE CDR1 CLOSED.'
  }
];

export function getProviderStatuses() {
  const s = getSettings();
  const supa = Boolean(s.supabaseUrl && s.supabaseAnonKey);
  const auto = Boolean(s.autorouterToken);
  const iran = Boolean(s.iranEndpoint);
  const now = utcNowString();

  return [
    {
      id: 'eurocontrol_autorouter',
      name: 'EUROCONTROL EAD / Autorouter (Europe AFTN Bank)',
      region: 'Global + Iran Series A (OIIIYNYX AFTN Sync)',
      state: (auto || supa) ? 'CONNECTED' : 'NOT_CONFIGURED',
      noteEn: (auto || supa)
        ? 'Connected — receives international Series A NOTAMs for OIIX & Iran airports via Europe AFTN exchange'
        : 'Ready — add Autorouter OAuth/Bearer token in Settings to receive Iran Series A & Europe/Global NOTAMs via EUROCONTROL EAD',
      noteFa: (auto || supa)
        ? 'متصل — دریافت نوتم‌های بین‌المللی سری A ایران (OIIX و فرودگاه‌ها) از طریق بانک AFTN اروپا (EUROCONTROL EAD)'
        : 'آماده اتصال — با وارد کردن توکن Autorouter در تنظیمات، نوتم‌های سری A ایران و جهان از بانک AFTN اروپا (EUROCONTROL EAD) دریافت می‌شود',
      lastCheckedUtc: now
    },
    {
      id: 'ibonav',
      name: 'iBonav PIB / NOTAM API (Turkey / Regional AFTN)',
      region: 'Global & Middle East',
      state: supa ? 'CONNECTED' : 'DEMO_MODE',
      noteEn: supa
        ? 'Configured via Supabase Edge Function proxy'
        : 'Credentials not configured — operating in Demo Mode for international examples',
      noteFa: supa
        ? 'پیکربندی شده از طریق Supabase Edge Function'
        : 'اعتبارنامه API ثبت نشده است — نمایش داده‌های آزمایشی (Demo)',
      lastCheckedUtc: now
    },
    {
      id: 'faa',
      name: 'FAA FNS NOTAM API (USA AFTN Bank)',
      region: 'North America + International Series A (incl. OIIX/OIIE)',
      state: supa ? 'CONNECTED' : 'NOT_CONFIGURED',
      noteEn: 'Exchanges international Series A NOTAMs globally via ICAO AFTN; configure via Supabase Edge Function',
      noteFa: 'تبادل جهانی نوتم‌های سری A از طریق شبکه AFTN آمریکا (FAA)؛ قابل اتصال از طریق Supabase',
      lastCheckedUtc: now
    },
    {
      id: 'iran_ais',
      name: 'Iran AIS / CAA (Tehran NOF OIIIYNYX)',
      region: 'Tehran FIR (OIIX) & Iran Series A + Domestic Series B',
      state: iran ? 'CONNECTED' : 'NOT_CONFIGURED',
      noteEn: iran ? 'Iran AIS adapter configured' : 'Iran NOTAM source is not currently connected.',
      noteFa: iran ? 'متصل به منبع اطلاعات هوانوردی ایران' : 'منبع نوتم ایران در حال حاضر متصل نیست.',
      lastCheckedUtc: now
    }
  ];
}

async function invokeEdgeFunction(fnName, body) {
  const { supabaseUrl, supabaseAnonKey } = getSettings();
  if (!supabaseUrl || !supabaseAnonKey) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(`${supabaseUrl.replace(/\/$/, '')}/functions/v1/${fnName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${supabaseAnonKey}`,
        apikey: supabaseAnonKey
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function callAutorouterEad(code) {
  const { autorouterToken } = getSettings();
  if (!autorouterToken) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const itemas = encodeURIComponent(JSON.stringify([code]));
    const res = await fetch(`https://api.autorouter.aero/v1.0/notam?itemas=${itemas}&offset=0&limit=100`, {
      headers: { Authorization: `Bearer ${autorouterToken}`, Accept: 'application/json' },
      signal: controller.signal
    });
    if (!res.ok) return null;
    const data = await res.json();
    const rows = Array.isArray(data?.rows) ? data.rows : [];
    const now = utcNowString();
    const isIran = code.startsWith('OI');
    const source = isIran
      ? 'EUROCONTROL EAD via Autorouter (AFTN Series A Exchange with OIIIYNYX)'
      : 'EUROCONTROL EAD via Autorouter';
    const notams = rows.map((r) => {
      const series = String(r.series || 'A');
      const num = String(r.number || '0000');
      const yr = String(r.year || '26').slice(-2);
      return {
        id: `${series}${num}/${yr}`,
        series,
        number: `${num}/${yr}`,
        qCode: r.code23 && r.code45 ? `Q${r.code23}${r.code45}` : undefined,
        fir: String(r.fir || code),
        locationIndicator: String(r.itema || code),
        trafficType: r.traffic || '-',
        purpose: r.purpose || '-',
        scope: r.scope || '-',
        lowerLimit: r.lower !== undefined ? String(r.lower) : '---',
        upperLimit: r.upper !== undefined ? String(r.upper) : '---',
        effectiveStartUtc: r.startvalidity ? new Date(r.startvalidity * 1000).toISOString().replace('T', ' ').slice(0, 16) + ' UTC' : now,
        effectiveEndUtc: r.endvalidity ? new Date(r.endvalidity * 1000).toISOString().replace('T', ' ').slice(0, 16) + ' UTC' : 'PERM',
        validity: String(r.type || '').toUpperCase() === 'C' ? 'CANCELLED' : 'ACTIVE',
        severity: 'CAUTION',
        categories: ['AIRSPACE_RESTRICTION'],
        isDemoData: false,
        source,
        retrievalTimestampUtc: now,
        originalText: String(r.raw || r.iteme || '')
      };
    });
    return {
      queryTarget: code,
      title: code,
      subtitle: isIran ? 'Iran Series A via Europe AFTN (EUROCONTROL EAD)' : 'EUROCONTROL EAD',
      retrievalTimestampUtc: now,
      source,
      isDemoData: false,
      iranDisconnected: false,
      notams
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchAirportNotams(icao) {
  const upper = (icao || '').trim().toUpperCase();
  const ap = findAirport(upper);
  const now = utcNowString();

  const ead = await callAutorouterEad(upper);
  if (ead) {
    saveBriefingCache(`AIRPORT:${upper}`, ead);
    return ead;
  }

  if (ap?.isIran || upper.startsWith('OI')) {
    const remote = await invokeEdgeFunction('get-airport-notams', { icao: upper });
    if (remote && !remote.iranDisconnected) return remote;
    return {
      queryTarget: upper,
      title: ap ? `${ap.icao} — ${ap.name}` : upper,
      subtitle: ap ? `${ap.city}, ${ap.country} • FIR ${ap.fir}` : 'Iran / OIIX FIR',
      retrievalTimestampUtc: now,
      source: 'Iran AIS / AFTN Gateway (Disconnected)',
      isDemoData: false,
      iranDisconnected: true,
      notams: []
    };
  }

  const remote = await invokeEdgeFunction('get-airport-notams', { icao: upper });
  if (remote) {
    saveBriefingCache(`AIRPORT:${upper}`, remote);
    return remote;
  }

  if (!navigator.onLine) {
    const cached = getCachedBriefing(`AIRPORT:${upper}`);
    if (cached) return { ...cached, isFromOfflineCache: true };
  }

  const items = DEMO_NOTAMS.filter((n) => n.locationIndicator === upper).map((n) => ({ ...n, retrievalTimestampUtc: now }));
  const result = {
    queryTarget: upper,
    title: ap ? `${ap.icao} — ${ap.name}` : upper,
    subtitle: ap ? `${ap.city}, ${ap.country} • FIR ${ap.fir}` : 'Global ICAO Search',
    retrievalTimestampUtc: now,
    source: DEMO_SOURCE,
    isDemoData: true,
    iranDisconnected: false,
    notams: items
  };
  if (items.length) saveBriefingCache(`AIRPORT:${upper}`, result);
  return result;
}

export async function fetchFirNotams(firIcao) {
  const upper = (firIcao || '').trim().toUpperCase();
  const fir = findFir(upper);
  const now = utcNowString();

  const ead = await callAutorouterEad(upper);
  if (ead) {
    saveBriefingCache(`FIR:${upper}`, ead);
    return ead;
  }

  if (upper === 'OIIX') {
    const remote = await invokeEdgeFunction('get-fir-notams', { fir: upper });
    if (remote && !remote.iranDisconnected) return remote;
    return {
      queryTarget: upper,
      title: 'OIIX — Tehran FIR',
      subtitle: 'Iran • Middle East',
      retrievalTimestampUtc: now,
      source: 'Iran AIS / AFTN Gateway (Disconnected)',
      isDemoData: false,
      iranDisconnected: true,
      notams: []
    };
  }

  const remote = await invokeEdgeFunction('get-fir-notams', { fir: upper });
  if (remote) {
    saveBriefingCache(`FIR:${upper}`, remote);
    return remote;
  }

  const items = DEMO_NOTAMS.filter((n) => n.fir === upper).map((n) => ({ ...n, retrievalTimestampUtc: now }));
  return {
    queryTarget: upper,
    title: fir ? `${fir.icao} — ${fir.name}` : upper,
    subtitle: fir ? `${fir.country} • ${fir.region}` : 'Flight Information Region',
    retrievalTimestampUtc: now,
    source: DEMO_SOURCE,
    isDemoData: true,
    iranDisconnected: false,
    notams: items
  };
}

export async function fetchCountryNotams(countryEn) {
  const now = utcNowString();
  const isIran = countryEn.toLowerCase() === 'iran';
  if (isIran) {
    const ead = await callAutorouterEad('OIIX');
    if (ead) return ead;
    const remote = await invokeEdgeFunction('get-country-notams', { country: countryEn });
    if (remote && !remote.iranDisconnected) return remote;
    return {
      queryTarget: countryEn,
      title: 'Iran — NOTAM Overview',
      subtitle: 'Tehran FIR (OIIX) & Iranian Aerodromes',
      retrievalTimestampUtc: now,
      source: 'Iran AIS / AFTN Gateway (Disconnected)',
      isDemoData: false,
      iranDisconnected: true,
      notams: []
    };
  }
  const remote = await invokeEdgeFunction('get-country-notams', { country: countryEn });
  if (remote) return remote;

  const aps = AIRPORTS.filter((a) => a.country === countryEn);
  const items = DEMO_NOTAMS
    .filter((n) => aps.some((a) => a.icao === n.locationIndicator || a.fir === n.fir))
    .map((n) => ({ ...n, retrievalTimestampUtc: now }));
  return {
    queryTarget: countryEn,
    title: `${countryEn} — NOTAM Overview`,
    subtitle: `${aps.length} cataloged aerodromes`,
    retrievalTimestampUtc: now,
    source: DEMO_SOURCE,
    isDemoData: true,
    iranDisconnected: false,
    notams: items
  };
}
