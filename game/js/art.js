// Scene art: sky, moon, water, dock, the fisher, fish. Everything drawn, no assets.
import { PHASES, SPOTS } from './data.js';
export const SX=264, SY=62, SW=752, SH=578, WATER_Y=392;
const stars = Array.from({length:110},(_,i)=>({x:(i*137.5)%SW,y:(i*89.3)%300,r:(i%3)*.6+.7,tw:i*.7}));
const pines = Array.from({length:16},(_,i)=>({x:i*52+((i*29)%23),h:56+((i*37)%52)}));
export function rodTip(G,t){
  const hx=438, hy=352; // fisher hands
  let ang=-.72, len=210;
  if(G.mode==='charge') ang=-.72-G.charge*.55;
  if(G.mode==='cast') ang=-.72+Math.min(1,G.castT*3)*1.15;
  if(G.mode==='fight') ang=-.95+G.tension*.004+Math.sin(t*9)*.02;
  if(G.mode==='wait'||G.mode==='bite') ang=-.62+Math.sin(t*1.4)*.03;
  return {x:hx+Math.cos(ang)*len, y:hy+Math.sin(ang)*len, hx, hy, ang, len};
}
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
export function drawMoon(c,x,y,r,phase,glow=true){
  if(glow){ const g=c.createRadialGradient(x,y,r*.4,x,y,r*2.6);
    g.addColorStop(0,'rgba(255,240,190,.5)'); g.addColorStop(1,'rgba(255,240,190,0)');
    c.fillStyle=g; c.beginPath(); c.arc(x,y,r*2.6,0,7); c.fill(); }
  c.fillStyle='#f6ead0'; c.beginPath(); c.arc(x,y,r,0,7); c.fill();
  c.fillStyle='rgba(190,170,140,.5)';
  [[-.3,-.2,.16],[.25,.3,.13],[.4,-.35,.1],[-.05,.45,.09]].forEach(([dx,dy,dr])=>{
    c.beginPath(); c.arc(x+dx*r,y+dy*r,dr*r,0,7); c.fill(); });
  // phase shadow: 0=new .. 4=full .. 8=new
  const k=phase<=4? phase/4 : (8-phase)/4; // 0 dark, 1 full
  if(k<1){ c.save(); c.beginPath(); c.arc(x,y,r,0,7); c.clip();
    c.fillStyle='rgba(16,20,48,.88)';
    const off=(phase<=4? -1:1)*(k*2*r);
    c.beginPath(); c.ellipse(x+off,y,r*(1-Math.abs(k-.5)*.6),r,0,0,7); c.fill(); c.restore(); }
  c.strokeStyle='rgba(255,226,138,.8)'; c.lineWidth=2; c.beginPath(); c.arc(x,y,r,0,7); c.stroke();
}
export function drawFish(c,x,y,len,ang,sp,flip=1,alpha=1){
  c.save(); c.translate(x,y); c.rotate(ang); c.scale(flip,1); c.globalAlpha=alpha;
  const h=len*.34;
  if(sp.boss){ const g=c.createRadialGradient(0,0,4,0,0,len*.75);
    g.addColorStop(0,'rgba(255,226,138,.55)'); g.addColorStop(1,'rgba(255,226,138,0)');
    c.fillStyle=g; c.beginPath(); c.arc(0,0,len*.75,0,7); c.fill(); }
  // tail
  c.fillStyle=shade(sp.color,-28);
  c.beginPath(); c.moveTo(-len*.42,0); c.lineTo(-len*.68,-h*.85); c.lineTo(-len*.6,0); c.lineTo(-len*.68,h*.85); c.closePath(); c.fill();
  // body
  const g=c.createLinearGradient(0,-h,0,h);
  g.addColorStop(0,shade(sp.color,34)); g.addColorStop(.55,sp.color); g.addColorStop(1,shade(sp.color,-36));
  c.fillStyle=g; c.beginPath();
  c.moveTo(-len*.48,0); c.quadraticCurveTo(-len*.1,-h,len*.34,-h*.42);
  c.quadraticCurveTo(len*.52,-h*.1,len*.52,0); c.quadraticCurveTo(len*.52,h*.14,len*.3,h*.5);
  c.quadraticCurveTo(-len*.1,h,-len*.48,0); c.fill();
  // dorsal + pectoral fins
  c.fillStyle=shade(sp.color,-18);
  c.beginPath(); c.moveTo(-len*.12,-h*.72); c.lineTo(len*.08,-h*1.25); c.lineTo(len*.2,-h*.6); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(len*.08,h*.3); c.lineTo(-len*.08,h*.95); c.lineTo(len*.24,h*.55); c.closePath(); c.fill();
  // stripes / scales
  c.strokeStyle='rgba(255,255,255,.28)'; c.lineWidth=Math.max(2,len*.016);
  for(let i=0;i<4;i++){ const sx=-len*.28+i*len*.17;
    c.beginPath(); c.arc(sx,0,h*.62,-1.1,1.1); c.stroke(); }
  // gill + eye + mouth
  c.strokeStyle='rgba(0,0,0,.3)'; c.lineWidth=3;
  c.beginPath(); c.arc(len*.3,0,h*.52,-1.2,1.2); c.stroke();
  c.fillStyle='#fff'; c.beginPath(); c.arc(len*.38,-h*.18,len*.045,0,7); c.fill();
  c.fillStyle='#141824'; c.beginPath(); c.arc(len*.395,-h*.18,len*.026,0,7); c.fill();
  c.strokeStyle='rgba(20,16,24,.65)'; c.lineWidth=3;
  c.beginPath(); c.arc(len*.5,h*.08,len*.05,.4,2.4); c.stroke();
  if(sp.boss){ c.fillStyle='#ffe28a'; // crown fin spikes
    for(let i=0;i<3;i++){ const sx=-len*.05+i*len*.13;
      c.beginPath(); c.moveTo(sx,-h*.8); c.lineTo(sx+len*.05,-h*1.22); c.lineTo(sx+len*.1,-h*.75); c.closePath(); c.fill(); } }
  c.restore();
}
export function shade(hex,amt){ const n=parseInt(hex.slice(1),16);
  const f=v=>Math.max(0,Math.min(255,v+amt));
  return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`; }
function pine(c,x,y,h,col){ c.fillStyle=col;
  c.fillRect(x-3,y-h*.18,6,h*.18);
  for(let i=0;i<3;i++){ const w=h*.42*(1-i*.24), yy=y-h*.14-i*h*.27;
    c.beginPath(); c.moveTo(x-w/2,yy); c.lineTo(x,yy-h*.4); c.lineTo(x+w/2,yy); c.closePath(); c.fill(); } }
export function drawScene(c,G,t){
  const spot=SPOTS[G.spot], ph=PHASES[G.phase];
  c.save(); c.beginPath(); c.rect(SX,SY,SW,SH); c.clip();
  // sky
  let g=c.createLinearGradient(0,SY,0,WATER_Y);
  g.addColorStop(0,spot.sky[0]); g.addColorStop(1,spot.sky[1]);
  c.fillStyle=g; c.fillRect(SX,SY,SW,WATER_Y-SY);
  stars.forEach(s=>{ c.globalAlpha=.35+.55*Math.abs(Math.sin(t*1.3+s.tw));
    c.fillStyle='#eaf2ff'; c.beginPath(); c.arc(SX+s.x,SY+s.y,s.r,0,7); c.fill(); });
  c.globalAlpha=1;
  if(G.weather==='AURORA'){ for(let i=0;i<3;i++){ c.globalAlpha=.16;
    c.fillStyle=['#5cffbe','#6fb8ff','#c98aff'][i]; c.beginPath();
    for(let x=0;x<=SW;x+=24){ const y=SY+52+i*30+Math.sin(x*.012+t*.7+i)*22;
      x===0?c.moveTo(SX+x,y):c.lineTo(SX+x,y); }
    for(let x=SW;x>=0;x-=24){ const y=SY+96+i*30+Math.sin(x*.012+t*.7+i)*22; c.lineTo(SX+x,y); }
    c.closePath(); c.fill(); } c.globalAlpha=1; }
  // giant moon (the twist, always visible)
  drawMoon(c,SX+SW-150,SY+118,62,G.phase);
  c.fillStyle='rgba(255,240,200,.95)'; c.font='700 13px system-ui'; c.textAlign='center';
  c.fillText(ph.name,SX+SW-150,SY+198);
  // mountains + pines
  c.fillStyle='rgba(10,16,36,.55)'; c.beginPath(); c.moveTo(SX,WATER_Y);
  [[0,-70],[120,-150],[250,-86],[390,-168],[520,-96],[650,-140],[752,-80]].forEach(([x,y])=>c.lineTo(SX+x,WATER_Y+y));
  c.lineTo(SX+SW,WATER_Y); c.closePath(); c.fill();
  pines.forEach(p=>pine(c,SX+p.x,WATER_Y+4,p.h,'rgba(8,22,30,.85)'));
  // spot props
  if(G.spot===0){ lanternPost(c,SX+56,WATER_Y+66,t); lanternPost(c,SX+196,WATER_Y+70,t+2); }
  if(G.spot===1){ for(let i=0;i<26;i++) reed(c,SX+18+i*29,WATER_Y+118+((i*41)%70),t+i); }
  if(G.spot===2){ c.fillStyle='rgba(255,160,90,.2)'; c.fillRect(SX+560,SY+120,64,WATER_Y-SY-110);
    c.fillStyle='rgba(255,210,160,.35)'; for(let i=0;i<7;i++) c.fillRect(SX+566+i*9,SY+120+((t*140+i*47)%220),3,42); }
  if(G.spot===3){ for(let i=0;i<7;i++) crystal(c,SX+70+i*104,WATER_Y+96+((i*53)%60),34+((i*29)%26)); }
  if(G.spot===5){ for(let i=0;i<40;i++){ c.globalAlpha=.5+.5*Math.sin(t*2+i);
    c.fillStyle='#ffe9a8'; c.beginPath(); c.arc(SX+((i*173)%SW),WATER_Y+40+((i*97)%190),2,0,7); c.fill(); } c.globalAlpha=1; }
  // water
  g=c.createLinearGradient(0,WATER_Y,0,SY+SH);
  g.addColorStop(0,spot.water[0]); g.addColorStop(1,spot.water[1]);
  c.fillStyle=g; c.fillRect(SX,WATER_Y,SW,SY+SH-WATER_Y);
  // moon reflection path
  const mx=SX+SW-150;
  for(let i=0;i<26;i++){ const y=WATER_Y+8+i*9, w=16+i*3.4+Math.sin(t*2.4+i)*8;
    c.globalAlpha=.34*ph.light+.06; c.fillStyle='#ffe9b0';
    c.fillRect(mx-w/2+Math.sin(t*1.8+i*1.7)*7,y,w,3); }
  c.globalAlpha=1;
  // wave lines
  c.strokeStyle='rgba(190,230,255,.22)'; c.lineWidth=2;
  for(let r=0;r<6;r++){ c.beginPath();
    for(let x=0;x<=SW;x+=16){ const y=WATER_Y+22+r*38+Math.sin(x*.03+t*2+r*1.6)*3.4;
      x===0?c.moveTo(SX+x,y):c.lineTo(SX+x,y); } c.stroke(); }
  // underwater fish shadows (readable silhouettes)
  G.shadows.forEach(s=>{ drawFish(c,s.x,s.y,s.len,s.dir>0?0:Math.PI,s.sp,s.dir>0?1:-1,.34); });
  // dock
  c.fillStyle='#4a3220'; c.fillRect(SX+6,468,238,16);
  c.fillStyle='#63452a'; for(let i=0;i<8;i++) c.fillRect(SX+10+i*30,468,26,16);
  c.fillStyle='#38261a'; [26,120,216].forEach(dx=>c.fillRect(SX+dx,484,14,86));
  c.fillStyle='rgba(0,0,0,.25)'; c.fillRect(SX+6,484,238,5);
  // crate + bucket + lantern on dock
  c.fillStyle='#7a5a34'; c.fillRect(SX+34,430,40,38); c.strokeStyle='#543e22'; c.lineWidth=3; c.strokeRect(SX+34,430,40,38);
  c.beginPath(); c.moveTo(SX+34,430); c.lineTo(SX+74,468); c.moveTo(SX+74,430); c.lineTo(SX+34,468); c.stroke();
  c.fillStyle='#8a93a5'; c.beginPath(); c.moveTo(SX+196,438); c.lineTo(SX+228,438); c.lineTo(SX+222,468); c.lineTo(SX+202,468); c.closePath(); c.fill();
  drawFish(c,SX+212,436,34,-.5,G.lastSpecies||{color:'#7fc46b',boss:false});
  lanternPost(c,SX+96,468,t+1);
  drawFisher(c,G,t);
  // line + bobber / hooked fish
  const tip=rodTip(G,t);
  const target = G.mode==='fight'||G.mode==='caught' ? G.fishPos : (G.bobber.x? G.bobber : null);
  if(target && G.mode!=='idle' && G.mode!=='charge'){
    c.strokeStyle= G.mode==='fight'&&G.tension>78 ? '#ff6b5c' : 'rgba(240,248,255,.9)';
    c.lineWidth=G.mode==='fight'?2.6:1.8; c.beginPath(); c.moveTo(tip.x,tip.y);
    const sag=G.mode==='fight'? 6+G.tension*.12 : 46;
    c.quadraticCurveTo((tip.x+target.x)/2,(tip.y+target.y)/2+sag,target.x,target.y); c.stroke();
  }
  if((G.mode==='wait'||G.mode==='bite')&&G.bobber.x){
    const by=G.bobber.y+Math.sin(t*3)*3-(G.mode==='bite'?7:0);
    c.strokeStyle='rgba(255,255,255,.5)'; c.lineWidth=2;
    c.beginPath(); c.ellipse(G.bobber.x,by+8,20+Math.sin(t*4)*5,6,0,0,7); c.stroke();
    c.fillStyle='#e8452c'; c.beginPath(); c.arc(G.bobber.x,by,9,Math.PI,0); c.fill();
    c.fillStyle='#fff4e0'; c.beginPath(); c.arc(G.bobber.x,by,9,0,Math.PI); c.fill();
    c.fillRect(G.bobber.x-1.6,by-20,3.2,12);
    if(G.mode==='bite'){ c.fillStyle='#ffe28a'; c.font='900 54px system-ui'; c.textAlign='center';
      c.strokeStyle='#7a2c00'; c.lineWidth=8; c.strokeText('!',G.bobber.x,by-38);
      c.fillText('!',G.bobber.x,by-38); }
  }
  if((G.mode==='fight'||G.mode==='caught')&&G.hooked){
    drawFish(c,G.fishPos.x,G.fishPos.y,G.fishPos.len,G.fishPos.ang,G.hooked,G.fishPos.flip);
    // name plate over the fish
    c.font='800 15px system-ui'; const label=`${G.hooked.name} · ${G.hookedKg.toFixed(1)}kg`;
    const tw=c.measureText(label).width+22;
    c.fillStyle='rgba(8,12,28,.82)'; rr(c,G.fishPos.x-tw/2,G.fishPos.y-G.fishPos.len*.42-34,tw,26,13); c.fill();
    c.strokeStyle=G.hooked.boss?'#ffe28a':'rgba(160,210,255,.7)'; c.lineWidth=2; c.stroke();
    c.fillStyle='#fff'; c.textAlign='center'; c.fillText(label,G.fishPos.x,G.fishPos.y-G.fishPos.len*.42-16);
  }
  // particles
  G.particles.forEach(p=>{ c.globalAlpha=Math.max(0,p.life); c.fillStyle=p.col;
    c.beginPath(); c.arc(p.x,p.y,p.r,0,7); c.fill(); });
  c.globalAlpha=1;
  if(G.weather==='RAIN'){ c.strokeStyle='rgba(180,215,255,.4)'; c.lineWidth=2; c.beginPath();
    for(let i=0;i<70;i++){ const x=SX+((i*113+t*420)%SW), y=SY+((i*71+t*640)%SH);
      c.moveTo(x,y); c.lineTo(x-5,y+15); } c.stroke(); }
  if(G.weather==='MIST'){ c.fillStyle='rgba(220,235,255,.13)';
    for(let i=0;i<4;i++){ c.beginPath(); c.ellipse(SX+180+i*170+Math.sin(t*.4+i)*30,WATER_Y+30+i*46,190,26,0,0,7); c.fill(); } }
  c.restore();
  c.strokeStyle='rgba(140,190,240,.35)'; c.lineWidth=2; c.strokeRect(SX,SY,SW,SH);
}
function lanternPost(c,x,y,t){ c.fillStyle='#2c2016'; c.fillRect(x-3,y-74,6,74);
  const g=c.createRadialGradient(x,y-86,2,x,y-86,52);
  g.addColorStop(0,'rgba(255,190,90,.75)'); g.addColorStop(1,'rgba(255,190,90,0)');
  c.fillStyle=g; c.beginPath(); c.arc(x,y-86,52,0,7); c.fill();
  c.fillStyle='#ffb84d'; rr(c,x-9,y-98,18,24,5); c.fill();
  c.fillStyle='#fff0c0'; c.beginPath(); c.arc(x,y-86,5+Math.sin(t*7)*1.2,0,7); c.fill();
  c.fillStyle='#2c2016'; c.fillRect(x-12,y-102,24,6); }
function reed(c,x,y,t){ c.strokeStyle='rgba(90,200,140,.75)'; c.lineWidth=3; c.beginPath();
  c.moveTo(x,y); c.quadraticCurveTo(x+Math.sin(t)*5,y-34,x+Math.sin(t*1.3)*9,y-58); c.stroke();
  c.fillStyle='#8a6b3a'; c.fillRect(x+Math.sin(t*1.3)*9-3,y-72,6,16); }
function crystal(c,x,y,h){ c.fillStyle='rgba(140,230,255,.8)';
  c.beginPath(); c.moveTo(x-12,y); c.lineTo(x,y-h); c.lineTo(x+12,y); c.closePath(); c.fill();
  c.fillStyle='rgba(255,255,255,.65)';
  c.beginPath(); c.moveTo(x,y-h); c.lineTo(x+12,y); c.lineTo(x+2,y); c.closePath(); c.fill(); }
function drawFisher(c,G,t){
  const fx=404, fy=468; // feet on dock
  const lean=G.mode==='fight'? .16+G.tension*.0016 : G.mode==='charge'? -.12-G.charge*.14 : Math.sin(t*1.4)*.02;
  c.save(); c.translate(fx,fy); c.rotate(lean);
  // legs + boots
  c.fillStyle='#33415e'; c.fillRect(-17,-72,15,64); c.fillRect(5,-72,15,64);
  c.fillStyle='#241a12'; c.fillRect(-20,-12,22,12); c.fillRect(3,-12,24,12);
  // coat
  const g=c.createLinearGradient(0,-168,0,-60);
  g.addColorStop(0,'#e8a33d'); g.addColorStop(1,'#c46a1e');
  c.fillStyle=g; c.beginPath();
  c.moveTo(-30,-66); c.quadraticCurveTo(-36,-140,-16,-162); c.lineTo(22,-162);
  c.quadraticCurveTo(38,-132,32,-66); c.closePath(); c.fill();
  c.fillStyle='#8a4d14'; c.fillRect(-31,-84,64,10); // belt
  c.fillStyle='#ffe28a'; c.fillRect(-5,-84,13,10);
  c.strokeStyle='rgba(90,45,5,.55)'; c.lineWidth=3;
  c.beginPath(); c.moveTo(3,-160); c.lineTo(3,-86); c.stroke();
  // scarf
  c.fillStyle='#c63d4d'; rr(c,-19,-172,42,15,7); c.fill();
  c.beginPath(); c.moveTo(-16,-160); c.lineTo(-34,-118+Math.sin(t*3)*4); c.lineTo(-8,-124); c.closePath(); c.fill();
  // head + hat
  c.fillStyle='#f2c49b'; c.beginPath(); c.arc(4,-186,21,0,7); c.fill();
  c.fillStyle='#5d3a1a'; c.beginPath(); c.arc(-2,-178,13,.3,2.6); c.fill(); // beard
  c.fillStyle='#31456b'; c.beginPath(); c.ellipse(4,-202,34,9,0,0,7); c.fill();
  rr(c,-16,-228,42,28,8); c.fill();
  c.fillStyle='#ffe28a'; c.fillRect(-16,-208,42,6);
  c.fillStyle='#141824'; c.beginPath(); c.arc(15,-188,3,0,7); c.fill();
  // arms to rod grip (hands at local ~34,-116 => world 438,352)
  c.strokeStyle='#d98a2b'; c.lineWidth=17; c.lineCap='round';
  c.beginPath(); c.moveTo(18,-148); c.lineTo(38,-118); c.stroke();
  c.strokeStyle='#c46a1e'; c.beginPath(); c.moveTo(6,-138); c.lineTo(28,-104); c.stroke();
  c.fillStyle='#f2c49b'; c.beginPath(); c.arc(38,-116,9,0,7); c.fill();
  c.beginPath(); c.arc(29,-102,8,0,7); c.fill();
  c.restore();
  // rod (drawn unrotated from hands, bends under tension)
  const tip=rodTip(G,t);
  c.strokeStyle='#6b4423'; c.lineWidth=5; c.lineCap='round'; c.beginPath();
  c.moveTo(tip.hx-26,tip.hy+20);
  const bend=G.mode==='fight'? G.tension*.55 : 8;
  c.quadraticCurveTo(tip.hx+Math.cos(tip.ang)*tip.len*.55,tip.hy+Math.sin(tip.ang)*tip.len*.55+bend*.4,tip.x,tip.y+bend*.25);
  c.stroke();
  c.strokeStyle='rgba(255,226,138,.85)'; c.lineWidth=2;
  for(let i=1;i<=4;i++){ const k=i/5;
    const x=tip.hx+Math.cos(tip.ang)*tip.len*k, y=tip.hy+Math.sin(tip.ang)*tip.len*k+bend*.22*k;
    c.beginPath(); c.arc(x,y,4.5,0,7); c.stroke(); }
  // reel
  c.fillStyle='#39445e'; c.beginPath(); c.arc(tip.hx+4,tip.hy+16,11,0,7); c.fill();
  c.strokeStyle='#c9d6ee'; c.lineWidth=3; c.beginPath(); c.arc(tip.hx+4,tip.hy+16,7,t*4,t*4+4); c.stroke();
}
