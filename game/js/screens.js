// Title, bright market-stall shop, and festival day-end results screens.
import { BAITS, RODS, PHASES, fmt } from './data.js';
import { rr, panel, bar, INK, TEAL, CORAL, CREAM } from './hud.js';
import { drawFish, drawMoon, drawFishIcon } from './art.js';
function bunting(c,y,t){
  const cols=['#ff6b3d','#ffcf4d','#12b5a5','#ff8ab5','#7d5dd5'];
  for(let s=0;s<2;s++){ const x1=s?640:0, x2=x1+640;
    c.strokeStyle='rgba(122,59,46,.7)'; c.lineWidth=2.4; c.beginPath();
    c.moveTo(x1,y); c.quadraticCurveTo((x1+x2)/2,y+44,x2,y); c.stroke();
    for(let i=0;i<12;i++){ const k=(i+.5)/12;
      const x=(1-k)*(1-k)*x1+2*(1-k)*k*(x1+x2)/2+k*k*x2;
      const yy=(1-k)*(1-k)*y+2*(1-k)*k*(y+44)+k*k*y;
      c.fillStyle=cols[(i+s)%5]; c.beginPath();
      c.moveTo(x-15,yy); c.lineTo(x+15,yy); c.lineTo(x,yy+30+Math.sin(t*3+i)*2);
      c.closePath(); c.fill(); } }
}
function lantern(c,x,y,s,t){
  const g=c.createRadialGradient(x,y,2,x,y,44*s);
  g.addColorStop(0,'rgba(255,200,100,.75)'); g.addColorStop(1,'rgba(255,200,100,0)');
  c.fillStyle=g; c.beginPath(); c.arc(x,y,44*s,0,7); c.fill();
  c.strokeStyle='#7a3b1e'; c.lineWidth=2.4;
  c.beginPath(); c.moveTo(x,y-46*s); c.lineTo(x,y-16*s); c.stroke();
  c.fillStyle='#ffcf6b'; c.beginPath(); c.ellipse(x,y,15*s,19*s,0,0,7); c.fill();
  c.strokeStyle='#c46a1e'; c.lineWidth=2; c.stroke();
  c.beginPath(); c.ellipse(x,y,8*s,19*s,0,0,7); c.stroke();
  c.fillStyle='#c4503a'; c.fillRect(x-8*s,y-21*s,16*s,6*s); c.fillRect(x-8*s,y+15*s,16*s,6*s);
}
export function drawTitle(c,G,t){
  c.fillStyle='rgba(255,214,160,.34)'; c.fillRect(264,62,752,578);
  bunting(c,70,t);
  c.textAlign='center';
  c.font='900 76px system-ui'; c.lineJoin='round';
  c.strokeStyle='rgba(90,40,14,.95)'; c.lineWidth=13;
  c.strokeText('MOONFALL',640,196); c.fillStyle='#ffcf4d'; c.fillText('MOONFALL',640,196);
  c.strokeText('TACKLE',640,270); c.fillStyle='#fff'; c.fillText('TACKLE',640,270);
  c.font='900 19px system-ui'; c.lineWidth=6;
  c.strokeText('Every catch pulls the moon. Every phase changes the fish.',640,304);
  c.fillStyle='#fff6df'; c.fillText('Every catch pulls the moon. Every phase changes the fish.',640,304);
  panel(c,394,330,492,168,'HOW TO PLAY','#e8960c');
  c.fillStyle=INK; c.font='800 15px system-ui'; c.textAlign='left';
  ['🎣  HOLD + RELEASE SPACE to cast into the gold zone',
   '❗  Press SPACE the instant the bobber bites',
   '🐟  HOLD to reel, RELEASE when tension runs red',
   '🌙  FULL MOON wakes the BOSS fish — worth a fortune',
   '🌊  Fill MOON TIDE SURGE: next fish RARE+ & x2 coins'].forEach((s,i)=>
    c.fillText(s,420,382+i*25));
  c.fillStyle=CORAL; rr(c,520,518,240,54,15); c.fill();
  c.strokeStyle='#7a3b2e'; c.lineWidth=3; c.stroke();
  c.fillStyle='#fff'; c.font='900 23px system-ui'; c.textAlign='center';
  c.fillText('▶  START FISHING',640,553);
  c.font='900 13px system-ui'; c.lineWidth=5;
  c.strokeStyle='rgba(90,40,14,.9)';
  c.strokeText('6 spots · 36 species · 12 baits · 8 rods · 10 quests · weather + tide + moon',640,606);
  c.fillStyle='#fff6df';
  c.fillText('6 spots · 36 species · 12 baits · 8 rods · 10 quests · weather + tide + moon',640,606);
  c.textAlign='left';
}
export function shopRows(G){
  const rows=[];
  BAITS.forEach((b,i)=>rows.push({type:'bait',i,x:356,y:178+i*34,w:268,h:31}));
  RODS.forEach((r,i)=>rows.push({type:'rod',i,x:656,y:178+i*42,w:268,h:38}));
  rows.push({type:'close',x:820,y:596,w:104,h:34});
  return rows;
}
const JAR_COLS=['#ffcf6b','#a8e063','#7fe0c8','#ffb3a0','#c9b8ff','#ff9a5c','#6fe3ff','#8a9ed5','#ffb36b','#ffe28a','#7d5dd5','#ff6b9a'];
function jar(c,x,y,i,s=1){
  c.fillStyle='rgba(255,255,255,.85)'; rr(c,x-11*s,y-13*s,22*s,27*s,6*s); c.fill();
  c.fillStyle=JAR_COLS[i%12]; rr(c,x-8*s,y-6*s,16*s,17*s,4*s); c.fill();
  c.fillStyle='#8a5a30'; c.fillRect(x-9*s,y-17*s,18*s,6*s);
  c.strokeStyle='rgba(122,59,46,.6)'; c.lineWidth=1.8;
  rr(c,x-11*s,y-13*s,22*s,27*s,6*s); c.stroke();
  c.fillStyle='rgba(255,255,255,.8)';
  c.beginPath(); c.arc(x-3*s,y+1*s,2.6*s,0,7); c.arc(x+4*s,y+6*s,2.2*s,0,7); c.fill();
}
export function drawShop(c,G,t){
  // bright market backdrop (covers HUD): sky, awning, counter
  let g=c.createLinearGradient(0,0,0,720);
  g.addColorStop(0,'#ffd98a'); g.addColorStop(.55,'#ffb98a'); g.addColorStop(1,'#2fb3a3');
  c.fillStyle=g; c.fillRect(0,0,1280,720);
  c.fillStyle='#0e6b7a'; c.fillRect(0,648,1280,72);
  c.fillStyle='#8a5a30'; c.fillRect(0,640,1280,12);
  // striped awning with scalloped edge
  for(let i=0;i<32;i++){ c.fillStyle=i%2?'#fff6df':'#ff6b3d';
    c.fillRect(i*40,0,40,58);
    c.beginPath(); c.arc(i*40+20,58,20,0,Math.PI); c.fill(); }
  c.fillStyle='rgba(122,59,46,.35)'; c.fillRect(0,72,1280,6);
  bunting(c,86,t);
  lantern(c,66,150,1,t); lantern(c,262,138,.85,t+2);
  lantern(c,1018,138,.85,t+1); lantern(c,1214,150,1,t+3);
  // left: bait jar shelves
  panel(c,24,196,288,404,'BAIT JARS','#3fae5a');
  for(let shelf=0;shelf<3;shelf++){ const y=300+shelf*118;
    c.fillStyle='#8a5a30'; c.fillRect(40,y,256,10);
    for(let j=0;j<4;j++){ const i=shelf*4+j;
      jar(c,76+j*62,y-26,i,1.5);
      c.fillStyle=INK; c.font='800 9.5px system-ui'; c.textAlign='center';
      c.fillText(BAITS[i].name.split(' ')[0],76+j*62,y+24); } }
  c.textAlign='left';
  // right: rod rack + hanging fish on a line + bucket
  panel(c,968,196,288,404,'ROD RACK',TEAL);
  for(let i=0;i<5;i++){ const x=1010+i*48;
    c.strokeStyle=['#7a4d1e','#3fae5a','#0e6b7a','#c4503a','#7d5dd5'][i];
    c.lineWidth=5; c.lineCap='round'; c.beginPath();
    c.moveTo(x,556); c.quadraticCurveTo(x+16,400,x+34,262); c.stroke();
    c.fillStyle='#ffcf4d'; c.beginPath(); c.arc(x+6,520,9,0,7); c.fill();
    c.strokeStyle='#c47a08'; c.lineWidth=2; c.stroke(); }
  c.fillStyle='#8a5a30'; c.fillRect(984,556,256,10);
  // fish hanging from a line off the awning (water/line/fish in frame)
  c.strokeStyle='rgba(90,50,30,.8)'; c.lineWidth=2.2; c.beginPath();
  c.moveTo(1152,78); c.lineTo(1152,208); c.stroke();
  if(G.bestSpecies) drawFish(c,1152,246,100,1.35,G.bestSpecies);
  c.fillStyle='#3e7a8f'; c.beginPath();
  c.moveTo(60,600); c.lineTo(118,600); c.lineTo(108,644); c.lineTo(70,644);
  c.closePath(); c.fill(); c.strokeStyle='#1d4d5e'; c.lineWidth=2.6; c.stroke();
  if(G.lastSpecies) drawFish(c,82,596,52,-1.1,G.lastSpecies);
  drawFishIcon(c,106,594,40,'#ff9a5c',true,false);
  // main stall panel
  panel(c,336,84,608,560,'','#e8960c');
  c.fillStyle=INK; c.font='900 31px system-ui'; c.textAlign='left';
  c.fillText('🛒 TACKLE SHOP',356,126);
  c.fillStyle='#ffcf4d'; rr(c,764,96,160,38,19); c.fill();
  c.strokeStyle='#c47a08'; c.lineWidth=2.6; c.stroke();
  c.fillStyle='#7a4d08'; c.font='900 19px system-ui'; c.textAlign='center';
  c.fillText(`🪙 ${fmt(G.coins)} coins`,844,121); c.textAlign='left';
  // day's-worth banner
  c.fillStyle=CORAL; rr(c,356,134,568,26,13); c.fill();
  c.fillStyle='#fff'; c.font='900 13.5px system-ui'; c.textAlign='center';
  c.fillText(`Today's catch was worth ${fmt(G.dayCoins)}c · ${G.dayCaught} fish counted & logged · click to buy / equip`,640,152);
  c.textAlign='left';
  c.fillStyle='#1e7a46'; c.font='900 14px system-ui'; c.fillText('BAITS (12)',356,174);
  c.fillStyle=TEAL; c.fillText('RODS (8)',656,174);
  shopRows(G).forEach(r=>{
    if(r.type==='close'){ c.fillStyle=CORAL; rr(c,r.x,r.y,r.w,r.h,10); c.fill();
      c.strokeStyle='#7a3b2e'; c.lineWidth=2.6; c.stroke();
      c.fillStyle='#fff'; c.font='900 15px system-ui'; c.textAlign='center';
      c.fillText('CLOSE [S]',r.x+r.w/2,r.y+22); c.textAlign='left'; return; }
    const item=r.type==='bait'?BAITS[r.i]:RODS[r.i];
    const owned=r.type==='bait'?G.ownedBaits.has(r.i):G.ownedRods.has(r.i);
    const equipped=r.type==='bait'?G.bait===r.i:G.rod===r.i;
    const afford=G.coins>=item.price;
    c.fillStyle=equipped?'#ffe3b8':owned?'#e2f4dc':'#ffffff';
    rr(c,r.x,r.y,r.w,r.h,9); c.fill();
    c.strokeStyle=equipped?'#e85d2e':'rgba(122,59,46,.45)';
    c.lineWidth=equipped?3:1.8; c.stroke();
    if(r.type==='bait') jar(c,r.x+20,r.y+r.h/2+2,r.i,.82);
    else { c.strokeStyle='#7a4d1e'; c.lineWidth=3.4; c.lineCap='round'; c.beginPath();
      c.moveTo(r.x+10,r.y+r.h-8); c.quadraticCurveTo(r.x+22,r.y+14,r.x+34,r.y+7); c.stroke();
      c.fillStyle='#ffcf4d'; c.beginPath(); c.arc(r.x+15,r.y+r.h-12,5.5,0,7); c.fill(); }
    c.fillStyle=INK; c.font='900 13.5px system-ui';
    c.fillText(item.name,r.x+42,r.y+17);
    c.fillStyle='#8a5a34'; c.font='800 11px system-ui';
    c.fillText(r.type==='bait'?item.note:`power x${item.power} · line x${item.tension}`,r.x+42,r.y+r.h-4);
    const tag=equipped?'EQUIPPED':owned?'OWNED':`${fmt(item.price)}c`;
    c.font='900 12.5px system-ui'; const tw=c.measureText(tag).width+18;
    c.fillStyle=equipped?CORAL:owned?'#3fae5a':afford?'#ffcf4d':'#e8dcc8';
    rr(c,r.x+r.w-tw-7,r.y+6,tw,20,10); c.fill();
    c.fillStyle=equipped||owned?'#fff':afford?'#7a4d08':'#b84d3a';
    c.textAlign='center'; c.fillText(tag,r.x+r.w-tw/2-7,r.y+20); c.textAlign='left';
  });
  c.fillStyle=TEAL; c.font='800 12px system-ui';
  c.fillText('🌊 MOON TIDE SURGE fills per catch — full = rare+ fish, x2 coins',356,622);
  // swimming fish in the teal counter band
  c.strokeStyle='rgba(255,255,255,.5)'; c.lineWidth=2.4; c.beginPath();
  for(let x=0;x<=1280;x+=18){ const y=684+Math.sin(x*.03+t*2.4)*3.4;
    x===0?c.moveTo(x,y):c.lineTo(x,y); } c.stroke();
  drawFishIcon(c,150,686,54,'#ffcf6b',true,false);
  drawFishIcon(c,262,692,42,'#ff8ab5',true,false);
  drawFishIcon(c,1030,690,48,'#7fe0c8',true,false);
  drawFishIcon(c,1146,684,58,'#ffb36b',true,true);
}
export function gradeOf(G){ const s=G.dayCoins+G.dayCaught*35+G.dayBosses*300;
  return s>=2600?['S','#e8960c']:s>=1600?['A','#3fae5a']:s>=900?['B','#0e9bb5']:s>=400?['C','#ff8a3d']:['D','#7d5dd5']; }
export function drawResults(c,G,t){
  let g=c.createLinearGradient(0,0,0,720);
  g.addColorStop(0,'#ffe9b8'); g.addColorStop(.6,'#ffc98a'); g.addColorStop(1,'#7fd4c9');
  c.fillStyle=g; c.fillRect(0,0,1280,720);
  // confetti
  const cols=['#ff6b3d','#ffcf4d','#12b5a5','#ff8ab5','#7d5dd5'];
  for(let i=0;i<70;i++){ c.save();
    c.translate((i*173)%1280,((i*97+t*30)%720));
    c.rotate(i+t); c.fillStyle=cols[i%5]; c.globalAlpha=.75;
    c.fillRect(-4,-2,8,4); c.restore(); }
  c.globalAlpha=1;
  bunting(c,8,t);
  c.textAlign='center'; c.fillStyle=INK; c.font='900 45px system-ui';
  c.fillText(`🎉 DAY ${G.day} — THE MOON SETS`,640,84);
  c.fillStyle=TEAL; c.font='900 16.5px system-ui';
  c.fillText('What the day was worth, counted and logged',640,110);
  // grade medal with ribbons
  const mx=252,my=232;
  const mg=c.createRadialGradient(mx,my,8,mx,my,104);
  mg.addColorStop(0,'rgba(255,214,110,.75)'); mg.addColorStop(1,'rgba(255,214,110,0)');
  c.fillStyle=mg; c.beginPath(); c.arc(mx,my,104,0,7); c.fill();
  c.fillStyle=CORAL;
  c.beginPath(); c.moveTo(mx-34,my+44); c.lineTo(mx-58,my+128); c.lineTo(mx-24,my+112);
  c.lineTo(mx-6,my+134); c.lineTo(mx-2,my+50); c.closePath(); c.fill();
  c.fillStyle=TEAL;
  c.beginPath(); c.moveTo(mx+34,my+44); c.lineTo(mx+58,my+128); c.lineTo(mx+24,my+112);
  c.lineTo(mx+6,my+134); c.lineTo(mx+2,my+50); c.closePath(); c.fill();
  const [grade,col]=gradeOf(G);
  const gg=c.createRadialGradient(mx-22,my-26,8,mx,my,72);
  gg.addColorStop(0,'#fff3c8'); gg.addColorStop(1,'#f2b63d');
  c.fillStyle=gg; c.beginPath(); c.arc(mx,my,70,0,7); c.fill();
  c.strokeStyle=col; c.lineWidth=7; c.stroke();
  c.strokeStyle='rgba(196,122,8,.65)'; c.lineWidth=2.6;
  c.beginPath(); c.arc(mx,my,58,0,7); c.stroke();
  c.fillStyle=col; c.font='900 82px system-ui'; c.fillText(grade,mx,my+30);
  c.fillStyle=INK; c.font='900 18px system-ui'; c.fillText('DAY GRADE',mx,my+158);
  drawMoon(c,338,386,16,G.phase,false);
  c.fillStyle='#b85c14'; c.font='900 13px system-ui'; c.textAlign='left';
  c.fillText(PHASES[G.phase].name,362,391); c.textAlign='center';
  // stat cards
  const stats=[['FISH CAUGHT',G.dayCaught],['COINS EARNED',fmt(G.dayCoins)+'c'],
    ['BEST FISH',G.bestKg?G.bestKg.toFixed(1)+'kg':'—'],['BOSS FISH',G.dayBosses],
    ['SPECIES LOGGED',`${G.speciesSeen.size}/36`],['BEST COMBO','x'+G.bestCombo],
    ['QUESTS DONE',`${G.questsDone.size}/10`],['TOTAL SCORE',fmt(G.score)]];
  const accents=['#12b5a5','#e8960c','#ff6b3d','#7d5dd5','#3fae5a','#ff4d6b','#0e9bb5','#b85c14'];
  stats.forEach(([k,v],i)=>{ const x=424+(i%4)*190, y=132+Math.floor(i/4)*118;
    panel(c,x,y,178,104,'',accents[i]);
    c.fillStyle=accents[i]; c.fillRect(x+14,y+14,150,7);
    c.fillStyle='#8a5a34'; c.font='900 11.5px system-ui'; c.textAlign='center';
    c.fillText(k,x+89,y+44);
    c.fillStyle=INK; c.font='900 31px system-ui'; c.fillText(`${v}`,x+89,y+82); });
  // best catch card (fish on a line)
  panel(c,96,412,360,204,'BEST CATCH OF THE DAY','#e8960c');
  if(G.bestSpecies){
    c.strokeStyle='rgba(90,50,30,.85)'; c.lineWidth=2.4; c.beginPath();
    c.moveTo(150,446); c.quadraticCurveTo(230,486,306,500); c.stroke();
    drawFish(c,282,534,G.bestSpecies.boss?186:164,-.14,G.bestSpecies);
    c.fillStyle=INK; c.font='900 19px system-ui'; c.textAlign='center';
    c.fillText(`${G.bestName} · ${G.bestKg.toFixed(1)}kg`,276,606); }
  // catch log, full names
  panel(c,472,412,380,204,'CATCH LOG — THE DAY, COUNTED','#3fae5a');
  let ly=462; c.textAlign='left';
  G.log.slice(-6).reverse().forEach(e=>{
    drawFishIcon(c,502,ly-4,24,e.sp.color,true,e.sp.boss);
    c.fillStyle=INK; c.font='900 13.5px system-ui'; c.fillText(e.sp.name,524,ly);
    c.fillStyle='#b85c14'; c.font='900 13px system-ui'; c.textAlign='right';
    c.fillText(`${e.kg.toFixed(1)}kg · ${fmt(e.coins)}c`,836,ly); c.textAlign='left';
    ly+=27; });
  if(!G.log.length){ c.fillStyle='#9a7a5a'; c.font='800 15px system-ui';
    c.fillText('The lake kept its secrets today.',496,ly); }
  // bar chart: catches per moon phase
  panel(c,868,412,316,204,'CATCHES BY MOON PHASE',TEAL);
  const pc=G.phaseCatches||[0,0,0,0,0,0,0,0];
  const max=Math.max(1,...pc), base=574;
  c.strokeStyle='rgba(122,59,46,.6)'; c.lineWidth=2.4;
  c.beginPath(); c.moveTo(892,base); c.lineTo(1162,base); c.stroke();
  pc.forEach((v,i)=>{ const x=900+i*33, h=v/max*96;
    c.fillStyle=i===4?'#e8960c':i===G.phase?CORAL:'#12b5a5';
    if(v>0){ rr(c,x,base-h,24,h,5); c.fill();
      c.strokeStyle='rgba(122,59,46,.55)'; c.lineWidth=1.8; c.stroke(); }
    c.fillStyle=INK; c.font='900 12px system-ui'; c.textAlign='center';
    c.fillText(`${v}`,x+12,base-h-6);
    drawMoon(c,x+12,base+16,9,i,false);
    c.fillStyle='#8a5a34'; c.font='800 8.5px system-ui';
    c.fillText(['NEW','CRESC','QTR','GIBB','FULL','WAN','LAST','CRESC'][i],x+12,base+38); });
  c.textAlign='left';
  c.fillStyle=CORAL; rr(c,440,636,400,54,15); c.fill();
  c.strokeStyle='#7a3b2e'; c.lineWidth=3; c.stroke();
  c.fillStyle='#fff'; c.font='900 22px system-ui'; c.textAlign='center';
  c.fillText(`▶  FISH DAY ${G.day+1}  [ENTER]`,640,671);
  c.textAlign='left';
}
