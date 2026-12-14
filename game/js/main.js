// MOONFALL TACKLE — game state, cast/bite/fight loop, input, staging for screenshots.
import { PHASES, SPOTS, SPECIES, BAITS, RODS, QUESTS, WEATHER, TIDES, fmt } from './data.js';
import { drawScene } from './art.js';
import { drawHUD, BUTTONS } from './hud.js';
import { drawTitle, drawShop, drawResults, shopRows } from './screens.js';
import { initAudio, toggleMute, sfx } from './audio.js';
const cv=document.getElementById('game'), c=cv.getContext('2d');
const qs=new URLSearchParams(location.search);
let seed=parseInt(qs.get('seed')||'0')|| (Date.now()%100000);
function rnd(){ seed|=0; seed=seed+0x6D2B79F5|0; let z=Math.imul(seed^seed>>>15,1|seed);
  z=z+Math.imul(z^z>>>7,61|z)^z; return ((z^z>>>14)>>>0)/4294967296; }
const R=(a,b)=>a+rnd()*(b-a);
const G={
  screen:'title', mode:'idle', day:1, dayTime:240, phase:2, spot:0,
  coins:120, score:0, caught:0, dayCaught:0, dayCoins:0, dayBosses:0, bosses:0,
  log:[], speciesSeen:new Set(), questsDone:new Set(), unlockedSpots:1,
  rod:0, bait:0, ownedRods:new Set([0]), ownedBaits:new Set([0]),
  charge:0, chargeDir:1, castT:0, bobber:{x:0,y:0}, biteTimer:0, biteWindow:0,
  hooked:null, hookedKg:0, tension:0, stamina:1, distance:1, surge:0, surgeTimer:2,
  fishPos:{x:760,y:470,len:180,ang:0,flip:-1}, goldCast:false,
  combo:1, comboT:0, bestCombo:1, streak:0, bestKg:0, bestName:'', bestSpecies:null,
  lastSpecies:null, sawFull:false, moonfallOne:false,
  weather:'CLEAR', tide:'RISING', envTimer:45,
  callout:null, toasts:[], floaters:[], particles:[], shadows:[],
  holding:false, staged:false, muted:false,
  tideMeter:0, tideActive:false, fishWorth:0, phaseCatches:[0,0,0,0,0,0,0,0],
};
window.__G=G;
function shadows(){ G.shadows=Array.from({length:7},(_,i)=>{
  const sp=SPECIES[SPOTS[G.spot].fish[i%6]];
  return {x:R(610,960),y:R(518,604),len:R(58,104),dir:rnd()<.5?-1:1,sp,spd:R(14,34)}; }); }
shadows();
function callout(text,sub,col){ G.callout={text,sub,col,until:performance.now()/1000+2.1}; }
function floater(x,y,text,col='#ffe28a'){ G.floaters.push({x,y,text,col,life:1.4}); }
function splash(x,y,n=22,col='#cfeaff'){ for(let i=0;i<n;i++)
  G.particles.push({x,y,vx:R(-90,90),vy:R(-190,-40),r:R(2,5),col,life:R(.5,1)}); }
function checkQuests(){ QUESTS.forEach(q=>{ if(!G.questsDone.has(q.id)&&q.test(G)){
  G.questsDone.add(q.id); G.coins+=q.reward;
  G.toasts.push(`★ QUEST: ${q.name}  +${q.reward}c`); sfx.quest();
  setTimeout(()=>G.toasts.shift(),4200); } }); }
function pickSpecies(){
  const poolAll=SPOTS[G.spot].fish.map(i=>SPECIES[i]);
  const pool=G.tideMeter>=5?poolAll.filter(sp=>sp.tier>=3):poolAll; // MOON TIDE SURGE: rare+ guaranteed
  const w=pool.map(sp=>{ let x=[46,30,15,6.5,2.2,.5][sp.tier];
    if(G.phase===4) x*= sp.boss?9:sp.tier>=3?2.2:0.75;       // full moon: bosses rise
    if(G.phase===0) x*= sp.tier<=1?1.7:0.7;                    // new moon: shy fish
    x*=1+G.bait*0.16*(sp.tier>=2?1:0.2);                       // better bait, better fish
    if(G.goldCast) x*= sp.tier>=3?2.4:0.85;
    if(G.tide==='HIGH') x*=1.15; if(G.weather==='AURORA') x*=sp.tier>=3?1.8:1;
    return x; });
  let sum=w.reduce((a,b)=>a+b,0), roll=rnd()*sum;
  for(let i=0;i<pool.length;i++){ roll-=w[i]; if(roll<=0) return pool[i]; }
  return pool[0];
}
function startCharge(){ if(G.screen!=='play'||G.mode!=='idle') return;
  G.mode='charge'; G.charge=0; G.chargeDir=1; }
function releaseCast(){ if(G.mode!=='charge') return;
  G.mode='cast'; G.castT=0; sfx.cast();
  G.goldCast=G.charge>=.72&&G.charge<=.92;
  G.bobber.tx=560+G.charge*390; G.bobber.ty=428+G.charge*96;
  G.bobber.x=620; G.bobber.y=210; }
function landBobber(){ G.mode='wait'; G.bobber.x=G.bobber.tx; G.bobber.y=G.bobber.ty;
  splash(G.bobber.x,G.bobber.y,16); sfx.plip();
  if(G.goldCast) floater(G.bobber.x,G.bobber.y-44,'GOLD ZONE!','#ffe28a');
  G.biteTimer=Math.max(.9,R(1.6,4.2)-G.bait*.14-(G.goldCast?.7:0)); }
function hook(){ if(G.mode!=='bite') return;
  G.tideActive=G.tideMeter>=5;
  G.hooked=pickSpecies();
  G.hookedKg=G.hooked.kg*R(.72,1.65)*(G.goldCast?1.22:1);
  G.mode='fight'; G.tension=26; G.stamina=1; G.distance=R(.82,1);
  G.surge=0; G.surgeTimer=R(1.6,2.6);
  G.fishPos.len=Math.max(105,Math.min(305,95+G.hookedKg*15));
  G.fishWorth=Math.round(G.hooked.coins*(G.hookedKg/G.hooked.kg)*PHASES[G.phase].value*(G.tideActive?2:1));
  splash(G.bobber.x,G.bobber.y,34); sfx.hook();
  if(G.tideActive) floater(G.bobber.x,G.bobber.y-104,'🌊 MOON TIDE SURGE x2!','#ff6b3d');
  if(G.hooked.boss) callout(G.phase===4?'FULL MOON BOSS!':'BOSS FISH!',
    `${G.hooked.name} · ${G.hookedKg.toFixed(1)}kg`,'#ffe28a');
  else floater(G.bobber.x,G.bobber.y-70,'HOOKED!','#8fe08a');
}
function landCatch(){
  const sp=G.hooked, ph=PHASES[G.phase];
  G.streak++; G.combo=Math.min(5,G.streak); G.comboT=6;
  G.bestCombo=Math.max(G.bestCombo,G.combo);
  const mult=1+(G.combo-1)*.25;
  const coins=Math.round(sp.coins*(G.hookedKg/sp.kg)*ph.value*(1+G.bait*.03)*mult*(G.tideActive?2:1));
  G.coins+=coins; G.dayCoins+=coins; G.score+=coins*10+Math.round(G.hookedKg*40);
  G.caught++; G.dayCaught++; if(sp.boss){ G.bosses++; G.dayBosses++; }
  if(sp.name==='THE MOONFALL ONE') G.moonfallOne=true;
  G.speciesSeen.add(sp.id); G.lastSpecies=sp;
  G.phaseCatches[G.phase]++;
  if(G.tideActive){ G.tideMeter=0; G.tideActive=false; }
  else G.tideMeter=Math.min(5,G.tideMeter+(sp.boss?2:1));
  G.log.push({sp,kg:G.hookedKg,coins});
  if(G.hookedKg>G.bestKg){ G.bestKg=G.hookedKg; G.bestName=sp.name; G.bestSpecies=sp; }
  G.unlockedSpots=SPOTS.filter(s=>G.caught>=s.unlock).length;
  G.mode='caught'; G.caughtT=1.7;
  G.fishPos.x=560; G.fishPos.y=420;
  splash(560,470,40,'#ffe9b0'); sp.boss?sfx.catchBig():sfx.catchSmall(); sfx.coin();
  callout(sp.boss?`${sp.name}!`:`${sp.name} +${fmt(coins)}c`,
    `${G.hookedKg.toFixed(1)}kg · ${sp.rarity} · combo x${G.combo} · catch #${G.dayCaught} today${G.tideMeter>=5?' · MOON TIDE READY!':''}`,
    sp.boss?'#ffe28a':'#b8ffb0');
  // THE TWIST: every catch pulls the moon one step
  G.phase=(G.phase+1)%8; sfx.moon();
  if(G.phase===4){ G.sawFull=true;
    setTimeout(()=>callout('🌕 FULL MOON','Boss fish hunt the bright water!','#ffe28a'),2150); }
  checkQuests();
}
function snapLine(){ G.mode='idle'; G.hooked=null; G.streak=0; G.combo=1; G.comboT=0;
  sfx.snap(); callout('LINE SNAPPED!','Release when tension runs red','#ff8a7a');
  splash(G.fishPos.x,480,26); }
function endDay(){ G.screen='results'; G.mode='idle'; }
function nextDay(){ G.day++; G.dayTime=240; G.dayCaught=0; G.dayCoins=0; G.dayBosses=0;
  G.log=[]; G.screen='play'; G.mode='idle';
  callout(`DAY ${G.day}`,`${PHASES[G.phase].name} over ${SPOTS[G.spot].name}`,'#ffe28a'); }
function setSpot(i){ if(G.caught<SPOTS[i].unlock){ sfx.deny();
    floater(640,300,`Locked — catch ${SPOTS[i].unlock} fish first`,'#ff8a7a'); return; }
  G.spot=i; shadows(); sfx.click();
  callout(SPOTS[i].name.toUpperCase(),`${SPOTS[i].depth} water · 6 species here`,'#b8e6ff'); }
function cycleBait(){ const owned=[...G.ownedBaits].sort((a,b)=>a-b);
  G.bait=owned[(owned.indexOf(G.bait)+1)%owned.length]; sfx.click();
  floater(640,300,`Bait: ${BAITS[G.bait].name}`,'#b8ffb0'); }
function buy(r){ const item=r.type==='bait'?BAITS[r.i]:RODS[r.i];
  const owned=r.type==='bait'?G.ownedBaits:G.ownedRods;
  if(owned.has(r.i)){ if(r.type==='bait')G.bait=r.i; else G.rod=r.i; sfx.click(); return; }
  if(G.coins<item.price){ sfx.deny(); return; }
  G.coins-=item.price; owned.add(r.i);
  if(r.type==='bait')G.bait=r.i; else G.rod=r.i;
  sfx.coin(); checkQuests(); }
function press(){ initAudio();
  if(G.screen==='title'){ G.screen='play'; callout('DAY 1','The moon is your tackle box','#ffe28a'); return; }
  if(G.screen==='results'){ nextDay(); return; }
  if(G.screen!=='play') return;
  if(G.mode==='idle') startCharge();
  else if(G.mode==='bite') hook();
  G.holding=true;
}
function release(){ G.holding=false;
  if(G.screen==='play'&&G.mode==='charge') releaseCast(); }
addEventListener('keydown',e=>{ if(e.repeat) return; initAudio();
  const k=e.key.toLowerCase();
  if(k===' '||k==='enter'){ e.preventDefault();
    if(G.screen==='play'&&G.mode==='bite') hook(); else press(); G.holding=true; }
  else if(k==='q') setSpot((G.spot+5)%6);
  else if(k==='e') setSpot((G.spot+1)%6);
  else if(k>='1'&&k<='6') setSpot(+k-1);
  else if(k==='b') cycleBait();
  else if(k==='s'&&(G.screen==='play'||G.screen==='shop')){ G.screen=G.screen==='shop'?'play':'shop'; sfx.click(); }
  else if(k==='n'&&G.screen==='play') endDay();
  else if(k==='m'){ G.muted=toggleMute(); floater(640,300,G.muted?'Muted':'Sound on','#bcd6f5'); }
});
addEventListener('keyup',e=>{ if(e.key===' ') release(); });
function toGame(e){ const r=cv.getBoundingClientRect();
  return {x:(e.clientX-r.left)*1280/r.width, y:(e.clientY-r.top)*720/r.height}; }
cv.addEventListener('pointerdown',e=>{ initAudio(); const p=toGame(e);
  if(G.screen==='shop'){ const r=shopRows(G).find(r=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h);
    if(r){ if(r.type==='close')G.screen='play'; else buy(r); } return; }
  if(G.screen==='play'){ const b=BUTTONS.find(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h);
    if(b){ if(b.id==='shop')G.screen='shop'; else if(b.id==='endday')endDay();
      else if(b.id==='bait')cycleBait(); else if(b.id==='spot')setSpot((G.spot+1)%6); return; }
    const pip=p.y>=122&&p.y<=146&&p.x>=26&&p.x<242;
    if(pip){ setSpot(Math.min(5,Math.floor((p.x-26)/36))); return; } }
  press(); });
addEventListener('pointerup',()=>release());
function update(dt,t){
  G.particles=G.particles.filter(p=>(p.life-=dt)>0);
  G.particles.forEach(p=>{ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=520*dt; });
  G.floaters=G.floaters.filter(f=>(f.life-=dt*.7)>0);
  G.floaters.forEach(f=>f.y-=34*dt);
  G.shadows.forEach(s=>{ s.x+=s.dir*s.spd*dt;
    if(s.x<600){s.x=600;s.dir=1;} if(s.x>975){s.x=975;s.dir=-1;}
    s.y+=Math.sin(t*1.6+s.len)*7*dt; });
  if(G.comboT>0){ G.comboT-=dt; if(G.comboT<=0){ G.streak=0; G.combo=1; } }
  if(G.screen!=='play'||G.staged) return;
  G.dayTime-=dt; if(G.dayTime<=0){ G.dayTime=0; endDay(); return; }
  G.envTimer-=dt; if(G.envTimer<=0){ G.envTimer=45;
    G.weather=WEATHER[Math.floor(rnd()*WEATHER.length)];
    G.tide=TIDES[Math.floor(rnd()*TIDES.length)];
    floater(640,300,`${G.weather} · tide ${G.tide}`,'#b8e6ff'); }
  if(G.mode==='charge'){ G.charge+=G.chargeDir*dt*1.05;
    if(G.charge>=1){G.charge=1;G.chargeDir=-1;} if(G.charge<=0){G.charge=0;G.chargeDir=1;} }
  else if(G.mode==='cast'){ G.castT+=dt*1.9;
    const k=Math.min(1,G.castT);
    G.bobber.x=620+(G.bobber.tx-620)*k;
    G.bobber.y=210+(G.bobber.ty-210)*k-Math.sin(k*Math.PI)*130;
    if(k>=1) landBobber(); }
  else if(G.mode==='wait'){ G.biteTimer-=dt;
    // a shadow converges on the bobber — the bite reads in frame
    const s=G.shadows[0]; s.x+=(G.bobber.x-s.x)*dt*1.6; s.y+=((G.bobber.y+34)-s.y)*dt*1.6;
    if(G.biteTimer<=0){ G.mode='bite'; G.biteWindow=.95; sfx.bite();
      splash(G.bobber.x,G.bobber.y,12); } }
  else if(G.mode==='bite'){ G.biteWindow-=dt;
    if(G.biteWindow<=0){ G.mode='idle'; G.streak=0; G.combo=1;
      callout('IT GOT AWAY…','Press SPACE the instant it bites','#ffb84d'); } }
  else if(G.mode==='fight'){
    G.surgeTimer-=dt;
    if(G.surgeTimer<=0&&G.surge<=0){ G.surge=R(.7,1.05); G.surgeTimer=R(2.1,3.4);
      floater(G.fishPos.x,G.fishPos.y-90,'IT SURGES!','#ff8a7a'); sfx.surge(); }
    if(G.surge>0) G.surge-=dt;
    const rod=RODS[G.rod], ph=PHASES[G.phase];
    const fightPow=(0.55+G.hookedKg*.09)*ph.fight*(G.hooked.boss?1.35:1);
    if(G.holding){ G.distance-=dt*.16*rod.power/(1+G.hookedKg*.07)*(G.surge>0?.3:1);
      G.tension+=dt*(G.surge>0?36:19)*fightPow/rod.tension;
      G.stamina-=dt*.085; if(Math.random()<.3)sfx.reel(); }
    else { G.tension-=dt*46; G.distance+=dt*.028*fightPow*(G.stamina>0?1:.2);
      G.stamina-=dt*.03; }
    G.tension=Math.max(0,G.tension); G.stamina=Math.max(0,G.stamina);
    G.distance=Math.min(1.05,G.distance);
    if(G.stamina<=0) G.distance-=dt*.22*rod.power;
    G.fishPos.x=545+G.distance*360;
    G.fishPos.y=486+Math.sin(t*5.2)*17-(G.surge>0?64:0)-Math.max(0,Math.sin(t*2.1))*38;
    G.fishPos.ang=Math.sin(t*6)*.34-(G.surge>0?.3:0);
    G.fishPos.flip=-1;
    if(Math.random()<.5) splash(G.fishPos.x,505,2);
    if(G.tension>=100) snapLine();
    else if(G.distance<=0) landCatch();
  }
  else if(G.mode==='caught'){ G.caughtT-=dt;
    G.fishPos.y=420-Math.abs(Math.sin(t*7))*46; G.fishPos.ang=Math.sin(t*7)*.4;
    if(G.caughtT<=0){ G.mode='idle'; G.hooked=null; } }
}
// ---- screenshot staging: real state, peak action, ?shot=cover|fight|shop|results
function stage(kind){
  G.staged=true; G.screen='play'; G.day=3; G.dayTime=96; G.coins=2840; G.score=48250;
  G.caught=27; G.dayCaught=14; G.dayCoins=3120; G.dayBosses=2; G.bosses=4;
  G.combo=5; G.comboT=4.5; G.bestCombo=5; G.streak=5;
  G.rod=5; G.bait=7; G.ownedRods=new Set([0,1,2,3,4,5]); G.ownedBaits=new Set([0,1,2,3,4,5,6,7]);
  G.speciesSeen=new Set([0,1,2,3,4,5,6,7,9,11,13,15,17,19,21,23,25,29,35]);
  G.questsDone=new Set([0,1,2,3,5,7]); G.unlockedSpots=6; G.sawFull=true;
  G.weather=kind==='fight'?'RAIN':'CLEAR'; G.tide='HIGH';
  G.phaseCatches=[1,2,3,2,4,1,1,0]; G.tideMeter=kind==='fight'?5:kind==='cover'?4:3; G.tideActive=kind==='fight';
  G.log=[[35,38.4,2140],[23,19.2,640],[17,16.8,520],[11,13.9,410],[5,11.4,300],[29,12.6,720]]
    .map(([i,kg,coins])=>({sp:SPECIES[i],kg,coins}));
  G.bestKg=38.4; G.bestName='THE MOONFALL ONE'; G.bestSpecies=SPECIES[35]; G.lastSpecies=SPECIES[35];
  if(kind==='cover'){ G.spot=5; G.phase=4; G.mode='fight'; G.hooked=SPECIES[35];
    G.hookedKg=38.4; G.tension=71; G.stamina=.38; G.distance=.52; G.surge=.8;
    G.fishPos={x:760,y:430,len:305,ang:-.34,flip:-1}; G.fishWorth=2140;
    callout('FULL MOON BOSS!','THE MOONFALL ONE · 38.4kg · combo x5','#ffe28a');
    G.callout.until=1e9; splash(760,512,40,'#ffe9b0'); }
  if(kind==='fight'){ G.spot=2; G.phase=3; G.mode='fight'; G.hooked=SPECIES[17];
    G.hookedKg=16.8; G.tension=86; G.stamina=.55; G.distance=.66; G.surge=.9;
    G.fishPos={x:806,y:428,len:272,ang:-.42,flip:-1}; G.fishWorth=1040;
    G.dayCaught=11; G.dayCoins=1980;
    callout('IT SURGES!','RELEASE — tension in the red!','#ff8a7a'); G.callout.until=1e9;
    splash(806,512,36); }
  if(kind==='shop'){ G.spot=3; G.phase=4; G.screen='shop'; G.mode='idle'; }
  if(kind==='results'){ G.spot=5; G.phase=4; G.screen='results'; G.mode='idle'; }
  shadows();
  // spread the underwater fish so every staged frame reads full
  const sf=SPOTS[G.spot].fish;
  G.shadows=[[648,548,86,1],[742,588,70,-1],[838,552,96,1],[936,592,76,-1],
    [700,614,62,1],[892,618,66,1],[968,540,58,-1]]
    .map(([x,y,len,dir],i)=>({x,y,len,dir,sp:SPECIES[sf[i%6]],spd:18}));
}
if(qs.get('shot')) stage(qs.get('shot'));
let last=performance.now();
function frame(now){ const dt=Math.min(.1,(now-last)/1000); last=now; const t=now/1000;
  update(dt,t);
  c.fillStyle='#ffd98a'; c.fillRect(0,0,1280,720);
  drawScene(c,G,t);
  drawHUD(c,G,t);
  if(G.screen==='title') drawTitle(c,G,t);
  if(G.screen==='shop') drawShop(c,G,t);
  if(G.screen==='results') drawResults(c,G,t);
  const st=document.getElementById('status');
  if(st) st.textContent=`${G.screen} ${G.mode} caught ${G.dayCaught} coins ${G.coins}`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
