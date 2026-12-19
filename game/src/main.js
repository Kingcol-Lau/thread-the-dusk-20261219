// Keyboard and mouse flight loop for THREAD THE DUSK.
import { newGame, startSortie, update, chooseRefit } from './state.js';
import { render } from './render.js';
import { applyPose } from './shots.js';
import { startAudio, enginePitch, chime, thump } from './audio.js';
const canvas=document.getElementById('game'), ctx=canvas.getContext('2d');
let state=newGame();
const shot=new URLSearchParams(location.search).get('shot');
if(shot) applyPose(state,shot);
const keys={};
addEventListener('keydown',e=>{ keys[e.key]=true; startAudio();
  if(e.key==='Enter'){
    if(state.screen==='title') startSortie(state,0);
    else if(state.screen==='landed') state.screen='refit';
    else if(state.screen==='lost') startSortie(state,state.sortie.index);
  }
  if(state.screen==='refit'&&['1','2','3'].includes(e.key)) chooseRefit(state,Number(e.key)-1);
});
addEventListener('keyup',e=>keys[e.key]=false);
canvas.addEventListener('pointerdown',()=>{ startAudio(); if(state.screen==='title') startSortie(state,0); });
let last=performance.now(), lastRings=0;
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now;
  const input={ left:keys.ArrowLeft||keys.a, right:keys.ArrowRight||keys.d,
    up:keys.ArrowUp||keys.w, down:keys.ArrowDown||keys.s,
    throttleUp:keys.Shift, throttleDown:keys.Control };
  update(state,input,dt);
  if(state.flight.ringsTaken>lastRings){ lastRings=state.flight.ringsTaken; chime(); }
  if(state.screen==='landed'&&lastRings>=0){ /* touchdown thump once via score change */ }
  enginePitch(state.flight.speed);
  render(ctx,state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
