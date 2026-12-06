import { AIRPORTS, FIRS } from './airports-db.js';

let leafletMap = null;

const REGION_PRESETS = {
  ME_EU: { center: [36.0, 32.0], zoom: 4 },
  GLOBAL: { center: [24.0, 15.0], zoom: 2 },
  US: { center: [39.0, -96.0], zoom: 4 },
  ASIA: { center: [24.0, 112.0], zoom: 4 }
};

export function renderNotamMap(containerId, notams, onSelectNotam, preset = 'ME_EU') {
  const el = document.getElementById(containerId);
  if (!el || typeof window.L === 'undefined') return;

  if (leafletMap) {
    leafletMap.remove();
    leafletMap = null;
  }

  const vp = REGION_PRESETS[preset] || REGION_PRESETS.ME_EU;
  leafletMap = window.L.map(containerId).setView(vp.center, vp.zoom);
  window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18
  }).addTo(leafletMap);

  FIRS.forEach((fir) => {
    window.L.circle([fir.lat, fir.lon], {
      radius: 120000,
      color: '#0E6C94',
      fillColor: '#0E6C94',
      fillOpacity: 0.05,
      weight: 1,
      dashArray: '4 4'
    }).bindTooltip(`FIR ${fir.icao} — ${fir.name}`).addTo(leafletMap);
  });

  AIRPORTS.forEach((ap) => {
    window.L.circleMarker([ap.lat, ap.lon], {
      radius: 4.5,
      color: '#0E6C94',
      fillColor: '#0E6C94',
      fillOpacity: 0.85
    }).bindTooltip(`${ap.icao} — ${ap.name}`).addTo(leafletMap);
  });

  notams.forEach((n) => {
    if (typeof n.lat !== 'number' || typeof n.lon !== 'number') return;
    const isSnow = (n.categories || []).includes('SNOWTAM');
    const color = isSnow ? '#0E6C94'
      : n.severity === 'CRITICAL' ? '#B83232'
      : n.severity === 'CAUTION' ? '#C2591B'
      : n.severity === 'ADVISORY' ? '#9C6B00' : '#4A5C6A';

    const circle = window.L.circle([n.lat, n.lon], {
      radius: (n.radiusNm || 5) * 1852,
      color,
      fillColor: color,
      fillOpacity: 0.16,
      weight: 2
    }).addTo(leafletMap);

    const marker = window.L.circleMarker([n.lat, n.lon], {
      radius: 7.5,
      color,
      fillColor: color,
      fillOpacity: 0.9
    }).addTo(leafletMap);

    const popupHtml = `<div class="ltr-isolated"><strong>${n.id}</strong> (${n.locationIndicator})<br/>${n.qCode || ''}<br/><small>${n.effectiveStartUtc}</small></div>`;
    marker.bindPopup(popupHtml);
    marker.on('click', () => onSelectNotam(n));
    circle.on('click', () => onSelectNotam(n));
  });
}
