import { getSettings } from './storage.js';
export const DEMO_NOTAMS = []; // Deliberately empty: never fabricate operational NOTAMs.
export function utcNowString(){return new Date().toISOString().replace('T',' ').slice(0,19)+' UTC';}
function config(){const s=getSettings();return {url:(s.supabaseUrl||'').replace(/\/$/,''),key:s.supabaseAnonKey||''};}
export function getProviderStatuses(){const c=config();return [
{name:'Supabase NOTAM gateway',region:'Global',state:c.url&&c.key?'NOT_CONFIGURED':'NOT_CONFIGURED',noteEn:'Backend Edge Functions and an authorized provider adapter must be deployed before live data is available.',noteFa:'برای دریافت داده زنده، توابع Edge و اتصال مجاز سرویس‌دهنده باید در بک‌اند مستقر شوند.'},
{name:'Iran Official AIS',region:'Iran / Tehran FIR',state:'NOT_CONFIGURED',noteEn:'No official Iran AIS endpoint or credentials are configured.',noteFa:'نشانی یا دسترسی رسمی AIS ایران هنوز پیکربندی نشده است.'},
{name:'EUROCONTROL / FAA / iBonav',region:'International feeds',state:'NOT_CONFIGURED',noteEn:'Provider credentials belong in server-side secrets, never in browser settings.',noteFa:'اعتبارنامه سرویس‌دهنده باید فقط در اسرار سمت سرور نگهداری شود، نه در مرورگر.'}
];}
async function request(fn,body){
 const c=config();
 if(!c.url||!c.key) return {ok:false,reason:'BACKEND_NOT_CONFIGURED',data:null};
 try{
  const res=await fetch(c.url+'/functions/v1/'+fn,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+c.key,'apikey':c.key},body:JSON.stringify(body)});
  const data=await res.json().catch(()=>null);
  if(!res.ok)return {ok:false,reason:'PROVIDER_ERROR',status:res.status,data};
  return {ok:true,data};
 }catch(e){return {ok:false,reason:'NETWORK_ERROR',error:String(e)};}
}
function normalize(result,target,type){
 const now=utcNowString();
 if(!result.ok)return {queryTarget:target,title:type+' '+target,subtitle:result.reason==='BACKEND_NOT_CONFIGURED'?'Backend is not configured.':'Unable to retrieve live NOTAM data.',retrievalTimestampUtc:now,source:'No live source',notams:[],iranDisconnected:type==='AIRPORT'&&/^O[I]/.test(target)||type==='FIR'&&target==='OIIX',error:result.reason||'NETWORK_ERROR'};
 const d=result.data||{};return {queryTarget:target,title:d.title||type+' '+target,subtitle:d.subtitle||'Live provider response',retrievalTimestampUtc:d.retrievalTimestampUtc||now,source:d.source||'Configured provider',notams:Array.isArray(d.notams)?d.notams:[],iranDisconnected:!!d.iranDisconnected,error:d.error||null};
}
export async function fetchAirportNotams(icao){const q=String(icao||'').trim().toUpperCase();return normalize(await request('get-airport-notams',{icao:q}),q,'AIRPORT');}
export async function fetchFirNotams(fir){const q=String(fir||'').trim().toUpperCase();return normalize(await request('get-fir-notams',{fir:q}),q,'FIR');}
export async function fetchCountryNotams(country){const q=String(country||'').trim();return normalize(await request('get-country-notams',{country:q}),q,'COUNTRY');}
