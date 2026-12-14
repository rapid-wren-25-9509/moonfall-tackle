// Scene art: golden-hour harbor, giant moon, pier, fisher, detailed fish. All drawn, no assets.
import { PHASES, SPOTS, SPECIES } from './data.js';
export const SX=264, SY=62, SW=752, SH=578, WATER_Y=392;
const clouds=Array.from({length:7},(_,i)=>({x:(i*173)%SW,y:26+((i*47)%110),s:.7+((i*29)%50)/60}));
const birds=Array.from({length:9},(_,i)=>({x:60+((i*97)%640),y:44+((i*53)%120)}));
export function rodTip(G,t){
  const hx=457, hy=368; // fisher hands (fisher ~1.38x, feet on pier y=528)
  let ang=-.72, len=242;
  if(G.mode==='charge') ang=-.72-G.charge*.55;
  if(G.mode==='cast') ang=-.72+Math.min(1,G.castT*3)*1.15;
  if(G.mode==='fight') ang=-.95+G.tension*.004+Math.sin(t*9)*.02;
  if(G.mode==='wait'||G.mode==='bite') ang=-.62+Math.sin(t*1.4)*.03;
  return {x:hx+Math.cos(ang)*len, y:hy+Math.sin(ang)*len, hx, hy, ang, len};
}
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
export function shade(hex,amt){ const n=parseInt(hex.slice(1),16);
  const f=v=>Math.max(0,Math.min(255,v+amt));
  return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`; }
export function drawMoon(c,x,y,r,phase,glow=true){
  if(glow){ c.fillStyle='rgba(255,236,180,.28)';
    c.beginPath(); c.arc(x,y,r*1.55,0,7); c.fill();
    c.fillStyle='rgba(255,236,180,.3)';
    c.beginPath(); c.arc(x,y,r*1.25,0,7); c.fill(); }
  const g=c.createRadialGradient(x-r*.3,y-r*.3,r*.2,x,y,r);
  g.addColorStop(0,'#fff8e2'); g.addColorStop(1,'#f6dd9e');
  c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,7); c.fill();
  c.fillStyle='rgba(206,164,110,.45)';
  [[-.3,-.2,.15],[.25,.3,.12],[.42,-.34,.09],[-.05,.46,.08],[.12,-.08,.07]].forEach(([dx,dy,dr])=>{
    c.beginPath(); c.arc(x+dx*r,y+dy*r,dr*r,0,7); c.fill(); });
  const k=phase<=4? phase/4 : (8-phase)/4;
  if(k<1){ c.save(); c.beginPath(); c.arc(x,y,r,0,7); c.clip();
    c.fillStyle='rgba(74,44,92,.42)';
    const off=(phase<=4? -1:1)*(k*2*r);
    c.beginPath(); c.ellipse(x+off,y,r*(1-Math.abs(k-.5)*.6),r,0,0,7); c.fill(); c.restore(); }
  c.strokeStyle='rgba(255,190,90,.9)'; c.lineWidth=Math.max(2,r*.03);
  c.beginPath(); c.arc(x,y,r,0,7); c.stroke();
}
export function drawFishIcon(c,x,y,len,color,seen=true,boss=false){
  c.save(); c.translate(x,y); const h=len*.42;
  c.fillStyle=seen?color:'rgba(120,110,95,.35)';
  c.beginPath(); c.moveTo(-len*.3,0); c.lineTo(-len*.55,-h*.8); c.lineTo(-len*.48,0);
  c.lineTo(-len*.55,h*.8); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-len*.38,0);
  c.quadraticCurveTo(0,-h,len*.5,0); c.quadraticCurveTo(0,h,-len*.38,0); c.fill();
  if(seen){ c.fillStyle='#fff'; c.beginPath(); c.arc(len*.28,-h*.18,len*.09,0,7); c.fill();
    c.fillStyle='#26303a'; c.beginPath(); c.arc(len*.3,-h*.18,len*.05,0,7); c.fill(); }
  if(boss){ c.strokeStyle='#e8960c'; c.lineWidth=1.8;
    c.beginPath(); c.arc(0,0,len*.54,0,7); c.stroke(); }
  c.restore();
}
export function drawFish(c,x,y,len,ang,sp,flip=1,alpha=1){
  c.save(); c.translate(x,y); c.rotate(ang); c.scale(flip,1); c.globalAlpha=alpha;
  const h=len*.34;
  if(sp.boss&&len>130){ c.fillStyle='rgba(255,214,110,.3)';
    c.beginPath(); c.arc(0,0,len*.66,0,7); c.fill();
    c.fillStyle='rgba(255,214,110,.3)';
    c.beginPath(); c.arc(0,0,len*.52,0,7); c.fill(); }
  // layered forked tail
  c.fillStyle=shade(sp.color,-42);
  c.beginPath(); c.moveTo(-len*.4,0); c.lineTo(-len*.7,-h*1.05); c.lineTo(-len*.58,-h*.12);
  c.lineTo(-len*.7,h*1.05); c.lineTo(-len*.4,h*.2); c.closePath(); c.fill();
  c.fillStyle=shade(sp.color,-16); c.globalAlpha=alpha*.85;
  c.beginPath(); c.moveTo(-len*.42,0); c.lineTo(-len*.62,-h*.72); c.lineTo(-len*.55,0);
  c.lineTo(-len*.62,h*.72); c.closePath(); c.fill(); c.globalAlpha=alpha;
  c.strokeStyle='rgba(60,30,10,.35)'; c.lineWidth=Math.max(1.6,len*.008);
  for(let i=-2;i<=2;i++){ c.beginPath(); c.moveTo(-len*.44,0);
    c.lineTo(-len*.66,i*h*.42); c.stroke(); }
  // body path (reused for clip)
  const body=()=>{ c.beginPath();
    c.moveTo(-len*.48,0); c.quadraticCurveTo(-len*.12,-h*1.05,len*.3,-h*.5);
    c.quadraticCurveTo(len*.54,-h*.18,len*.54,h*.02);
    c.quadraticCurveTo(len*.52,h*.3,len*.28,h*.58);
    c.quadraticCurveTo(-len*.12,h*1.02,-len*.48,0); c.closePath(); };
  const g=c.createLinearGradient(0,-h,0,h);
  g.addColorStop(0,shade(sp.color,52)); g.addColorStop(.45,sp.color);
  g.addColorStop(.78,shade(sp.color,-14)); g.addColorStop(1,shade(sp.color,-46));
  c.fillStyle=g; body(); c.fill();
  const detailed=len>130;
  if(detailed){ c.save(); body(); c.clip();
  // cream belly
  c.fillStyle='rgba(255,248,225,.55)';
  c.beginPath(); c.ellipse(len*.02,h*.78,len*.46,h*.5,0,0,7); c.fill();
  // scale arcs in rows
  c.strokeStyle='rgba(255,255,255,.4)'; c.lineWidth=Math.max(1.8,len*.011);
  const rows=len>150?4:3, cols=len>150?7:5;
  for(let rI=0;rI<rows;rI++) for(let cI=0;cI<cols;cI++){
    const sx=-len*.36+cI*len*.115+(rI%2)*len*.05, sy=-h*.55+rI*h*.38;
    c.beginPath(); c.arc(sx,sy,len*.062,-.4,Math.PI+.4); c.stroke(); }
  c.strokeStyle='rgba(70,35,10,.22)';
  for(let rI=0;rI<rows;rI++) for(let cI=0;cI<cols;cI++){
    const sx=-len*.36+cI*len*.115+(rI%2)*len*.05, sy=-h*.5+rI*h*.38;
    c.beginPath(); c.arc(sx,sy,len*.062,-.4,Math.PI+.4); c.stroke(); }
  // species pattern: stripes / spots / band
  const pat=(sp.id||0)%3;
  if(pat===0){ c.fillStyle='rgba(60,30,60,.28)';
    for(let i=0;i<3;i++){ const sx=-len*.22+i*len*.2;
      c.beginPath(); c.ellipse(sx,0,len*.035,h*.85,.25,0,7); c.fill(); } }
  else if(pat===1){ c.fillStyle='rgba(255,255,255,.5)';
    for(let i=0;i<9;i++){ const sx=-len*.34+((i*53)%70)/100*len, sy=-h*.5+((i*37)%90)/100*h;
      c.beginPath(); c.arc(sx,sy,len*.022,0,7); c.fill(); } }
  else { c.fillStyle='rgba(255,190,80,.4)';
    c.beginPath(); c.ellipse(-len*.05,0,len*.09,h*.95,.15,0,7); c.fill(); }
  // top sheen
  c.fillStyle='rgba(255,255,255,.35)';
  c.beginPath(); c.ellipse(len*.05,-h*.62,len*.34,h*.24,-.12,0,7); c.fill();
  c.restore(); }
  body(); c.strokeStyle='rgba(70,35,10,.45)'; c.lineWidth=Math.max(2,len*.012); c.stroke();
  // dorsal fin (layered, translucent) + pectoral + pelvic
  c.fillStyle=shade(sp.color,-24); c.globalAlpha=alpha*.92;
  c.beginPath(); c.moveTo(-len*.2,-h*.78); c.quadraticCurveTo(len*.02,-h*1.5,len*.2,-h*.72);
  c.quadraticCurveTo(0,-h*.95,-len*.2,-h*.78); c.fill();
  c.strokeStyle='rgba(70,35,10,.35)'; c.lineWidth=Math.max(1.5,len*.008);
  for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(-len*.14+i*len*.09,-h*.82);
    c.lineTo(-len*.06+i*len*.07,-h*1.32); c.stroke(); }
  c.fillStyle=shade(sp.color,-8);
  c.beginPath(); c.moveTo(len*.1,h*.34); c.quadraticCurveTo(-len*.12,h*1.15,len*.26,h*.62);
  c.quadraticCurveTo(len*.14,h*.42,len*.1,h*.34); c.fill();
  c.beginPath(); c.moveTo(-len*.18,h*.66); c.lineTo(-len*.3,h*1.12); c.lineTo(-len*.02,h*.78);
  c.closePath(); c.fill(); c.globalAlpha=alpha;
  if(sp.boss){ c.fillStyle='#ffcf4d'; c.strokeStyle='#c47a08'; c.lineWidth=2;
    for(let i=0;i<3;i++){ const sx=-len*.04+i*len*.13;
      c.beginPath(); c.moveTo(sx,-h*.92); c.lineTo(sx+len*.05,-h*1.42);
      c.lineTo(sx+len*.11,-h*.86); c.closePath(); c.fill(); c.stroke(); } }
  // gill line
  c.strokeStyle='rgba(60,30,10,.5)'; c.lineWidth=Math.max(2.4,len*.014);
  c.beginPath(); c.arc(len*.28,0,h*.58,-1.15,1.15); c.stroke();
  c.strokeStyle='rgba(255,255,255,.45)'; c.lineWidth=Math.max(1.6,len*.008);
  c.beginPath(); c.arc(len*.31,0,h*.58,-1.1,1.1); c.stroke();
  // big eye with highlight
  const er=Math.max(4,len*.052);
  c.fillStyle='#fff'; c.beginPath(); c.arc(len*.38,-h*.2,er,0,7); c.fill();
  c.strokeStyle='rgba(60,30,10,.5)'; c.lineWidth=2; c.stroke();
  c.fillStyle='#1d2733'; c.beginPath(); c.arc(len*.395,-h*.2,er*.58,0,7); c.fill();
  c.fillStyle='#fff'; c.beginPath(); c.arc(len*.41,-h*.26,er*.24,0,7); c.fill();
  // open mouth on the hook
  c.fillStyle='#7a2436';
  c.beginPath(); c.ellipse(len*.5,h*.14,len*.05,h*.3,.25,0,7); c.fill();
  c.strokeStyle=shade(sp.color,-55); c.lineWidth=Math.max(2.4,len*.014);
  c.beginPath(); c.ellipse(len*.5,h*.14,len*.05,h*.3,.25,0,7); c.stroke();
  c.strokeStyle='#d9dee6'; c.lineWidth=Math.max(2,len*.01);
  c.beginPath(); c.arc(len*.53,h*.02,len*.035,2.6,5.6); c.stroke(); // hook
  c.restore();
}
function pine(c,x,y,h,col){ c.fillStyle=col;
  c.fillRect(x-3,y-h*.16,6,h*.16);
  for(let i=0;i<3;i++){ const w=h*.44*(1-i*.24), yy=y-h*.12-i*h*.27;
    c.beginPath(); c.moveTo(x-w/2,yy); c.lineTo(x,yy-h*.42); c.lineTo(x+w/2,yy); c.closePath(); c.fill(); } }
function house(c,x,base,w,h,wall,roof){
  c.fillStyle=wall; c.fillRect(x,base-h,w,h);
  c.fillStyle=roof; c.beginPath();
  c.moveTo(x-5,base-h); c.lineTo(x+w/2,base-h-w*.42); c.lineTo(x+w+5,base-h); c.closePath(); c.fill();
  c.fillStyle='#ffe9a3';
  const cols=Math.max(1,Math.floor(w/22));
  for(let i=0;i<cols;i++) for(let j=0;j<Math.floor(h/26);j++)
    c.fillRect(x+7+i*22,base-h+10+j*26,10,13);
  c.fillStyle='rgba(90,45,25,.85)'; c.fillRect(x+w/2-6,base-20,12,20);
}
function boat(c,x,y,s,sail='#fff6df'){
  c.fillStyle='#8a4d2a'; c.beginPath();
  c.moveTo(x-34*s,y); c.lineTo(x+34*s,y); c.lineTo(x+22*s,y+13*s); c.lineTo(x-22*s,y+13*s);
  c.closePath(); c.fill();
  c.strokeStyle='#5d3a1a'; c.lineWidth=3*s;
  c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-52*s); c.stroke();
  c.fillStyle=sail; c.beginPath();
  c.moveTo(x+3*s,y-50*s); c.lineTo(x+3*s,y-4*s); c.lineTo(x+30*s,y-4*s); c.closePath(); c.fill();
  c.fillStyle='#ff8a6b'; c.beginPath();
  c.moveTo(x-3*s,y-46*s); c.lineTo(x-3*s,y-4*s); c.lineTo(x-24*s,y-4*s); c.closePath(); c.fill();
  c.fillStyle='rgba(255,255,255,.5)';
  c.beginPath(); c.ellipse(x,y+18*s,38*s,4*s,0,0,7); c.fill();
}
function stringLights(c,x1,y1,x2,y2,sag,n,t){
  c.strokeStyle='rgba(90,50,30,.65)'; c.lineWidth=2; c.beginPath();
  c.moveTo(x1,y1); c.quadraticCurveTo((x1+x2)/2,Math.max(y1,y2)+sag,x2,y2); c.stroke();
  const cols=['#ffcf4d','#ff8a6b','#7fe0c8','#ffb3d9','#fff3c8'];
  for(let i=1;i<n;i++){ const k=i/n;
    const x=(1-k)*(1-k)*x1+2*(1-k)*k*(x1+x2)/2+k*k*x2;
    const y=(1-k)*(1-k)*y1+2*(1-k)*k*(Math.max(y1,y2)+sag)+k*k*y2;
    c.fillStyle='rgba(255,220,140,.35)';
    c.beginPath(); c.arc(x,y+7,10,0,7); c.fill();
    c.fillStyle=cols[i%5]; c.beginPath(); c.arc(x,y+7,3.6+Math.sin(t*3+i)*.5,0,7); c.fill(); }
}
function lanternPost(c,x,y,t,h=92){ c.fillStyle='#5d3a1a'; c.fillRect(x-3.5,y-h,7,h);
  const ly=y-h-14;
  c.fillStyle='rgba(255,200,100,.32)';
  c.beginPath(); c.arc(x,ly,46,0,7); c.fill();
  c.fillStyle='rgba(255,200,100,.35)';
  c.beginPath(); c.arc(x,ly,30,0,7); c.fill();
  c.fillStyle='#ffcf6b'; rr(c,x-11,ly-14,22,28,6); c.fill();
  c.strokeStyle='#7a3b1e'; c.lineWidth=2.6; c.stroke();
  c.fillStyle='#fff6d8'; c.beginPath(); c.arc(x,ly,6+Math.sin(t*7)*1.3,0,7); c.fill();
  c.fillStyle='#7a3b1e'; c.beginPath();
  c.moveTo(x-15,ly-14); c.lineTo(x,ly-26); c.lineTo(x+15,ly-14); c.closePath(); c.fill(); }
function reed(c,x,y,t){ c.strokeStyle='rgba(46,160,90,.9)'; c.lineWidth=3.4; c.beginPath();
  c.moveTo(x,y); c.quadraticCurveTo(x+Math.sin(t)*5,y-38,x+Math.sin(t*1.3)*10,y-64); c.stroke();
  c.fillStyle='#a8763a'; c.fillRect(x+Math.sin(t*1.3)*10-3.5,y-80,7,18); }
function crystal(c,x,y,h){ c.fillStyle='rgba(150,240,255,.92)';
  c.beginPath(); c.moveTo(x-14,y); c.lineTo(x,y-h); c.lineTo(x+14,y); c.closePath(); c.fill();
  c.fillStyle='rgba(255,255,255,.8)';
  c.beginPath(); c.moveTo(x,y-h); c.lineTo(x+14,y); c.lineTo(x+2,y); c.closePath(); c.fill();
  c.strokeStyle='rgba(20,120,150,.6)'; c.lineWidth=2;
  c.beginPath(); c.moveTo(x-14,y); c.lineTo(x,y-h); c.lineTo(x+14,y); c.stroke(); }
function kelp(c,x,y,h,t,col){ c.strokeStyle=col; c.lineWidth=6; c.lineCap='round'; c.beginPath();
  c.moveTo(x,y);
  c.bezierCurveTo(x+Math.sin(t+x)*14,y-h*.35,x-Math.sin(t+x)*14,y-h*.7,x+Math.sin(t*1.2+x)*16,y-h);
  c.stroke(); c.fillStyle=col;
  for(let i=1;i<=3;i++){ const yy=y-h*i/3.4;
    c.beginPath(); c.ellipse(x+Math.sin(t+x)*12+(i%2?11:-11),yy,13,5,i%2?.6:-.6,0,7); c.fill(); } }
function coral(c,x,y,s,col){ c.strokeStyle=col; c.lineWidth=6*s; c.lineCap='round';
  [[0,0,0,-34],[-4,-16,-20,-38],[4,-18,20,-42],[0,-26,-8,-50]].forEach(([x1,y1,x2,y2])=>{
    c.beginPath(); c.moveTo(x+x1*s,y+y1*s); c.lineTo(x+x2*s,y+y2*s); c.stroke(); });
  c.fillStyle=col;
  [[0,-36],[-21,-40],[21,-44],[-9,-52]].forEach(([dx,dy])=>{
    c.beginPath(); c.arc(x+dx*s,y+dy*s,5*s,0,7); c.fill(); }); }
export function drawScene(c,G,t){
  const spot=SPOTS[G.spot], ph=PHASES[G.phase];
  c.save(); c.beginPath(); c.rect(SX,SY,SW,SH); c.clip();
  // golden-hour sky
  let g=c.createLinearGradient(0,SY,0,WATER_Y);
  g.addColorStop(0,spot.sky[0]); g.addColorStop(.62,spot.sky[1]); g.addColorStop(1,'#ffe9b8');
  c.fillStyle=g; c.fillRect(SX,SY,SW,WATER_Y-SY);
  // puffy clouds
  clouds.forEach((cl,i)=>{ const x=SX+((cl.x+t*7*(i%3+1))%(SW+160))-80, y=SY+cl.y;
    c.fillStyle=i%2?'rgba(255,244,220,.92)':'rgba(255,214,190,.9)';
    [[0,0,44],[38,6,32],[-38,8,30],[12,-14,30]].forEach(([dx,dy,r])=>{
      c.beginPath(); c.ellipse(x+dx*cl.s,y+dy*cl.s,r*cl.s,r*.52*cl.s,0,0,7); c.fill(); }); });
  // birds
  c.strokeStyle='rgba(90,50,70,.75)'; c.lineWidth=2.4; c.lineCap='round';
  birds.forEach((b,i)=>{ const x=SX+b.x+Math.sin(t*.5+i)*8, y=SY+b.y, f=Math.sin(t*6+i*2)*4;
    c.beginPath(); c.moveTo(x-9,y+f); c.quadraticCurveTo(x-3,y-4,x,y);
    c.quadraticCurveTo(x+3,y-4,x+9,y+f); c.stroke(); });
  if(G.weather==='AURORA'){ for(let i=0;i<3;i++){ c.globalAlpha=.2;
    c.fillStyle=['#5cffbe','#6fb8ff','#ff9ad5'][i]; c.beginPath();
    for(let x=0;x<=SW;x+=24){ const y=SY+40+i*28+Math.sin(x*.012+t*.7+i)*20;
      x===0?c.moveTo(SX+x,y):c.lineTo(SX+x,y); }
    for(let x=SW;x>=0;x-=24){ const y=SY+82+i*28+Math.sin(x*.012+t*.7+i)*20; c.lineTo(SX+x,y); }
    c.closePath(); c.fill(); } c.globalAlpha=1; }
  // GIANT low moon disc = backdrop
  drawMoon(c,SX+SW-172,240,104,G.phase);
  // moon-phase arc across the top of the stage (on a teal band so it reads)
  c.fillStyle='rgba(11,74,92,.45)'; rr(c,SX+118,SY+6,SW-236,46,23); c.fill();
  c.strokeStyle='rgba(255,246,220,.65)'; c.lineWidth=2; c.stroke();
  for(let i=0;i<8;i++){ const k=i/7, x=SX+150+k*(SW-300), y=SY+34-Math.sin(k*Math.PI)*16;
    if(i===G.phase){ c.fillStyle='rgba(255,246,220,.95)';
      c.beginPath(); c.arc(x,y,17,0,7); c.fill();
      c.strokeStyle='#ff6b3d'; c.lineWidth=3; c.stroke(); }
    drawMoon(c,x,y,i===G.phase?13:10,i,false); }
  // layered mountains
  c.fillStyle='rgba(146,90,130,.5)'; c.beginPath(); c.moveTo(SX,WATER_Y);
  [[0,-96],[130,-178],[270,-110],[410,-196],[550,-118],[680,-164],[752,-104]]
    .forEach(([x,y])=>c.lineTo(SX+x,WATER_Y+y));
  c.lineTo(SX+SW,WATER_Y); c.closePath(); c.fill();
  c.fillStyle='rgba(84,110,120,.62)'; c.beginPath(); c.moveTo(SX,WATER_Y);
  [[0,-52],[150,-104],[310,-60],[470,-116],[620,-66],[752,-92]]
    .forEach(([x,y])=>c.lineTo(SX+x,WATER_Y+y));
  c.lineTo(SX+SW,WATER_Y); c.closePath(); c.fill();
  for(let i=0;i<15;i++) pine(c,SX+16+i*52+((i*29)%20),WATER_Y+2,44+((i*37)%44),'rgba(30,90,80,.8)');
  // harbor village along the horizon
  const walls=['#fff1d6','#ffd9c2','#d8f0e2','#ffe9a3','#f6d8e8','#d2ecf6'];
  const roofs=['#c4503a','#a83e4d','#7a4d8f','#c46a1e','#3e7a8f','#b84d6b'];
  [[596,54,64],[656,44,52],[706,60,78],[772,46,58],[824,56,70],[886,44,54],[936,58,72]]
    .forEach(([x,w,h],i)=>house(c,x,WATER_Y+2,w,h,walls[i%6],roofs[i%6]));
  [[276,46,52],[326,40,44]].forEach(([x,w,h],i)=>house(c,x,WATER_Y+2,w,h,walls[i+2],roofs[i+3]));
  // spot landmarks
  if(G.spot===2){ // Ember Falls waterfall, right side
    c.fillStyle='rgba(120,70,90,.85)'; c.beginPath();
    c.moveTo(SX+612,WATER_Y); c.lineTo(SX+648,SY+96); c.lineTo(SX+752,SY+96);
    c.lineTo(SX+752,WATER_Y); c.closePath(); c.fill();
    const wg=c.createLinearGradient(0,SY+96,0,WATER_Y+40);
    wg.addColorStop(0,'rgba(255,246,220,.95)'); wg.addColorStop(1,'rgba(160,230,240,.85)');
    c.fillStyle=wg; c.fillRect(SX+664,SY+96,58,WATER_Y-SY-56);
    c.fillStyle='rgba(255,255,255,.75)';
    for(let i=0;i<8;i++) c.fillRect(SX+668+i*7,SY+96+((t*260+i*53)%300),3,54);
    c.fillStyle='rgba(255,255,255,.85)';
    for(let i=0;i<12;i++){ c.beginPath();
      c.ellipse(SX+668+((i*37)%56),WATER_Y+34+((i*23)%16),13,6,0,0,7); c.fill(); }
    pine(c,SX+636,SY+120,64,'rgba(30,90,70,.95)'); pine(c,SX+742,SY+118,54,'rgba(30,90,70,.95)');
  }
  if(G.spot===1){ for(let i=0;i<24;i++) reed(c,SX+330+i*18,WATER_Y+96+((i*41)%80),t+i); }
  if(G.spot===3){ for(let i=0;i<6;i++) crystal(c,SX+360+i*72,WATER_Y+110+((i*53)%54),40+((i*29)%30)); }
  if(G.spot===5){ for(let i=0;i<26;i++){ c.globalAlpha=.45+.5*Math.abs(Math.sin(t*2+i));
    c.fillStyle='#fff3c8'; c.beginPath();
    c.arc(SX+((i*173)%SW),SY+30+((i*97)%240),2.2,0,7); c.fill(); } c.globalAlpha=1; }
  // water (teal)
  g=c.createLinearGradient(0,WATER_Y,0,SY+SH);
  g.addColorStop(0,spot.water[0]); g.addColorStop(.45,spot.water[1]); g.addColorStop(1,'#0a4a63');
  c.fillStyle=g; c.fillRect(SX,WATER_Y,SW,SY+SH-WATER_Y);
  // golden reflection path under the moon
  const mx=SX+SW-172;
  for(let i=0;i<24;i++){ const y=WATER_Y+8+i*9.5, w=20+i*4+Math.sin(t*2.4+i)*9;
    c.globalAlpha=.4*ph.light+.1; c.fillStyle='#ffe9a3';
    rr(c,mx-w/2+Math.sin(t*1.8+i*1.7)*8,y,w,3.6,2); c.fill(); }
  c.globalAlpha=1;
  // sparkle wave lines
  c.strokeStyle='rgba(255,255,255,.4)'; c.lineWidth=2.2;
  for(let r=0;r<5;r++){ c.beginPath();
    for(let x=0;x<=SW;x+=16){ const y=WATER_Y+18+r*24+Math.sin(x*.03+t*2+r*1.6)*3.2;
      x===0?c.moveTo(SX+x,y):c.lineTo(SX+x,y); } c.stroke(); }
  boat(c,606,WATER_Y+16,.72); boat(c,958,WATER_Y+38,.9,'#ffe9c8'); boat(c,700,WATER_Y+8,.5,'#ffd9e8');
  // ---- underwater band: rays, kelp, coral, bubbles, colored fish
  const ug=c.createLinearGradient(0,478,0,640);
  ug.addColorStop(0,'rgba(10,90,110,.28)'); ug.addColorStop(1,'rgba(6,58,84,.72)');
  c.fillStyle=ug; c.beginPath(); c.moveTo(SX,640); c.lineTo(SX,492);
  for(let x=0;x<=SW;x+=32) c.lineTo(SX+x,486+Math.sin(x*.02+t*1.6)*7);
  c.lineTo(SX+SW,640); c.closePath(); c.fill();
  c.fillStyle='rgba(255,240,190,.13)';
  for(let i=0;i<5;i++){ const x=SX+330+i*105;
    c.beginPath(); c.moveTo(x,478); c.lineTo(x+34,478); c.lineTo(x-26,640); c.lineTo(x-64,640);
    c.closePath(); c.fill(); }
  G.shadows.forEach(s=>drawFish(c,s.x,s.y,s.len,s.dir>0?Math.sin(t*3+s.len)*.08:Math.PI+Math.sin(t*3+s.len)*.08,s.sp,s.dir>0?1:-1,.92));
  for(let i=0;i<9;i++) kelp(c,SX+330+i*52,642,74+((i*41)%56),t+i,i%2?'rgba(32,170,110,.9)':'rgba(24,140,120,.9)');
  coral(c,SX+392,640,1,'#ff8a6b'); coral(c,SX+560,642,.8,'#ff6b9a');
  coral(c,SX+700,640,1.1,'#ffb36b'); coral(c,SX+716,642,.7,'#c98aff');
  c.strokeStyle='rgba(255,255,255,.65)'; c.lineWidth=1.8;
  for(let i=0;i<26;i++){ const bx=SX+320+((i*89)%420), by=636-((t*26+i*47)%140);
    c.beginPath(); c.arc(bx,by,2.4+(i%3)*1.4,0,7); c.stroke(); }
  // sandy floor glints
  c.fillStyle='rgba(255,226,160,.5)';
  for(let i=0;i<20;i++){ c.beginPath();
    c.ellipse(SX+320+((i*67)%430),634-((i*13)%8),9,2.6,0,0,7); c.fill(); }
  // ---- pier (foreground, detailed)
  const deckY=528;
  c.fillStyle='rgba(6,50,70,.45)';
  c.beginPath(); c.ellipse(SX+160,deckY+96,190,15,0,0,7); c.fill();
  c.fillStyle='#6b4423';
  [24,118,214,292].forEach(dx=>{ c.fillRect(SX+dx,deckY+10,17,104);
    c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(SX+dx,deckY+58,17,5); c.fillStyle='#6b4423'; });
  c.strokeStyle='rgba(70,40,18,.8)'; c.lineWidth=7;
  c.beginPath(); c.moveTo(SX+30,deckY+96); c.lineTo(SX+128,deckY+16);
  c.moveTo(SX+220,deckY+96); c.lineTo(SX+306,deckY+16); c.stroke();
  c.fillStyle='#8a5a30'; c.fillRect(SX-4,deckY,322,17);
  for(let i=0;i<10;i++){ c.fillStyle=i%2?'#a06a38':'#96622f';
    c.fillRect(SX+i*32,deckY,29,17);
    c.strokeStyle='rgba(90,50,20,.5)'; c.lineWidth=1.6;
    c.beginPath(); c.moveTo(SX+i*32+4,deckY+8); c.lineTo(SX+i*32+25,deckY+8); c.stroke(); }
  c.fillStyle='#6b4423'; c.fillRect(SX-4,deckY+17,322,7);
  // crates
  const crate=(x,y,s)=>{ c.fillStyle='#b07a3e'; c.fillRect(x,y,s,s);
    c.strokeStyle='#7a4d1e'; c.lineWidth=3; c.strokeRect(x,y,s,s);
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+s,y+s); c.moveTo(x+s,y); c.lineTo(x,y+s); c.stroke(); };
  crate(SX+22,deckY-46,46); crate(SX+34,deckY-84,38);
  drawFish(c,SX+52,deckY-88,40,-.4,SPECIES[2]);
  // tackle box + coiled rope
  c.fillStyle='#c4503a'; rr(c,SX+196,deckY-30,54,30,6); c.fill();
  c.strokeStyle='#7a2c1e'; c.lineWidth=2.6; c.stroke();
  c.fillStyle='#ffe9a3'; c.fillRect(SX+196,deckY-19,54,5);
  c.strokeStyle='#5d3a1a'; c.lineWidth=4;
  c.beginPath(); c.arc(SX+223,deckY-32,12,Math.PI,0); c.stroke();
  c.strokeStyle='#d9b878'; c.lineWidth=5;
  [16,11,6].forEach(r=>{ c.beginPath(); c.ellipse(SX+168,deckY-6,r*1.5,r*.62,0,0,7); c.stroke(); });
  // bucket with fish tails
  c.fillStyle='#3e7a8f'; c.beginPath();
  c.moveTo(SX+258,deckY-42); c.lineTo(SX+302,deckY-42); c.lineTo(SX+294,deckY);
  c.lineTo(SX+266,deckY); c.closePath(); c.fill();
  c.strokeStyle='#1d4d5e'; c.lineWidth=2.6; c.stroke();
  c.fillStyle='rgba(255,255,255,.4)'; c.fillRect(SX+262,deckY-34,36,5);
  drawFish(c,SX+274,deckY-48,42,-1.15,SPECIES[1]);
  drawFish(c,SX+292,deckY-46,38,-1.85,SPECIES[0]);
  lanternPost(c,SX+96,deckY,t+1,104);
  lanternPost(c,SX+312,deckY,t+3,74);
  // cat watching the bucket
  const catX=SX+128,catY=deckY;
  c.fillStyle='#e8862e';
  c.beginPath(); c.ellipse(catX,catY-17,17,19,0,0,7); c.fill();
  c.beginPath(); c.arc(catX+4,catY-42,13,0,7); c.fill();
  [[-6,-52],[12,-52]].forEach(([dx,dy])=>{ c.beginPath();
    c.moveTo(catX+dx-6,catY+dy+8); c.lineTo(catX+dx,catY+dy-4);
    c.lineTo(catX+dx+7,catY+dy+8); c.closePath(); c.fill(); });
  c.strokeStyle='#e8862e'; c.lineWidth=7; c.lineCap='round'; c.beginPath();
  c.moveTo(catX-14,catY-6); c.quadraticCurveTo(catX-34,catY-10,catX-30,catY-34+Math.sin(t*2.4)*5);
  c.stroke();
  c.strokeStyle='rgba(140,70,20,.7)'; c.lineWidth=3;
  [-24,-15].forEach(dy=>{ c.beginPath(); c.moveTo(catX-13,catY+dy);
    c.lineTo(catX+13,catY+dy); c.stroke(); });
  c.fillStyle='#26303a'; c.beginPath(); c.arc(catX+10,catY-44,2.4,0,7); c.fill();
  // gull on the end post
  const gx=SX+312,gy=deckY-74;
  c.fillStyle='#fff'; c.beginPath(); c.ellipse(gx-2,gy-8,16,10,-.25,0,7); c.fill();
  c.beginPath(); c.arc(gx+12,gy-17,8,0,7); c.fill();
  c.fillStyle='#d9e4ee'; c.beginPath(); c.ellipse(gx-5,gy-10,11,6,-.4,0,7); c.fill();
  c.fillStyle='#ff9a3d'; c.beginPath();
  c.moveTo(gx+19,gy-18); c.lineTo(gx+31,gy-14); c.lineTo(gx+19,gy-12); c.closePath(); c.fill();
  c.fillStyle='#26303a'; c.beginPath(); c.arc(gx+14,gy-19,2,0,7); c.fill();
  stringLights(c,SX+6,SY+44,SX+250,SY+18,44,9,t);
  stringLights(c,SX+520,SY+16,SX+746,SY+52,46,9,t+2);
  drawFisher(c,G,t);
  // ---- line to bobber / fish mouth
  const tip=rodTip(G,t);
  let mouth=null;
  if((G.mode==='fight'||G.mode==='caught')&&G.hooked){
    const f=G.fishPos;
    mouth={x:f.x+f.flip*Math.cos(f.ang)*f.len*.52, y:f.y+f.flip*Math.sin(f.ang)*f.len*.52};
  }
  const target=mouth||(G.bobber.x?G.bobber:null);
  if(target&&G.mode!=='idle'&&G.mode!=='charge'){
    c.strokeStyle=G.mode==='fight'&&G.tension>78?'#ff4d2e':'rgba(255,252,240,.95)';
    c.lineWidth=G.mode==='fight'?3:2; c.beginPath(); c.moveTo(tip.x,tip.y);
    const sag=G.mode==='fight'?4+G.tension*.08:44;
    c.quadraticCurveTo((tip.x+target.x)/2,(tip.y+target.y)/2+sag,target.x,target.y); c.stroke();
    if(G.mode==='fight'){ // motion arcs around the surging fish
      c.strokeStyle='rgba(255,255,255,.75)'; c.lineWidth=3.4; c.lineCap='round';
      for(let i=0;i<3;i++){ c.beginPath();
        c.arc(G.fishPos.x,G.fishPos.y,G.fishPos.len*(.58+i*.13),
          -.6-i*.22+Math.sin(t*7)*.06,.75+i*.22); c.stroke(); } }
  }
  if((G.mode==='wait'||G.mode==='bite')&&G.bobber.x){
    const by=G.bobber.y+Math.sin(t*3)*3-(G.mode==='bite'?7:0);
    c.strokeStyle='rgba(255,255,255,.75)'; c.lineWidth=2.4;
    c.beginPath(); c.ellipse(G.bobber.x,by+9,22+Math.sin(t*4)*5,6.5,0,0,7); c.stroke();
    c.beginPath(); c.ellipse(G.bobber.x,by+10,36+Math.sin(t*4+1)*6,9,0,0,7); c.stroke();
    c.fillStyle='#e8452c'; c.beginPath(); c.arc(G.bobber.x,by,10,Math.PI,0); c.fill();
    c.fillStyle='#fff4e0'; c.beginPath(); c.arc(G.bobber.x,by,10,0,Math.PI); c.fill();
    c.strokeStyle='#7a2c1e'; c.lineWidth=2;
    c.beginPath(); c.arc(G.bobber.x,by,10,0,7); c.stroke();
    c.fillRect(G.bobber.x-1.8,by-22,3.6,13);
    if(G.mode==='bite'){ c.fillStyle='#ffcf4d'; c.font='900 58px system-ui'; c.textAlign='center';
      c.strokeStyle='#7a2c00'; c.lineWidth=9; c.strokeText('!',G.bobber.x,by-40);
      c.fillText('!',G.bobber.x,by-40); }
  }
  if((G.mode==='fight'||G.mode==='caught')&&G.hooked){
    const f=G.fishPos;
    // foam ring + arcing droplets where it breaches
    const fy=Math.min(512,f.y+f.len*.34);
    c.strokeStyle='rgba(255,255,255,.9)'; c.lineWidth=4;
    c.beginPath(); c.ellipse(f.x-16,fy,f.len*.42,15+Math.sin(t*6)*3,0,0,7); c.stroke();
    c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=3;
    c.beginPath(); c.ellipse(f.x-16,fy+8,f.len*.56,20,0,0,7); c.stroke();
    c.fillStyle='rgba(255,255,255,.95)';
    for(let i=0;i<22;i++){ const k=i/21, dx=(k-.5)*f.len*1.05;
      const dy=-Math.sin(k*Math.PI)*(46+((i*37)%40));
      c.beginPath(); c.arc(f.x-16+dx,fy+dy,2.6+(i%3)*1.5,0,7); c.fill(); }
    drawFish(c,f.x,f.y,f.len,f.ang,G.hooked,f.flip);
    // coin burst
    const worth=G.fishWorth||Math.round(G.hooked.coins*(G.hookedKg/G.hooked.kg)*ph.value);
    for(let i=0;i<9;i++){ const a=-.4-i*.32, d=f.len*.44+((i*29)%26);
      const cx=f.x+Math.cos(a)*d, cy=f.y+Math.sin(a)*d*.72-16;
      c.fillStyle='#ffcf4d'; c.beginPath(); c.arc(cx,cy,8-(i%3),0,7); c.fill();
      c.strokeStyle='#c47a08'; c.lineWidth=2; c.stroke();
      c.fillStyle='#8a5a08'; c.font='900 9px system-ui'; c.textAlign='center';
      c.fillText('c',cx,cy+3.4); }
    // name plate + rarity/coin ribbon (clear of the callout)
    c.font='900 16px system-ui';
    const label=`${G.hooked.name} · ${G.hookedKg.toFixed(1)}kg`;
    const tw=c.measureText(label).width+30;
    const py=Math.max(SY+150,f.y-f.len*.46-52);
    c.fillStyle='rgba(255,246,220,.96)'; rr(c,f.x-tw/2,py,tw,30,15); c.fill();
    c.strokeStyle=G.hooked.boss?'#e8960c':'#0e7a8f'; c.lineWidth=3; c.stroke();
    c.fillStyle='#4a2c14'; c.textAlign='center'; c.fillText(label,f.x,py+21);
    const rib=`★ ${G.hooked.rarity} · +${worth.toLocaleString('en-US')}c`;
    c.font='900 14.5px system-ui'; const rw=c.measureText(rib).width+28;
    c.fillStyle=G.hooked.boss?'#ff6b3d':'#0e9b8f'; rr(c,f.x-rw/2,py+36,rw,25,12); c.fill();
    c.strokeStyle='rgba(255,246,220,.9)'; c.lineWidth=2; c.stroke();
    c.fillStyle='#fff'; c.fillText(rib,f.x,py+53);
  }
  G.particles.forEach(p=>{ c.globalAlpha=Math.max(0,p.life); c.fillStyle=p.col;
    c.beginPath(); c.arc(p.x,p.y,p.r,0,7); c.fill(); });
  c.globalAlpha=1;
  if(G.weather==='RAIN'){ c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=2.2; c.beginPath();
    for(let i=0;i<80;i++){ const x=SX+((i*113+t*430)%SW), y=SY+((i*71+t*650)%SH);
      c.moveTo(x,y); c.lineTo(x-6,y+16); } c.stroke(); }
  if(G.weather==='MIST'){ c.fillStyle='rgba(255,248,230,.2)';
    for(let i=0;i<4;i++){ c.beginPath();
      c.ellipse(SX+180+i*170+Math.sin(t*.4+i)*30,WATER_Y+26+i*44,190,25,0,0,7); c.fill(); } }
  c.restore();
  c.strokeStyle='#7a3b2e'; c.lineWidth=3.4; c.strokeRect(SX,SY,SW,SH);
}
function drawFisher(c,G,t){
  const fx=405, fy=528, S=1.38;
  const lean=G.mode==='fight'? .15+G.tension*.0016 : G.mode==='charge'? -.12-G.charge*.14 : Math.sin(t*1.4)*.02;
  c.fillStyle='rgba(6,50,70,.35)';
  c.beginPath(); c.ellipse(fx+8,fy+4,58,9,0,0,7); c.fill();
  c.save(); c.translate(fx,fy); c.scale(S,S); c.rotate(lean);
  // legs + boots
  c.fillStyle='#2e5e6b'; c.fillRect(-18,-74,16,66); c.fillRect(5,-74,16,66);
  c.fillStyle='#3a2412'; rr(c,-22,-13,25,13,4); c.fill(); rr(c,2,-13,27,13,4); c.fill();
  c.fillStyle='#ffcf6b'; c.fillRect(-18,-76,16,6); c.fillRect(5,-76,16,6);
  // coat (coral-orange, chunky outline)
  const g=c.createLinearGradient(0,-168,0,-58);
  g.addColorStop(0,'#ff9a3d'); g.addColorStop(1,'#e85d2e');
  c.fillStyle=g; c.beginPath();
  c.moveTo(-32,-62); c.quadraticCurveTo(-39,-142,-17,-164); c.lineTo(23,-164);
  c.quadraticCurveTo(41,-134,34,-62); c.closePath(); c.fill();
  c.strokeStyle='rgba(122,44,20,.65)'; c.lineWidth=3; c.stroke();
  c.fillStyle='#fff1d6'; rr(c,-14,-150,30,52,8); c.fill(); // shirt panel
  c.fillStyle='#7a3b1e'; c.fillRect(-33,-84,68,11); // belt
  c.fillStyle='#ffcf4d'; rr(c,-6,-85,14,13,3); c.fill();
  c.strokeStyle='rgba(122,44,20,.6)'; c.lineWidth=3;
  c.beginPath(); c.moveTo(16,-162); c.lineTo(16,-86); c.stroke();
  c.fillStyle='#7a3b1e'; rr(c,-27,-66,18,15,4); c.fill(); // pocket
  // scarf flowing
  c.fillStyle='#0e9b8f'; rr(c,-20,-174,44,16,8); c.fill();
  c.beginPath(); c.moveTo(-17,-162);
  c.quadraticCurveTo(-44,-140+Math.sin(t*3)*5,-40,-108+Math.sin(t*3.4)*6);
  c.lineTo(-14,-124); c.closePath(); c.fill();
  c.strokeStyle='rgba(6,90,84,.6)'; c.lineWidth=2.4; c.stroke();
  // head, beard, hat
  c.fillStyle='#f6c79b'; c.beginPath(); c.arc(4,-188,22,0,7); c.fill();
  c.fillStyle='#8a5a34'; c.beginPath(); c.arc(0,-178,14,.25,2.7); c.fill();
  c.fillStyle='#f6c79b'; c.beginPath(); c.ellipse(13,-184,9,7,0,0,7); c.fill(); // cheek
  c.fillStyle='#0e6b7a'; c.beginPath(); c.ellipse(4,-204,37,10,0,0,7); c.fill();
  rr(c,-17,-232,44,30,9); c.fill();
  c.strokeStyle='rgba(6,60,74,.7)'; c.lineWidth=2.6; c.stroke();
  c.fillStyle='#ffcf4d'; c.fillRect(-17,-211,44,7);
  drawFishIcon(c,5,-219,22,'#ffcf4d',true,false);
  c.fillStyle='#26303a'; c.beginPath(); c.arc(16,-190,3.2,0,7); c.fill();
  c.fillStyle='#fff'; c.beginPath(); c.arc(17,-191,1.2,0,7); c.fill();
  c.strokeStyle='#8a4d2a'; c.lineWidth=2.6; c.lineCap='round';
  c.beginPath(); c.arc(15,-178,6,.3,1.7); c.stroke(); // grin
  // arms to rod grip
  c.strokeStyle='#f07f2e'; c.lineWidth=18; c.lineCap='round';
  c.beginPath(); c.moveTo(19,-150); c.lineTo(38,-118); c.stroke();
  c.strokeStyle='#e85d2e'; c.beginPath(); c.moveTo(6,-140); c.lineTo(28,-104); c.stroke();
  c.fillStyle='#f6c79b'; c.beginPath(); c.arc(38,-116,9.5,0,7); c.fill();
  c.beginPath(); c.arc(29,-102,8.5,0,7); c.fill();
  c.restore();
  // rod, bends under tension
  const tip=rodTip(G,t);
  c.strokeStyle='#7a4d1e'; c.lineWidth=6; c.lineCap='round'; c.beginPath();
  c.moveTo(tip.hx-30,tip.hy+24);
  const bend=G.mode==='fight'? G.tension*.6 : 9;
  c.quadraticCurveTo(tip.hx+Math.cos(tip.ang)*tip.len*.55,
    tip.hy+Math.sin(tip.ang)*tip.len*.55+bend*.4,tip.x,tip.y+bend*.25);
  c.stroke();
  c.strokeStyle='#ffcf4d'; c.lineWidth=2.6;
  for(let i=1;i<=4;i++){ const k=i/5;
    const x=tip.hx+Math.cos(tip.ang)*tip.len*k,
          y=tip.hy+Math.sin(tip.ang)*tip.len*k+bend*.22*k;
    c.beginPath(); c.arc(x,y,5,0,7); c.stroke(); }
  c.fillStyle='#0e6b7a'; c.beginPath(); c.arc(tip.hx+5,tip.hy+18,12.5,0,7); c.fill();
  c.strokeStyle='#ffe9a3'; c.lineWidth=3.4;
  c.beginPath(); c.arc(tip.hx+5,tip.hy+18,8,t*4,t*4+4); c.stroke();
}
