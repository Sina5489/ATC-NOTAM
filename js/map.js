export function renderNotamMap(containerId, notams, onSelect, preset='ME_EU') {
 const el=document.getElementById(containerId); if(!el)return;
 if(!window.L){el.innerHTML='<div class="map-empty">Map library unavailable.</div>';return;}
 const centers={ME_EU:[35,35],GLOBAL:[25,10],US:[39,-98],ASIA:[25,110]};
 const map=window.L.map(el,{scrollWheelZoom:false}).setView(centers[preset]||centers.ME_EU,preset==='GLOBAL'?2:4);
 window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap contributors',maxZoom:18}).addTo(map);
 const located=(notams||[]).filter(n=>Number.isFinite(n.lat)&&Number.isFinite(n.lon));
 located.forEach(n=>window.L.circleMarker([n.lat,n.lon],{radius:7}).addTo(map).bindPopup(String(n.id||'NOTAM')).on('click',()=>onSelect(n)));
 if(!located.length){const note=document.createElement('div');note.className='map-empty';note.textContent='No geolocated live NOTAMs are available. The map will populate when a connected provider returns coordinates.';el.appendChild(note);}
 setTimeout(()=>map.invalidateSize(),100);
}
