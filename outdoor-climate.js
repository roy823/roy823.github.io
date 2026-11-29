// Coordinates point to visitor-accessible viewpoints, rather than mountain summits.
export const stations = [
  {region:'AS',name:'Gensokyo · Hakuba',lat:36.695,lon:137.862,zone:'Asia/Tokyo',tile:-1},
  {region:'EU',name:'Matterhorn · Zermatt',lat:46.021,lon:7.749,zone:'Europe/Zurich',tile:0},
  {region:'NA',name:'Grand Canyon · South Rim',lat:36.059,lon:-112.109,zone:'America/Phoenix',tile:1},
  {region:'SA',name:'Torres del Paine',lat:-51.07,lon:-72.99,zone:'America/Punta_Arenas',tile:2},
  {region:'AF',name:'Table Mountain · Cape Town',lat:-33.925,lon:18.424,zone:'Africa/Johannesburg',tile:3},
  {region:'OC',name:'Sydney Harbour',lat:-33.857,lon:151.215,zone:'Australia/Sydney',tile:4},
  {region:'AN',name:'Mount Erebus · Ross Island',lat:-77.846,lon:166.669,zone:'Pacific/Auckland',tile:5}
];
export const stationFor=region=>stations.find(s=>s.region===region);
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const formatters=new Map();
export function skyAt(station,instant){
  if(!formatters.has(station.zone))formatters.set(station.zone,new Intl.DateTimeFormat('en-GB',{
    timeZone:station.zone,month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
  const parts=Object.fromEntries(formatters.get(station.zone).formatToParts(instant).map(p=>[p.type,p.value]));
  const season=(Math.floor((Number(parts.month)%12)/3)+3+(station.lat<0?2:0))%4;
  // NOAA fractional-year solar declination and equation of time, evaluated in UTC.
  const date=new Date(instant),year=date.getUTCFullYear(),start=Date.UTC(year,0,1);
  const yearDays=(Date.UTC(year+1,0,1)-start)/86400000;
  const g=2*Math.PI*((instant-start)/86400000-.5)/yearDays;
  const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
  const decl=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  const minute=(date.getUTCHours()*60+date.getUTCMinutes()+eq+4*station.lon+1440)%1440;
  const rad=Math.PI/180,lat=station.lat*rad,angle=(minute/4-180)*rad;
  const elevation=Math.asin(clamp(Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(angle),-1,1))/rad;
  const phase=elevation < -6?'Night':elevation<5?(minute<720?'Dawn':'Dusk'):'Daylight';
  const daylight=clamp((elevation+7)/17,0,1);
  return {season,phase,daylight,elevation,solarMinute:minute,clock:parts.hour+':'+parts.minute,
    twilight:clamp(1-Math.abs(elevation-.5)/9,0,1),seasonName:['Spring','Summer','Autumn','Winter'][season]};
}

export const wmoName = code => {
  if(!Number.isInteger(code))return null;
  if(code>=0&&code<=3)return ['Clear','Mostly clear','Partly cloudy','Overcast'][code];
  if([45,48].includes(code))return 'Fog';
  if([51,53,55,56,57].includes(code))return 'Drizzle';
  if([61,63,65,66,67,80,81,82].includes(code))return 'Rain';
  if([71,73,75,77,85,86].includes(code))return 'Snow';
  if([95,96,99].includes(code))return 'Thunderstorms';
  return null;
};
const ageLimit=90*60000;
export function usable(report,now){
  return !!report&&['Open-Meteo','MET Norway'].includes(report.source)&&wmoName(report.code)&&
    Number.isFinite(report.at)&&now-report.at<ageLimit&&report.at-now<=5*60000&&
    Number.isFinite(report.cloud)&&report.cloud>=0&&report.cloud<=100&&Number.isFinite(report.wind);
}
export async function getJSON(url,signal){
  const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'strict-origin'});
  if(!response.ok)throw Error('Service unavailable');
  return response.json();
}
export function fromMeteo(data){
  const c=data?.current;
  if(!c||!Number.isFinite(c.time))return null;
  return {source:'Open-Meteo',at:c.time*1000,code:c.weather_code,cloud:c.cloud_cover,wind:c.wind_speed_10m};
}
export function fromMET(data,now){
  const issued=Date.parse(data?.properties?.meta?.updated_at);
  if(!Number.isFinite(issued)||Math.abs(now-issued)>24*3600000)return null;
  const hour=data.properties.timeseries?.find(entry=>{
    const start=Date.parse(entry.time);return start<=now&&now<start+3600000;
  });
  const symbol=hour?.data?.next_1_hours?.summary?.symbol_code,details=hour?.data?.instant?.details;
  if(!symbol||!details)return null;
  let code;
  if(symbol.includes('thunder'))code=95;
  else if(/snow|sleet/.test(symbol))code=73;
  else if(symbol.includes('rain'))code=63;
  else code={clearsky:0,fair:1,partlycloudy:2,cloudy:3,fog:45}[symbol.split('_')[0]];
  return {source:'MET Norway',at:Date.parse(hour.time),code,cloud:details.cloud_area_fraction,wind:details.wind_speed};
}
export async function weatherFor(station){
  const query=new URLSearchParams({latitude:station.lat,longitude:station.lon,current:'weather_code,cloud_cover,wind_speed_10m',wind_speed_unit:'ms',timeformat:'unixtime',forecast_days:'1'});
  try{
    const report=fromMeteo(await getJSON('https://api.open-meteo.com/v1/forecast?'+query,AbortSignal.timeout(6000)));
    if(usable(report,Date.now()))return report;
  }catch{}
  const met=await getJSON('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat='+station.lat+'&lon='+station.lon,AbortSignal.timeout(6500));
  const report=fromMET(met,Date.now());
  if(usable(report,Date.now()))return report;
  throw Error('Current weather unavailable');
}
