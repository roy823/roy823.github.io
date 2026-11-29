// Coordinates are on the 880 × 240 master painting. Keep the mullions, copper
// tubing, bamboo blind, lantern and veranda railing in front of the landscape.
const opening=new Path2D();
for(const points of [
  'M291 24H307V39H291Z','M310 24H325V39H310Z',
  'M291 42H307V51L304 55H291Z','M311 42H325V50H312Z',
  'M291 58H302V59H291Z','M294 65H302L303 68L298 73H294Z',
  'M313 56H325V73H321L315 66L312 64Z',
  'M331 24H399V73H377L374 69H360L357 65L354 64L352 60L349 57H339L336 52H331Z',
  'M331 58H335L338 60H347L349 63L341 66L338 70V74H331Z',
  'M404 24H415V39H404Z','M418 24H429V39H418Z',
  'M404 42H415V56H404Z','M418 42H429V55H418Z',
  'M404 59H415V73H404Z','M418 59H429V73H418Z',
  'M708 24H719L708 38Z',
  'M708 51L731 25V35H833Q841 48 849 38L853 29V42L846 47L844 57L846 63L852 67L860 65L865 60L866 51L862 47L858 44V25H880V113H708Z',
  'M708 119H741V124H708Z','M748 119H778V124H748Z',
  'M785 119H817V124H785Z','M823 119H847V124H823Z','M853 119H880V124H853Z'
])opening.addPath(new Path2D(points));

const rgb=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const color=v=>'rgb('+v.join(',')+')';
const cap=n=>Math.max(0,Math.min(1,n));
const mod=(x,n)=>(x%n+n)%n;
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}

// Rebuild the painted terrain only when the clock, season, or report changes.
export function prepareVista(image,s,sky,report){
  const land=surface(224,136),ctx=land.getContext('2d',{willReadFrequently:true});
  const i=s.tile<0?sky.season:s.tile,cols=s.tile<0?2:3;
  ctx.drawImage(image,i%cols*224,Math.floor(i/cols)*136,224,136,0,0,224,136);
  if(s.region==='AS'){
    // A tiny hillside torii links the Hakuba backdrop to Gensokyo.
    ctx.fillStyle='#a74636';ctx.fillRect(169,100,2,12);ctx.fillRect(179,100,2,12);
    ctx.fillRect(167,98,16,2);ctx.fillRect(168,102,14,1);
    ctx.fillStyle='#463b47';ctx.fillRect(165,96,20,2);
  }
  const cover=(report?.cloud??0)/100;
  const fog=report?.code===45||report?.code===48;
  const cloud=cap((cover-.15)/.85);
  const px=ctx.getImageData(0,0,224,136),p=px.data;
  const day=sky.daylight,dusk=sky.twilight;
  for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue;
    let r=p[i],g=p[i+1],b=p[i+2];
    if(s.tile>=0&&s.region!=='AN'){
      const leaf=cap((g-b-12)/60)*cap((g-r+10)/38);
      // Evergreen coastal stations retain their foliage through austral winter.
      const deciduous=['EU','SA','NA'].includes(s.region)?1:.32;
      if(sky.season===2){r+=leaf*57*deciduous;g-=leaf*17*deciduous;b-=leaf*13*deciduous;}
      if(sky.season===0){r+=leaf*11;g+=leaf*16;}
      if(sky.season===3){r+=leaf*20*deciduous;g-=leaf*22*deciduous;b+=leaf*24*deciduous;}
    }
    const light=r*.27+g*.52+b*.21;
    const haze=fog?.56:cloud*.17;
    const daylight=[r*.85+16,g*.86+13,b*.87+13];
    const night=[r*.10+light*.09+5,g*.12+light*.10+9,b*.15+light*.17+23];
    const lit=rgb(night,daylight,day);
    const tint=[lit[0]+dusk*31,lit[1]+dusk*8,lit[2]+dusk*7];
    const out=rgb(tint,rgb([37,47,72],[158,171,182],day),haze);
    p[i]=out[0];p[i+1]=out[1];p[i+2]=out[2];
  }
  ctx.putImageData(px,0,0);
  // A few windows glow along inhabited shores after dusk.
  const lamps={AS:[[169,103]],EU:[[113,114],[151,112],[158,113]],AF:[[73,85],[100,86],[130,87]],
    OC:[[101,86],[111,86],[126,87],[155,87],[161,86]],AN:[[187,111]]}[s.region];
  if(lamps && day<.5){
    ctx.globalAlpha=(1-day*2)*.77;
    ctx.fillStyle='#ebba77';for(const [x,y] of lamps)ctx.fillRect(x,y,1,1);
    ctx.globalAlpha=1;
  }
  const top=rgb(rgb([14,24,55],[104,177,212],day),[129,117,159],dusk*.82);
  const horizon=rgb(rgb([35,53,84],[208,230,229],day),[250,177,125],dusk);
  const grey=rgb([35,43,62],[152,165,180],day);
  return {land,top:color(rgb(top,grey,cloud*.85)),horizon:color(rgb(horizon,grey,cloud*.62)),cloud,fog};
}
function celestial(ctx,sky,instant){
  if(sky.daylight>.5){
    const x=Math.round(34+225*cap((sky.solarMinute-330)/800));
    const y=Math.round(38-20*cap(sky.elevation/55));
    ctx.fillStyle='#ffe5aa';ctx.beginPath();ctx.arc(x,y,5,0,2*Math.PI);ctx.fill();
    return;
  }
  ctx.fillStyle='#a6b5cd';
  for(let i=0;i<18;i++)ctx.fillRect((i*43+13)%320,(i*13+7)%46,1,1);
  // Approximate synodic phase relative to the new moon of 2000-01-06.
  const phase=mod((instant-Date.UTC(2000,0,6,18,14))/86400000/29.53059,1)*2*Math.PI;
  ctx.fillStyle='#ece5c9';
  for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){
    const z=36-x*x-y*y;
    if(z>=0&&x*Math.sin(phase)-Math.sqrt(z)*Math.cos(phase)>0)ctx.fillRect(89+x,33+y,1,1);
  }
}

export function outdoorPainter(canvas){
  const ctx=canvas.getContext('2d'),strip=surface(320,128),brush=strip.getContext('2d');
  canvas.width=880;canvas.height=240;
  return (vista,sky,report,instant,motion)=>{
    const t=motion;
    const gradient=brush.createLinearGradient(0,8,0,95);
    gradient.addColorStop(0,vista.top);gradient.addColorStop(1,vista.horizon);
    brush.fillStyle=gradient;brush.fillRect(0,0,320,128);
    if(vista.cloud<.81&&!vista.fog)celestial(brush,sky,instant);
    if(vista.cloud>.1){
      brush.fillStyle=sky.daylight>.45?'#e5eaeb':'#9ca8bd';
      brush.globalAlpha=.16+vista.cloud*.26;
      for(let i=0;i<Math.ceil(vista.cloud*7);i++){
        const x=Math.floor(mod(i*79+t*(.33+(report?.wind??0)*.06),410)-62),y=19+i%4*6;
        brush.fillRect(x,y+3,38+i*2,2);brush.fillRect(x+8,y,19,3);brush.fillRect(x+15,y-2,9,3);
      }
      brush.globalAlpha=1;
    }
    brush.imageSmoothingEnabled=false;brush.drawImage(vista.land,0,9,320,122);
    const code=report?.code;
    const snow=[71,73,75,77,85,86].includes(code);
    const wet=code>=51 && !snow;
    if(snow||wet){
      const heavy=[65,75,82,95,96,99].includes(code);
      const n=heavy?93:snow?58:43;
      brush.fillStyle=snow?'#f4f0e8':sky.daylight>.45?'#dce5ed':'#99b5cf';
      brush.globalAlpha=snow?.86:.64;
      const wind=Math.min(10,report.wind);
      for(let i=0;i<n;i++){
        const x=Math.floor(mod(i*53+t*(snow?2+wind:6+wind)+Math.sin(t*.5+i)*(snow?3:0),320));
        const y=Math.floor(mod(i*37+t*(snow?9+i%6:50+i%19),128));
        brush.fillRect(x,y,snow&&i%4===0?2:1,snow?1:3);if(wet)brush.fillRect(x+1,y+3,1,2);
      }
      brush.globalAlpha=1;
    }
    if(vista.fog){
      brush.fillStyle=sky.daylight>.4?'#d8dbd8':'#788899';
      for(let i=0;i<3;i++){brush.globalAlpha=.09+i*.018;brush.fillRect(0,42+i*19+Math.round(Math.sin(t*.13+i)*2),320,7);}
      brush.globalAlpha=1;
    }
    ctx.clearRect(0,0,880,240);ctx.save();ctx.clip(opening);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(strip,0,0,142,128,289,0,142,128);
    ctx.drawImage(strip,142,0,178,128,702,0,178,128);
    ctx.restore();
  };
}
