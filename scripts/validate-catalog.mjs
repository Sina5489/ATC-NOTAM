import assert from 'node:assert/strict';
import { AIRPORTS, FIRS, findAirport, searchAirports, searchFirs, listCountries } from '../js/airports-db.js';

const unique = (items, key) => {
  const values = items.map((item) => item[key]);
  assert.equal(new Set(values).size, values.length, `Duplicate ${key} values`);
};
unique(AIRPORTS, 'icao');
unique(AIRPORTS, 'iata');
unique(FIRS, 'icao');

assert.ok(AIRPORTS.length >= 50, 'Airport directory unexpectedly small');
assert.ok(FIRS.length >= 20, 'FIR directory unexpectedly small');
for (const airport of AIRPORTS) {
  assert.match(airport.icao, /^[A-Z]{4}$/);
  assert.ok(airport.name && airport.nameFa && airport.city && airport.cityFa);
  assert.ok(Number.isFinite(airport.lat) && Number.isFinite(airport.lon));
  assert.ok(airport.lat >= -90 && airport.lat <= 90);
  assert.ok(airport.lon >= -180 && airport.lon <= 180);
  assert.ok(FIRS.some((fir) => fir.icao === airport.fir), `Unknown FIR ${airport.fir} for ${airport.icao}`);
}
for (const fir of FIRS) {
  assert.match(fir.icao, /^[A-Z]{4}$/);
  assert.ok(fir.name && fir.nameFa && fir.country && fir.countryFa);
  assert.ok(Number.isFinite(fir.lat) && Number.isFinite(fir.lon));
}
assert.equal(findAirport('OIIE')?.iata, 'IKA');
assert.equal(findAirport('ika')?.icao, 'OIIE');
assert.ok(searchAirports('تهران').some((a) => a.icao === 'OIIE'));
assert.ok(searchAirports('frankfurt').some((a) => a.icao === 'EDDF'));
assert.ok(searchFirs('تهران').some((f) => f.icao === 'OIIX'));
assert.ok(searchFirs('london').some((f) => f.icao === 'EGTT'));
assert.ok(listCountries().some((c) => c.en === 'Iran' && c.fa === 'ایران'));
console.log(`Validated ${AIRPORTS.length} airports, ${FIRS.length} FIRs, search and country indexes.`);
