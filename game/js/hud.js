// HUD: cream chunky panels on teal, top bar, side panels, bottom meters, callouts.
import { PHASES, SPOTS, BAITS, RODS, QUESTS, SPECIES, fmt } from './data.js';
import { drawMoon, drawFishIcon } from './art.js';
export const INK='#4a2c14', TEAL='#0e6b7a', CORAL='#ff6b3d', CREAM='#fff6df';
export function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r);
  c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
export function panel(c,x,y,w,h,title,accent=CORAL){
  c.fillStyle='rgba(122,59,46,.35)'; rr(c,x+3,y+4,w,h,14); c.fill();
  c.fillStyle=CREAM; rr(c,x,y,w,h,14); c.fill();
  c.strokeStyle='#7a3b2e'; c.lineWidth=3; c.stroke();
  if(title){ c.font='900 12.5px system-ui';
    c.fillStyle=accent; rr(c,x+10,y+8,Math.min(w-20,c.measureText(title).width+34),22,11); c.fill();
    c.fillStyle='#fff'; c.textAlign='left';
    c.fillText(title,x+20,y+23); } }
export function bar(c,x,y,w,h,k,col,bg='rgba(122,80,40,.18)'){
  c.fillStyle=bg; rr(c,x,y,w,h,h/2); c.fill();
  if(k>0){ c.fillStyle=col; rr(c,x,y,Math.max(h,w*Math.min(1,k)),h,h/2); c.fill(); }
  c.strokeStyle='rgba(122,59,46,.45)'; c.lineWidth=1.6; rr(c,x,y,w,h,h/2); c.stroke(); }
export function chip(c,x,y,text,col=TEAL){ c.font='900 12px system-ui';
  const w=c.measureText(text).width+20;
  c.fillStyle='#fff'; rr(c,x,y,w,24,12); c.fill();
  c.strokeStyle=col; c.lineWidth=2.2; c.stroke();
  c.fillStyle=INK; c.textAlign='left'; c.fillText(text,x+10,y+16.5); return w; }
export const BUTTONS=[
  {id:'shop',x:1108,y:600,w:160,h:32,label:'[S] TACKLE SHOP'},
  {id:'endday',x:1108,y:560,w:160,h:32,label:'[N] END DAY'},
  {id:'bait',x:26,y:600,w:212,h:32,label:'[B] CHANGE BAIT'},
  {id:'spot',x:26,y:560,w:212,h:32,label:'[Q/E] CHANGE SPOT'},
];
function clock(s){ const m=Math.floor(s/60), ss=Math.floor(s%60);
  return `${m}:${String(ss).padStart(2,'0')}`; }
export function drawHUD(c,G,t){
  const ph=PHASES[G.phase], spot=SPOTS[G.spot];
  // ---- top bar (deep teal)
  c.fillStyle='#0b4a5c'; c.fillRect(0,0,1280,54);
  c.fillStyle=CORAL; c.fillRect(0,54,1280,4);
  c.textAlign='left'; c.fillStyle='#ffcf4d'; c.font='900 23px system-ui';
  c.fillText('MOONFALL TACKLE',16,26);
  c.fillStyle='#bfe8e2'; c.font='800 11px system-ui';
  c.fillText('6 SPOTS · 36 SPECIES · 12 BAITS · 8 RODS · 10 QUESTS',16,44);
  drawMoon(c,508,27,21,G.phase,false);
  c.fillStyle='#fff'; c.font='900 17px system-ui';
  c.fillText(ph.name,538,25);
  c.fillStyle='#ffd98a'; c.font='800 11.5px system-ui';
  c.fillText(`${ph.note}  ·  value x${ph.value.toFixed(2)}`,538,42);
  for(let i=0;i<8;i++){ const x=452+i*15;
    c.fillStyle=i===G.phase?'#ffcf4d':'rgba(255,255,255,.35)';
    c.beginPath(); c.arc(x,44,4.4,0,7); c.fill(); }
  const stats=[['DAY',`${G.day}`],['TIME LEFT',clock(Math.max(0,G.dayTime))],
    ['CAUGHT',`${G.dayCaught}`],['COINS',fmt(G.coins)],['SCORE',fmt(G.score)]];
  let x=1264; c.textAlign='right';
  for(let i=stats.length-1;i>=0;i--){ const [k,v]=stats[i];
    c.fillStyle='#8fd8d2'; c.font='800 10px system-ui'; c.fillText(k,x,17);
    c.fillStyle= k==='TIME LEFT'&&G.dayTime<30 ? '#ff9a7a' : '#fff6df';
    c.font='900 19px system-ui'; c.fillText(v,x,39);
    x-=Math.max(74,c.measureText(v).width+34); }
  c.textAlign='left';
  drawLeft(c,G,t,ph,spot); drawRight(c,G,t); drawBottom(c,G,t);
  if(G.callout && t<G.callout.until){ const a=Math.min(1,(G.callout.until-t)*2);
    c.globalAlpha=a; c.textAlign='center';
    c.font='900 54px system-ui';
    c.strokeStyle='rgba(90,40,14,.95)'; c.lineWidth=12; c.lineJoin='round';
    c.strokeText(G.callout.text,640,150);
    c.fillStyle=G.callout.col||'#ffcf4d'; c.fillText(G.callout.text,640,150);
    if(G.callout.sub){ c.font='900 20px system-ui'; c.lineWidth=7;
      c.strokeText(G.callout.sub,640,182); c.fillStyle='#fff'; c.fillText(G.callout.sub,640,182); }
    c.globalAlpha=1; c.textAlign='left'; }
  G.toasts.forEach((tt,i)=>{ const y=592-i*40;
    c.fillStyle=CREAM; rr(c,278,y,308,34,10); c.fill();
    c.strokeStyle='#3fae5a'; c.lineWidth=2.6; c.stroke();
    c.fillStyle='#1e5e34'; c.font='900 13.5px system-ui'; c.textAlign='left';
    c.fillText(tt,292,y+22); });
  G.floaters.forEach(f=>{ c.globalAlpha=Math.max(0,f.life);
    c.font='900 22px system-ui'; c.textAlign='center';
    c.strokeStyle='rgba(90,40,14,.9)'; c.lineWidth=6; c.lineJoin='round';
    c.strokeText(f.text,f.x,f.y);
    c.fillStyle=f.col; c.fillText(f.text,f.x,f.y); c.globalAlpha=1; c.textAlign='left'; });
}
function questProgress(G,q){
  switch(q.id){
    case 0: return [G.caught,3]; case 1: return [G.sawFull?1:0,1];
    case 2: return [G.caught,10]; case 3: return [Math.floor(G.bestKg),5];
    case 4: return [G.speciesSeen.size,8]; case 5: return [G.bosses,1];
    case 6: return [G.dayCoins,1000]; case 7: return [G.bestCombo,5];
    case 8: return [G.unlockedSpots,4]; default: return [G.moonfallOne?1:0,1];
  }
}
function drawLeft(c,G,t,ph,spot){
  panel(c,12,62,240,578,'',spot.accent);
  c.fillStyle=CORAL; c.font='900 19px system-ui'; c.textAlign='left';
  c.fillText(spot.name.toUpperCase(),26,92);
  c.fillStyle=TEAL; c.font='900 12px system-ui';
  c.fillText(`${spot.depth} WATER · SPOT ${G.spot+1}/6`,26,111);
  for(let i=0;i<6;i++){ const x=26+i*36, un=G.caught>=SPOTS[i].unlock;
    c.fillStyle= i===G.spot? CORAL : un? '#7fd4c9':'rgba(122,80,40,.18)';
    rr(c,x,122,30,24,8); c.fill();
    c.strokeStyle='#7a3b2e'; c.lineWidth=2; c.stroke();
    c.fillStyle= i===G.spot? '#fff': un? '#0b4a5c':'#9a7a5a';
    c.font='900 13px system-ui'; c.textAlign='center';
    c.fillText(un? `${i+1}`:'🔒',x+15,139); }
  c.textAlign='left';
  const next=SPOTS.find(s=>G.caught<s.unlock);
  c.fillStyle='#8a5a34'; c.font='800 11.5px system-ui';
  c.fillText(next? `Next spot at ${next.unlock} catches (${next.name})`:'All 6 spots open!',26,164);
  // moon box
  let y=174; panel(c,22,y,220,84,'MOON PHASE','#e8960c');
  drawMoon(c,56,y+56,19,G.phase,false);
  c.fillStyle=INK; c.font='900 14px system-ui'; c.fillText(ph.name,84,y+50);
  c.fillStyle='#b85c14'; c.font='800 11.5px system-ui';
  c.fillText(`value x${ph.value.toFixed(2)} · fight x${ph.fight.toFixed(2)}`,84,y+67);
  c.fillStyle=TEAL; c.fillText('Every catch pulls it →',36,y+79);
  // gear
  y=266; panel(c,22,y,220,84,'YOUR TACKLE',TEAL);
  c.fillStyle=INK; c.font='900 14px system-ui';
  c.fillText(`🎣 ${RODS[G.rod].name}`,36,y+48);
  c.fillStyle='#8a5a34'; c.font='800 11.5px system-ui';
  c.fillText(`power x${RODS[G.rod].power} · line x${RODS[G.rod].tension}`,36,y+63);
  c.fillStyle=INK; c.font='900 14px system-ui';
  c.fillText(`🪱 ${BAITS[G.bait].name}`,36,y+78);
  // quests with progress bars
  y=356; panel(c,22,y,220,128,`QUESTS ${G.questsDone.size}/10`,'#7d5dd5');
  let qy=y+48;
  QUESTS.filter(q=>!G.questsDone.has(q.id)).slice(0,3).forEach(q=>{
    const [cur,goal]=questProgress(G,q);
    c.fillStyle=INK; c.font='900 12.5px system-ui'; c.fillText(`☐ ${q.name}`,36,qy);
    c.fillStyle='#b85c14'; c.font='900 11px system-ui'; c.textAlign='right';
    c.fillText(`+${q.reward}c`,228,qy); c.textAlign='left';
    bar(c,36,qy+5,150,9,cur/goal,'#7d5dd5');
    c.fillStyle='#8a5a34'; c.font='800 10.5px system-ui';
    c.fillText(`${Math.min(cur,goal)}/${goal}`,192,qy+14);
    qy+=30; });
  if(G.questsDone.size===10){ c.fillStyle='#b85c14'; c.font='900 14px system-ui';
    c.fillText('ALL QUESTS DONE!',36,qy+6); }
  // weather / tide chips + next phase
  const wIcons={CLEAR:'☀',MIST:'🌫',BREEZE:'🍃',RAIN:'🌧',AURORA:'✨'};
  let cx=26; cx+=chip(c,cx,494,`${wIcons[G.weather]||'☀'} ${G.weather}`,'#e8960c')+8;
  chip(c,cx,494,`🌊 TIDE ${G.tide}`,TEAL);
  c.fillStyle=TEAL; c.font='800 11.5px system-ui';
  c.fillText(`Next moon: ${PHASES[(G.phase+1)%8].name}`,26,540);
  BUTTONS.filter(b=>b.id==='spot'||b.id==='bait').forEach(b=>button(c,b));
}
function drawRight(c,G,t){
  panel(c,1028,62,240,578,'',TEAL);
  c.fillStyle=TEAL; c.font='900 16px system-ui'; c.textAlign='left';
  c.fillText("TODAY'S CATCH LOG",1042,90);
  c.fillStyle='#8a5a34'; c.font='800 11.5px system-ui';
  c.fillText(`${G.dayCaught} fish · ${fmt(G.dayCoins)} coins earned`,1042,108);
  let ly=118;
  if(!G.log.length){ c.fillStyle='#9a7a5a'; c.font='800 13px system-ui';
    c.fillText('No fish yet — cast!',1042,ly+16); ly+=30; }
  G.log.slice(-6).reverse().forEach(e=>{
    drawFishIcon(c,1058,ly+9,26,e.sp.color,true,e.sp.boss);
    c.fillStyle=INK; c.font='900 12px system-ui';
    c.fillText(e.sp.name,1078,ly+8);
    c.fillStyle='#8a5a34'; c.font='800 10.5px system-ui';
    c.fillText(`${e.kg.toFixed(1)}kg · ${e.sp.rarity}`,1078,ly+21);
    c.fillStyle='#b85c14'; c.font='900 12.5px system-ui'; c.textAlign='right';
    c.fillText(`${fmt(e.coins)}c`,1254,ly+21); c.textAlign='left';
    ly+=27; });
  // day worth
  let y=286; panel(c,1038,y,220,64,'WHAT THE DAY IS WORTH','#e8960c');
  c.fillStyle='#b85c14'; c.font='900 24px system-ui';
  c.fillText(`${fmt(G.dayCoins)}c`,1052,y+56);
  c.fillStyle=TEAL; c.font='800 9.5px system-ui'; c.textAlign='right';
  c.fillText(G.bestName?`best ${G.bestKg.toFixed(1)}kg`:'',1246,y+42);
  c.fillText(G.bestName||'',1246,y+56); c.textAlign='left';
  // species log: mini fish icons
  y=358; panel(c,1038,y,220,104,`SPECIES LOG ${G.speciesSeen.size}/36`,'#3fae5a');
  for(let i=0;i<36;i++){ const gx=1062+(i%9)*23, gy=y+50+Math.floor(i/9)*19;
    drawFishIcon(c,gx,gy,19,SPECIES[i].color,G.speciesSeen.has(i),i%6===5); }
  // combo flame pips + MOON TIDE SURGE meter
  y=470;
  c.fillStyle=CORAL; c.font='900 15px system-ui';
  c.fillText(`COMBO x${G.combo}`,1042,y+16);
  for(let i=0;i<5;i++){ const fx=1146+i*22, fy=y+12, lit=i<G.combo;
    c.fillStyle=lit?(i>=3?'#ff4d2e':'#ff9a3d'):'rgba(122,80,40,.2)';
    c.beginPath(); c.moveTo(fx,fy-11);
    c.quadraticCurveTo(fx+8,fy+1,fx+5,fy+7);
    c.quadraticCurveTo(fx,fy+11,fx-5,fy+7);
    c.quadraticCurveTo(fx-8,fy+1,fx,fy-11); c.fill();
    if(lit){ c.fillStyle='#ffcf4d'; c.beginPath();
      c.ellipse(fx,fy+4,3,4.6,0,0,7); c.fill(); } }
  bar(c,1042,y+24,212,8,G.comboT/6,'#ff9a3d');
  const ready=(G.tideMeter||0)>=5;
  c.fillStyle=ready?'#ff4d2e':TEAL; c.font='900 13.5px system-ui';
  c.fillText(ready?'🌊 SURGE READY — RARE+ x2!':'🌊 MOON TIDE SURGE',1042,y+54);
  c.fillStyle='#b85c14'; c.font='900 11px system-ui'; c.textAlign='right';
  if(!ready) c.fillText(`${Math.min(5,G.tideMeter||0)}/5`,1254,y+54); c.textAlign='left';
  for(let i=0;i<5;i++){ const sx=1042+i*43.6;
    c.fillStyle=i<(G.tideMeter||0)?(ready?'#ff4d2e':'#12b5a5'):'rgba(122,80,40,.16)';
    rr(c,sx,y+60,38,15,7); c.fill();
    c.strokeStyle='#7a3b2e'; c.lineWidth=1.8; c.stroke();
    if(i<(G.tideMeter||0)){ c.fillStyle='rgba(255,255,255,.75)';
      c.beginPath(); c.ellipse(sx+19,y+66,11,3,0,0,7); c.fill(); } }
  BUTTONS.filter(b=>b.id==='endday'||b.id==='shop').forEach(b=>button(c,b));
}
function button(c,b){ const shop=b.id==='shop';
  c.fillStyle=shop?CORAL:TEAL; rr(c,b.x,b.y,b.w,b.h,10); c.fill();
  c.strokeStyle='#7a3b2e'; c.lineWidth=2.6; c.stroke();
  c.fillStyle='#fff'; c.font='900 13px system-ui'; c.textAlign='center';
  c.fillText(b.label,b.x+b.w/2,b.y+21); c.textAlign='left'; }
function drawBottom(c,G,t){
  c.fillStyle='#0b4a5c'; rr(c,12,648,1256,60,14); c.fill();
  c.strokeStyle='#7a3b2e'; c.lineWidth=3; c.stroke();
  const prompts={
    idle:'HOLD SPACE / CLICK — charge your cast',
    charge:'RELEASE to cast! Aim for the gold zone',
    cast:'Cast away…',
    wait:'Watch the bobber… fish are circling',
    bite:'NOW! PRESS SPACE TO HOOK!',
    fight:'HOLD SPACE to reel · RELEASE when tension is red',
    caught:'Caught! The moon pulls one phase…',
  };
  c.fillStyle= G.mode==='bite'? '#ffcf4d':'#fff6df';
  c.font='900 18.5px system-ui'; c.textAlign='left';
  c.fillText(prompts[G.mode]||'',28,678);
  c.fillStyle='#8fd8d2'; c.font='800 11px system-ui';
  c.fillText('MOON TIDE SURGE: catches fill it — full = next fish RARE+ & x2 coins',28,697);
  const mx=636,mw=292;
  if(G.mode==='charge'||G.mode==='idle'){
    c.fillStyle='#8fd8d2'; c.font='900 11px system-ui'; c.fillText('CAST POWER',mx,668);
    bar(c,mx,674,mw,16,G.charge, G.charge>.72&&G.charge<.92? '#5ad66b':'#ff9a3d','rgba(255,255,255,.18)');
    c.fillStyle='#ffcf4d'; c.fillRect(mx+mw*.72,672,3,20); c.fillRect(mx+mw*.92,672,3,20);
    c.font='900 10px system-ui'; c.fillText('GOLD ZONE',mx+mw*.74,668);
  } else if(G.mode==='fight'){
    c.fillStyle='#8fd8d2'; c.font='900 11px system-ui'; c.fillText('LINE TENSION',mx,666);
    bar(c,mx,670,mw,13,G.tension/100, G.tension>78?'#ff4d2e':G.tension>55?'#ff9a3d':'#5ad66b','rgba(255,255,255,.18)');
    c.fillStyle='#8fd8d2'; c.fillText('FISH STAMINA',mx,696);
    bar(c,mx+104,686,mw-104,11,G.stamina,'#3ec6d8','rgba(255,255,255,.18)');
  } else {
    c.fillStyle='#bfe8e2'; c.font='800 12.5px system-ui';
    c.fillText(`Moon pulls on every catch · ${PHASES[(G.phase+1)%8].name} next`,mx,684);
  }
  c.fillStyle='#8fd8d2'; c.font='800 11px system-ui'; c.textAlign='right';
  c.fillText('SPACE cast/hook/reel · Q/E spot · B bait',1252,674);
  c.fillText('S shop · N end day · M mute',1252,692);
  c.textAlign='left';
}
