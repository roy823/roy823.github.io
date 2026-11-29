// One saved world per browser. Simulation time, supplies and jobs advance together.
export const cast = [
  { name: 'Courier', role: 'Parts runner', home: 46, color: '#d5a49f', lines: ['The shortest route goes past the cabinet.', 'Mind the corners. That coil is glass.', 'The parcel made it in one piece!'] },
  { name: 'Mechanic', role: 'Instrument maker', home: 148, color: '#9bd0b9', lines: ['Hear that rattle? One foot is a little short.', 'Hold the brass collar while I turn it.', 'There. It runs without a wobble.'] },
  { name: 'Keeper', role: 'Specimen keeper', home: 304, color: '#c6b6e8', lines: ['One drawer for seeds, another for finished crystals.', 'Let me see the edge under the lens.', 'That twin crystal gets its own drawer.'] },
  { name: 'Fujiwara no Mokou', role: '藤原妹红 · Phoenix fire', home: 83, color: '#efa98e', lines: ['Cold in here. Who let the furnace go out?', 'Stand back a pace. I can hold this heat steady.', 'Still in one piece. Even the glass!'] },
  { name: 'Kaguya Houraisan', role: '蓬莱山辉夜 · Moon optics', home: 258, color: '#efb7cf', lines: ['A little moonlight catches even the smallest flaw.', 'Turn the lens until the two moons meet.', 'A jewel from an ordinary seed. How lovely.'] }
];
export const machines = [
  {name:'Bamboo flow reactor', product:'a glass coil', specialist:0, mount:'the glass coil', effect:'#9de1c3'},
  {name:'Moon crystal puller', product:'a moon crystal', specialist:4, mount:'the crescent lens', effect:'#c4b5fa'},
  {name:'Phoenix annealing kiln', product:'a ceramic brace', specialist:3, mount:'the firebrick', effect:'#ffb37d'},
  {name:'Ion relay cell', product:'a lattice seed', specialist:2, mount:'the relay contacts', effect:'#91dfdd'}
];
export const keepsakes = ['Jeweled branch of Hourai', 'Phoenix-glass bead', 'Eclipse prism'];
export const benches = [101, 253];
export const mapWidth = 440;
export const cartCapacity = 3;
// How long the rabbit spends loading, travelling out, at market and coming home.
export const routeTimes = {loading:2.2, outbound:3.5, market:2.2, inbound:3.5, unloading:1.8};
function newFreight(){
  return {bins:[0,0,0,0], load:[], phase:'waiting', since:0, trips:0, shipped:0};
}
export function restoreFreight(w){
  // Older workshops have already spent previous output. Only new batches enter the dock.
  w.freight ??= newFreight();
  return w;
}
export const waitingSamples=f=>f.bins.reduce((sum,n)=>sum+n,0);
export function sendCart(w){
  const f=w.freight;
  if(f.phase!=='waiting'||!waitingSamples(f))return false;
  // Pack mixed batches when several instruments have sent samples.
  while(f.load.length<cartCapacity && waitingSamples(f)){
    for(let i=0;i<f.bins.length && f.load.length<cartCapacity;i++){
      if(f.bins[i]){f.bins[i]--;f.load.push(i);}
    }
  }
  f.phase='loading';f.since=w.time;
  return true;
}
function advanceFreight(w){
  const f=w.freight;
  if(f.phase==='waiting'){
    if(waitingSamples(f)>=cartCapacity)sendCart(w);
    return;
  }
  if(w.time-f.since<routeTimes[f.phase])return;
  f.since=w.time;
  if(f.phase==='unloading'){
    f.trips++;f.shipped+=f.load.length;
    w.parts=Math.min(30,w.parts+f.load.length);
    f.load=[]; f.phase='waiting';
    return;
  }
  f.phase={loading:'outbound',outbound:'market',market:'inbound',inbound:'unloading'}[f.phase];
}
export function freightStatus(f){
  if(f.phase==='waiting'){
    const n=waitingSamples(f);
    return n ? n+'/'+cartCapacity+' samples at the dock' : 'Rabbit on dock duty';
  }
  return {loading:'Packing the samples',outbound:'Cart on the bamboo path',market:'Rabbit at the night market',
    inbound:'Bringing back fittings',unloading:'Unpacking the fittings'}[f.phase];
}
export const phases = {build:'Assembly', run:'Running', fault:'Needs repair', scrap:'Salvage'};
const events = [
  ['Bamboo delivery','A handcart from the bamboo forest left spare tubing at the door.'],
  ['Clear moon','The clouds parted. Kaguya caught two moon seeds in her lens.'],
  ['Phoenix wind','A warm gust set the lamp swinging and rattled a coupling.'],
  ['Firefly hour','Fireflies gathered at the window. The instruments ran cool.']
];
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
function random(w) {
  w.seed = (Math.imul(w.seed,1664525)+1013904223) >>> 0;
  return w.seed / 4294967296;
}
function note(w, speaker, line, mood=0) {
  w.serial++;
  w.log.unshift({id:w.serial, t:Math.floor(w.time), speaker, line, mood});
  w.log.length = Math.min(w.log.length, 12);
}
function design(w, slot, last) {
  const other = w.bays[1-slot]?.kind;
  const choices = machines.map((_,i)=>i).filter(i=>i !== last && i !== other);
  const favorite = [0,1,2,3][w.weather];
  if (choices.includes(favorite) && random(w)<.5) return favorite;
  return choices[Math.floor(random(w)*choices.length)];
}
function freshBay(w, slot, last=-1) {
  return {kind:design(w,slot,last), stage:'build', work:0, need:5+Math.floor(random(w)*3),
    health:4, runs:0, tier:1, stock:0, since:w.time, flash:0, lifetime:3+Math.floor(random(w)*4)};
}
export function newWorld(seed) {
  const w = {version:1, seed:seed>>>0, time:0, serial:0, parts:8, seeds:1, made:0, lost:0,
    weather:0, changeAt:24, relics:0, log:[], bays:[], people:[], freight:newFreight()};
  w.weather=Math.floor(random(w)*4);
  w.bays.push(freshBay(w,0),freshBay(w,1)); w.bays[0].work=1;
  w.people = cast.map((person,i)=>({x:person.home, y:[97,87,92,110,99][i], dir:i%2?-1:1, distance:0,
    job:'idle', target:-1, gx:person.home, gy:99, dwell:.15+i*.32, stride:false, arrive:true, pose:1}));
  note(w,1,'Two bare frames and a tray of fittings. Let’s start with the west bench.');
  return w;
}
function finish(w,b,who) {
  b.stage='run'; b.health=4+b.tier; b.since=w.time; b.flash=w.time+1.6;
  note(w,who,'The '+machines[b.kind].name.toLowerCase()+' is running.',2);
}
function addWork(w,b,n,who) {
  b.work = Math.min(b.need,b.work+n);
  if (b.work>=b.need) finish(w,b,who);
}
function breakDown(w,b,who,player=false) {
  b.stage='scrap'; b.work=0; b.since=w.time; b.flash=w.time+1.2; w.lost++;
  note(w,who,player?'You took the '+machines[b.kind].name.toLowerCase()+' apart. Its fittings can be salvaged.':'The worn frame gave way. We can build something else with those parts.',1);
}
function output(w,b,who) {
  const spec=machines[b.kind];
  b.runs++; b.stock++; w.made++; w.freight.bins[b.kind]++; b.flash=w.time+1.5;
  if (b.kind===0 || b.kind===2) w.parts=Math.min(30,w.parts+b.tier);
  else w.seeds=Math.min(16,w.seeds+b.tier);
  note(w,who,'The '+spec.name.toLowerCase()+' produced '+spec.product+'.',2);
  // The two guests leave tangible work in the cabinet after special runs.
  const atBench = i => w.people[i].target === w.bays.indexOf(b) && w.people[i].arrive;
  const relic = atBench(3) && atBench(4) ? 2 :
    b.kind===1 && (w.weather===1 || atBench(4)) ? 0 :
    b.kind===2 && (w.weather===2 || atBench(3)) ? 1 : -1;
  if(relic>=0 && !(w.relics & (1<<relic))){
    w.relics |= 1<<relic;
    note(w,relic===1?3:4,[
      'Moonlight split the seed into a jeweled branch of Hourai. The keeper saved it.',
      'The glass caught a feather of phoenix fire. The bead is cool enough to keep.',
      'Mokou held the heat while Kaguya aligned the lens. Their eclipse prism is in the cabinet.'
    ][relic],2);
  }
  b.health = Math.max(0,b.health-(w.weather===2 ? 2 : 1));
  if (b.runs>=b.lifetime) breakDown(w,b,who);
  else if (b.health<=1) {
    b.stage='fault'; b.work=0; b.since=w.time;
    note(w,1,'A coupling slipped on the '+spec.name.toLowerCase()+'. It needs a fresh brace.',1);
  }
}
function assign(w,i) {
  const a=w.people[i];
  const jobs = w.bays.map((b,k)=>{
    const crowd=w.people.filter((p,j)=>j!==i&&p.target===k&&p.job!=='idle').length;
    let job={build:'fit',run:'operate',fault:'repair',scrap:'salvage'}[b.stage];
    let weight=2 + (machines[b.kind].specialist===i?3:0) +(i===1 && job==='fit'?1:0) - crowd*1.9;
    if (job==='fit' && w.parts===0) {job='fetch';weight+=1;}
    return {job,k,score:crowd>=2 ? -2 : weight+random(w)*3.8};
  });
  if(w.parts<5 || i===0) jobs.push({job:'fetch',k:-1,score:(w.parts<3?7:1.7)+random(w)*3});
  jobs.push({job:'idle',k:-1,score:random(w)*4.0});
  const choice=jobs.sort((a,b)=>b.score-a.score)[0];
  a.job=choice.job; a.target=choice.k; a.arrive=false;
  if(a.job==='idle'){a.gx=clamp(cast[i].home+random(w)*34-17,18,342);a.gy=84+random(w)*27;}
  else if(a.job==='fetch'){
    const atDock=w.freight.trips>0 && (a.x>215 || (i===0 && random(w)<.25));
    // Approach the near-left corner of the sample tray from the open aisle.
    a.gx=atDock?359+random(w)*3:31+random(w)*32;
    a.gy=atDock?100+random(w)*3:82+random(w)*14;
  }
  else {a.gx=benches[a.target]+[-33,22,-21,35,3][i]+random(w)*5-2.5;a.gy=[108,96,85,107,111][i]+random(w)*3;}
  a.dwell=(a.job==='operate'?2.2:1.1)+random(w)*1.7;
}
function complete(w,i) {
  const a=w.people[i], b=w.bays[a.target];
  if(a.job==='fetch'){
    a.job='deliver';a.target=w.bays[0].stage==='build'?0:1;
    a.gx=benches[a.target]-31+i*3;a.gy=106;a.arrive=false;a.dwell=.65;return;
  }
  if(a.job==='deliver') w.parts=Math.min(30,w.parts+2);
  else if(b){
    if(a.job==='fit'&&b.stage==='build'&&w.parts>0){w.parts--;addWork(w,b,1,i);}
    else if(a.job==='operate'&&b.stage==='run' && w.time-b.since>3.5){b.since=w.time;output(w,b,i);}
    else if(a.job==='repair'&&b.stage==='fault'&&w.parts>0){w.parts--;b.work++;if(b.work>=2)finish(w,b,i);}
    else if(a.job==='salvage'&&b.stage==='scrap'&&w.time-b.since>3){
      w.parts=Math.min(30,w.parts+2); w.bays[a.target]=freshBay(w,a.target,b.kind);
      note(w,i,'These salvaged fittings will do for a '+machines[w.bays[a.target].kind].name.toLowerCase()+'.');
    }
  }
  a.job='idle';a.target=-1;assign(w,i);
}
function weather(w) {
  w.weather=(w.weather+1+Math.floor(random(w)*3))%4;w.changeAt=w.time+20+random(w)*18;
  if(w.weather===0)w.parts=Math.min(30,w.parts+4);
  if(w.weather===1)w.seeds=Math.min(16,w.seeds+2);
  if(w.weather===2){const b=w.bays[Math.floor(random(w)*2)];b.health=Math.max(1,b.health-1);}
  if(w.weather===3)for(const b of w.bays)b.health=Math.min(6,b.health+1);
  note(w,[0,4,3,2][w.weather],events[w.weather][1]);
}
export function stepWorld(w,dt) {
  w.time+=dt;
  if(w.time>=w.changeAt)weather(w);
  w.people.forEach((a,i)=>{
    if(!a.arrive){
      const dx=a.gx-a.x,dy=a.gy-a.y,dist=Math.hypot(dx,dy),step=(i===0?34:24+i*1.4)*dt;
      if(dist>step){
        a.x+=step*dx/dist;a.y+=step*dy/dist;a.distance+=step;
        if(Math.abs(dx)>1)a.dir=dx<0?-1:1;
        a.stride=true; a.pose=a.job==='deliver'?3:[0,1,2,1][Math.floor(a.distance/4)%4];return;
      }
      a.x=a.gx;a.y=a.gy;a.arrive=true;
      if(a.job==='fetch' && a.x>=350)a.dir=1;
      else if(a.target>=0)a.dir=a.x<benches[a.target]?1:-1;
    }
    a.stride=false;
    const b=w.bays[a.target];
    a.pose=b&&b.flash>w.time&&b.stage==='run'?5:a.job==='idle'?1:['fetch','deliver'].includes(a.job)?3:4;
    a.dwell-=dt;
    if(a.dwell<=0)complete(w,i);
  });
  advanceFreight(w);
}
// A closed or off-screen workshop simulates at one tenth speed for up to half an hour.
export function catchUp(w,elapsedMs){
  if(!Number.isFinite(elapsedMs) || elapsedMs<60000)return null;
  const ticks=Math.floor(Math.min(elapsedMs,1800000)/1000);
  const produced=w.made,trips=w.freight.trips;
  for(let i=0;i<ticks;i++)stepWorld(w,.1);
  return {made:w.made-produced,trips:w.freight.trips-trips};
}
export const weatherName=w=>events[w.weather][0];
export function aidLabel(b) {
  return {build:'Fit a part',run:b.tier<3?'Upgrade':'Service',fault:'Repair',scrap:'Salvage'}[b.stage];
}
export function intervene(w,k,kind) {
  const b=w.bays[k]; if(!b)return;
  if(kind==='dismantle'){if(b.stage!=='scrap')breakDown(w,b,1,true);return;}
  const who=machines[b.kind].specialist;
  if(b.stage==='build'){
    note(w,who,'You helped us fit '+machines[b.kind].mount+'.',1);addWork(w,b,2,who);
  }else if(b.stage==='fault'){note(w,1,'You seated the loose coupling.',1);finish(w,b,1);}
  else if(b.stage==='scrap'){w.parts=Math.min(30,w.parts+3);w.bays[k]=freshBay(w,k,b.kind);
    note(w,0,'You recovered three fittings. Next up is the '+machines[w.bays[k].kind].name.toLowerCase()+'.',2);}
  else if(w.seeds>0&&b.tier<3){w.seeds--;b.tier++;b.health+=2;b.lifetime+=2;b.flash=w.time+2;
    note(w,who,'You installed a seed crystal. This instrument now yields more per run.',2);}
  else {b.health=Math.min(7,b.health+2);w.parts=Math.min(30,w.parts+1);
    note(w,1,b.tier<3?'The brace is secure. File a crystal in the crystal run to pay for an upgrade.':'You oiled the bearings and stocked a spare fitting.',1);}
}
export function fileSample(w) { w.seeds=Math.min(16,w.seeds+1);note(w,2,'Your filed crystal is ready for the next instrument upgrade.',2); }
export function validWorld(w) {
  const finite=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  const f=w?.freight;
  return !!w && w.version===1 && Number.isInteger(w.seed)&&finite(w.seed,0,4294967295)
    && (f===undefined || (f && Array.isArray(f.bins)&&f.bins.length===4&&f.bins.every(count)
      && Array.isArray(f.load)&&f.load.length<=cartCapacity&&f.load.every(k=>Number.isInteger(k)&&k>=0&&k<4)
      && ((f.phase==='waiting' && f.load.length===0)||(Object.hasOwn(routeTimes,f.phase)&&f.load.length>0))
      && finite(f.since,0,w.time)&&count(f.trips)&&count(f.shipped)))
    && ['time','serial','changeAt','parts','seeds','made','lost'].every(k=>finite(w[k],0,1e11))
    && Number.isInteger(w.relics) && finite(w.relics,0,7)
    && Number.isInteger(w.weather)&&finite(w.weather,0,3)
    && Array.isArray(w.bays)&&w.bays.length===2&&w.bays.every(b=>b&&machines[b.kind]&&Object.hasOwn(phases,b.stage)
      && ['work','need','health','runs','tier','stock','since','flash','lifetime'].every(k=>finite(b[k],0,1e11)))
    && Array.isArray(w.people)&&w.people.length===5&&w.people.every(a=>a&&['x','y','gx','gy','distance','dwell'].every(k=>Number.isFinite(a[k]))
      && ['idle','fetch','fit','operate','repair','salvage','deliver'].includes(a.job)&&[-1,0,1].includes(a.target)&&[-1,1].includes(a.dir))
    && Array.isArray(w.log)&&w.log.length>0&&w.log.length<=12&&w.log.every(e=>e&&typeof e.line==='string'&&cast[e.speaker]&&[0,1,2].includes(e.mood));
}
