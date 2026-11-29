import {stations,stationFor,skyAt,usable,wmoName,weatherFor,getJSON} from './outdoor-climate.js';
import {prepareVista,outdoorPainter} from './outdoor-art.js';

const root=document.querySelector('#workshop'),panel=root.querySelector('.outdoor-details');
const select=panel.querySelector('select'),name=panel.querySelector('.outdoor-place'),caption=panel.querySelector('.outdoor-sky');
const source=panel.querySelector('.outdoor-source'),information=panel.querySelector('.outdoor-info');
const credits=source.closest('p');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const prefix='cx-window-v1:', minute=60000;
function read(key){try{return JSON.parse(localStorage.getItem(prefix+key));}catch{return null;}}
function save(key,value){try{localStorage.setItem(prefix+key,JSON.stringify(value));}catch{}}
function text(node,value){if(node.textContent!==value)node.textContent=value;}
function zoneRegion(){
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  if(/^America\/(Argentina|Santiago|Punta_Arenas|Sao_Paulo|Lima|Bogota|Asuncion|Caracas|Montevideo|Guayaquil|La_Paz|Manaus|Fortaleza|Recife|Belem)/.test(zone))return 'SA';
  return {Africa:'AF',America:'NA',Europe:'EU',Asia:'AS',Australia:'OC',Pacific:'OC',Antarctica:'AN'}[zone?.split('/')[0]]||'AS';
}
const savedMode=read('choice');
select.add(new Option('Automatic · visitor region','auto'));
select.add(new Option('Original · Eientei moonlit bamboo','original'));
for(const s of stations)select.add(new Option(s.name,s.region));
select.value=(savedMode==='original'||stationFor(savedMode))?savedMode:'auto';
let mode=select.value, geo=read('region'), geoBusy=false, geoRetry=0;
const validRegion=()=>geo&&stationFor(geo.region)&&Date.now()-geo.checked>=0&&Date.now()-geo.checked<86400000;
const guess=zoneRegion();
const localFormats=new Map(stations.map(s=>[s.zone,{
  clock:new Intl.DateTimeFormat('en-GB',{timeZone:s.zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),
  date:new Intl.DateTimeFormat('en-GB',{timeZone:s.zone,day:'numeric',month:'short'})
}]));
function chosen(){return stationFor(mode==='auto'?(validRegion()?geo.region:guess):mode);}
async function resolveRegion(){
  if(mode!=='auto'||validRegion()||geoBusy||Date.now()<geoRetry)return;
  geoBusy=true;geoRetry=Date.now()+10*minute;
  try{
    const {continent}=await getJSON('https://api.country.is/?fields=continent',AbortSignal.timeout(4500));
    if(stationFor(continent)){geo={region:continent,checked:Date.now()};save('region',geo);}
  }catch{}finally{geoBusy=false;wake();}
}
const reports=new Map(), pending=new Set(), retries=new Map(), atlases=new Map();
const artRetry=new Map();
function cached(region){
  if(!reports.has(region))reports.set(region,read('weather-'+region));
  return reports.get(region);
}
async function fetchWeather(s){
  const entry=cached(s.region),now=Date.now();
  if(pending.has(s.region)||now<(retries.get(s.region)||0))return;
  if(entry&&usable(entry.report,now)&&now>=entry.checked&&now-entry.checked<(entry.report.source==='MET Norway'?45:15)*minute)return;
  pending.add(s.region);
  try{
    const report=await weatherFor(s),value={report,checked:Date.now()};
    save('weather-'+s.region,value);reports.set(s.region,value);
  }catch{retries.set(s.region,Date.now()+5*minute);}
  finally{pending.delete(s.region);wake();}
}
function atlasFor(s){
  const key=s.tile<0?'seasons':'landmarks';
  if(!atlases.has(key)&&Date.now()>=(artRetry.get(key)||0)){
    const img=new Image();atlases.set(key,img);
    img.onload=wake;img.onerror=()=>{atlases.delete(key);artRetry.set(key,Date.now()+minute);};
    img.src=new URL('assets/outdoor-'+key+'.webp',import.meta.url).href;
  }
  return atlases.get(key);
}
const maps=Array.from(root.querySelectorAll('.lab-map'),map=>{
  const c=document.createElement('canvas');c.className='outdoor-layer';c.setAttribute('aria-hidden','true');
  c.hidden=true;
  map.append(c);
  return {map,layer:c,paint:outdoorPainter(c)};
});
let visible=false,timer=0,lastKey='',vista=null,animationTime=0,lastFrame=0;
function tick(){
  clearTimeout(timer);timer=0;
  if(!visible||document.hidden){lastFrame=0;return;}
  const original=mode==='original';
  information.hidden=credits.hidden=original;
  panel.hidden=false;
  if(original){
    text(name,'Eientei · moonlit bamboo');
    text(caption,'Original artwork');
    lastFrame=0;
    return;
  }
  if(mode==='auto')resolveRegion();
  const s=chosen(),now=Date.now(),sky=skyAt(s,now),entry=cached(s.region);
  const report=usable(entry?.report,now)?entry.report:null;
  if(mode!=='auto'||!geoBusy)fetchWeather(s);
  const image=atlasFor(s);
  const key=[s.region,Math.floor(now/minute),report?.source,report?.at,report?.code,report?.cloud,report?.wind].join('/');
  if(key!==lastKey&&image?.complete&&image.naturalWidth){
    vista=prepareVista(image,s,sky,report);lastKey=key;
  }
  text(name,s.name);
  const conditions=report?wmoName(report.code):'';
  text(caption,[sky.clock,sky.seasonName,sky.phase,conditions].filter(Boolean).join(' · '));
  const modeText=mode==='auto'?(validRegion()?'Regional view':geoBusy?'Finding region':'Time-zone fallback'):'Selected view';
  const formats=localFormats.get(s.zone);
  const stamp=report?formats.clock.format(report.at):'';
  const localDate=formats.date.format(now);
  text(information,modeText+' · '+localDate+' · '+s.zone.replaceAll('_',' ')+(report?' · Weather for '+stamp:pending.has(s.region)||geoBusy?' · Checking weather':' · Weather unavailable'));
  source.hidden=!report;
  if(report){
    source.href=report.source==='Open-Meteo'?'https://open-meteo.com/':'https://www.met.no/en';
    text(source,report.source);
  }
  const still=reduced.matches||document.documentElement.hasAttribute('data-paused')||root.hasAttribute('data-world-still');
  const moving=vista&&report&&(report.cloud>10||report.code>=45);
  const perf=performance.now();
  if(!still&&lastFrame)animationTime+=Math.min(.25,(perf-lastFrame)/1000);
  lastFrame=still?0:perf;
  if(vista&&lastKey===key){
    const active=maps.find(m=>m.map.getClientRects().length);
    if(active){
      active.paint(vista,sky,report,now,animationTime);
      active.layer.hidden=false;
    }
  }
  timer=setTimeout(tick,!still&&moving?140:Math.min(60000-now%minute+30,60000));
}
function wake(){clearTimeout(timer);if(visible&&!document.hidden)timer=setTimeout(tick,0);}
select.addEventListener('change',()=>{
  mode=select.value;
  save('choice',mode);
  for(const {layer} of maps)layer.hidden=true;
  lastKey='';
  wake();
});
document.addEventListener('visibilitychange',()=>{lastFrame=0;document.hidden?clearTimeout(timer):wake();});
window.addEventListener('online',()=>{geoRetry=0;retries.clear();wake();});
window.addEventListener('pageshow',wake);
window.addEventListener('pagehide',()=>clearTimeout(timer));
new MutationObserver(wake).observe(document.documentElement,{attributes:true,attributeFilter:['data-paused']});
const changes=new MutationObserver(wake);
changes.observe(root,{attributes:true,attributeFilter:['data-world-still']});
for(const {map} of maps)changes.observe(map.parentElement,{attributes:true,attributeFilter:['hidden']});
reduced.addEventListener('change',wake);
if('IntersectionObserver' in window){
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;lastFrame=0;visible?wake():clearTimeout(timer);}).observe(root);
}else{visible=true;wake();}
