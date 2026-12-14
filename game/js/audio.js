// WebAudio synth: cast whoosh, plip, bite ding, reel clicks, catch fanfare, ambient waves.
let ctx=null, master=null, muted=false;
export function initAudio(){ if(ctx) { ctx.resume&&ctx.resume(); return; }
  try{ ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain(); master.gain.value=.5; master.connect(ctx.destination);
    // gentle wave loop: filtered noise swell
    const len=ctx.sampleRate*2, buf=ctx.createBuffer(1,len,ctx.sampleRate), d=buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*.4;
    const src=ctx.createBufferSource(); src.buffer=buf; src.loop=true;
    const f=ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=420;
    const g=ctx.createGain(); g.gain.value=.035;
    const lfo=ctx.createOscillator(); lfo.frequency.value=.09;
    const lg=ctx.createGain(); lg.gain.value=.02; lfo.connect(lg); lg.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(master); src.start(); lfo.start();
  }catch(e){ ctx=null; } }
export function toggleMute(){ muted=!muted; if(master) master.gain.value=muted?0:.5; return muted; }
function tone(freq,dur,type='sine',vol=.18,slide=0,delay=0){ if(!ctx||muted) return;
  const t=ctx.currentTime+delay, o=ctx.createOscillator(), g=ctx.createGain();
  o.type=type; o.frequency.setValueAtTime(freq,t);
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t+dur+.02); }
function noise(dur,vol=.12,freq=900,delay=0){ if(!ctx||muted) return;
  const t=ctx.currentTime+delay, len=Math.max(1,ctx.sampleRate*dur|0);
  const buf=ctx.createBuffer(1,len,ctx.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
  const s=ctx.createBufferSource(); s.buffer=buf;
  const f=ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq;
  const g=ctx.createGain(); g.gain.value=vol; s.connect(f); f.connect(g); g.connect(master); s.start(t); }
export const sfx = {
  cast(){ noise(.35,.1,1400); tone(520,.3,'sine',.05,380); },
  plip(){ tone(760,.14,'sine',.14,-520); noise(.08,.05,1800); },
  bite(){ tone(1320,.12,'square',.1); tone(1760,.16,'square',.1,0,.1); },
  hook(){ tone(220,.18,'sawtooth',.12,320); noise(.15,.1,700); },
  reel(){ noise(.05,.045,2600); },
  surge(){ tone(140,.3,'sawtooth',.1,120); },
  snap(){ noise(.2,.16,3000); tone(900,.2,'square',.08,-700); },
  catchBig(){ [523,659,784,1046].forEach((f,i)=>tone(f,.28,'triangle',.16,0,i*.09)); noise(.4,.07,1200,.1); },
  catchSmall(){ [659,880].forEach((f,i)=>tone(f,.2,'triangle',.14,0,i*.08)); },
  coin(){ tone(1568,.1,'square',.07); tone(2093,.16,'square',.07,0,.07); },
  quest(){ [784,988,1175].forEach((f,i)=>tone(f,.24,'triangle',.13,0,i*.08)); },
  moon(){ tone(392,.6,'sine',.1,196); tone(588,.6,'sine',.06,98,.05); },
  click(){ tone(880,.06,'square',.05); },
  deny(){ tone(196,.18,'square',.08,-60); },
};
