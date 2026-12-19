// Archipelago of six named isles, twelve sorties, thirty-six dusk rings.
export const ISLES = ['Ember Cay','Lantern Shoal','Vesper Rock','Amber Atoll','Gloaming Isle','Lastlight Field'];
export const AIRCRAFT = [
  { name:'Mothwing Mailplane', speed:1.0, turn:1.0, hull:3 },
  { name:'Copper Kestrel', speed:1.15, turn:1.2, hull:2 },
  { name:'Amber Albatross', speed:0.9, turn:0.85, hull:5 },
  { name:'Vesper Dart', speed:1.35, turn:1.45, hull:2 },
];
export const WEATHERS = ['golden calm','crosswind gusts','sea-fog banks'];
export const REFITS = ['brass compass','wide wings','ring magnet','dusk lanterns','light hull','storm rudder','extra tank','soft tyres','gyro sight','tail fin','prop polish','chart case','flare kit','wind ribbons','reinforced struts','night goggles','spare magneto','mail satchel'];
export const FEATS = Array.from({length:24},(_,i)=>'Feat '+(i+1)+': '+['thread 3 rings','land in crosswind','beat the sun','no hull loss','perfect touchdown','fog landing'][i%6]);
export function makeSortie(index){
  const rings = 3 + Math.floor(index/4);
  return { index, from: ISLES[index%6], to: ISLES[(index+1)%6], weather: WEATHERS[index%3],
    duskSeconds: 75 + index*5, rings: Array.from({length:rings},(_,i)=>({x:(i%2? -1:1)*(120+40*i), y:180+((i*70)%160), z:900+i*700, taken:false})),
    runwayZ: 900+rings*700+600 };
}
export const SORTIES = Array.from({length:12},(_,i)=>makeSortie(i));
