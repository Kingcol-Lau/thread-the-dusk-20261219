// Synthesized engine hum, ring chime and touchdown thump. No audio files.
let ctx=null, engine=null;
export function startAudio(){
  if(ctx) return;
  try{ ctx=new (window.AudioContext||window.webkitAudioContext)();
    engine=ctx.createOscillator(); const gain=ctx.createGain();
    engine.type='sawtooth'; engine.frequency.value=72; gain.gain.value=0.035;
    engine.connect(gain).connect(ctx.destination); engine.start();
  }catch(e){ ctx=null; }
}
export function enginePitch(speed){ if(engine) engine.frequency.value=55+speed*0.45; }
export function chime(){ tone(880,0.18); setTimeout(()=>tone(1320,0.22),90); }
export function thump(){ tone(70,0.3); }
function tone(freq,dur){ if(!ctx) return; const o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.value=freq; g.gain.setValueAtTime(0.12,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime+dur); }
