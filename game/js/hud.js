// HUD: top bar, side panels, bottom tension/control bar, callouts. Dense but tidy.
import { PHASES, SPOTS, BAITS, RODS, QUESTS, fmt } from './data.js';
import { drawMoon } from './art.js';
export function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r);
  c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
export function panel(c,x,y,w,h,title,accent='#ffb84d'){
  c.fillStyle='rgba(10,16,34,.92)'; rr(c,x,y,w,h,12); c.fill();
  c.strokeStyle='rgba(130,180,240,.4)'; c.lineWidth=2; c.stroke();
  if(title){ c.fillStyle=accent; c.font='800 13px system-ui'; c.textAlign='left';
    c.fillText(title,x+14,y+22);
    c.strokeStyle='rgba(130,180,240,.25)'; c.lineWidth=1;
    c.beginPath(); c.moveTo(x+14,y+30); c.lineTo(x+w-14,y+30); c.stroke(); } }
export function bar(c,x,y,w,h,k,col,bg='rgba(255,255,255,.13)'){
  c.fillStyle=bg; rr(c,x,y,w,h,h/2); c.fill();
  if(k>0){ c.fillStyle=col; rr(c,x,y,Math.max(h,w*Math.min(1,k)),h,h/2); c.fill(); } }
export function chip(c,x,y,text,col='#ffe28a'){ c.font='800 12px system-ui';
  const w=c.measureText(text).width+18;
  c.fillStyle='rgba(10,16,34,.88)'; rr(c,x,y,w,22,11); c.fill();
  c.strokeStyle=col; c.lineWidth=1.6; c.stroke();
  c.fillStyle='#fff'; c.textAlign='left'; c.fillText(text,x+9,y+15); return w; }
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
  // ---- top bar
  c.fillStyle='rgba(8,12,28,.96)'; c.fillRect(0,0,1280,54);
  c.strokeStyle='rgba(130,180,240,.35)'; c.beginPath(); c.moveTo(0,54); c.lineTo(1280,54); c.stroke();
  c.textAlign='left'; c.fillStyle='#ffe28a'; c.font='900 23px system-ui';
  c.fillText('MOONFALL TACKLE',16,26);
  c.fillStyle='#9fc3ee'; c.font='700 11px system-ui';
  c.fillText('6 SPOTS · 36 SPECIES · 12 BAITS · 8 RODS · 10 QUESTS',16,44);
  // moon dial centre
  drawMoon(c,508,27,21,G.phase,false);
  c.fillStyle='#fff'; c.font='900 17px system-ui'; c.textAlign='left';
  c.fillText(ph.name,538,25);
  c.fillStyle='#ffd98a'; c.font='700 11.5px system-ui';
  c.fillText(`${ph.note}  ·  value x${ph.value.toFixed(2)}`,538,42);
  for(let i=0;i<8;i++){ const x=452+i*15;
    c.fillStyle=i===G.phase?'#ffe28a':'rgba(255,255,255,.25)';
    c.beginPath(); c.arc(x,44,4.4,0,7); c.fill(); }
  // right stats
  const stats=[['DAY',`${G.day}`],['TIME LEFT',clock(Math.max(0,G.dayTime))],
    ['CAUGHT',`${G.dayCaught}`],['COINS',fmt(G.coins)],['SCORE',fmt(G.score)]];
  let x=1264; c.textAlign='right';
  for(let i=stats.length-1;i>=0;i--){ const [k,v]=stats[i];
    c.fillStyle='#8fb6e8'; c.font='800 10px system-ui'; c.fillText(k,x,17);
    c.fillStyle= k==='TIME LEFT'&&G.dayTime<30 ? '#ff8a7a' : '#fff';
    c.font='900 19px system-ui'; c.fillText(v,x,39);
    x-=Math.max(74,c.measureText(v).width+34); }
  drawLeft(c,G,t,ph,spot); drawRight(c,G,t); drawBottom(c,G,t);
  // callout
  if(G.callout && t<G.callout.until){ const a=Math.min(1,(G.callout.until-t)*2);
    c.globalAlpha=a; c.textAlign='center';
    c.font='900 52px system-ui';
    c.strokeStyle='rgba(6,8,20,.9)'; c.lineWidth=11;
    c.strokeText(G.callout.text,640,168);
    c.fillStyle=G.callout.col||'#ffe28a'; c.fillText(G.callout.text,640,168);
    if(G.callout.sub){ c.font='800 19px system-ui'; c.lineWidth=7;
      c.strokeText(G.callout.sub,640,198); c.fillStyle='#fff'; c.fillText(G.callout.sub,640,198); }
    c.globalAlpha=1; }
  // toasts (quest/medal) lower-left of scene
  G.toasts.forEach((tt,i)=>{ const y=592-i*40;
    c.fillStyle='rgba(20,32,18,.92)'; rr(c,278,y,300,34,9); c.fill();
    c.strokeStyle='#8fe08a'; c.lineWidth=2; c.stroke();
    c.fillStyle='#d8ffd0'; c.font='800 13.5px system-ui'; c.textAlign='left';
    c.fillText(tt,292,y+22); });
  // floaters
  G.floaters.forEach(f=>{ c.globalAlpha=Math.max(0,f.life);
    c.font='900 21px system-ui'; c.textAlign='center';
    c.strokeStyle='rgba(6,8,20,.85)'; c.lineWidth=5; c.strokeText(f.text,f.x,f.y);
    c.fillStyle=f.col; c.fillText(f.text,f.x,f.y); c.globalAlpha=1; });
}
function drawLeft(c,G,t,ph,spot){
  panel(c,12,62,240,578,'',spot.accent);
  let y=62;
  c.fillStyle=spot.accent; c.font='900 19px system-ui'; c.textAlign='left';
  c.fillText(spot.name.toUpperCase(),26,y+30);
  c.fillStyle='#bcd6f5'; c.font='700 12px system-ui';
  c.fillText(`${spot.depth} WATER · SPOT ${G.spot+1}/6`,26,y+49);
  // spot pips
  for(let i=0;i<6;i++){ const x=26+i*36, un=G.caught>=SPOTS[i].unlock;
    c.fillStyle= i===G.spot? spot.accent : un? 'rgba(140,200,255,.5)':'rgba(255,255,255,.14)';
    rr(c,x,y+60,30,24,7); c.fill();
    c.fillStyle= i===G.spot? '#141824':'#dbeaff'; c.font='900 13px system-ui'; c.textAlign='center';
    c.fillText(un? `${i+1}`:'🔒',x+15,y+77); }
  c.textAlign='left';
  const next=SPOTS.find(s=>G.caught<s.unlock);
  c.fillStyle='#8fb6e8'; c.font='700 11.5px system-ui';
  c.fillText(next? `Next spot at ${next.unlock} catches (${next.name})`:'All 6 spots open!',26,y+102);
  // moon box
  y=178; panel(c,22,y,220,86,'MOON PHASE','#ffe28a');
  drawMoon(c,58,y+56,20,G.phase,false);
  c.fillStyle='#fff'; c.font='900 14.5px system-ui'; c.fillText(ph.name,88,y+50);
  c.fillStyle='#ffd98a'; c.font='700 11.5px system-ui';
  c.fillText(`value x${ph.value.toFixed(2)} · fight x${ph.fight.toFixed(2)}`,88,y+68);
  c.fillStyle='#9fc3ee'; c.fillText('Every catch pulls the moon',36,y+80);
  // gear
  y=274; panel(c,22,y,220,96,'YOUR TACKLE','#7fe0a8');
  c.fillStyle='#fff'; c.font='800 14px system-ui';
  c.fillText(`🎣 ${RODS[G.rod].name}`,36,y+52);
  c.fillStyle='#bcd6f5'; c.font='700 11.5px system-ui';
  c.fillText(`power x${RODS[G.rod].power} · line x${RODS[G.rod].tension}`,36,y+69);
  c.fillStyle='#fff'; c.font='800 14px system-ui';
  c.fillText(`🪱 ${BAITS[G.bait].name}`,36,y+88);
  // quests
  y=376; panel(c,22,y,220,128,`QUESTS ${G.questsDone.size}/10`,'#c9b8ff');
  let qy=y+52;
  QUESTS.filter(q=>!G.questsDone.has(q.id)).slice(0,3).forEach(q=>{
    c.fillStyle='#fff'; c.font='800 13px system-ui'; c.fillText(`☐ ${q.name}`,36,qy);
    c.fillStyle='#9fc3ee'; c.font='700 11.5px system-ui';
    c.fillText(`${q.desc} · +${q.reward}c`,52,qy+15); qy+=36; });
  if(G.questsDone.size===10){ c.fillStyle='#ffe28a'; c.font='900 14px system-ui';
    c.fillText('ALL QUESTS DONE!',36,qy); }
  // weather / tide
  y=514; c.fillStyle='#bcd6f5'; c.font='800 12.5px system-ui';
  c.fillText(`☁ ${G.weather}    🌊 TIDE ${G.tide}`,26,y+16);
  BUTTONS.filter(b=>b.id==='spot'||b.id==='bait').forEach(b=>button(c,b));
}
function drawRight(c,G,t){
  panel(c,1028,62,240,578,'','#6fe3ff');
  let y=62;
  c.fillStyle='#6fe3ff'; c.font='900 16px system-ui'; c.textAlign='left';
  c.fillText("TODAY'S CATCH LOG",1042,y+28);
  c.fillStyle='#8fb6e8'; c.font='700 11.5px system-ui';
  c.fillText(`${G.dayCaught} fish · ${fmt(G.dayCoins)} coins earned`,1042,y+47);
  let ly=y+74;
  if(!G.log.length){ c.fillStyle='#7d97bd'; c.font='700 13px system-ui';
    c.fillText('No fish yet — cast!',1042,ly+6); ly+=26; }
  G.log.slice(-6).reverse().forEach(e=>{
    c.fillStyle=e.sp.color; c.beginPath(); c.arc(1052,ly-4,6,0,7); c.fill();
    c.fillStyle='#fff'; c.font='800 12.5px system-ui';
    const nm=e.sp.name.length>15? e.sp.name.slice(0,14)+'…':e.sp.name;
    c.fillText(nm,1066,ly);
    c.fillStyle='#ffd98a'; c.font='800 12px system-ui'; c.textAlign='right';
    c.fillText(`${e.kg.toFixed(1)}kg · ${fmt(e.coins)}c`,1254,ly); c.textAlign='left';
    ly+=24; });
  // day worth box
  y=262; panel(c,1038,y,220,96,"WHAT THE DAY IS WORTH",'#ffe28a');
  c.fillStyle='#ffe28a'; c.font='900 30px system-ui';
  c.fillText(`${fmt(G.dayCoins)}c`,1052,y+62);
  c.fillStyle='#bcd6f5'; c.font='700 11.5px system-ui';
  c.fillText(`best: ${G.bestName||'—'} ${G.bestKg?G.bestKg.toFixed(1)+'kg':''}`,1052,y+82);
  // species grid
  y=368; panel(c,1038,y,220,118,`SPECIES LOG ${G.speciesSeen.size}/36`,'#7fe0a8');
  for(let i=0;i<36;i++){ const gx=1054+(i%9)*23, gy=y+48+Math.floor(i/9)*19;
    c.fillStyle=G.speciesSeen.has(i)? '#8fe08a':'rgba(255,255,255,.16)';
    c.beginPath(); c.arc(gx,gy,6.5,0,7); c.fill();
    if(i%6===5){ c.strokeStyle='#ffe28a'; c.lineWidth=1.6; c.stroke(); } }
  // combo
  y=496; c.fillStyle='#ffb84d'; c.font='900 15px system-ui';
  c.fillText(`COMBO x${G.combo}`,1042,y+16);
  bar(c,1130,y+4,124,12,G.comboT/6,'#ffb84d');
  BUTTONS.filter(b=>b.id==='endday'||b.id==='shop').forEach(b=>button(c,b));
}
function button(c,b){ c.fillStyle='rgba(28,44,80,.95)'; rr(c,b.x,b.y,b.w,b.h,9); c.fill();
  c.strokeStyle='rgba(150,200,255,.55)'; c.lineWidth=1.8; c.stroke();
  c.fillStyle='#eaf4ff'; c.font='800 13px system-ui'; c.textAlign='center';
  c.fillText(b.label,b.x+b.w/2,b.y+21); c.textAlign='left'; }
function drawBottom(c,G,t){
  panel(c,12,648,1256,60,'','#ffb84d');
  // context prompt
  const prompts={
    idle:'HOLD SPACE / CLICK — charge your cast',
    charge:'RELEASE to cast! Aim for the gold zone',
    cast:'Cast away…',
    wait:'Watch the bobber… fish are circling',
    bite:'NOW! PRESS SPACE TO HOOK!',
    fight:'HOLD SPACE to reel · RELEASE when tension is red',
    caught:'Caught!',
  };
  c.fillStyle= G.mode==='bite'? '#ffe28a':'#fff';
  c.font='900 19px system-ui'; c.textAlign='left';
  c.fillText(prompts[G.mode]||'',28,684);
  // meters right side
  const mx=626,mw=300;
  if(G.mode==='charge'||G.mode==='idle'){
    c.fillStyle='#8fb6e8'; c.font='800 11px system-ui'; c.fillText('CAST POWER',mx,668);
    bar(c,mx,674,mw,16,G.charge, G.charge>.72&&G.charge<.92? '#8fe08a':'#ffb84d');
    c.fillStyle='rgba(255,226,138,.9)'; c.fillRect(mx+mw*.72,672,3,20); c.fillRect(mx+mw*.92,672,3,20);
    c.fillStyle='#ffe28a'; c.font='800 10px system-ui'; c.fillText('GOLD ZONE',mx+mw*.74,668);
  } else if(G.mode==='fight'){
    c.fillStyle='#8fb6e8'; c.font='800 11px system-ui'; c.fillText('LINE TENSION',mx,666);
    bar(c,mx,670,mw,13,G.tension/100, G.tension>78?'#ff5c4d':G.tension>55?'#ffb84d':'#8fe08a');
    c.fillStyle='#8fb6e8'; c.fillText('FISH STAMINA',mx,696);
    bar(c,mx+104,686,mw-104,11,G.stamina,'#6fe3ff');
  } else {
    c.fillStyle='#9fc3ee'; c.font='700 12.5px system-ui';
    c.fillText(`Moon pulls on every catch · ${PHASES[(G.phase+1)%8].name} next`,mx,684);
  }
  c.fillStyle='#7d97bd'; c.font='700 11px system-ui'; c.textAlign='right';
  c.fillText('SPACE cast/hook/reel · Q/E spot · B bait',1252,674);
  c.fillText('S shop · N end day · M mute',1252,692);
  c.textAlign='left';
}
