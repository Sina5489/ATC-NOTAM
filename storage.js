const KEY_FAV = 'atc_notam_favorites_v1';
const KEY_RECENT = 'atc_notam_recent_v1';
const KEY_CACHE = 'atc_notam_briefing_cache_v1';
const KEY_SETTINGS = 'atc_notam_settings_v1';

export function getSettings() {
  const defaults = {
    lang: 'en',
    showUtcSeconds: true,
    supabaseUrl: '',
    supabaseAnonKey: '',
    autorouterToken: '',
    iranEndpoint: ''
  };
  try {
    return { ...defaults, ...(JSON.parse(localStorage.getItem(KEY_SETTINGS)) || {}) };
  } catch {
    return defaults;
  }
}

export function saveSettings(next) {
  localStorage.setItem(KEY_SETTINGS, JSON.stringify(next));
}

export function getFavorites() {
  try { return JSON.parse(localStorage.getItem(KEY_FAV)) || []; } catch { return []; }
}

export function toggleFavorite(entry) {
  const list = getFavorites();
  const idx = list.findIndex((x) => x.key === entry.key);
  if (idx >= 0) list.splice(idx, 1);
  else list.unshift(entry);
  localStorage.setItem(KEY_FAV, JSON.stringify(list));
  return list;
}

export function deleteFavorite(key) {
  const list = getFavorites().filter((x) => x.key !== key);
  localStorage.setItem(KEY_FAV, JSON.stringify(list));
  return list;
}

export function getRecentSearches() {
  try { return JSON.parse(localStorage.getItem(KEY_RECENT)) || []; } catch { return []; }
}

export function addRecentSearch(entry) {
  const list = getRecentSearches().filter((x) => x.key !== entry.key);
  list.unshift({ ...entry, searchedAt: new Date().toISOString() });
  localStorage.setItem(KEY_RECENT, JSON.stringify(list.slice(0, 12)));
}

export function saveBriefingCache(cacheKey, payload) {
  try {
    const map = JSON.parse(localStorage.getItem(KEY_CACHE)) || {};
    map[cacheKey] = { ...payload, cachedAt: new Date().toISOString() };
    localStorage.setItem(KEY_CACHE, JSON.stringify(map));
  } catch { /* ignore quota */ }
}

export function getRecentBriefings() {
  try {
    const map = JSON.parse(localStorage.getItem(KEY_CACHE)) || {};
    return Object.entries(map).map(([k, v]) => ({ key: k, ...v })).slice(0, 10);
  } catch { return []; }
}

export function getCachedBriefing(cacheKey) {
  try {
    const map = JSON.parse(localStorage.getItem(KEY_CACHE)) || {};
    return map[cacheKey] || null;
  } catch { return null; }
}

export function clearAllCache() {
  localStorage.removeItem(KEY_RECENT);
  localStorage.removeItem(KEY_CACHE);
}
