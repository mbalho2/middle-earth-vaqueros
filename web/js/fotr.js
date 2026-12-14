/* Fellowship of the Run 2026 - timelapse overlay for peymvn/middle-earth-interactive-map (MIT).
   Map units: 1 map km = 1 mile. Leaflet latlng = [south_m, east_m]. */
(function(){
const ROUTE={"out":[{"n":"Rivendell","p":[882.1,946.8]},{"n":null,"p":[855,985]},{"n":null,"p":[825,1030]},{"n":"Moria","p":[848.3,1080.2]},{"n":"Dimrill Dale","p":[890.5,1070.4]},{"n":null,"p":[912,1086]},{"n":"Caras Galadhon","p":[970.3,1079.4]},{"n":null,"p":[988,1092]},{"n":"Sarn Gebir","p":[1088.4,1236]},{"n":"Argonath","p":[1086,1239.2]},{"n":null,"p":[1080,1247]},{"n":null,"p":[1074.5,1255.5]},{"n":"Amon Hen","p":[1073,1253]},{"n":null,"p":[1080,1254]},{"n":null,"p":[1086,1251]},{"n":null,"p":[1093,1248]},{"n":null,"p":[1104,1243]},{"n":null,"p":[1120,1236]},{"n":null,"p":[1131,1239]},{"n":"Dead Marshes","p":[1139.8,1242]},{"n":null,"p":[1163,1262]},{"n":null,"p":[1177,1273]},{"n":null,"p":[1160,1290]},{"n":null,"p":[1153,1305]},{"n":"Henneth Annûn","p":[1141.3,1322.3]},{"n":null,"p":[1158,1340]},{"n":"Cross-roads","p":[1166.3,1363.3]},{"n":null,"p":[1174,1360]},{"n":"Cirith Ungol","p":[1187.5,1360.7]},{"n":null,"p":[1198,1350]},{"n":null,"p":[1197,1325]},{"n":null,"p":[1192,1311]},{"n":null,"p":[1206,1320]},{"n":"Mount Doom","p":[1223.2,1338.2]}],"ret":[{"n":"Mount Doom","p":[1223.2,1338.2]},{"n":null,"p":[1198,1350]},{"n":null,"p":[1174,1360]},{"n":"Minas Tirith","p":[1115.5,1380.6]},{"n":null,"p":[1040,1330]},{"n":null,"p":[950,1305]},{"n":"Dunharrow","p":[858,1296]},{"n":"Edoras","p":[864.7,1277.8]},{"n":"Helm's Deep","p":[806.4,1253.1]},{"n":"Fords of Isen","p":[802.4,1227.3]},{"n":"Isengard","p":[807,1188.7]},{"n":null,"p":[760,1150]},{"n":"Tharbad","p":[659.2,1100.3]},{"n":null,"p":[720,1085]},{"n":"Eregion","p":[782.8,1065.6]},{"n":null,"p":[855,985]},{"n":"Rivendell","p":[882.1,946.8]}],"ext":[{"n":"Rivendell","p":[882.1,946.8]},{"n":null,"p":[850,955]},{"n":"The Last Bridge","p":[757,958]},{"n":"Weathertop","p":[674.2,952.1]},{"n":null,"p":[640,950]},{"n":"Bree","p":[599.3,956]},{"n":null,"p":[560,962]},{"n":"Hobbiton","p":[519.2,956]}]};
const COLORS={"There and Back Again":"#3cb44b","Fellowship of The Kiln":"#f58231","The 2nd Breakfast Club":"#e6c200","Peaky Climbers":"#4363d8","Iron Oaks":"#a9a9a9","Fellowship of the Stone":"#911eb4","Tragic Magic":"#f032e6","WeHo OLP Slowpokes":"#e6194b","We Got the Runs":"#20c9d9"};
const ABBR={"There and Back Again":"TBA","Fellowship of The Kiln":"FK","The 2nd Breakfast Club":"2BC","Peaky Climbers":"PC","Iron Oaks":"IO","Fellowship of the Stone":"FS","Tragic Magic":"TM","WeHo OLP Slowpokes":"WS","We Got the Runs":"WR"};
const LEG=861; // miles each way
function boot(){
  const map=window.ME_MAP, D=window.FOTR_DATA;
  if(!map||!D||!window.L){return setTimeout(boot,200);}
  const ll=p=>L.latLng(p[1]*1000,p[0]*1000);
  function chaikin(pts,n){for(let k=0;k<n;k++){const o=[pts[0]];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];o.push([.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]],[.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]]);}o.push(pts[pts.length-1]);pts=o;}return pts;}
  function leg(list,targetMiles){
    const pts=chaikin(list.map(x=>x.p),3); const cum=[0];
    for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    const total=cum[cum.length-1], miles=targetMiles||total;
    const at=m=>{ if(m<=0)return pts[0]; if(m>=miles)return pts[pts.length-1]; const s=m/miles*total; let lo=0,hi=cum.length-1; while(hi-lo>1){const mid=(lo+hi)>>1; if(cum[mid]<=s)lo=mid; else hi=mid;} const f=(s-cum[lo])/((cum[hi]-cum[lo])||1); return [pts[lo][0]+f*(pts[hi][0]-pts[lo][0]),pts[lo][1]+f*(pts[hi][1]-pts[lo][1])];};
    return {pts,total,miles,at};
  }
  const out=leg(ROUTE.out,LEG), ret=leg(ROUTE.ret,LEG), ext=leg(ROUTE.ext,0);
  const MAXD=2*LEG+ext.miles;
  const posAt=d=>{ d=Math.max(0,Math.min(d,MAXD)); if(d<=LEG)return out.at(d); if(d<=2*LEG)return ret.at(d-LEG); return ext.at(d-2*LEG); };
  const phase=d=>d<=0?'Not started':d<LEG?'Outbound to Mount Doom':d<2*LEG?'Returning to Rivendell':d<MAXD?'Victory lap to Bag End':'Home at Bag End';
  const line=(l,style)=>L.polyline(l.pts.map(ll),style).addTo(map);
  line(out,{color:'#e9c46a',weight:2,opacity:.55,dashArray:'6 6',interactive:false});
  line(ret,{color:'#cfd8dc',weight:2,opacity:.55,dashArray:'2 7',interactive:false});
  line(ext,{color:'#9ccc65',weight:2,opacity:.45,dashArray:'1 8',interactive:false});
  const pin=(p,t)=>L.circleMarker(ll(p),{radius:6,color:'#fff',weight:2,fillColor:'#000',fillOpacity:.9}).bindTooltip(t,{permanent:true,direction:'top',className:'fotr-pin'}).addTo(map);
  pin(ROUTE.out[0].p,'Rivendell · mile 0 / 1,722'); pin(ROUTE.out[ROUTE.out.length-1].p,'Mount Doom · mile 861'); pin(ROUTE.ext[ROUTE.ext.length-1].p,'Bag End · mile '+Math.round(MAXD));
  const N=D.dates.length;
  const teams=D.teams.map((t,i)=>{const cum=[0];t.daily.forEach(v=>cum.push(cum[cum.length-1]+v));
    const col=COLORS[t.name]||'#fff';
    const ev=[]; [LEG,2*LEG].forEach((m,k)=>{const di=cum.findIndex(c=>c>=m); if(di>0)ev.push({d:di-1,txt:t.name+(k?' is back at Rivendell!':' reached Mount Doom!'),col});});
    const trail=L.polyline([],{color:col,weight:3,opacity:.7,interactive:false}).addTo(map);
    const dx=((i%3)-1)*7, dy=(Math.floor(i/3)-1)*7;
    const mk=L.marker(ll(posAt(0)),{zIndexOffset:1000,icon:L.divIcon({className:'',iconSize:[0,0],html:'<div class="fotr-dot" style="background:'+col+';transform:translate('+(dx-14)+'px,'+(dy-14)+'px)">'+(ABBR[t.name]||'?')+'</div>'})}).bindTooltip(t.name,{direction:'top'}).addTo(map);
    let xr=Infinity; const ri=cum.findIndex(c=>c>=LEG); if(ri>0)xr=(ri-1)+(LEG-cum[ri-1])/(t.daily[ri-1]||1);
    const rdx=dx+12, rdy=dy-12;
    const ring=L.marker(ll(posAt(0)),{zIndexOffset:1100,interactive:false,icon:L.divIcon({className:'',iconSize:[0,0],html:'<div class="fotr-ring" style="margin:-5px 0 0 -5px"></div>'})}).addTo(map);
    return {t,cum,col,ev,trail,mk,ring,xr,rdx,rdy};});
  const DOOM=ROUTE.out[ROUTE.out.length-1].p, TOSS=0.8, FLASH=0.6;
  const flash=L.marker(ll(DOOM),{zIndexOffset:900,interactive:false,icon:L.divIcon({className:'',iconSize:[0,0],html:'<div class="fotr-flash"></div>'})}).addTo(map);
  const milesAt=(tm,x)=>{const i=Math.floor(x); if(i>=N)return tm.cum[N]; return tm.cum[i]+(x-i)*(tm.t.daily[i]||0);};
  const css=document.createElement('style'); css.textContent=`
  .fotr-dot{width:28px;height:28px;border-radius:50%;border:2px solid #fff;color:#111;font:700 10px/24px system-ui,sans-serif;text-align:center;box-shadow:0 0 6px #000}
  .fotr-ring{width:10px;height:10px;border-radius:50%;box-sizing:border-box;border:2px solid #7a5a00;background:radial-gradient(circle at 35% 30%,#fff3b0,#f2c200 55%,#b88700);box-shadow:0 0 5px 1px rgba(255,200,0,.8);will-change:transform}
  .fotr-flash{width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;background:radial-gradient(circle,rgba(255,240,160,.95),rgba(255,120,0,.7) 35%,rgba(255,60,0,0) 70%);pointer-events:none;opacity:0}
  .fotr-pin{background:rgba(0,0,0,.75);color:#fff;border:1px solid #888;font:600 11px system-ui}
  #fotr-panel{position:absolute;top:12px;right:12px;z-index:1100;width:300px;max-height:calc(100% - 24px);overflow:auto;background:rgba(18,18,22,.92);color:#eee;font:13px system-ui,sans-serif;border:1px solid #444;border-radius:10px;padding:12px}
  #fotr-panel h2{margin:0 0 2px;font-size:15px} #fotr-panel .sub{color:#aaa;font-size:11px;margin-bottom:8px}
  .fotr-row{display:flex;align-items:center;gap:8px;padding:4px 0;border-bottom:1px solid #2c2c33} .fotr-row b{margin-left:auto;font-variant-numeric:tabular-nums}
  .fotr-sw{width:12px;height:12px;border-radius:50%;flex:none} .fotr-ph{color:#999;font-size:10px;display:block}
  #fotr-feed{margin-top:8px;font-size:11px;color:#ccc;min-height:48px} #fotr-feed div{margin:2px 0}
  #fotr-credit{margin-top:8px;font-size:10px;color:#888;line-height:1.35} #fotr-credit a{color:#9ab}
  #fotr-bar{position:absolute;left:50%;transform:translateX(-50%);bottom:22px;z-index:1100;width:min(640px,calc(100% - 700px));min-width:420px;background:rgba(18,18,22,.92);color:#eee;font:13px system-ui,sans-serif;border:1px solid #444;border-radius:10px;padding:10px 14px;display:flex;gap:10px;align-items:center}
  #fotr-bar button,#fotr-bar select{background:#2a2a33;color:#eee;border:1px solid #555;border-radius:6px;padding:4px 10px;font:inherit;cursor:pointer} #fotr-bar input{flex:1} #fotr-date{min-width:150px;font-variant-numeric:tabular-nums}`;
  document.head.appendChild(css);
  const panel=document.createElement('div'); panel.id='fotr-panel';
  panel.innerHTML='<h2>Fellowship of the Run 2026</h2><div class="sub">861 miles to Mount Doom, then home again · 9 teams</div><div id="fotr-rows"></div><div id="fotr-feed"></div><div id="fotr-credit">Timelapse built on <a href="https://github.com/peymvn/middle-earth-interactive-map" target="_blank">Middle-earth Interactive Map</a> by Peyman Ghasemi (MIT License, &copy; 2026). Terrain from the Arda / ME-DEM elevation data (therealJiko; ME-DEM by monks and Redrobes), licensed <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a>. Map vectors from ME-GIS. The map was modified to add Fellowship of the Run team routes, markers and playback; routes are approximate and each leg is fitted to 861 miles.</div>';
  document.body.appendChild(panel);
  const bar=document.createElement('div'); bar.id='fotr-bar';
  bar.innerHTML='<button id="fotr-play">&#9654; Play</button><button id="fotr-rs">&#8634;</button><input id="fotr-sl" type="range" min="0" max="'+N+'" step="0.01" value="0"><span id="fotr-date"></span><select id="fotr-sp"><option value="2.5">Slow</option><option value="1.2" selected>Normal</option><option value="0.6">Fast</option></select>';
  document.body.appendChild(bar);
  const rowsEl=document.getElementById('fotr-rows'), feed=document.getElementById('fotr-feed'), sl=document.getElementById('fotr-sl'), dateEl=document.getElementById('fotr-date');
  const fmt=n=>n.toLocaleString(undefined,{minimumFractionDigits:1,maximumFractionDigits:1});
  const dn=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], mn=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function render(x){
    const di=Math.min(Math.floor(x),N-1), dt=new Date(D.dates[di]+'T12:00:00');
    dateEl.textContent=(x>=N?'Final · ':'')+dn[dt.getDay()]+' '+mn[dt.getMonth()]+' '+dt.getDate()+' · Day '+(di+1)+'/'+N;
    const rows=teams.map(tm=>({tm,m:milesAt(tm,x)})).sort((a,b)=>b.m-a.m);
    rowsEl.innerHTML=rows.map(r=>'<div class="fotr-row"><span class="fotr-sw" style="background:'+r.tm.col+'"></span><span>'+r.tm.t.name+'<span class="fotr-ph">'+phase(r.m)+'</span></span><b>'+fmt(r.m)+'</b></div>').join('');
    teams.forEach(tm=>{const m=milesAt(tm,x); tm.mk.setLatLng(ll(posAt(m)));
      const pts=[]; const lim=Math.min(m,MAXD); for(let d=0;d<lim;d+=4)pts.push(ll(posAt(d))); pts.push(ll(posAt(m))); tm.trail.setLatLngs(pts);});
    let fl=0;
    teams.forEach(tm=>{const el=tm.ring.getElement(); if(!el)return; const r=el.firstChild; const u=(x-tm.xr)/TOSS;
      if(u<0){tm.ring.setLatLng(tm.mk.getLatLng()); r.style.opacity=1; r.style.transform='translate('+tm.rdx+'px,'+tm.rdy+'px)';}
      else if(u<1){tm.ring.setLatLng(ll(DOOM)); const e=u*u*(3-2*u); const px=tm.rdx*(1-u), py=tm.rdy*(1-u)-46*Math.sin(Math.PI*u); r.style.opacity=1; r.style.transform='translate('+px+'px,'+py+'px) scale('+(1-0.6*e)+')';}
      else {r.style.opacity=0; const f=1-(u-1)*TOSS/FLASH; if(f>fl&&f<=1)fl=f;}});
    const fe=flash.getElement(); if(fe){const q=fe.firstChild; q.style.opacity=Math.max(0,fl); q.style.transform='scale('+(0.6+0.8*(1-Math.max(0,fl)))+')';}
    const seen=[]; teams.forEach(tm=>tm.ev.forEach(e=>{if(e.d<=x)seen.push(e);})); seen.sort((a,b)=>b.d-a.d);
    feed.innerHTML=seen.slice(0,5).map(e=>'<div style="color:'+e.col+'">Day '+(e.d+1)+': '+e.txt+'</div>').join('');
  }
  let x=0,playing=false,last=0;
  function tick(ts){ if(!playing)return; if(!last){last=ts;} const dt=Math.max(0,(ts-last)/1000); last=ts; x=Math.max(0,Math.min(N,x+dt/parseFloat(document.getElementById('fotr-sp').value))); sl.value=x; render(x); if(x>=N){playing=false;document.getElementById('fotr-play').innerHTML='&#9654; Play';return;} requestAnimationFrame(tick); }
  document.getElementById('fotr-play').onclick=function(){ if(playing){playing=false;this.innerHTML='&#9654; Play';return;} if(x>=N)x=0; playing=true;this.innerHTML='&#10073;&#10073; Pause'; last=0; requestAnimationFrame(tick); };
  document.getElementById('fotr-rs').onclick=()=>{x=0;sl.value=0;render(0);};
  sl.oninput=()=>{x=parseFloat(sl.value);render(x);};
  const b=L.latLngBounds(out.pts.concat(ret.pts,ext.pts).map(ll)); map.fitBounds(b.pad(0.1),{animate:false});
  render(0);
  window.FOTR={seek:v=>{x=v;sl.value=v;render(v);}};
}
window.addEventListener('load',boot);
})();
