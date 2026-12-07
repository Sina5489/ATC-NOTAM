// Airport/FIR lookup directory aligned with the bundled Android app's airport catalog. It is for search suggestions only; it does not assert NOTAM coverage.
export const AIRPORTS = [
{icao:'OIIE',iata:'IKA',name:'Imam Khomeini International',city:'Tehran',cityFa:'تهران',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OIII',iata:'THR',name:'Mehrabad International',city:'Tehran',cityFa:'تهران',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OISS',iata:'SYZ',name:'Shiraz International',city:'Shiraz',cityFa:'شیراز',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OIMM',iata:'MHD',name:'Mashhad International',city:'Mashhad',cityFa:'مشهد',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OIKB',iata:'BND',name:'Bandar Abbas International',city:'Bandar Abbas',cityFa:'بندرعباس',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OIFM',iata:'IFN',name:'Isfahan International',city:'Isfahan',cityFa:'اصفهان',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OITT',iata:'TBZ',name:'Tabriz International',city:'Tabriz',cityFa:'تبریز',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OIAW',iata:'AWZ',name:'Ahvaz Qasem Soleimani International',city:'Ahvaz',cityFa:'اهواز',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OIBK',iata:'KIH',name:'Kish Island International',city:'Kish',cityFa:'کیش',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OIKQ',iata:'GSM',name:'Qeshm International',city:'Qeshm',cityFa:'قشم',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OIBB',iata:'BUZ',name:'Bushehr Airport',city:'Bushehr',cityFa:'بوشهر',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OIGG',iata:'RAS',name:'Rasht Sardar Jangal',city:'Rasht',cityFa:'رشت',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OIKK',iata:'KER',name:'Kerman Ayatollah Hashemi Rafsanjani',city:'Kerman',cityFa:'کرمان',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OIZH',iata:'ZAH',name:'Zahedan International',city:'Zahedan',cityFa:'زاهدان',country:'Iran',countryFa:'ایران',fir:'OIIX'},
{icao:'OMDB',iata:'DXB',name:'Dubai International',city:'Dubai',cityFa:'دبی',country:'United Arab Emirates',countryFa:'امارات متحده عربی',fir:'OMAE'},
{icao:'OMAA',iata:'AUH',name:'Zayed International',city:'Abu Dhabi',cityFa:'ابوظبی',country:'United Arab Emirates',countryFa:'امارات متحده عربی',fir:'OMAE'},
{icao:'EGLL',iata:'LHR',name:'London Heathrow',city:'London',cityFa:'لندن',country:'United Kingdom',countryFa:'بریتانیا',fir:'EGTT'},
{icao:'KJFK',iata:'JFK',name:'John F. Kennedy International',city:'New York',cityFa:'نیویورک',country:'United States',countryFa:'ایالات متحده',fir:'KZNY'},
{icao:'EDDF',iata:'FRA',name:'Frankfurt Airport',city:'Frankfurt',cityFa:'فرانکفورت',country:'Germany',countryFa:'آلمان',fir:'EDGG'},
{icao:'LFPG',iata:'CDG',name:'Charles de Gaulle',city:'Paris',cityFa:'پاریس',country:'France',countryFa:'فرانسه',fir:'LFFF'},
{icao:'WSSS',iata:'SIN',name:'Singapore Changi',city:'Singapore',cityFa:'سنگاپور',country:'Singapore',countryFa:'سنگاپور',fir:'WSJC'},
{icao:'RJTT',iata:'HND',name:'Tokyo Haneda',city:'Tokyo',cityFa:'توکیو',country:'Japan',countryFa:'ژاپن',fir:'RJJJ'}
];
export const FIRS = [
{icao:'OIIX',name:'Tehran FIR',country:'Iran',countryFa:'ایران'},
{icao:'OMAE',name:'Emirates FIR',country:'United Arab Emirates',countryFa:'امارات متحده عربی'},
{icao:'ORBB',name:'Baghdad FIR',country:'Iraq',countryFa:'عراق'},
{icao:'LTAA',name:'Ankara FIR',country:'Türkiye',countryFa:'ترکیه'},
{icao:'EDGG',name:'Langen FIR',country:'Germany',countryFa:'آلمان'},
{icao:'EGTT',name:'London FIR',country:'United Kingdom',countryFa:'بریتانیا'},
{icao:'KZNY',name:'New York FIR',country:'United States',countryFa:'ایالات متحده'},
{icao:'LFFF',name:'Paris FIR',country:'France',countryFa:'فرانسه'},
{icao:'WSJC',name:'Singapore FIR',country:'Singapore',countryFa:'سنگاپور'},
{icao:'RJJJ',name:'Fukuoka FIR',country:'Japan',countryFa:'ژاپن'}
];
export function findAirport(q){const s=String(q||'').trim().toUpperCase();return AIRPORTS.find(a=>a.icao===s||a.iata===s)||null;}
export function searchAirports(q){const s=String(q||'').trim().toLowerCase();if(!s)return [];return AIRPORTS.filter(a=>[a.icao,a.iata,a.name,a.city,a.country].some(v=>String(v||'').toLowerCase().includes(s)));}
export function searchFirs(q){const s=String(q||'').trim().toLowerCase();if(!s)return [];return FIRS.filter(f=>[f.icao,f.name,f.country].some(v=>String(v||'').toLowerCase().includes(s)));}
export function listCountries(){const m=new Map();[...AIRPORTS,...FIRS].forEach(x=>{if(x.country&&!m.has(x.country))m.set(x.country,{en:x.country,fa:x.countryFa||x.country});});return [...m.values()].sort((a,b)=>a.en.localeCompare(b.en));}
