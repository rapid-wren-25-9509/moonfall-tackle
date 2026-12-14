// Title, tackle shop, and day-end results screens.
import { BAITS, RODS, PHASES, fmt } from './data.js';
import { rr, panel, bar } from './hud.js';
import { drawFish, drawMoon } from './art.js';
export function drawTitle(c,G,t){
  c.fillStyle='rgba(6,10,26,.45)'; c.fillRect(264,62,752,578);
  c.textAlign='center';
  c.font='900 74px system-ui'; c.strokeStyle='rgba(6,8,20,.9)'; c.lineWidth=13;
  c.strokeText('MOONFALL',640,196); c.fillStyle='#ffe28a'; c.fillText('MOONFALL',640,196);
  c.strokeText('TACKLE',640,268); c.fillStyle='#fff'; c.fillText('TACKLE',640,268);
  c.font='800 19px system-ui'; c.fillStyle='#cfe6ff';
  c.fillText('Every catch pulls the moon. Every phase changes the fish.',640,302);
  drawMoon(c,640,352,34,4);
  panel(c,404,402,472,128,'HOW TO PLAY','#ffe28a');
  c.fillStyle='#eaf4ff'; c.font='700 15px system-ui'; c.textAlign='left';
  ['🎣  HOLD + RELEASE SPACE to cast into the gold zone',
   '❗  Press SPACE the instant the bobber bites',
   '🐟  HOLD to reel, RELEASE when tension runs red',
   '🌙  FULL MOON wakes the BOSS fish — worth a fortune'].forEach((s,i)=>
    c.fillText(s,428,456+i*24));
  c.fillStyle='#ffb84d'; rr(c,520,548,240,52,14); c.fill();
  c.fillStyle='#241605'; c.font='900 23px system-ui'; c.textAlign='center';
  c.fillText('▶  START FISHING',640,583);
  c.fillStyle='#9fc3ee'; c.font='700 13px system-ui';
  c.fillText('6 spots · 36 species · 12 baits · 8 rods · 10 quests · weather + tide + moon',640,626);
  c.textAlign='left';
}
export function shopRows(G){
  const rows=[];
  BAITS.forEach((b,i)=>rows.push({type:'bait',i,x:356,y:178+i*34,w:268,h:31}));
  RODS.forEach((r,i)=>rows.push({type:'rod',i,x:656,y:178+i*42,w:268,h:38}));
  rows.push({type:'close',x:820,y:596,w:104,h:34});
  return rows;
}
export function drawShop(c,G,t){
  c.fillStyle='rgba(4,8,20,.8)'; c.fillRect(0,0,1280,720);
  panel(c,336,84,608,560,'','#ffe28a');
  c.fillStyle='#ffe28a'; c.font='900 30px system-ui'; c.textAlign='left';
  c.fillText('🛒 TACKLE SHOP',356,126);
  c.fillStyle='#fff'; c.font='900 20px system-ui'; c.textAlign='right';
  c.fillText(`${fmt(G.coins)} coins`,924,126); c.textAlign='left';
  c.fillStyle='#9fc3ee'; c.font='700 13px system-ui';
  c.fillText(`Today's catch was worth ${fmt(G.dayCoins)}c · ${G.dayCaught} fish · click to buy/equip`,356,150);
  c.fillStyle='#7fe0a8'; c.font='900 14px system-ui'; c.fillText('BAITS (12)',356,170);
  c.fillStyle='#6fe3ff'; c.fillText('RODS (8)',656,170);
  shopRows(G).forEach(r=>{
    if(r.type==='close'){ c.fillStyle='#ffb84d'; rr(c,r.x,r.y,r.w,r.h,9); c.fill();
      c.fillStyle='#241605'; c.font='900 15px system-ui'; c.textAlign='center';
      c.fillText('CLOSE [S]',r.x+r.w/2,r.y+22); c.textAlign='left'; return; }
    const item=r.type==='bait'?BAITS[r.i]:RODS[r.i];
    const owned=r.type==='bait'?G.ownedBaits.has(r.i):G.ownedRods.has(r.i);
    const equipped=r.type==='bait'?G.bait===r.i:G.rod===r.i;
    const afford=G.coins>=item.price;
    c.fillStyle=equipped?'rgba(255,184,77,.28)':owned?'rgba(90,160,110,.2)':'rgba(28,44,80,.9)';
    rr(c,r.x,r.y,r.w,r.h,8); c.fill();
    c.strokeStyle=equipped?'#ffb84d':'rgba(130,180,240,.4)'; c.lineWidth=equipped?2.4:1.4; c.stroke();
    c.fillStyle='#fff'; c.font='800 13.5px system-ui';
    c.fillText(`${r.type==='bait'?'🪱':'🎣'} ${item.name}`,r.x+10,r.y+17);
    c.fillStyle='#9fc3ee'; c.font='700 11px system-ui';
    c.fillText(r.type==='bait'?item.note:`power x${item.power} · line x${item.tension}`,r.x+10,r.y+r.h-4);
    c.textAlign='right'; c.font='900 13px system-ui';
    c.fillStyle=equipped?'#ffe28a':owned?'#8fe08a':afford?'#ffd98a':'#ff8a7a';
    c.fillText(equipped?'EQUIPPED':owned?'OWNED':`${fmt(item.price)}c`,r.x+r.w-10,r.y+20);
    c.textAlign='left';
  });
}
export function gradeOf(G){ const s=G.dayCoins+G.dayCaught*35+G.dayBosses*300;
  return s>=2600?['S','#ffe28a']:s>=1600?['A','#8fe08a']:s>=900?['B','#6fe3ff']:s>=400?['C','#ffb84d']:['D','#c9b8ff']; }
export function drawResults(c,G,t){
  c.fillStyle='rgba(5,8,22,.94)'; c.fillRect(0,0,1280,720);
  const [grade,col]=gradeOf(G);
  c.textAlign='center'; c.fillStyle='#ffe28a'; c.font='900 44px system-ui';
  c.fillText(`DAY ${G.day} — THE MOON SETS`,640,74);
  c.fillStyle='#bcd6f5'; c.font='800 16px system-ui';
  c.fillText('What the day was worth, counted and logged',640,100);
  // grade medal
  const g=c.createRadialGradient(300,190,8,300,190,86);
  g.addColorStop(0,'rgba(255,226,138,.5)'); g.addColorStop(1,'rgba(255,226,138,0)');
  c.fillStyle=g; c.beginPath(); c.arc(300,190,86,0,7); c.fill();
  c.fillStyle='#2a2110'; c.beginPath(); c.arc(300,190,64,0,7); c.fill();
  c.strokeStyle=col; c.lineWidth=6; c.stroke();
  c.fillStyle=col; c.font='900 76px system-ui'; c.fillText(grade,300,218);
  c.fillStyle='#fff'; c.font='900 17px system-ui'; c.fillText('DAY GRADE',300,282);
  drawMoon(c,300,340,30,G.phase);
  c.fillStyle='#ffd98a'; c.font='800 13px system-ui';
  c.fillText(PHASES[G.phase].name,300,392);
  // stats grid
  const stats=[['FISH CAUGHT',G.dayCaught],['COINS EARNED',fmt(G.dayCoins)+'c'],
    ['BEST FISH',G.bestKg?G.bestKg.toFixed(1)+'kg':'—'],['BOSS FISH',G.dayBosses],
    ['SPECIES LOGGED',`${G.speciesSeen.size}/36`],['BEST COMBO','x'+G.bestCombo],
    ['QUESTS DONE',`${G.questsDone.size}/10`],['TOTAL SCORE',fmt(G.score)]];
  stats.forEach(([k,v],i)=>{ const x=430+(i%4)*196, y=128+Math.floor(i/4)*104;
    panel(c,x,y,182,92,'','#6fe3ff');
    c.fillStyle='#8fb6e8'; c.font='800 11px system-ui'; c.textAlign='center';
    c.fillText(k,x+91,y+28);
    c.fillStyle='#fff'; c.font='900 30px system-ui'; c.fillText(`${v}`,x+91,y+66); });
  // best catch card + log
  panel(c,120,420,500,196,'BEST CATCH OF THE DAY','#ffe28a');
  if(G.bestSpecies){ drawFish(c,370,502,G.bestSpecies.boss?252:210,-.1,G.bestSpecies);
    c.fillStyle='#fff'; c.font='900 20px system-ui'; c.textAlign='center';
    c.fillText(`${G.bestName} · ${G.bestKg.toFixed(1)}kg`,370,600); }
  panel(c,644,420,516,196,'CATCH LOG — THE DAY, COUNTED','#7fe0a8');
  let ly=478; c.textAlign='left';
  G.log.slice(-6).reverse().forEach(e=>{
    c.fillStyle=e.sp.color; c.beginPath(); c.arc(672,ly-5,6,0,7); c.fill();
    c.fillStyle='#fff'; c.font='800 14px system-ui'; c.fillText(e.sp.name,688,ly);
    c.fillStyle='#ffd98a'; c.textAlign='right';
    c.fillText(`${e.kg.toFixed(1)}kg · ${fmt(e.coins)}c`,1136,ly); c.textAlign='left';
    ly+=26; });
  if(!G.log.length){ c.fillStyle='#7d97bd'; c.font='800 15px system-ui';
    c.fillText('The lake kept its secrets today.',672,ly); }
  c.fillStyle='#ffb84d'; rr(c,440,636,400,52,14); c.fill();
  c.fillStyle='#241605'; c.font='900 22px system-ui'; c.textAlign='center';
  c.fillText(`▶  FISH DAY ${G.day+1}  [ENTER]`,640,670);
  c.textAlign='left';
}
