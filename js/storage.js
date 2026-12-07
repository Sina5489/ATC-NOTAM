const KEY = 'atc-notam-settings-v1';
const DEFAULTS = { lang: 'en', showUtcSeconds: true };
function read(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } }
function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
function sanitizeSettings(value = {}) {
  return { lang: value.lang === 'fa' ? 'fa' : 'en', showUtcSeconds: value.showUtcSeconds !== false };
}
export function getSettings() {
  const stored = read(KEY, {});
  const safe = sanitizeSettings(stored);
  // One-time cleanup of obsolete browser-side provider configuration fields.
  if (JSON.stringify(stored) !== JSON.stringify(safe)) write(KEY, safe);
  return { ...DEFAULTS, ...safe };
}
export function saveSettings(settings) {
  // Only harmless display preferences are persisted in browser storage.
  const safe = sanitizeSettings(settings);
  write(KEY, safe); return safe;
}
export function getFavorites() { return read('atc-notam-favorites-v1', []); }
export function toggleFavorite(item) { const a=getFavorites(); const i=a.findIndex(x=>x.key===item.key); if(i>=0)a.splice(i,1); else a.unshift(item); write('atc-notam-favorites-v1',a); return a; }
export function deleteFavorite(key) { write('atc-notam-favorites-v1',getFavorites().filter(x=>x.key!==key)); }
export function getRecentSearches() { return read('atc-notam-recents-v1',[]); }
export function addRecentSearch(item) { const a=getRecentSearches().filter(x=>x.key!==item.key); a.unshift(item); write('atc-notam-recents-v1',a.slice(0,12)); }
export function getRecentBriefings() { return read('atc-notam-briefings-v1',[]); }
export function saveRecentBriefing(item) { const a=getRecentBriefings(); a.unshift(item); write('atc-notam-briefings-v1',a.slice(0,10)); }
export function clearAllCache() { ['atc-notam-recents-v1','atc-notam-briefings-v1'].forEach(k=>localStorage.removeItem(k)); }
