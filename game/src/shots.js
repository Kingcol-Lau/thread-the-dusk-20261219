// Screenshot poses: cover chase view, title, refit draft, touchdown debrief.
import { startSortie } from './state.js';
export function applyPose(state,name){
  startSortie(state,2);
  const f=state.flight;
  f.x=-60; f.y=265; f.z=180; f.speed=142; f.heading=12; f.bank=0.22; f.dusk=64; f.ringsTaken=1; f.score=300;
  f.message='RING THREADED  +30s OF DUSK';
  if(name==='title') state.screen='title';
  if(name==='refit'){ state.screen='refit'; }
  if(name==='win'){ state.screen='landed'; f.state='landed'; f.message='PERFECT TOUCHDOWN AT LASTLIGHT'; f.ringsTaken=3; f.dusk=41; f.score=1510; f.z=state.sortie.runwayZ-500; }
  if(name==='cover') state.screen='flying';
  return state;
}
