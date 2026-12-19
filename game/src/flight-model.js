// Arcade flight model: pitch, bank, throttle, stall, crosswind, ring threading.
export function newFlight(sortie, aircraft){
  return { x:0, y:260, z:0, heading:0, pitch:0, bank:0, speed:118, throttle:0.65,
    dusk: sortie.duskSeconds, ringsTaken:0, hull: aircraft.hull, score:0, state:'flying', message:'' };
}
export function stepFlight(f, sortie, aircraft, input, dt){
  if(f.state!=='flying') return f;
  f.bank += ((input.left?-1:0)+(input.right?1:0))*dt*1.8*aircraft.turn;
  f.bank *= Math.pow(0.35, dt);
  f.pitch += ((input.up?1:0)+(input.down?-1:0))*dt*1.4;
  f.pitch = Math.max(-0.7, Math.min(0.7, f.pitch*Math.pow(0.4,dt)));
  if(input.throttleUp) f.throttle=Math.min(1,f.throttle+dt*0.5);
  if(input.throttleDown) f.throttle=Math.max(0.15,f.throttle-dt*0.5);
  const targetSpeed = (70+f.throttle*110)*aircraft.speed - f.pitch*45;
  f.speed += (targetSpeed-f.speed)*dt*0.8;
  f.heading += f.bank*dt*28;
  const wind = sortie.weather==='crosswind gusts' ? Math.sin(f.z/300)*22 : 0;
  f.x += (Math.sin(f.heading*Math.PI/180)*f.speed + wind)*dt*2.2;
  f.y += f.pitch*f.speed*dt*0.9 - (f.speed<78?26*dt:0);
  f.y = Math.max(18, Math.min(520, f.y));
  f.z += f.speed*dt*3.2;
  f.dusk -= dt;
  for(const ring of sortie.rings){
    if(!ring.taken && Math.abs(f.z-ring.z)<26 && Math.hypot(f.x-ring.x, f.y-ring.y)<95){
      ring.taken=true; f.ringsTaken++; f.dusk+=30; f.score+=300;
      f.message='RING THREADED  +30s OF DUSK';
    }
  }
  if(f.dusk<=0){ f.state='lost'; f.message='Dark caught you over the water'; }
  if(f.y<=24 && f.z<sortie.runwayZ-300){ f.state='lost'; f.message='Ditched in the swell'; }
  if(f.z>=sortie.runwayZ){
    const grade = gradeLanding(f);
    f.state = grade.ok ? 'landed' : 'lost';
    f.score += grade.score; f.message = grade.label;
  }
  return f;
}
export function gradeLanding(f){
  const centred = Math.abs(f.x)<130, gentle = f.speed<165, level = Math.abs(f.bank)<0.45;
  if(centred&&gentle&&level) return {ok:true, score:800+Math.round(f.dusk)*10, label:'PERFECT TOUCHDOWN AT LASTLIGHT'};
  if(centred) return {ok:true, score:400, label:'Rough landing — mail delivered'};
  return {ok:false, score:0, label:'Missed the strip in the dark'};
}
