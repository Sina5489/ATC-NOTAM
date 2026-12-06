export const DEMO_NOTAMS = []; // Never fabricate operational NOTAMs.
export function utcNowString(){return new Date().toISOString().replace('T',' ').slice(0,19)+' UTC';}

const API_BASE_URL = 'https://atc-notam-api-production.up.railway.app';

export function getProviderStatuses(){return [
  {name:'Railway NOTAM API',region:'Global',state:'CONFIGURED',noteEn:'The PWA is connected to the Railway backend. Live NOTAM provider authorization is still pending.',noteFa:'اتصال PWA به بک‌اند Railway برقرار شده است؛ دسترسی سرویس‌دهنده داده زنده هنوز پیکربندی نشده است.'},
  {name:'Iran Official AIS',region:'Iran / Tehran FIR',state:'NOT_CONFIGURED',noteEn:'No official Iran AIS endpoint or credentials are configured.',noteFa:'نشانی یا دسترسی رسمی AIS ایران هنوز پیکربندی نشده است.'},
  {name:'EUROCONTROL / FAA / iBonav',region:'International feeds',state:'NOT_CONFIGURED',noteEn:'Provider credentials must be stored as Railway server-side variables, never in browser settings.',noteFa:'اعتبارنامه سرویس‌دهنده باید فقط در متغیرهای محرمانه Railway نگهداری شود، نه در مرورگر.'}
];}

async function request(path,body){
  try{
    const res=await fetch(API_BASE_URL+path,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body)
    });
    const data=await res.json().catch(()=>null);
    if(!res.ok)return {ok:false,reason:'API_ERROR',status:res.status,data};
    return {ok:true,data};
  }catch(e){return {ok:false,reason:'NETWORK_ERROR',error:String(e)};}
}

function normalize(result,target,type){
  const now=utcNowString();
  const d=result.data||{};
  if(!result.ok){
    return {
      queryTarget:target,title:type+' '+target,
      subtitle:d.noticeMessageEn||'Unable to retrieve live NOTAM data from the Railway backend.',
      noticeMessageFa:d.noticeMessageFa||'دریافت اطلاعات زنده NOTAM در حال حاضر امکان‌پذیر نیست.',
      retrievalTimestampUtc:d.retrievalTimestampUtc||now,
      source:d.source||'Railway NOTAM API',notams:Array.isArray(d.notams)?d.notams:[],
      isDemoData:false,
      iranDisconnected:(type==='AIRPORT'&&/^O[I]/.test(target))||(type==='FIR'&&target==='OIIX'),
      error:d.error||result.reason||'API_ERROR'
    };
  }
  return {
    queryTarget:target,title:d.title||type+' '+target,
    subtitle:d.subtitle||'Live provider response',
    retrievalTimestampUtc:d.retrievalTimestampUtc||now,
    source:d.source||'Configured provider',
    notams:Array.isArray(d.notams)?d.notams:[],
    isDemoData:d.isDemoData===true,
    iranDisconnected:!!d.iranDisconnected,error:d.error||null
  };
}

export async function fetchAirportNotams(icao){
  const q=String(icao||'').trim().toUpperCase();
  return normalize(await request('/api/notams/airport',{icao:q}),q,'AIRPORT');
}
export async function fetchFirNotams(fir){
  const q=String(fir||'').trim().toUpperCase();
  return normalize(await request('/api/notams/fir',{fir:q}),q,'FIR');
}
export async function fetchCountryNotams(country){
  const q=String(country||'').trim();
  return normalize(await request('/api/notams/country',{country:q}),q,'COUNTRY');
}
