import { STRINGS } from './js/i18n.js';
import { AIRPORTS, FIRS, findAirport, listCountries, searchAirports, searchFirs } from './js/airports-db.js';
import { NOTAM_CATEGORIES, interpretNotam } from './js/notam-parser.js';
import {
  DEMO_NOTAMS,
  fetchAirportNotams,
  fetchCountryNotams,
  fetchFirNotams,
  getProviderStatuses,
  utcNowString
} from './js/api-client.js';
import {
  addRecentSearch,
  clearAllCache,
  deleteFavorite,
  getFavorites,
  getRecentBriefings,
  getRecentSearches,
  getSettings,
  saveSettings,
  toggleFavorite
} from './js/storage.js';
import { renderNotamMap } from './js/map.js';

const CARD_CLASSES = ['card-purple', 'card-cream', 'card-green', 'card-turquoise'];
function cardClassAt(index) {
  return CARD_CLASSES[((index % 4) + 4) % 4];
}

const state = {
  page: 'home',
  lang: getSettings().lang || 'en',
  homeQuery: '',
  airportQuery: 'OMDB',
  airportResult: null,
  firQuery: 'OMAE',
  firResult: null,
  selectedCountry: 'United Arab Emirates',
  countryQuery: '',
  countryResult: null,
  selectedCategories: new Set(),
  selectedValidities: new Set(['ACTIVE', 'FUTURE']),
  filtersExpanded: false,
  routeDep: 'OIIE',
  routeDest: 'OMDB',
  routeAlt: 'OMAA',
  routeFirs: 'OIIX, OMAE',
  routePlannedDep: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
  routeResult: null,
  mapRegionPreset: 'ME_EU',
  selectedMapNotam: null
};

let deferredInstallPrompt = null;

function t() {
  return STRINGS[state.lang] || STRINGS.en;
}

function applyLanguageDirection() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'fa' ? 'rtl' : 'ltr';
  document.getElementById('app-subtitle').textContent = t().subtitle;
  document.getElementById('demo-banner').textContent = t().demoBanner;
  document.getElementById('disclaimer-box').textContent = t().disclaimer;

  Object.entries(t().nav).forEach(([key, label]) => {
    const btn = document.getElementById(`nav-${key}`);
    if (btn) btn.textContent = label;
  });
}

function updateUtcClock() {
  const now = new Date();
  const s = getSettings();
  const timeEl = document.getElementById('utc-time');
  const dateEl = document.getElementById('utc-date');
  const timeStr = s.showUtcSeconds !== false ? now.toISOString().slice(11, 19) : now.toISOString().slice(11, 16);
  if (timeEl) timeEl.textContent = `${timeStr} UTC`;
  if (dateEl) dateEl.textContent = now.toUTCString().slice(0, 16).toUpperCase();
}

function renderNotamCardHtml(n, cardIndex = 0) {
  const interp = interpretNotam(n);
  const what = state.lang === 'fa' ? interp.whatFa : interp.whatEn;
  const where = state.lang === 'fa' ? interp.whereFa : interp.whereEn;
  const fac = state.lang === 'fa' ? interp.facilityFa : interp.facilityEn;
  const impact = state.lang === 'fa' ? interp.impactFa : interp.impactEn;

  const snowBlock = n.snowtam ? `
    <div class="snowtam-box ltr-isolated">
      <strong>${t().labels.snowtamDetails}</strong><br/>
      RWY: ${n.snowtam.runwayId} | RWYCC: ${n.snowtam.rwycc || 'Not Reported'}<br/>
      Condition: ${n.snowtam.conditionDescription}<br/>
      Contaminant: ${n.snowtam.contaminantType || 'NR'} | Coverage: ${n.snowtam.coveragePercent || 'NR'} | Depth: ${n.snowtam.depthMm || 'NR'}<br/>
      Braking: ${n.snowtam.brakingAction || 'NR'}
    </div>` : '';

  const ashBlock = n.ashtam ? `
    <div class="ashtam-box ltr-isolated">
      <strong>${t().labels.ashtamDetails}</strong><br/>
      Volcano: ${n.ashtam.volcanoName} | Alert: ${n.ashtam.alertLevel}<br/>
      Affected FIR: ${n.ashtam.affectedFir} | Levels: ${n.ashtam.flightLevels}<br/>
      Ash Cloud: ${n.ashtam.ashCloudInfo}
    </div>` : '';

  return `
    <article class="notam-card ${cardClassAt(cardIndex)}">
      <div class="notam-header">
        <div class="notam-id-group ltr-isolated">
          <span class="sev-dot sev-${n.severity}"></span>
          <strong>${n.id}</strong>
          ${n.qCode ? `<span class="chip">${n.qCode}</span>` : ''}
        </div>
        <span class="badge badge-${n.severity}">${n.validity}</span>
      </div>
      <div class="meta-strip ltr-isolated">
        <span>LOC: <strong>${n.locationIndicator}</strong></span>
        <span>FIR: <strong>${n.fir}</strong></span>
        <span>SERIES: <strong>${n.series}/${n.number}</strong></span>
        <span>TRAFFIC: <strong>${n.trafficType || '-'}</strong></span>
        <span>PURPOSE: <strong>${n.purpose || '-'}</strong></span>
        <span>SCOPE: <strong>${n.scope || '-'}</strong></span>
        <span>LIMITS: <strong>${n.lowerLimit || '---'}-${n.upperLimit || '---'}</strong></span>
        ${n.coordinatesRaw ? `<span>COORD: <strong>${n.coordinatesRaw} / ${n.radiusNm || '-'}NM</strong></span>` : ''}
      </div>
      <div class="ltr-isolated" style="font-size:0.8rem; margin-bottom:6px;">
        <strong>${n.effectiveStartUtc}</strong> &rarr; <strong>${n.effectiveEndUtc}</strong>
        ${n.isEstimatedEnd ? '<span> (EST)</span>' : ''}
        ${n.isPermanent ? '<span> (PERM)</span>' : ''}
        ${n.schedule ? `<div style="color:var(--orange-fg);">SCHED D): ${n.schedule}</div>` : ''}
        ${n.cancelsId ? `<div style="color:var(--gray-fg);">CANCELS: ${n.cancelsId}</div>` : ''}
      </div>
      ${snowBlock}
      ${ashBlock}
      <div class="interp-box">
        <strong>${t().labels.interpretation}:</strong>
        ${interp.reliable ? `
          <div style="font-weight:600;">${what}</div>
          <div>&bull; ${where}</div>
          <div>&bull; ${fac}</div>
          <div style="font-size:0.8rem; color:var(--turquoise-dark); margin-top:4px;">&bull; ${impact}</div>
        ` : `<div>${what}</div>`}
      </div>
      <details open>
        <summary style="cursor:pointer; font-weight:600; color:var(--turquoise-dark); font-size:0.84rem; display:flex; justify-content:space-between; align-items:center;">
          <span>${t().labels.originalNotam}</span>
          <button type="button" class="btn btn-outline btn-sm copy-raw-btn" data-raw="${encodeURIComponent(n.originalText)}">${t().labels.copyRaw}</button>
        </summary>
        <pre class="raw-notam ltr-isolated">${n.originalText}</pre>
      </details>
      <div class="notam-footer">
        <span>${t().labels.source}: ${n.source}</span>
        <span class="ltr-isolated">${t().labels.retrieved}: ${n.retrievalTimestampUtc || utcNowString()}</span>
      </div>
    </article>
  `;
}

function renderFilterBox(cardIndex = 2) {
  const chips = NOTAM_CATEGORIES.map((c) => {
    const active = state.selectedCategories.has(c.id) ? 'active' : '';
    return `<button class="chip ${active}" data-cat="${c.id}">${state.lang === 'fa' ? c.fa : c.en}</button>`;
  }).join('');
  const vals = ['ACTIVE', 'FUTURE', 'CANCELLED', 'EXPIRED'].map((v) => {
    const active = state.selectedValidities.has(v) ? 'active' : '';
    return `<button class="chip ${active}" data-val="${v}">${v}</button>`;
  }).join('');

  return `
    <div class="card ${cardClassAt(cardIndex)}">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h3 style="margin:0;">${t().labels.filters} ${state.selectedCategories.size ? `(${state.selectedCategories.size})` : ''}</h3>
        <div style="display:flex; gap:6px;">
          ${(state.selectedCategories.size || state.selectedValidities.size !== 2 || !state.selectedValidities.has('ACTIVE') || !state.selectedValidities.has('FUTURE')) ? `<button id="clear-filters-btn" class="btn btn-outline btn-sm">${t().labels.clearFilters}</button>` : ''}
          <button id="toggle-filters-btn" class="btn btn-outline btn-sm">${state.filtersExpanded ? '&#9650;' : '&#9660;'}</button>
        </div>
      </div>
      <div class="chip-row">${vals}</div>
      ${state.filtersExpanded ? `<div class="chip-row" style="margin-top:10px;">${chips}</div>` : ''}
    </div>
  `;
}

function renderRouteSectionHtml(title, target, items, colorClass, cardIndex) {
  const list = Array.isArray(items) ? items : [];
  const heading = target ? `${title} (${target})` : title;
  return `
    <section class="route-section" aria-label="${heading}">
      <div class="route-section-header ${colorClass}">
        <h3>${heading}</h3>
        <span class="route-section-count ltr-isolated">${list.length}</span>
      </div>
      ${list.length
        ? list.map((n, i) => renderNotamCardHtml(n, i + cardIndex)).join('')
        : `<div class="route-empty ${colorClass}">${t().labels.noResults}</div>`}
    </section>
  `;
}

function filterList(items) {
  return items.filter((n) => {
    const valOk = state.selectedValidities.has(n.validity);
    const catOk = state.selectedCategories.size === 0 || (n.categories || []).some((c) => state.selectedCategories.has(c));
    return valOk && catOk;
  });
}

function bindCopyHandlers() {
  document.querySelectorAll('.copy-raw-btn').forEach((btn) => {
    btn.onclick = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const raw = decodeURIComponent(btn.dataset.raw || '');
      try { await navigator.clipboard.writeText(raw); } catch { /* ignore */ }
      btn.textContent = t().labels.copied;
    };
  });
}

async function renderPage() {
  const root = document.getElementById('page-container');
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.page === state.page));
  const moreTrigger = document.getElementById('nav-more');
  if (moreTrigger) moreTrigger.classList.toggle('active', ['country','favorites','settings'].includes(state.page));

  if (state.page === 'home') {
    const favs = getFavorites();
    const recents = getRecentSearches();
    const briefings = getRecentBriefings();
    const activeDemo = DEMO_NOTAMS.filter((x) => x.validity === 'ACTIVE');
    const crit = activeDemo.filter((x) => x.severity === 'CRITICAL').length;
    const caut = activeDemo.filter((x) => x.severity === 'CAUTION').length;
    const adv = activeDemo.filter((x) => x.severity === 'ADVISORY').length;
    const snowAsh = activeDemo.filter((x) => (x.categories || []).some((c) => c === 'SNOWTAM' || c === 'ASHTAM')).length;
    // APK-matching reference figures are explicitly demo-only; never represent them as live NOTAMs.
    const demoSummary = activeDemo.length === 0;
    const warningCounts = demoSummary ? { crit: 4, caut: 7, adv: 1, snowAsh: 2 } : { crit, caut, adv, snowAsh };

    const apSuggestions = state.homeQuery.trim() ? searchAirports(state.homeQuery).slice(0, 5) : [];
    const firSuggestions = state.homeQuery.trim() ? searchFirs(state.homeQuery).slice(0, 3) : [];

    root.innerHTML = `
      <!-- Card 1: Purple -->
      <div class="card card-purple">
        <div class="search-row home-search-row">
          <input id="home-search-input" class="input" value="${state.homeQuery}" placeholder="${t().labels.searchPlaceholder}" />
          <button id="home-search-btn" class="btn">${t().labels.fetchBtn}</button>
        </div>
        <div id="home-suggestions" class="suggest-list">
          ${apSuggestions.map((a) => `
            <button class="suggest-item quick-icao" data-icao="${a.icao}">
              <span><strong class="ltr-isolated">${a.icao} — ${a.name}</strong><br/><small>${a.city}, ${a.country} &bull; FIR ${a.fir}</small></span>
              <span>&#9992;</span>
            </button>`).join('')}
          ${firSuggestions.map((f) => `
            <button class="suggest-item quick-fir" data-fir="${f.icao}">
              <span><strong class="ltr-isolated">FIR ${f.icao} — ${f.name}</strong><br/><small>${f.country}</small></span>
              <span>&#128225;</span>
            </button>`).join('')}
        </div>
        <div style="font-size:0.78rem; color:var(--slate-text); margin-top:8px;">${t().labels.quickLookup}</div>
        <div class="chip-row">
          ${['OIIE', 'OIII', 'OISS', 'OIMM', 'OMDB', 'OMAA', 'EGLL', 'KJFK', 'EDDF', 'LFPG', 'WSSS', 'RJTT'].map((c) => `<button class="chip quick-icao" data-icao="${c}">${c}</button>`).join('')}
        </div>
      </div>

      <!-- Card 2: Cream -->
      <div class="card card-cream">
        <div class="home-section-heading"><h3>${t().labels.activeWarnings}</h3>${demoSummary ? '<span class="home-demo-tag">DEMO</span>' : ''} </div>
        <div class="summary-grid">
          <div class="summary-box badge-CRITICAL"><div class="summary-num">${warningCounts.crit}</div><div>${state.lang === 'fa' ? 'بحرانی' : 'Critical'}</div></div>
          <div class="summary-box badge-CAUTION"><div class="summary-num">${warningCounts.caut}</div><div>${state.lang === 'fa' ? 'هشدار' : 'Caution'}</div></div>
          <div class="summary-box badge-ADVISORY"><div class="summary-num">${warningCounts.adv}</div><div>${state.lang === 'fa' ? 'آگاهی' : 'Advisory'}</div></div>
          <div class="summary-box card-turquoise"><div class="summary-num">${warningCounts.snowAsh}</div><div>SNOW/ASH</div></div>
        </div>
      </div>

      <!-- Card 3: Gentle Green -->
      <div class="card card-green">
        <h3>${t().labels.quickAccess}</h3>
        <div class="home-access-grid">
          ${['airport', 'fir', 'country', 'route', 'map', 'favorites', 'settings'].map((p) => `<button class="home-access-btn quick-nav" data-page="${p}"><span class="home-access-icon" aria-hidden="true"></span>${t().nav[p]}</button>`).join('')}
        </div>
      </div>

      <!-- Card 4: Turquoise Blue -->
      <div class="card card-turquoise">
        <h3>${t().labels.favorites}</h3>
        <div class="chip-row">
          ${favs.length ? favs.map((f) => `<button class="chip fav-open" data-type="${f.type}" data-title="${f.title}">${f.title}</button>`).join('') : `<span>${t().labels.noResults}</span>`}
        </div>
      </div>

      <!-- Card 5: Repeats Purple -->
      ${(recents.length || briefings.length) ? `
      <div class="card card-purple">
        <h3>${t().labels.recentSearches} &amp; ${t().labels.recentBriefings}</h3>
        <div class="chip-row">${recents.map((r) => `<button class="chip quick-icao" data-icao="${r.icao}">${r.icao}</button>`).join('')}</div>
        <div style="margin-top:8px; font-size:0.82rem;">
          ${briefings.slice(0, 4).map((b) => `<div style="padding:4px 0;"><strong>${b.title}</strong> — <span class="ltr-isolated">${b.retrievalTimestampUtc}</span></div>`).join('')}
        </div>
      </div>` : ''}
    `;

    const inp = document.getElementById('home-search-input');
    inp.oninput = (e) => {
      state.homeQuery = e.target.value;
      renderPage();
      const el = document.getElementById('home-search-input');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    };
    document.getElementById('home-search-btn').onclick = () => openAirport(state.homeQuery || 'OMDB');
    root.querySelectorAll('.quick-icao').forEach((b) => b.onclick = () => openAirport(b.dataset.icao));
    root.querySelectorAll('.quick-fir').forEach((b) => b.onclick = () => openFir(b.dataset.fir));
    root.querySelectorAll('.quick-nav').forEach((b) => b.onclick = () => { state.page = b.dataset.page; renderPage(); });
    root.querySelectorAll('.fav-open').forEach((b) => b.onclick = () => {
      if (b.dataset.type === 'FIR') openFir(b.dataset.title);
      else if (b.dataset.type === 'ROUTE') { state.page = 'route'; renderPage(); }
      else openAirport(b.dataset.title);
    });
  } else if (state.page === 'airport') {
    if (!state.airportResult) state.airportResult = await fetchAirportNotams(state.airportQuery);
    const res = state.airportResult;
    const filtered = filterList(res.notams || []);
    const isFav = getFavorites().some((f) => f.key === `AIRPORT:${res.queryTarget}`);
    const ap = findAirport(res.queryTarget);
    const suggestions = state.airportQuery.trim() ? searchAirports(state.airportQuery).filter(a => a.icao !== res.queryTarget).slice(0, 5) : [];
    const suggestionHtml = (items) => items.map(a => `
      <button class="suggest-item quick-icao" data-icao="${a.icao}">
        <span><strong class="ltr-isolated">${a.icao} (${a.iata || '---'}) — ${state.lang === 'fa' ? a.nameFa : a.name}</strong><br/><small>${state.lang === 'fa' ? a.cityFa : a.city} • ${state.lang === 'fa' ? a.countryFa : a.country} • FIR ${a.fir}</small></span>
        <span>✈</span>
      </button>`).join('');
    const quickCodes = ['OIIE', 'OIII', 'OISS', 'OIMM', 'OMDB', 'OMAA', 'EGLL', 'KJFK', 'EDDF', 'LFPG', 'WSSS', 'RJTT'];

    root.innerHTML = `
      <div class="card card-purple">
        <h3>${t().nav.airport}</h3>
        <div class="search-row">
          <input id="ap-input" class="input" value="${state.airportQuery}" placeholder="${t().labels.searchPlaceholder}" autocomplete="off" />
          <button id="ap-btn" class="btn">${t().labels.fetchBtn}</button>
        </div>
        <div id="ap-suggestions" class="suggest-list">${suggestionHtml(suggestions)}</div>
        <div class="chip-row">${quickCodes.map(code => `<button class="chip quick-icao" data-icao="${code}">${code}</button>`).join('')}</div>
      </div>

      <div class="card card-cream directory-detail-card">
        <div class="directory-detail-heading">
          <div>
            <div class="ltr-isolated"><strong>${res.title}</strong></div>
            <div class="directory-subtitle">${res.subtitle}</div>
          </div>
          <button id="ap-fav" class="btn btn-outline" aria-label="Favorite airport">${isFav ? '★' : '☆'}</button>
        </div>
        ${ap ? `
          <div class="directory-meta-grid">
            <div><small>${state.lang === 'fa' ? 'کد فرودگاه' : 'ICAO / IATA'}</small><strong class="ltr-isolated">${ap.icao} / ${ap.iata || '—'}</strong></div>
            <div><small>${state.lang === 'fa' ? 'شهر / کشور' : 'City / Country'}</small><strong>${state.lang === 'fa' ? ap.cityFa + '، ' + ap.countryFa : ap.city + ', ' + ap.country}</strong></div>
            <div><small>${state.lang === 'fa' ? 'منطقه' : 'Region'}</small><strong>${ap.region}</strong></div>
            <div><small>${state.lang === 'fa' ? 'ارتفاع از سطح دریا' : 'Field Elevation'}</small><strong class="ltr-isolated">${ap.elevationFt.toLocaleString()} ft</strong></div>
            <div><small>FIR</small><strong class="ltr-isolated"><button class="chip quick-fir" data-fir="${ap.fir}">${ap.fir}</button></strong></div>
            <div><small>${state.lang === 'fa' ? 'مختصات' : 'Coordinates'}</small><strong class="ltr-isolated">${ap.lat.toFixed(4)}, ${ap.lon.toFixed(4)}</strong></div>
          </div>` : ''}
        <div class="ltr-isolated directory-retrieved">${t().labels.retrieved}: ${res.retrievalTimestampUtc} • ${res.source}</div>
      </div>

      ${res.iranDisconnected ? `<div class="banner banner-iran">${t().iranNotConnected}</div>` : ''}
      ${renderFilterBox(2)}
      <div>${filtered.length ? filtered.map((n, i) => renderNotamCardHtml(n, i + 3)).join('') : (!res.iranDisconnected ? `<div class="card card-turquoise">${t().labels.noResults}</div>` : '')}</div>
    `;

    const apInput = document.getElementById('ap-input');
    apInput.oninput = (e) => {
      state.airportQuery = e.target.value;
      const box = document.getElementById('ap-suggestions');
      const matches = state.airportQuery.trim() ? searchAirports(state.airportQuery).filter(a => a.icao !== res.queryTarget).slice(0, 5) : [];
      box.innerHTML = suggestionHtml(matches);
      box.querySelectorAll('.quick-icao').forEach(b => b.onclick = () => openAirport(b.dataset.icao));
    };
    document.getElementById('ap-btn').onclick = () => openAirport(apInput.value);
    document.getElementById('ap-fav').onclick = () => { toggleFavorite({ key: `AIRPORT:${res.queryTarget}`, type: 'AIRPORT', title: res.queryTarget }); renderPage(); };
    root.querySelectorAll('.quick-icao').forEach(b => b.onclick = () => openAirport(b.dataset.icao));
    root.querySelectorAll('.quick-fir').forEach(b => b.onclick = () => openFir(b.dataset.fir));
    bindFilterHandlers();
    bindCopyHandlers();
  } else if (state.page === 'fir') {
    if (!state.firResult) state.firResult = await fetchFirNotams(state.firQuery);
    const res = state.firResult;
    const filtered = filterList(res.notams || []);
    const isFav = getFavorites().some((f) => f.key === `FIR:${res.queryTarget}`);
    const fir = FIRS.find(x => x.icao === res.queryTarget);
    const relatedAirports = fir ? AIRPORTS.filter(a => a.fir === fir.icao) : [];
    const suggestionHtml = (items) => items.map(x => `
      <button class="suggest-item quick-fir" data-fir="${x.icao}">
        <span><strong class="ltr-isolated">${x.icao} — ${state.lang === 'fa' ? x.nameFa : x.name}</strong><br/><small>${state.lang === 'fa' ? x.countryFa : x.country} • ${x.region}</small></span>
        <span>◉</span>
      </button>`).join('');
    const suggestions = state.firQuery.trim() ? searchFirs(state.firQuery).filter(x => x.icao !== res.queryTarget).slice(0, 5) : [];

    root.innerHTML = `
      <div class="card card-purple">
        <h3>${t().nav.fir}</h3>
        <div class="search-row">
          <input id="fir-input" class="input" value="${state.firQuery}" placeholder="OIIX, ORBB, OMAE, LTAA, EDGG..." autocomplete="off" />
          <button id="fir-btn" class="btn">${t().labels.fetchBtn}</button>
        </div>
        <div id="fir-suggestions" class="suggest-list">${suggestionHtml(suggestions)}</div>
        <div class="chip-row">${FIRS.map(x => `<button class="chip quick-fir" data-fir="${x.icao}">${x.icao}</button>`).join('')}</div>
      </div>

      <div class="card card-cream directory-detail-card">
        <div class="directory-detail-heading">
          <div>
            <strong class="ltr-isolated">${res.title}</strong>
            <div class="directory-subtitle">${res.subtitle}</div>
          </div>
          <button id="fir-fav" class="btn btn-outline" aria-label="Favorite FIR">${isFav ? '★' : '☆'}</button>
        </div>
        ${fir ? `
          <div class="directory-meta-grid">
            <div><small>FIR</small><strong class="ltr-isolated">${fir.icao}</strong></div>
            <div><small>${state.lang === 'fa' ? 'کشور' : 'Country'}</small><strong>${state.lang === 'fa' ? fir.countryFa : fir.country}</strong></div>
            <div><small>${state.lang === 'fa' ? 'منطقه' : 'Region'}</small><strong>${fir.region}</strong></div>
            <div><small>${state.lang === 'fa' ? 'فرودگاه‌های مرتبط' : 'Catalog Airports'}</small><strong>${relatedAirports.length}</strong></div>
            <div><small>${state.lang === 'fa' ? 'مختصات مرجع' : 'Reference Coordinates'}</small><strong class="ltr-isolated">${fir.lat.toFixed(4)}, ${fir.lon.toFixed(4)}</strong></div>
          </div>
          ${relatedAirports.length ? `<div class="directory-related"><small>${state.lang === 'fa' ? 'فرودگاه‌های این FIR' : 'Airports in this FIR'}</small><div class="chip-row">${relatedAirports.map(a => `<button class="chip quick-icao" data-icao="${a.icao}">${a.icao} • ${a.iata}</button>`).join('')}</div></div>` : ''}
        ` : ''}
        <div class="ltr-isolated directory-retrieved">${t().labels.retrieved}: ${res.retrievalTimestampUtc}</div>
      </div>

      ${res.iranDisconnected ? `<div class="banner banner-iran">${t().iranNotConnected}</div>` : ''}
      ${renderFilterBox(2)}
      <div>${filtered.length ? filtered.map((n, i) => renderNotamCardHtml(n, i + 3)).join('') : (!res.iranDisconnected ? `<div class="card card-turquoise">${t().labels.noResults}</div>` : '')}</div>
    `;

    const firInput = document.getElementById('fir-input');
    firInput.oninput = (e) => {
      state.firQuery = e.target.value;
      const box = document.getElementById('fir-suggestions');
      const matches = state.firQuery.trim() ? searchFirs(state.firQuery).filter(x => x.icao !== res.queryTarget).slice(0, 5) : [];
      box.innerHTML = suggestionHtml(matches);
      box.querySelectorAll('.quick-fir').forEach(b => b.onclick = () => openFir(b.dataset.fir));
    };
    document.getElementById('fir-btn').onclick = () => openFir(firInput.value);
    document.getElementById('fir-fav').onclick = () => { toggleFavorite({ key: `FIR:${res.queryTarget}`, type: 'FIR', title: res.queryTarget }); renderPage(); };
    root.querySelectorAll('.quick-fir').forEach(b => b.onclick = () => openFir(b.dataset.fir));
    root.querySelectorAll('.quick-icao').forEach(b => b.onclick = () => openAirport(b.dataset.icao));
    bindFilterHandlers();
    bindCopyHandlers();
  } else if (state.page === 'country') {
    const countries = listCountries();
    if (!state.countryResult || state.countryResult.queryTarget !== state.selectedCountry) state.countryResult = await fetchCountryNotams(state.selectedCountry);
    const res = state.countryResult;
    const aps = AIRPORTS.filter(a => a.country === state.selectedCountry);
    const firs = FIRS.filter(f => f.country === state.selectedCountry);
    const matches = countries.filter(x => [x.en,x.fa,x.code].some(v => String(v || '').toLowerCase().includes(state.countryQuery.trim().toLowerCase())));
    const notams = filterList(res.notams || []);
    const selected = countries.find(x => x.en === state.selectedCountry);
    root.innerHTML = `
      <div class="card card-purple country-search-card"><h3>${t().nav.country}</h3>
        <div class="search-row"><input id="country-search" class="input" value="${state.countryQuery}" placeholder="${state.lang === 'fa' ? 'جست‌وجوی کشور یا کد کشور...' : 'Search country or code...'}" autocomplete="off"/><span class="country-count ltr-isolated">${countries.length}</span></div>
        <div id="country-options" class="country-options">${matches.map(x => `<button class="country-option ${x.en === state.selectedCountry ? 'active' : ''} country-chip" data-country="${x.en}"><span>${state.lang === 'fa' ? x.fa : x.en}</span><small>${x.code || ''}</small></button>`).join('') || `<div class="country-no-match">${state.lang === 'fa' ? 'کشوری پیدا نشد' : 'No matching country'}</div>`}</div>
      </div>
      <div class="card card-cream directory-detail-card"><div class="directory-detail-heading"><div><strong>${selected ? (state.lang === 'fa' ? selected.fa : selected.en) : state.selectedCountry}</strong><div class="directory-subtitle">${state.lang === 'fa' ? 'نمای کلی اطلاعات هوانوردی کشور' : 'Country aeronautical information overview'}</div></div><span class="country-code-badge">${selected?.code || ''}</span></div>
        <div class="country-stat-grid"><div><strong>${aps.length}</strong><small>${state.lang === 'fa' ? 'فرودگاه‌های کاتالوگ' : 'Catalog airports'}</small></div><div><strong>${firs.length}</strong><small>FIR</small></div><div><strong>${(res.notams || []).length}</strong><small>NOTAM</small></div><div><strong>${notams.length}</strong><small>${state.lang === 'fa' ? 'پس از فیلتر' : 'After filters'}</small></div></div>
        ${firs.length ? `<div class="directory-related"><small>${state.lang === 'fa' ? 'مناطق اطلاعات پرواز' : 'Flight Information Regions'}</small><div class="chip-row">${firs.map(f => `<button class="chip quick-fir" data-fir="${f.icao}">${f.icao} · ${state.lang === 'fa' ? f.nameFa : f.name}</button>`).join('')}</div></div>` : ''}
        ${aps.length ? `<div class="directory-related"><small>${state.lang === 'fa' ? 'فرودگاه‌های ثبت‌شده' : 'Catalog airports'}</small><div class="chip-row">${aps.map(ap => `<button class="chip quick-icao" data-icao="${ap.icao}">${ap.icao} · ${state.lang === 'fa' ? ap.cityFa : ap.city}</button>`).join('')}</div></div>` : ''}
      </div>
      ${res.iranDisconnected ? `<div class="banner banner-iran">${t().iranNotConnected}</div>` : ''}${renderFilterBox(2)}
      <div class="country-notam-heading"><strong>${state.lang === 'fa' ? 'اطلاعیه‌های هوانوردی کشور' : 'Country NOTAM bulletin'}</strong><span>${notams.length}</span></div>
      <div>${notams.length ? notams.map((n,i) => renderNotamCardHtml(n,i+3)).join('') : (!res.iranDisconnected ? `<div class="card card-turquoise">${t().labels.noResults}</div>` : '')}</div>`;
    const bindCountries = () => root.querySelectorAll('.country-chip').forEach(b => b.onclick = async () => { state.selectedCountry=b.dataset.country; state.countryResult=await fetchCountryNotams(state.selectedCountry); state.selectedCategories.clear(); state.selectedValidities=new Set(['ACTIVE','FUTURE']); renderPage(); });
    document.getElementById('country-search').oninput = e => { state.countryQuery=e.target.value; const q=state.countryQuery.trim().toLowerCase(); const found=countries.filter(x=>[x.en,x.fa,x.code].some(v=>String(v||'').toLowerCase().includes(q))); document.getElementById('country-options').innerHTML=found.map(x=>`<button class="country-option ${x.en===state.selectedCountry?'active':''} country-chip" data-country="${x.en}"><span>${state.lang==='fa'?x.fa:x.en}</span><small>${x.code||''}</small></button>`).join('') || `<div class="country-no-match">${state.lang==='fa'?'کشوری پیدا نشد':'No matching country'}</div>`; bindCountries(); };
    bindCountries(); root.querySelectorAll('.quick-icao').forEach(b=>b.onclick=()=>openAirport(b.dataset.icao)); root.querySelectorAll('.quick-fir').forEach(b=>b.onclick=()=>openFir(b.dataset.fir)); bindFilterHandlers(); bindCopyHandlers();  } else if (state.page === 'route') {
    const rb = state.routeResult;
    root.innerHTML = `
      <div class="card card-purple">
        <h3>${t().nav.route}</h3>
        <div class="form-grid">
          <div class="route-field"><label class="field-label">${t().labels.departure}</label><input id="r-dep" class="input" value="${state.routeDep}" placeholder="ICAO (e.g. OIIE)" autocomplete="off"/><div id="r-dep-options" class="route-suggestions"></div></div>
          <div class="route-field"><label class="field-label">${t().labels.destination}</label><input id="r-dest" class="input" value="${state.routeDest}" placeholder="ICAO (e.g. OISS)" autocomplete="off"/><div id="r-dest-options" class="route-suggestions"></div></div>
          <div class="route-field"><label class="field-label">${t().labels.alternate}</label><input id="r-alt" class="input" value="${state.routeAlt}" placeholder="Optional ICAO" autocomplete="off"/><div id="r-alt-options" class="route-suggestions"></div></div>
          <div class="route-field"><label class="field-label">${t().labels.firs}</label><input id="r-firs" class="input" value="${state.routeFirs}" placeholder="OIIX, OMAE, ORBB..." autocomplete="off"/><div id="r-fir-options" class="route-suggestions"></div></div>
        </div>
        <div style="margin-bottom:10px;">
          <label class="field-label">${t().labels.plannedDep}</label>
          <input id="r-planned" class="input" style="width:100%;" value="${state.routePlannedDep}" />
        </div>
        <div class="search-row">
          <button id="r-gen" class="btn">${t().labels.generateBriefing}</button>
          <button id="r-save" class="btn btn-outline">${t().labels.saveRoute}</button>
        </div>
      </div>
      ${rb ? `
        <div class="banner banner-iran">
          <strong>${t().labels.incompleteCoverage}:</strong>
          <div class="ltr-isolated" style="margin:4px 0;">${state.routeDep} &rarr; ${state.routeDest}${state.routeAlt ? ` (ALT: ${state.routeAlt})` : ''} &bull; FIRs: ${state.routeFirs}</div>
          ${rb.warnings.map((w) => `<div>&bull; ${w}</div>`).join('')}
        </div>
        ${renderRouteSectionHtml('1. ' + t().labels.departure, rb.dep.queryTarget, rb.dep.notams, 'card-cream', 1)}
        ${renderRouteSectionHtml('2. ' + t().labels.firs, state.routeFirs || '-', rb.enroute, 'card-green', 2)}
        ${renderRouteSectionHtml('3. ' + t().labels.destination, rb.dest.queryTarget, rb.dest.notams, 'card-turquoise', 3)}
        ${renderRouteSectionHtml('4. ' + t().labels.alternate, rb.alt ? rb.alt.queryTarget : '-', rb.alt ? rb.alt.notams : [], 'card-purple', 0)}
      ` : ''}
    `;
    const bindAirportSuggest = (inputId, boxId) => {
      const input = document.getElementById(inputId);
      const box = document.getElementById(boxId);
      input.oninput = () => {
        const q = input.value.trim();
        const matches = q ? searchAirports(q).slice(0, 6) : [];
        box.innerHTML = matches.map(a => `<button type="button" class="route-suggestion" data-code="${a.icao}"><strong class="ltr-isolated">${a.icao} / ${a.iata}</strong><span>${state.lang === 'fa' ? a.cityFa + '، ' + a.countryFa : a.city + ', ' + a.country}</span></button>`).join('');
        box.querySelectorAll('button').forEach(b => b.onclick = () => { input.value = b.dataset.code; box.innerHTML = ''; });
      };
      input.onblur = () => setTimeout(() => { box.innerHTML = ''; }, 180);
    };
    bindAirportSuggest('r-dep', 'r-dep-options');
    bindAirportSuggest('r-dest', 'r-dest-options');
    bindAirportSuggest('r-alt', 'r-alt-options');
    const firInput = document.getElementById('r-firs');
    const firBox = document.getElementById('r-fir-options');
    firInput.oninput = () => {
      const q = firInput.value.split(/[,,\s]+/).pop().trim();
      const matches = q ? searchFirs(q).slice(0, 6) : [];
      firBox.innerHTML = matches.map(f => `<button type="button" class="route-suggestion" data-code="${f.icao}"><strong class="ltr-isolated">${f.icao}</strong><span>${state.lang === 'fa' ? f.nameFa : f.name}</span></button>`).join('');
      firBox.querySelectorAll('button').forEach(b => b.onclick = () => {
        const parts = firInput.value.split(',').map(x => x.trim()).filter(Boolean);
        parts.pop(); parts.push(b.dataset.code); firInput.value = [...new Set(parts)].join(', '); firBox.innerHTML = '';
      });
    };
    firInput.onblur = () => setTimeout(() => { firBox.innerHTML = ''; }, 180);
    document.getElementById('r-gen').onclick = async () => {
      state.routeDep = document.getElementById('r-dep').value.trim().toUpperCase();
      state.routeDest = document.getElementById('r-dest').value.trim().toUpperCase();
      state.routeAlt = document.getElementById('r-alt').value.trim().toUpperCase();
      state.routeFirs = document.getElementById('r-firs').value.trim().toUpperCase();
      state.routePlannedDep = document.getElementById('r-planned').value.trim();
      if (!/^[A-Z]{4}$/.test(state.routeDep) || !/^[A-Z]{4}$/.test(state.routeDest) || (state.routeAlt && !/^[A-Z]{4}$/.test(state.routeAlt))) { alert(state.lang === 'fa' ? 'کد فرودگاه مبدأ، مقصد و جایگزین باید چهارحرفی ICAO باشد.' : 'Departure, destination and alternate must use four-letter ICAO codes.'); return; }
      const dep = await fetchAirportNotams(state.routeDep);
      const dest = await fetchAirportNotams(state.routeDest);
      const alt = state.routeAlt ? await fetchAirportNotams(state.routeAlt) : null;
      const firList = state.routeFirs.split(/[,\s]+/).filter(Boolean);
      if (firList.some(f => !/^[A-Z]{4}$/.test(f))) { alert(state.lang === 'fa' ? 'کد هر FIR باید چهارحرفی باشد.' : 'Each FIR must be a four-letter code.'); return; }
      const enroute = [];
      const warnings = [];
      if (dep.iranDisconnected) warnings.push(`Departure ${state.routeDep}: ${t().iranNotConnected}`);
      if (dest.iranDisconnected) warnings.push(`Destination ${state.routeDest}: ${t().iranNotConnected}`);
      for (const f of firList) {
        const fr = await fetchFirNotams(f);
        if (fr.iranDisconnected) warnings.push(`FIR ${f}: ${t().iranNotConnected}`);
        enroute.push(...(fr.notams || []));
      }
      warnings.push('Demo Mode records do not represent complete live global AIS coverage.');
      state.routeResult = { dep, dest, alt, enroute, warnings };
      renderPage();
    };
    document.getElementById('r-save').onclick = () => {
      const dep = document.getElementById('r-dep').value.trim().toUpperCase();
      const dest = document.getElementById('r-dest').value.trim().toUpperCase();
      toggleFavorite({ key: `ROUTE:${dep}-${dest}`, type: 'ROUTE', title: `${dep} -> ${dest}`, subtitle: `ALT: ${document.getElementById('r-alt').value.trim().toUpperCase() || 'None'}` });
      renderPage();
    };
    bindCopyHandlers();
  } else if (state.page === 'map') {
    const geoNotams = DEMO_NOTAMS.filter((n) => typeof n.lat === 'number' && typeof n.lon === 'number');
    root.innerHTML = `
      <div class="card card-purple">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
          <h3 style="margin:0;">${t().nav.map}</h3>
          <div style="display:flex; gap:6px;">
            ${[['ME_EU', 'ME / EU'], ['GLOBAL', 'Global'], ['US', 'US'], ['ASIA', 'Asia']].map(([k, lbl]) => `<button class="chip map-preset ${state.mapRegionPreset === k ? 'active' : ''}" data-preset="${k}">${lbl}</button>`).join('')}
          </div>
        </div>
        <div class="legend-row">
          <span class="legend-item"><span class="sev-dot sev-CRITICAL"></span> Closure / Restricted</span>
          <span class="legend-item"><span class="sev-dot sev-CAUTION"></span> Navaid / Ash / Radar</span>
          <span class="legend-item"><span class="sev-dot sev-ADVISORY"></span> Obstacle / Bird</span>
          <span class="legend-item"><span class="sev-dot" style="background:var(--ocean-blue);"></span> SNOWTAM / Airport</span>
          <span class="legend-item"><span class="sev-dot" style="background:#55A9D5;"></span> FIR Center</span>
        </div>
        <div id="notam-map-container"></div>
      </div>
      <div id="map-selected-card">${state.selectedMapNotam ? renderNotamCardHtml(state.selectedMapNotam, 1) : ''}</div>
      <div>
        ${geoNotams.map((n, idx) => `
          <div class="card ${cardClassAt(idx + 1)} map-list-item" data-id="${n.id}" style="cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:10px;">
            <div>
              <strong class="ltr-isolated">${n.id} &bull; ${n.locationIndicator} (${n.fir})</strong>
              <div class="ltr-isolated" style="font-size:0.76rem; color:var(--slate-text);">${n.coordinatesRaw || ''}</div>
            </div>
            <div style="font-size:0.84rem; text-align:right;">${state.lang === 'fa' ? interpretNotam(n).whatFa : interpretNotam(n).whatEn}</div>
          </div>
        `).join('')}
      </div>
    `;
    renderNotamMap('notam-map-container', DEMO_NOTAMS, (n) => {
      state.selectedMapNotam = n;
      renderPage();
    }, state.mapRegionPreset);
    root.querySelectorAll('.map-preset').forEach((b) => b.onclick = () => { state.mapRegionPreset = b.dataset.preset; renderPage(); });
    root.querySelectorAll('.map-list-item').forEach((el) => el.onclick = () => {
      state.selectedMapNotam = geoNotams.find((x) => x.id === el.dataset.id) || null;
      renderPage();
    });
    bindCopyHandlers();
  } else if (state.page === 'favorites') {
    const favs = getFavorites();
    const typeLabel = (type) => ({ AIRPORT: state.lang === 'fa' ? 'فرودگاه' : 'Airport', FIR: 'FIR', ROUTE: state.lang === 'fa' ? 'مسیر' : 'Route' }[type] || type || (state.lang === 'fa' ? 'مورد ذخیره‌شده' : 'Saved item'));
    root.innerHTML = `
      <section class="card card-purple favorites-header">
        <div class="directory-detail-heading">
          <div>
            <h2 style="margin:0;">${t().nav.favorites}</h2>
            <p class="directory-subtitle" style="margin:4px 0 0;">${state.lang === 'fa' ? 'فرودگاه‌ها، مناطق پروازی و مسیرهای ذخیره‌شده برای دسترسی سریع.' : 'Your saved airports, FIRs and routes, ready for quick access.'}</p>
          </div>
          <span class="badge badge-CONFIGURED">${favs.length} ${state.lang === 'fa' ? 'ذخیره' : 'saved'}</span>
        </div>
      </section>
      ${favs.length ? favs.map((f, idx) => `
        <article class="card ${cardClassAt(idx + 1)} favorite-item">
          <div class="directory-detail-heading">
            <button class="fav-row-open favorite-open" data-key="${f.key}" data-type="${f.type}" data-title="${f.title}" style="flex:1; text-align:start; border:0; background:transparent; color:inherit; cursor:pointer; padding:0;">
              <strong class="ltr-isolated">★ ${f.title}</strong>
              <div class="directory-subtitle">${typeLabel(f.type)}${f.subtitle ? ' • ' + f.subtitle : ''}</div>
            </button>
            <button class="btn btn-outline btn-sm fav-del" data-key="${f.key}" aria-label="${state.lang === 'fa' ? 'حذف ' + f.title + ' از علاقه‌مندی‌ها' : 'Remove ' + f.title + ' from favorites'}" title="${state.lang === 'fa' ? 'حذف از علاقه‌مندی‌ها' : 'Remove favorite'}">✕</button>
          </div>
        </article>`).join('') : `
        <div class="card card-cream favorites-empty">
          <div style="font-size:2rem; text-align:center;">☆</div>
          <h3 style="text-align:center;">${state.lang === 'fa' ? 'هنوز موردی ذخیره نشده' : 'No favorites yet'}</h3>
          <p style="text-align:center; color:var(--slate-text);">${state.lang === 'fa' ? 'در صفحه فرودگاه یا FIR روی ستاره ☆ بزنید تا مورد به این فهرست اضافه شود.' : 'Tap the ☆ button on an Airport or FIR page to add it here.'}</p>
          <div class="search-row" style="justify-content:center;"><button id="favorites-go-airport" class="btn">${state.lang === 'fa' ? 'جستجوی فرودگاه' : 'Find an airport'}</button><button id="favorites-go-fir" class="btn btn-outline">${state.lang === 'fa' ? 'جستجوی FIR' : 'Find a FIR'}</button></div>
        </div>`}
    `;
    root.querySelectorAll('.favorite-open').forEach((el) => el.onclick = () => {
      if (el.dataset.type === 'FIR') openFir(el.dataset.title);
      else if (el.dataset.type === 'ROUTE') {
        const parts = (el.dataset.title || '').split('->').map((x) => x.trim());
        if (parts.length === 2) { state.routeDep = parts[0]; state.routeDest = parts[1]; }
        state.page = 'route'; renderPage();
      } else openAirport(el.dataset.title);
    });
    root.querySelectorAll('.fav-del').forEach((b) => b.onclick = () => { deleteFavorite(b.dataset.key); renderPage(); });
    document.getElementById('favorites-go-airport')?.addEventListener('click', () => { state.page = 'airport'; state.airportResult = null; renderPage(); });
    document.getElementById('favorites-go-fir')?.addEventListener('click', () => { state.page = 'fir'; state.firResult = null; renderPage(); });
  } else if (state.page === 'settings') {
    const s = getSettings();
    const providers = getProviderStatuses();
    root.innerHTML = `
      <section class="card card-purple">
        <h2 style="margin-top:0;">${state.lang === 'fa' ? 'زبان و نمایش' : 'Language & Display'}</h2>
        <div class="search-row">
          <button id="lang-en" class="btn ${state.lang === 'en' ? '' : 'btn-outline'}" aria-pressed="${state.lang === 'en'}">English · LTR</button>
          <button id="lang-fa" class="btn ${state.lang === 'fa' ? '' : 'btn-outline'}" aria-pressed="${state.lang === 'fa'}">فارسی · RTL</button>
        </div>
        <label class="switch-row" for="utc-sec-toggle">
          <span>${t().labels.utcSeconds}</span>
          <input id="utc-sec-toggle" type="checkbox" ${s.showUtcSeconds !== false ? 'checked' : ''} style="width:20px;height:20px;" />
        </label>
      </section>
      <section class="card card-cream">
        <h2 style="margin-top:0;">${t().labels.providerStatus}</h2>
        <p class="directory-subtitle">${state.lang === 'fa' ? 'وضعیت اتصال سرویس‌ها از سمت برنامه؛ وضعیت واقعی هر منبع به پاسخ سرور وابسته است.' : 'Connection overview. Actual provider availability depends on the backend response.'}</p>
        ${providers.map((p) => `
          <div class="provider-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong>${p.name}</strong><span class="badge badge-${p.state}">${p.state.replaceAll('_',' ')}</span>
            </div>
            <div style="font-size:0.78rem;color:var(--turquoise-dark);margin:2px 0;">${p.region}</div>
            <div style="font-size:0.84rem;color:var(--slate-text);">${state.lang === 'fa' ? p.noteFa : p.noteEn}</div>
          </div>`).join('')}
      </section>
      <section class="card card-green">
        <h2 style="margin-top:0;">${t().labels.backendConfig}</h2>
        <div class="provider-card">
          <strong>${state.lang === 'fa' ? 'پیکربندی امن سمت سرور' : 'Secure server-side configuration'}</strong>
          <p style="margin:6px 0;color:var(--slate-text);font-size:.88rem;">${state.lang === 'fa' ? 'کلیدها و توکن‌های سرویس‌دهنده باید در متغیرهای محرمانه Railway تنظیم شوند. این نسخه از برنامه آن‌ها را در مرورگر ذخیره یا نمایش نمی‌دهد.' : 'Provider keys and tokens belong in Railway server-side secrets. This client intentionally does not collect or store provider credentials.'}</p>
          <div class="ltr-isolated" style="font-size:.8rem;">API: atc-notam-api-production.up.railway.app</div>
        </div>
      </section>
      <section class="card card-turquoise">
        <h2 style="margin-top:0;">${t().labels.cacheManagement}</h2>
        <p class="directory-subtitle">${state.lang === 'fa' ? 'فقط جستجوها و بریفینگ‌های اخیر از حافظه محلی پاک می‌شوند؛ علاقه‌مندی‌ها و تنظیمات باقی می‌مانند.' : 'Clears recent searches and briefings only. Favorites and preferences are kept.'}</p>
        <button id="s-clear" class="btn btn-outline">${t().labels.clearCache}</button>
        <hr style="border:none;border-top:1px solid var(--border-sky);margin:12px 0;" />
        <h3>${t().labels.about}</h3>
        <p style="font-size:.84rem;color:var(--slate-text);margin:0;">ATC NOTAM v1.0 • Global Aeronautical NOTAM Information System.<br/>Part of the ATC Aviation Weather product family.</p>
      </section>
    `;
    document.getElementById('lang-en').onclick = () => { state.lang = 'en'; saveSettings({ ...getSettings(), lang: 'en' }); applyLanguageDirection(); renderPage(); };
    document.getElementById('lang-fa').onclick = () => { state.lang = 'fa'; saveSettings({ ...getSettings(), lang: 'fa' }); applyLanguageDirection(); renderPage(); };
    document.getElementById('utc-sec-toggle').onchange = (e) => { saveSettings({ ...getSettings(), showUtcSeconds: e.target.checked }); updateUtcClock(); };
    document.getElementById('s-clear').onclick = () => {
      const message = state.lang === 'fa' ? 'تاریخچه جستجوها و بریفینگ‌های اخیر پاک شود؟' : 'Clear recent searches and briefings?';
      if (window.confirm(message)) { clearAllCache(); renderPage(); }
    };
  }
}

function bindFilterHandlers() {
  const toggleBtn = document.getElementById('toggle-filters-btn');
  if (toggleBtn) toggleBtn.onclick = () => { state.filtersExpanded = !state.filtersExpanded; renderPage(); };
  const clearBtn = document.getElementById('clear-filters-btn');
  if (clearBtn) clearBtn.onclick = () => { state.selectedCategories.clear(); state.selectedValidities = new Set(['ACTIVE', 'FUTURE']); renderPage(); };
  document.querySelectorAll('[data-cat]').forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.cat;
      if (state.selectedCategories.has(id)) state.selectedCategories.delete(id);
      else state.selectedCategories.add(id);
      renderPage();
    };
  });
  document.querySelectorAll('[data-val]').forEach((b) => {
    b.onclick = () => {
      const v = b.dataset.val;
      if (state.selectedValidities.has(v) && state.selectedValidities.size > 1) state.selectedValidities.delete(v);
      else state.selectedValidities.add(v);
      renderPage();
    };
  });
}

async function openAirport(icao) {
  state.airportQuery = (icao || '').trim().toUpperCase();
  addRecentSearch({ key: `AIRPORT:${state.airportQuery}`, icao: state.airportQuery });
  state.airportResult = await fetchAirportNotams(state.airportQuery);
  state.page = 'airport';
  renderPage();
}

async function openFir(fir) {
  state.firQuery = (fir || '').trim().toUpperCase();
  addRecentSearch({ key: `FIR:${state.firQuery}`, icao: state.firQuery });
  state.firResult = await fetchFirNotams(state.firQuery);
  state.page = 'fir';
  renderPage();
}

function registerPwaLifecycle() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        newWorker?.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            const btn = document.getElementById('update-pwa-btn');
            btn.classList.remove('hidden');
            btn.onclick = () => {
              newWorker.postMessage({ type: 'SKIP_WAITING' });
              window.location.reload();
            };
          }
        });
      });
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = document.getElementById('install-pwa-btn');
    btn.classList.remove('hidden');
    btn.onclick = async () => {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      btn.classList.add('hidden');
    };
  });
}

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.page = btn.dataset.page;
    document.getElementById('nav-more-menu')?.classList.remove('open');
    document.getElementById('nav-more')?.setAttribute('aria-expanded', 'false');
    renderPage();
  });
});
const moreTrigger = document.getElementById('nav-more');
moreTrigger?.addEventListener('click', () => {
  const menu = document.getElementById('nav-more-menu');
  const open = menu.classList.toggle('open');
  moreTrigger.setAttribute('aria-expanded', String(open));
});

applyLanguageDirection();
updateUtcClock();
setInterval(updateUtcClock, 1000);
registerPwaLifecycle();
renderPage();
