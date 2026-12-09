import localPGs from '../data/pgData.json';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
const DUMMY_API_KEY = (import.meta.env.VITE_DUMMY_API_KEY || '').trim();
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function normalizeResponse(payload) {
  const records = Array.isArray(payload) ? payload : payload?.data ?? payload?.pgs;
  if (!Array.isArray(records)) throw new Error('The PG service returned an unexpected response.');
  return records;
}

function applyFilters(records, filters = {}) {
  const query = String(filters.location || filters.city || '').trim().toLowerCase();
  const gender = String(filters.gender || '').trim().toLowerCase();
  const ac = filters.ac || '';
  const rooms = filters.roomTypes || [];
  const amenities = filters.amenities || [];
  const budget = String(filters.budget || '').trim();
  const ranges = { 'under-10000': [0, 9999], '10000-15000': [10000, 15000], '15000-25000': [15000, 25000], 'above-25000': [25001, Infinity] };
  const range = ranges[budget];
  return records.filter((pg) => {
    const placeMatch = !query || `${pg.name} ${pg.city} ${pg.address}`.toLowerCase().includes(query);
    const genderMatch = !gender || pg.genderPreference === gender;
    const budgetMatch = !range || (pg.monthlyRent >= range[0] && pg.monthlyRent <= range[1]);
    const acMatch = !ac || pg.AC === (ac === 'ac');
    const roomMatch = !rooms.length || rooms.some((room) => pg.roomTypes.includes(room));
    const amenityMatch = !amenities.length || amenities.every((item) => pg.amenities.includes(item));
    return placeMatch && genderMatch && budgetMatch && acMatch && roomMatch && amenityMatch;
  });
}

export async function getPGs(filters = {}) {
  await delay(300);
  if (API_BASE_URL) {
    try {
      const headers = { Accept: 'application/json' };
      if (DUMMY_API_KEY) headers['x-api-key'] = DUMMY_API_KEY;
      const response = await fetch(`${API_BASE_URL}/pgs`, { headers });
      if (!response.ok) throw new Error(`PG API request failed (${response.status}).`);
      const records = normalizeResponse(await response.json());
      return { data: applyFilters(records, filters), source: 'api', warning: '' };
    } catch (error) {
      return { data: applyFilters(localPGs, filters), source: 'local', warning: `${error.message} Showing sample listings instead.` };
    }
  }
  return { data: applyFilters(localPGs, filters), source: 'local', warning: '' };
}

export async function getPGById(id) {
  const local = localPGs.find((pg) => String(pg.id) === String(id));
  if (!API_BASE_URL) return local || null;
  try {
    const headers = { Accept: 'application/json' };
    if (DUMMY_API_KEY) headers['x-api-key'] = DUMMY_API_KEY;
    const response = await fetch(`${API_BASE_URL}/pgs/${encodeURIComponent(id)}`, { headers });
    if (!response.ok) throw new Error(`PG API request failed (${response.status}).`);
    const payload = await response.json();
    return payload?.data || payload?.pg || payload;
  } catch {
    return local || null;
  }
}

export function getLocalPGs() {
  return localPGs;
}
