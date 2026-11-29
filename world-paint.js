import { benches, machines, routeTimes } from './workshop-world.js?v=engawa1';

export function drawWorld(ctx, world, art, selected=-1) {
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.imageSmoothingEnabled=false;
  const t=world.time;
  function pixel(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
  function shadow(x,y,rx){ctx.fillStyle='rgba(26,17,32,.56)';ctx.beginPath();ctx.ellipse(x,y,rx,2.4,0,0,Math.PI*2);ctx.fill();}
  function spark(x,y,c){pixel(x-2,y,5,1,c);pixel(x,y-2,1,5,c);pixel(x,y,1,1,'#fff4cf');}
  // The dock draws the same bins and manifest used by the production simulation.
  function sample(x,y,kind){
    pixel(x-2,y-4,5,4,'#413247');pixel(x-1,y-5,3,1,'#d0b28a');
    pixel(x-1,y-3,3,2,machines[kind].effect);pixel(x-1,y-3,1,1,'#fff0ce');
  }
  function dock(layers){
    const f=world.freight;
    const ratio=routeTimes[f.phase]?Math.min(1,(t-f.since)/routeTimes[f.phase]):0;
    const eased=ratio*ratio*(3-2*ratio);
    const outbound=f.phase==='outbound',inbound=f.phase==='inbound',unload=f.phase==='unloading';
    const moving=outbound||inbound;
    const packed=f.phase==='loading'?Math.min(f.load.length,Math.floor(ratio*(f.load.length+1))):f.load.length;
    layers.push({y:98,draw:()=>{
      shadow(376,97,12);
      pixel(364,91,25,3,'#372635');pixel(365,90,23,2,'#a27f58');
      pixel(366,93,2,5,'#51382f');pixel(384,93,2,5,'#51382f');
      let slot=0;
      function onShelf(k){
        if(slot<8)sample(368+slot%4*5,90-5*Math.floor(slot/4),k);
        slot++;
      }
      for(let k=0;k<f.bins.length;k++)
        for(let n=0;n<Math.min(8,f.bins[k]);n++)onShelf(k);
      if(f.phase==='loading')f.load.slice(packed).forEach(onShelf);
    }});
    for(let i=0;i<3;i++){
      if(Math.sin(t*(.8+i*.07)+i*2)>.35)pixel(376+i*21+Math.sin(t*.52+i)*5,47+Math.sin(t*.7+i*3)*7,1,1,'#d6d992');
    }
    if(f.phase==='market')return;
    const cx=404+(outbound?eased:inbound?1-eased:0)*66;
    const flip=inbound||unload;
    const roadWave=Math.abs(Math.sin((cx-404)*.39));
    function stamp(cell,x,y,dir){
      ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir,1);
      ctx.drawImage(art.courier,cell*32,0,32,28,-16,-28,32,28);ctx.restore();
    }
    const cy=105-(moving && roadWave>.88?1:0);
    layers.push({y:105,draw:()=>{
      shadow(cx,105,12);stamp(3,cx,cy,flip?-1:1);
      if(inbound||unload){
        const crates=unload?Math.max(0,f.load.length-Math.floor(ratio*(f.load.length+1))):f.load.length;
        for(let i=0;i<crates;i++){
          const px=cx-7+i*4;
          pixel(px,cy-10,4,4,'#584033');pixel(px,cy-11,4,3,'#bf9662');pixel(px+1,cy-11,1,3,'#f0d39c');
        }
      }else f.load.slice(0,packed).forEach((k,i)=>sample(cx-3+i*4,cy-7,k));
    }});
    let rx=cx-16,ground=106,hopHeight=0,face=1,pose=0;
    if(moving){
      rx=cx+(inbound?16:-16);face=inbound?-1:1;
      hopHeight=roadWave*3;pose=roadWave>.36?2:1;
    }else if(unload){
      // Hop around the parked cart to settle on the workshop side again.
      rx=cx+16-32*eased;ground-=Math.sin(ratio*Math.PI)*6;face=-1;
      hopHeight=Math.abs(Math.sin(ratio*Math.PI*2))*2;
      pose=Math.sin(ratio*Math.PI*4)>.1?2:1;
    }else if(f.phase==='loading'){
      rx-=Math.sin(ratio*Math.PI*2)**2*7;pose=Math.sin(ratio*Math.PI*4)>0?1:0;
    }else{
      // Between runs the rabbit takes a few hops along the rail, then folds its ears.
      const beat=(t-f.since)%13;
      const trip=beat>3 && beat<5 ? (beat-3)/2 : beat>=5 && beat<9 ? 1 :
        beat>=9 && beat<11 ? (11-beat)/2 : 0;
      rx-=17*trip;face=beat<8&&beat>3?-1:1;
      if(trip>0&&trip<1){const hop=Math.abs(Math.sin(trip*Math.PI*2));hopHeight=hop*4;pose=hop>.45?2:1;}
      else pose=Math.sin(t*2.2)>.95?1:0;
    }
    layers.push({y:ground,draw:()=>{shadow(rx,ground,5);stamp(pose,rx,ground-hopHeight,face);}});
  }
  function instrument(b,k) {
    const x=benches[k], y=99, amount=b.stage==='build'?b.work/b.need:1;
    shadow(x,y,20);
    if(k===selected){
      pixel(x-26,y+2,8,1,'#e6c594');pixel(x+18,y+2,8,1,'#e6c594');
      pixel(x-26,y-1,1,3,'#e6c594');pixel(x+25,y-1,1,3,'#e6c594');
    }
    if(b.stage==='scrap'){
      for(let i=0;i<8;i++){const ox=(i*13+b.kind*3)%39-19;pixel(x+ox,y-(i%3)*2,4+i%5,2,i%2?'#ad8865':'#727789');}
      if(b.flash>t)for(let i=0;i<5;i++)pixel(x+Math.sin(i*5+t*4)*13,y-9-Math.abs(Math.sin(i+t*5))*8,2,2,'#c3a189');
      return;
    }
    if(b.stage==='build'){
      pixel(x-20,y-3,40,3,'#7d594c');pixel(x-17,y-16,2,14,'#af8c65');
      pixel(x+15,y-16,2,14,'#927e65');pixel(x-17,y-15,34,2,'#b49a74');
    }
    const rows=Math.round(7+47*amount);
    ctx.drawImage(art.devices,b.kind*60,54-rows,60,rows,x-23,y-rows*.76,46,rows*.76);
    if(b.stage==='run'){
      const col=machines[b.kind].effect;
      for(let i=0;i<3;i++){
        const phase=(t*(b.kind===2?.82:.52)+i/3)%1;
        const px=x+(b.kind===1?Math.sin(phase*Math.PI*2)*7:Math.sin(i*3+t)*2);
        pixel(px,y-24-phase*16,2,2,col);
      }
      if(b.tier>1)spark(x+14,y-12,'#e8c78a');
    }
    if(b.stage==='fault'){pixel(x-7,y-29,2,6,'#513644');pixel(x-5,y-24,3,2,'#513644');}
  }
  function person(a,i) {
    const x=Math.round(a.x),y=Math.round(a.y);
    const bob=a.stride?Math.floor(a.distance/4)%2:a.pose===4?+(Math.sin(t*6+i)>.45):a.pose===5?Math.round(Math.abs(Math.sin(t*5))*2):0;
    shadow(x,y,8);
    ctx.save();ctx.translate(x,y-bob);ctx.scale(a.dir,1);
    ctx.drawImage(art.cast,a.pose*42,i*44,42,44,-17,-35,34,36);ctx.restore();
    if(a.pose===4&&Math.sin(t*8+i)>.42) {
      if(i===3){
        for(let j=0;j<3;j++)pixel(x+a.dir*(6+j*2),y-8-(j*3+Math.floor(t*7))%8,2,3,j%2?'#ffdb9a':'#f68e68');
      }else if(i===4){
        for(let j=0;j<3;j++)pixel(x+a.dir*(8+3*Math.cos(t*3+j*2)),y-11+3*Math.sin(t*3+j*2),2,2,'#e4cdfa');
      }else spark(x+a.dir*10,y-8,'#e8c997');
    }
  }
  const weatherColors=['#91ab82','#ddd4ff','#f5a476','#eece79'];
  for(let i=0;i<6;i++){
    const phase=(i*.17+t*.073)%1, xx=149+((i*23+phase*18)%60);
    pixel(xx,15+(world.weather===1?Math.sin(t+i)*2+i*2:phase*18),world.weather===0?3:1.5,1.5,weatherColors[world.weather]);
  }
  // Finished curios stay on the cabinet shelf as later instruments come and go.
  if(world.relics&1){
    pixel(278,46,2,9,'#cab07d');pixel(275,47,4,1,'#ddc189');
    pixel(276,45,2,2,'#a3e6b3');pixel(280,44,2,3,'#eee1fa');
  }
  if(world.relics&2){pixel(293,50,5,4,'#d58461');pixel(294,49,3,3,'#ffd29a');}
  if(world.relics&4){pixel(305,50,5,4,'#a08bb5');pixel(306,48,3,4,'#dac6ff');}
  const layers=world.people.map((p,i)=>({y:p.y,draw:()=>person(p,i)}));
  world.bays.forEach((b,i)=>layers.push({y:99,draw:()=>instrument(b,i)}));
  dock(layers);
  layers.sort((a,b)=>a.y-b.y).forEach(item=>item.draw());
}
