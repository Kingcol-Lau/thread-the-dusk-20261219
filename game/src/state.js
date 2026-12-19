// Sortie ladder, refit draft, feats and campaign state for the evening mail.
import { SORTIES, AIRCRAFT, REFITS } from './world.js';
import { newFlight, stepFlight } from './flight-model.js';
export function newGame(){
  const sortie=SORTIES[0], aircraft=AIRCRAFT[0];
  return { screen:'title', sortie, aircraft, flight:newFlight(sortie,aircraft),
    refitChoices:REFITS.slice(0,3), ownedRefits:[], totalScore:0, featsDone:0 };
}
export function startSortie(state,index){
  state.sortie=SORTIES[index%12];
  state.sortie.rings.forEach(r=>r.taken=false);
  state.flight=newFlight(state.sortie,state.aircraft);
  state.screen='flying'; return state;
}
export function update(state,input,dt){
  if(state.screen!=='flying') return state;
  stepFlight(state.flight,state.sortie,state.aircraft,input,dt);
  if(state.flight.state==='landed'){state.screen='landed';state.totalScore+=state.flight.score;}
  if(state.flight.state==='lost') state.screen='lost';
  return state;
}
export function chooseRefit(state,i){
  state.ownedRefits.push(state.refitChoices[i]);
  const next=(state.sortie.index+1)%12;
  state.refitChoices=[REFITS[(next*3)%18],REFITS[(next*3+5)%18],REFITS[(next*3+11)%18]];
  return startSortie(state,next);
}
