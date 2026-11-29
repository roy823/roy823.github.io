import {cast, machines, keepsakes, benches, phases, mapWidth, cartCapacity, aidLabel, newWorld, validWorld, restoreFreight, stepWorld, weatherName, intervene, fileSample, catchUp, freightStatus, waitingSamples, sendCart} from './workshop-world.js?v=skies1';
import {drawWorld} from './world-paint.js?v=skies1';

const root=document.querySelector('#workshop');
const view=root.querySelector('.world-view'), journey=root.querySelector('.lab-journey');
const find=selector=>view.querySelector(selector);
const map=find('.world-map'), canvas=map.querySelector('canvas'), ctx=canvas.getContext('2d');
const ui=find('.world-ui'), desk=find('#world-desk'), open=find('.world-open'), quest=find('.world-quest');
const pause=find('.world-pause'), help=find('.world-help'), remove=find('.world-remove'), shift=find('.world-step');
const selector=find('.world-cast'), portrait=find('.world-portrait'), feedback=find('.world-feedback');
const journal=find('.world-journal'), journalList=journal.querySelector('ol');
const dockStatus=find('.world-dock-status'), dispatch=find('.world-dispatch');
const bayButtons=Array.from(view.querySelectorAll('[data-bay]'));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const key='cx-eientei-world-v1';
let world, pausedChoice=null, ready=false, visible=true, frame=0, previous=0, nextText=0, savedAt=0;
let selected=0, watched=1, manualMood=null, lastLog=-1, savedSerial=-1, lastTickSaved=-1;
let awaySince=0, returnNote='', returnUntil=0;
let art;
function fresh() {
  const seed = ((Date.now()>>>0) ^ (Math.random()*4294967296))>>>0;
  return newWorld(seed);
}
function restore(){
  try{
    const entry=JSON.parse(localStorage.getItem(key));
    if(entry && validWorld(entry.world)){
      pausedChoice=typeof entry.paused==='boolean'?entry.paused:null;
      awaySince=Number.isFinite(entry.recordedAt)&&!paused()?entry.recordedAt:0;
      return restoreFreight(entry.world);
    }
  }catch{}
  return fresh();
}
function save(force=false){
  if(!ready || (!force && savedSerial===world.serial && lastTickSaved===Math.floor(world.time)))return;
  try{localStorage.setItem(key, JSON.stringify({world,paused:pausedChoice,recordedAt:awaySince||Date.now()}));}catch{}
  savedSerial=world.serial; lastTickSaved=Math.floor(world.time);savedAt=world.time;
}
function paused(){return pausedChoice ?? (reduce.matches || document.documentElement.hasAttribute('data-paused'));}
function setText(el,value){if(el.textContent!==value)el.textContent=value;}
function renderText(){
  root.toggleAttribute('data-world-still',paused());
  setText(pause,paused()?'Play':'Pause');
  shift.hidden=!paused();
  setText(dockStatus,returnNote && world.time<returnUntil?returnNote:freightStatus(world.freight));
  if(desk.hidden)return;
  const b=world.bays[selected], spec=machines[b.kind], p=world.people[watched];
  for(const [i,button] of bayButtons.entries())button.setAttribute('aria-pressed',String(i===selected));
  setText(find('.world-weather'),weatherName(world));
  setText(find('.world-device'),spec.name);
  setText(find('.world-phase'),b.stage==='build'?phases.build+' '+b.work+'/'+b.need:
      b.stage==='run'?'Running · Mk '+['','I','II','III'][b.tier]:phases[b.stage]);
  const fraction={build:b.work/b.need,run:b.health/(4+b.tier),fault:b.work/2,scrap:0}[b.stage];
  find('.world-meter i').style.width=(Math.min(1,fraction)*100)+'%';
  setText(help,b.stage==='run'&&world.seeds===0&&b.tier<3?'Brace frame':aidLabel(b));
  remove.disabled=b.stage==='scrap';
  setText(find('.world-inventory'),world.parts+(world.parts===1?' fitting':' fittings')+' · '+world.seeds+(world.seeds===1?' seed':' seeds')+' · '+world.made+' produced');
  const f=world.freight;
  setText(find('.world-shipments'),f.shipped+' shipped in '+f.trips+(f.trips===1?' trip':' trips'));
  setText(dispatch,'Send cart ('+Math.min(cartCapacity,waitingSamples(f))+')');
  dispatch.hidden=f.phase!=='waiting'||!waitingSamples(f);
  const mood=manualMood ?? (p.pose===5?2:[3,4].includes(p.pose)?1:0);
  portrait.style.setProperty('--cast-x',watched*25+'%');portrait.style.setProperty('--cast-y',mood*50+'%');
  portrait.setAttribute('aria-label',cast[watched].name+', '+['at rest','at work','reaction'][mood]+' portrait. Show next portrait');
  setText(find('.world-role'),cast[watched].role);
  setText(find('.world-quote'),cast[watched].lines[mood]);
  const finds=keepsakes.filter((_,i)=>world.relics & (1<<i));
  setText(find('.world-finds'),finds.length?'Specimen cabinet · '+finds.join(' · '):'');
  if(journal.open && lastLog!==world.serial){
    lastLog=world.serial;
    journalList.replaceChildren(...world.log.slice(0,6).map(e=>{
      const li=document.createElement('li'),who=document.createElement('strong');
      who.textContent=cast[e.speaker].name+' · ';li.append(who,document.createTextNode(e.line));return li;
    }));
  }
}
function paint(){if(ready)drawWorld(ctx,world,art,desk.hidden?-1:selected);}
function halt(){cancelAnimationFrame(frame);frame=0;previous=0;}
function suspend(){
  halt();
  if(awaySince)return;
  if(ready && !paused() && !awaySince)awaySince=Date.now();
  save(true);
}
function loop(now){
  frame=0;
  if(!ready || document.hidden || !visible || view.hidden || paused())return;
  const dt=previous?Math.min((now-previous)/1000,.15):0;previous=now;
  if(dt)stepWorld(world,dt);
  paint();
  if(now>=nextText){nextText=now+220;renderText();}
  if(world.time-savedAt>7)save();
  frame=requestAnimationFrame(loop);
}
function resume(){
  if(!ready||!visible||view.hidden||document.hidden||paused()||frame)return;
  if(awaySince){
    const delta=catchUp(world,Date.now()-awaySince);
    awaySince=0;
    if(delta && (delta.made||delta.trips)){
      returnNote='While away · '+delta.made+(delta.made===1?' sample':' samples')+' · '+delta.trips+(delta.trips===1?' trip':' trips');
      returnUntil=world.time+10;
    }
    save(true);paint();renderText();
  }
  frame=requestAnimationFrame(loop);
}
function showDesk(show){
  desk.hidden=!show;open.setAttribute('aria-expanded',String(show));setText(open,show?'Close workshop':'Workshop');
  if(!show)setText(feedback,'');
  paint();renderText();
}
function choose(i){watched=i;selector.value=String(i);manualMood=null;}
function chooseBench(k){
  selected=k;choose(machines[world.bays[k].kind].specialist);
  setText(feedback,'');paint();renderText();
}
function act(kind){
  intervene(world,selected,kind);
  const e=world.log[0];choose(e.speaker);manualMood=e.mood;
  setText(feedback,e.line);save(true);paint();renderText();
}
open.addEventListener('click',()=>showDesk(desk.hidden));
bayButtons.forEach((button,i)=>button.addEventListener('click',()=>chooseBench(i)));
help.addEventListener('click',()=>act('help'));remove.addEventListener('click',()=>act('dismantle'));
selector.addEventListener('change',()=>{choose(Number(selector.value));renderText();});
portrait.addEventListener('click',()=>{
  const pose=world.people[watched].pose;manualMood=((manualMood??(pose===5?2:[3,4].includes(pose)?1:0))+1)%3;renderText();
});
journal.addEventListener('toggle',()=>renderText());
dispatch.addEventListener('click',()=>{
  if(!sendCart(world))return;
  returnUntil=0;setText(feedback,'The rabbit is packing your shipment.');save(true);paint();renderText();help.focus({preventScroll:true});
});
pause.addEventListener('click',()=>{pausedChoice=!paused();awaySince=0;halt();save(true);renderText();resume();});
shift.addEventListener('click',()=>{for(let i=0;i<90;i++)stepWorld(world,.1);setText(feedback,world.log[0].line);save(true);paint();renderText();});
map.addEventListener('click',e=>{
  if(!ready)return;
  const rect=map.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*mapWidth,y=(e.clientY-rect.top)/rect.height*120;
  showDesk(true);
  const near=world.people.map((p,i)=>({i,d:Math.hypot(x-p.x,y-(p.y-19))})).sort((a,b)=>a.d-b.d)[0];
  if(near.d<12){choose(near.i);renderText();return;}
  if(x>=360){
    setText(feedback,freightStatus(world.freight)+'. Full carts leave automatically.');
    if(!dispatch.hidden)dispatch.focus({preventScroll:true});
    return;
  }
  chooseBench(x < (benches[0]+benches[1])/2?0:1);
});
quest.addEventListener('click',()=>{
  suspend();view.hidden=true;journey.hidden=false;
  journey.dispatchEvent(new Event('lab-journey-open'));
});
root.addEventListener('lab-journey-ended',()=>{
  journey.hidden=true;view.hidden=false;paint();renderText();resume();quest.focus({preventScroll:true});
});
root.addEventListener('lab-sample-filed',()=>{
  if(!ready)return;
  fileSample(world);setText(feedback,world.log[0].line);save(true);
});
function prefs(){
  pausedChoice=null;awaySince=0;halt();if(!ready)return;
  renderText();save(true);resume();
}
if(reduce.addEventListener)reduce.addEventListener('change',prefs);
else reduce.addListener(prefs);
document.querySelector('.motion-toggle').addEventListener('click',prefs);
function image(path){return new Promise((ok,fail)=>{const pic=new Image();pic.onload=()=>ok(pic);pic.onerror=fail;pic.src=new URL(path,import.meta.url).href;});}
let starting=false;
async function boot(){
  if(starting||ready||!ctx)return;starting=true;
  try{
    const [sheet,devices,courier]=await Promise.all([image('assets/world-cast.webp'),image('assets/world-machines.webp'),image('assets/world-courier.webp')]);
    world=restore();art={cast:sheet,devices,courier};ready=true;
    find('.world-fallback').hidden=true;canvas.hidden=false;ui.hidden=false;
    selector.value=String(watched);updateQuest();paint();renderText();resume();save(true);
  }catch{starting=false;}
}
function updateQuest(){quest.hidden=journey.querySelector('.lab-enter').hidden;}
journey.addEventListener('lab-journey-ready',updateQuest);
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible){boot();resume();}else suspend();
  },{rootMargin:'0px'}).observe(root);
}else boot();
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else resume();});
window.addEventListener('pagehide',suspend);
window.addEventListener('pageshow',resume);
window.addEventListener('storage',event=>{
  if(!ready||event.key!==key||!event.newValue)return;
  try{
    const entry=JSON.parse(event.newValue);
    if(!validWorld(entry.world))return;
    halt();world=restoreFreight(entry.world);
    pausedChoice=typeof entry.paused==='boolean'?entry.paused:null;
    awaySince=(!visible||view.hidden||document.hidden)&&!paused() ? entry.recordedAt||Date.now() : 0;
    savedAt=world.time;savedSerial=world.serial;lastTickSaved=Math.floor(world.time);lastLog=-1;
    paint();renderText();resume();
  }catch{}
});
