import { benches, machines } from './workshop-world.js';

export function drawWorld(ctx, world, art, selected=-1) {
  ctx.clearRect(0,0,360,120);ctx.imageSmoothingEnabled=false;
  const t=world.time;
  function pixel(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
  function shadow(x,y,rx){ctx.fillStyle='rgba(26,17,32,.56)';ctx.beginPath();ctx.ellipse(x,y,rx,2.4,0,0,Math.PI*2);ctx.fill();}
  function spark(x,y,c){pixel(x-2,y,5,1,c);pixel(x,y-2,1,5,c);pixel(x,y,1,1,'#fff4cf');}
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
    const phase=(i*.17+t*.073)%1, xx=134+((i*23+phase*18)%67);
    pixel(xx,10+(world.weather===1?Math.sin(t+i)*4+i*2:phase*21),world.weather===0?3:1.5,1.5,weatherColors[world.weather]);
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
  layers.sort((a,b)=>a.y-b.y).forEach(item=>item.draw());
}
