// Chase-view painter: sunset sea, six isles, glowing dusk rings, lit cockpit, HUD.
import { CONTENT_COUNTS, MECHANISM_LINE } from './config.js';
function poly(ctx,pts,fill){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
function text(ctx,s,x,y,size,color,align='center'){ctx.fillStyle=color;ctx.font='bold '+size+'px Verdana';ctx.textAlign=align;ctx.fillText(s,x,y);}
function project(f,x,y,z){const dz=Math.max(60,z-f.z);const s=520/dz;return [640+(x-f.x)*s, 360-(y-f.y)*s, s];}
export function render(ctx,state){
  const f=state.flight, sortie=state.sortie;
  const dark=Math.max(0,Math.min(1,1-f.dusk/110));
  const sky=ctx.createLinearGradient(0,0,0,720);
  sky.addColorStop(0,dark>0.6?'#1d2447':'#35507e');sky.addColorStop(0.45,'#e8845a');sky.addColorStop(0.62,'#ffc46b');sky.addColorStop(1,'#7a3b4f');
  ctx.fillStyle=sky;ctx.fillRect(0,0,1280,720);
  // sun sinking with the dusk clock — the mechanism, visible in one frame
  const sunY=250+dark*190;
  ctx.beginPath();ctx.arc(640,sunY,86,0,Math.PI*2);ctx.fillStyle='#fff3b0';ctx.fill();
  ctx.beginPath();ctx.arc(640,sunY,112,0,Math.PI*2);ctx.strokeStyle='rgba(255,196,107,0.55)';ctx.lineWidth=18;ctx.stroke();
  // sea
  const sea=ctx.createLinearGradient(0,430,0,720);sea.addColorStop(0,'#2e6f8e');sea.addColorStop(1,'#173a5e');
  ctx.fillStyle=sea;ctx.fillRect(0,430,1280,290);
  ctx.strokeStyle='rgba(255,220,150,0.7)';ctx.lineWidth=3;
  for(let i=0;i<14;i++){const y=445+i*19,w=60+((i*53)%180);ctx.beginPath();ctx.moveTo(640-w/2+((i*37)%60)-30,y);ctx.lineTo(640+w/2,y);ctx.stroke();}
  // isles left and right, recognisable terrain with palms and lighthouse
  for(let side=-1;side<=1;side+=2){
    const bx=side<0?40:900, by=430;
    poly(ctx,[[bx,by],[bx+120,by-120],[bx+230,by-70],[bx+340,by]],side<0?'#3f7a4e':'#356b46');
    poly(ctx,[[bx+90,by-92],[bx+120,by-120],[bx+160,by-88]],'#5da463');
    ctx.fillStyle='#f4e3c1';ctx.fillRect(bx+150,by-190,26,110);
    ctx.fillStyle='#c94f4f';ctx.fillRect(bx+150,by-190,26,22);ctx.fillRect(bx+150,by-140,26,18);
    ctx.beginPath();ctx.arc(bx+163,by-200,16,0,Math.PI*2);ctx.fillStyle='#ffe98a';ctx.fill();
    for(let i=0;i<5;i++){const px=bx+40+i*58,py=by-38-((i*29)%50);ctx.strokeStyle='#2c5a38';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+8,py-52);ctx.stroke();ctx.strokeStyle='#57a05e';ctx.lineWidth=5;for(let a=0;a<5;a++){ctx.beginPath();ctx.moveTo(px+8,py-52);ctx.lineTo(px+8+Math.cos(a*1.25)*34,py-52+Math.sin(a*1.25)*16-8);ctx.stroke();}}
  }
  poly(ctx,[[520,438],[600,392],[680,392],[760,438]],'#3f7a4e');
  poly(ctx,[[612,438],[632,396],[648,396],[668,438]],'#4a4a52');
  // runway ahead on the destination isle
  const [rx,ry,rs]=project(f,0,20,sortie.runwayZ);
  poly(ctx,[[rx-90*rs,ry+70*rs],[rx-26*rs,ry-30*rs],[rx+26*rs,ry-30*rs],[rx+90*rs,ry+70*rs]],'#4a4a52');
  ctx.strokeStyle='#ffe98a';ctx.lineWidth=Math.max(2,6*rs);ctx.setLineDash([18*rs,14*rs]);ctx.beginPath();ctx.moveTo(rx,ry+66*rs);ctx.lineTo(rx,ry-26*rs);ctx.stroke();ctx.setLineDash([]);
  text(ctx,sortie.to.toUpperCase()+' RUNWAY',rx,ry-52*rs,Math.max(15,30*rs),'#ffffff');
  // dusk rings ahead, next ring biggest and labelled
  const upcoming=sortie.rings.filter(r=>!r.taken&&r.z>f.z-40).sort((a,b)=>a.z-b.z);
  upcoming.slice(0,4).reverse().forEach((ring,i)=>{
    const [x,y,s]=project(f,ring.x,ring.y,ring.z);const r=Math.min(165,Math.max(26,120*s));
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=i===upcoming.slice(0,4).length-1?'#ffe98a':'rgba(255,180,90,0.75)';ctx.lineWidth=Math.max(6,20*s);ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,r*0.82,0,Math.PI*2);ctx.strokeStyle='rgba(255,255,255,0.8)';ctx.lineWidth=3;ctx.stroke();
    if(i===upcoming.slice(0,4).length-1) text(ctx,'+30s',x,y-r-18,34,'#ffe98a');
  });
  // clouds
  ctx.fillStyle='rgba(255,190,150,0.75)';
  [[180,120],[1020,95],[820,170],[330,190]].forEach(([x,y])=>{ctx.beginPath();ctx.ellipse(x,y,110,28,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(x+55,y-16,70,22,0,0,Math.PI*2);ctx.fill();});
  drawAircraft(ctx,f);
  drawCockpit(ctx,f,state);
  drawHud(ctx,f,sortie,state);
  if(state.screen==='title') drawTitle(ctx);
  if(state.screen==='landed'||state.screen==='lost') drawEnd(ctx,state);
  if(state.screen==='refit') drawRefit(ctx,state);
}
function drawAircraft(ctx,f){
  ctx.save();ctx.translate(640,470);ctx.rotate(f.bank*0.55);
  // wings, tail, fuselage — large in frame
  poly(ctx,[[-330,26],[-70,-6],[70,-6],[330,26],[300,58],[60,30],[-60,30],[-300,58]],'#b5522f');
  poly(ctx,[[-330,26],[-70,-6],[70,-6],[330,26],[320,40],[-320,40]],'#e07a45');
  poly(ctx,[[-95,74],[-20,44],[20,44],[95,74],[70,92],[-70,92]],'#8f3f24');
  ctx.beginPath();ctx.ellipse(0,18,54,96,0,0,Math.PI*2);ctx.fillStyle='#f2d5a0';ctx.fill();
  ctx.beginPath();ctx.ellipse(0,-34,34,42,0,0,Math.PI*2);ctx.fillStyle='#7fd4e8';ctx.fill();
  ctx.beginPath();ctx.ellipse(0,-34,34,42,0,0,Math.PI*2);ctx.strokeStyle='#5a3423';ctx.lineWidth=6;ctx.stroke();
  ctx.fillStyle='#5a3423';ctx.fillRect(-7,-118,14,52);
  ctx.beginPath();ctx.ellipse(0,-122,86,13,0,0,Math.PI*2);ctx.fillStyle='rgba(60,40,30,0.75)';ctx.fill();
  ctx.fillStyle='#ffe98a';ctx.beginPath();ctx.arc(-318,42,10,0,Math.PI*2);ctx.arc(318,42,10,0,Math.PI*2);ctx.fill();
  text(ctx,'MAIL',0,58,26,'#7a3b1e');
  ctx.restore();
}
function gauge(ctx,x,y,r,label,value,frac){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle='#1c2433';ctx.fill();
  ctx.strokeStyle='#ffc46b';ctx.lineWidth=4;ctx.stroke();
  const a=Math.PI*0.75+Math.max(0,Math.min(1,frac))*Math.PI*1.5;
  ctx.strokeStyle='#ffe98a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*r*0.78,y+Math.sin(a)*r*0.78);ctx.stroke();
  text(ctx,label,x,y+r+18,15,'#ffd9a0');text(ctx,value,x,y+26,19,'#ffffff');
}
function drawCockpit(ctx,f,state){
  poly(ctx,[[0,720],[0,612],[330,586],[950,586],[1280,612],[1280,720]],'#2a211c');
  poly(ctx,[[0,612],[330,586],[950,586],[1280,612],[1280,632],[950,606],[330,606],[0,632]],'#4a3423');
  gauge(ctx,150,640,40,'ALT FT',String(Math.round(f.y*4)),f.y/520);
  gauge(ctx,300,640,40,'SPEED KT',String(Math.round(f.speed)),f.speed/220);
  gauge(ctx,980,640,40,'HEADING',String(Math.round((f.heading%360+360)%360))+'°',((f.heading%360+360)%360)/360);
  gauge(ctx,1130,640,40,'THROTTLE',Math.round(f.throttle*100)+'%',f.throttle);
  text(ctx,'SORTIE '+(state.sortie.index+1)+' / 12   '+state.sortie.from+' → '+state.sortie.to,640,640,24,'#ffe9c4');
  text(ctx,state.aircraft.name+'  ·  '+state.sortie.weather,640,676,20,'#c9a877');
}
function drawHud(ctx,f,sortie,state){
  ctx.fillStyle='rgba(20,18,34,0.72)';ctx.fillRect(0,0,1280,86);
  text(ctx,'THREAD THE DUSK',24,34,30,'#ffe98a','left');
  text(ctx,MECHANISM_LINE,24,66,19,'#ffffff','left');
  text(ctx,'DUSK '+Math.max(0,Math.ceil(f.dusk))+'s',1010,40,44,f.dusk<20?'#ff7a6b':'#ffe98a');
  text(ctx,'RINGS '+f.ringsTaken+'/'+sortie.rings.length+'   SCORE '+f.score,1010,72,20,'#ffffff');
  if(f.message) text(ctx,f.message,640,122,32,'#ffe98a');
}
function panel(ctx){ctx.fillStyle='rgba(18,16,34,0.82)';ctx.fillRect(190,120,900,470);ctx.strokeStyle='#ffc46b';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(190,120);ctx.lineTo(1090,120);ctx.lineTo(1090,590);ctx.lineTo(190,590);ctx.closePath();ctx.stroke();}
function drawTitle(ctx){
  panel(ctx);
  text(ctx,'THREAD THE DUSK',640,205,64,'#ffe98a');
  text(ctx,MECHANISM_LINE,640,258,25,'#ffffff');
  text(ctx,'12 sorties · 36 rings · 6 isles · 4 aircraft · 18 refits · 24 feats · 3 weathers',640,312,24,'#ffd9a0');
  text(ctx,'Detour for rings to buy daylight — or dive straight for the strip?',640,368,24,'#ffffff');
  text(ctx,'ENTER  fly the evening mail',640,448,32,'#7fd4e8');
  text(ctx,'←→ bank · ↑↓ pitch · Shift/Ctrl throttle',640,505,22,'#c9a877');
}
function drawEnd(ctx,state){
  panel(ctx);const f=state.flight;
  text(ctx,state.screen==='landed'?'MAIL DELIVERED':'LOST TO THE DARK',640,215,54,state.screen==='landed'?'#ffe98a':'#ff7a6b');
  text(ctx,f.message,640,278,27,'#ffffff');
  text(ctx,'Rings threaded '+f.ringsTaken+'   ·   Dusk left '+Math.max(0,Math.ceil(f.dusk))+'s   ·   Score '+f.score,640,345,26,'#ffd9a0');
  text(ctx,'Sortie '+(state.sortie.index+1)+' of 12 — '+state.sortie.from+' → '+state.sortie.to,640,405,24,'#ffffff');
  text(ctx,state.screen==='landed'?'ENTER  choose a refit, fly on':'ENTER  fly it again',640,485,30,'#7fd4e8');
}
function drawRefit(ctx,state){
  panel(ctx);
  text(ctx,'CHOOSE A REFIT',640,195,46,'#ffe98a');
  state.refitChoices.forEach((r,i)=>text(ctx,(i+1)+'   '+r,640,285+i*72,30,'#ffffff'));
  text(ctx,'18 refits in the hangar · press 1, 2 or 3',640,530,22,'#c9a877');
}
