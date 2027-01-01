// Units are logical pixels and seconds. Each course is a list of timed
// obstacles. Spacing is measured from the preceding obstacle's center.
// s/d/t/q/f/x/v = 1–7 spikes, g/w/r = increasingly wide pits, b/h/k = taller blocks.
// Keep each layout deterministic so players can learn its rhythm on retries.
const courses = [
  ['Neon City','Easy',30,315,0,'s 1.80s 1.62d 1.76s 1.47d 1.43d 1.34s 1.26d 1.18d 1.12t'],
  ['Coral Bay','Normal',40,340,1,'s 1.48d 1.52g 1.50s 1.24d 1.43g 1.24g 1.20d 1.13d 1.10w 1.08d 1.04w 1.01t'],
  ['Ice Circuit','Tricky',50,370,2,'s 1.36b 1.48s 1.16d 1.21b 1.42g 1.14t 1.16b 1.33b 1.29d 1.06t 1.07w 1.10h 1.26d 1.00g .97t'],
  ['Violet Volt','Hard',60,400,3,'d 1.25t 1.30b 1.34d 1.11w 1.06d 1.01t 1.23h 1.34g 1.08d .98t 1.10b 1.25t 1.02w .97d .95t 1.05h 1.22t .94q'],
  ['Solar Flare','Expert',80,430,4,'d 1.08t 1.10w 1.12h 1.25d .96d .92t 1.11b 1.23w .95q 1.06w 1.06h 1.22t .94d .89t .92q 1.02b 1.18w .96t .90t 1.00h 1.17t .88q'],
  ['Overdrive','Extreme',100,465,5,'t 1.00w .96t 1.00h 1.16d .87d .84t .95w .94q .92d .95h 1.18t .88q .90w .92t .95b 1.13w .90q .85t .82t .85q .96h 1.14w .88q .83t .84q .94h 1.13t .82f'],
  ['Jade Jungle','Extreme',115,475,6,'t .97w .94q 1.00h 1.17q .90t .91w .94f .90t .94b 1.14w .90q .86t .90f .94h 1.14q .86w .86q .85f .87t .90w .87q .84q .83f .91h 1.14t .82q .84w .83f .81q .81f'],
  ['Moon Rise','Insane',130,485,7,'q .99r .94q .91t .98h 1.16w .91f .88q .91r .86t .91q .95h 1.14f .87r .86q .84q .86w .92b 1.14q .85t .86f .84r .84f .83q .91h 1.13w .83q .81f .82r .81q .80f .80f'],
  ['Lava Run','Insane',145,495,8,'t .96k 1.16q .91r .88f .91q .96h 1.14w .88q .87x .88t .85r .93k 1.13f .86q .85x .84w .83f .92h 1.13q .84q .82f .84r .82x .81t .81f .91k 1.13w .82q .81x .80f .81r .79q .80x'],
  ['Sky Surge','Savage',160,505,9,'f .94r .91t .96k 1.15q .89x .87w .87f .85x .94h 1.13t .85r .83q .84x .84f .91k 1.13f .84w .83x .82q .81x .82r .80q .91k 1.12r .81x .80f .80q .81r .79f .79x .80q .79x .78f .79x'],
  ['Blackout','Savage',180,515,10,'q .92f .88r .95k 1.14x .85q .84x .89r .85v .91h 1.13q .83x .82f .82r .82v .81q .91k 1.12x .81w .80x .81f .81v .80r .80q .80x .90k 1.12f .80x .79r .79v .79q .78f .78x .78v .77r .78x .77v']
].map(([name,difficulty,reward,speed,id,pattern])=>{
  let time=1.95;
  const obstacles=pattern.split(' ').map((token,i)=>{
    const type=token.slice(-1);
    if(i) time+=parseFloat(token);
    const n={s:1,d:2,t:3,q:4,f:5,x:6,v:7}[type], gap='gwr'.includes(type);
    const width=n?n*38:speed*({g:.32,w:.48,r:.58,b:.48,h:.44,k:.39}[type]);
    return {x:time*speed-width/2,w:width,h:n?40:gap?0:{b:56,h:84,k:102}[type],
      type:n?'spikes':gap?'gap':'block',n};
  });
  return {name,difficulty,reward,speed,id,obstacles,end:(time+1.5)*speed};
});

// Extend the flight by the added tunnel time, preserving the gaps between forks.
const passageLength=3.75,approachTime=1.2;
const forks=[6,16,26],flightSeconds=36;
const flightRates=[4,5,6,7,8],flightSpeed=520;
const flightPatterns=[flightRates,[5,7,6,8,7,8],[6,8,7,8,6,7,8,7,8,8]];
courses.push({name:'Tap Frenzy',difficulty:'Spam Click',reward:250,speed:flightSpeed,
  id:11,flight:true,thrust:16,obstacles:[],end:flightSpeed*flightSeconds});

const worldSize=12;
const worlds=[
  {name:'Neon District',factor:1,color:'#54fff0'},
  {name:'Prism Drift',factor:2,color:'#ffc465'},
  {name:'Void Core',factor:6,color:'#ff79bd'}
];
const routes=[
  ['Flux Bay','Sun Vault','Glass Reef','Ion Rush','Gold Spire','Heat Wave','Star Forge','Jet Stream','Pulse Lake','Wild Fire','Shockwave','Tap Storm'],
  ['Dark Tide','Red Moon','Void Gate','Ash Fall','Nova Rift','Zero Hour','Warp Drive','Dusk Peak','Star Burn','Last Light','Oblivion','Tap Havoc']
];
courses.forEach((c,i)=>Object.assign(c,{world:0,slot:i,boostSize:10}));
for(let world=1;world<worlds.length;world++){
  const factor=worlds[world].factor;
  routes[world-1].forEach((name,slot)=>{
    const base=courses[slot],id=courses.length;
    const speed=Math.round(base.speed*(1+.085*world));
    const course={...base,id,slot,name,speed,world,reward:base.reward*factor,
      difficulty:base.flight?base.difficulty:['Hard','Expert','Extreme','Insane','Savage','Brutal','Nightmare'][Math.floor(slot/3)+3*(world-1)],
      obstacles:[]};
    if(base.flight){
      course.thrust=12;
      course.boostSize=10*factor;
      course.end=speed*flightSeconds;
    }else{
      // Seeded groups alternate short chains, pits and elevated landings.
      // Preserve a longer landing beat before and after raised blocks.
      let seed=id*971+37,time=1.8,specialIndex=0;
      const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const count=base.obstacles.length*factor;
      for(let i=0;i<count;i++){
        const progress=i/(count-1),roll=random();
        const block=i>0&&i<count-1&&roll<.14;
        const gap=!block&&i<count-1&&roll<.36;
        const last=course.obstacles[i-1];
        const beat=.79+(.44-.12*world)*(1-slot/12)*(1-progress)+random()*.115;
        const special=i===0||(i<count-1&&i%(6-slot%3)===1+slot%3&&i>2);
        const pad=special&&(world===1||specialIndex++%2===1);
        if(i)time+=Math.max(beat,last.type==='block'?1.14:block?.97:0,
          last.type==='pad'||pad?(world===2?1.25:1.13):0);
        if(special){
          if(pad){
            const n=Math.ceil(speed*(world===2?.87:.72)/38),w=n*38;
            course.obstacles.push({type:'pad',padX:(time-(world===2?.585:.51))*speed,x:time*speed-w/2,w,n,h:40});
          }else{
            const w=speed*(.32+.15*progress);
            course.obstacles.push({type:'ceiling',x:time*speed-w/2,w,h:72});
          }
          continue;
        }
        const maxSpikes=Math.floor((.41+.035*world+.08*progress)*speed/38);
        const n=block||gap?0:Math.max(2,maxSpikes-Math.floor(random()*3));
        const w=n?n*38:speed*(block?.42:.4+world*.045+progress*.08);
        const h=block?(slot+world>7?102:84):gap?0:40;
        course.obstacles.push({type:block?'block':gap?'gap':'spikes',x:time*speed-w/2,w,h,n});
      }
      course.end=(time+1.4)*speed;
    }
    courses.push(course);
  });
}

// Keep the original beat and landing space when swapping spikes for saws.
function saw(center,h,r,passUnder=false){
  return {type:'saw',x:center-r,w:2*r,h,passUnder};
}
const vaultWidth=640,vaultHeight=460;
function placeSecret(course){
  const difficulty=course.id/35;
  course.ringRadius=28-13*difficulty;
  course.revealTime=.92-.44*difficulty;
  const count=course.flight?12+8*course.world:15+10*course.world;
  // Leave space between the coin rings for patrols and stationary spikes.
  course.vaultSeconds=[15,12,10,10][course.world];
  course.patrolSpeed=1.6+1.9*difficulty;
  const outer=course.world?.84:.74;
  course.vaultSaws=[{radius:outer,angle:0}];
  if(course.world)course.vaultSaws.push({radius:.52,angle:Math.PI});
  if(course.world>=2)course.vaultSaws.push({radius:outer,angle:Math.PI});
  const traps=[[1.55,outer],[-1.6,outer],[.83,outer],[-2.35,outer],
    [1.17,.52],[-.22,.52],[2.31,outer],[-1.88,.52]];
  course.vaultSpikes=traps.slice(0,2+Math.floor(course.id/5.5)).map(([angle,r])=>vaultPoint(r,angle));
  course.pickups=[];
  const rings=course.world?(count===20?[5,7,8]:[6,10,count-16]):[5,count-5];
  rings.forEach((total,ring)=>{
    const radius=rings.length===2?[.49,1][ring]:[.36,.68,1][ring];
    for(let i=0;i<total;i++){
      const angle=2*Math.PI*(i+.5*ring)/total+course.id*.35;
      course.pickups.push(vaultPoint(radius,angle));
    }
  });
  course.ringY=course.ringRadius*1.15;
  if(course.sections)return;
  if(course.flight){
    course.ringX=(forks[course.world]-.12)*course.speed;
    course.ringY=passageCenter(course,course.ringX,-1);
    return;
  }
  // Reserve a flat landing before the ring and a full second to react after it.
  const {speed,obstacles}=course;
  const index=course.id<3?0:Math.floor(obstacles.length*(.08+.77*difficulty));
  const prev=obstacles[index-1];
  course.ringX=prev?prev.x+prev.w/2+speed*1.05:speed*(.84+.065*course.slot);
  const next=obstacles[index];
  const clearance=(next.padX??next.x)-Math.max(next.travel||0,next.type==='saw'&&!next.passUnder?90:0)-course.ringX;
  const shift=Math.max(0,speed*1.25-clearance);
  for(const o of obstacles.slice(index)){
    o.x+=shift;
    if(o.type==='pad')o.padX+=shift;
  }
  course.end+=shift;
}
function atVault(p){
  if(p.visited)return false;
  const {course,x}=p;
  const speed=course.sections?emberSection(p).speed:course.speed;
  if(Math.abs(x-course.ringX)>speed*.12)return false;
  return course.flight?forkAhead(p)&&Math.abs(p.y+SIZE/2-course.ringY)<=course.ringRadius+8:p.grounded;
}
function vaultPoint(radius,angle){
  return {x:320+260*radius*Math.cos(angle),y:230+172*radius*Math.sin(angle)};
}
function patrolPoint(saw,phase){
  return vaultPoint(saw.radius,saw.angle+.56*Math.sin(phase+saw.angle));
}
function enterVault(p){
  p.visited=true;
  p.room={ticks:0,saws:p.course.vaultSaws.map(s=>patrolPoint(s,0)),x:vaultWidth/2,y:vaultHeight/2,target:null,dx:0,dy:0};
}
function leaveVault(p){
  if(!p.room)return;
  p.room=null;
  if(p.course.flight){
    // Reopen the steering window so the player can still choose a normal route.
    p.flightTicks=Math.round((forks[p.fork]-approachTime)/DT);
    p.x=p.course.speed*p.flightTicks*DT;
    p.y=(flightCeiling(p.course,p.x)-SIZE+98)/2;
    p.vy=p.lift=0;p.charge=100;
  }
}
function failVault(p,reason){
  p.vaultExit=reason;
  p.collected.clear();
  leaveVault(p);
}
function moveInVault(p){
  const {room,course}=p;
  room.ticks++;
  if(room.ticks>=course.vaultSeconds/DT)return failVault(p,'Time up');
  const dx=room.target?room.target.x-room.x:room.dx;
  const dy=room.target?room.target.y-room.y:room.dy;
  const distance=Math.hypot(dx,dy);
  if(distance){
    const speed=Math.min(360*DT,room.target?distance:Infinity);
    room.x=Math.max(42,Math.min(vaultWidth-42,room.x+speed*dx/distance));
    room.y=Math.max(42,Math.min(vaultHeight-42,room.y+speed*dy/distance));
    if(room.target&&distance<=speed)room.target=null;
  }
  // Always advance patrols, including when the player is standing still.
  const phase=room.ticks*DT*course.patrolSpeed;
  const touches=(o,r)=>Math.hypot(o.x-room.x,o.y-room.y)<r;
  for(const [i,saw] of course.vaultSaws.entries())room.saws[i]=patrolPoint(saw,phase);
  if(room.saws.some(o=>touches(o,24)))return failVault(p,'Saw hit');
  if(course.vaultSpikes.some(o=>touches(o,22)))return failVault(p,'Spike hit');
  for(const coin of p.course.pickups){
    if(!p.collected.has(coin)&&touches(coin,27))p.collected.add(coin);
  }
}
function passageCenter(course,x,lane){
  if(lane===1)return course.world?310:282;
  if(lane===-1)return course.world?-76:-57;
  return (42+flightCeiling(course,x))/2;
}
function passageHalf(course,x){
  return course.world===2?61+(flightCeiling(course,x)-190)/28:course.world?68:46;
}
function routeCenter(course,index,lane,x){
  const u=Math.max(0,Math.min(1,(x/course.speed-forks[index])/passageLength));
  const wave=Math.sin(Math.PI*u);
  const phase=index*Math.PI/3;
  const bend=lane===1?wave*(13+7*Math.sin(2*Math.PI*u+phase)):
    lane===-1?-wave*(5+8*Math.cos(4*Math.PI*u+phase)):
    9*wave*Math.sin(2*Math.PI*u+phase);
  return passageCenter(course,x,lane)+bend;
}
// Positive sides hang from the roof, negative sides rise from the floor.
// Keep the split and merge ramps clear so each route can be entered safely.
const routePatterns={
  1:[['saw',1],['spike',-1],['saw',1],['spike',1]],
  2:[['spike',1],['saw',-1],['spike',-1],['saw',1]],
  '-1':[['spike',-1],['saw',1],['spike',-1],['saw',-1]]
};
for(const course of courses.filter(c=>c.flight)){
  course.passages=forks.map((start,index)=>{
    const lanes={};
    if(!course.world)return lanes;
    const count=(course.world===1?6:8)+2*index;
    const margin=.34-.04*index;
    for(const lane of course.world===1?[1,-1]:[1,2,-1]){
      const pattern=routePatterns[lane];
      let sawIndex=0,spikeIndex=0;
      lanes[lane]=Array.from({length:count},(_,i)=>{
        const [type,anchor]=pattern[(i+index)%pattern.length];
        // Two spring traps followed by a fixed spike. The underground route
        // also gets a ceiling trap in each pair.
        const spring=type==='spike'&&spikeIndex++%3!==2;
        const finalFork=course.world===2&&index===forks.length-1;
        const ambush=finalFork&&type==='saw'&&(sawIndex===1||sawIndex===4);
        let side=spring&&lane===-1&&spikeIndex%2===0?1:anchor;
        // The upper route normally has only ceiling saws.
        if(ambush&&lane===1&&sawIndex===1)side=-1;
        // Shorten the intervals toward the exit without crowding the ramps.
        const u=i/(count-1),progress=(index+u)/forks.length;
        const entry=index===course.world?.74:margin;
        const time=entry+(passageLength-entry-margin)*(u+.15*u*(1-u));
        const x=(start+time)*course.speed;
        const wall=routeCenter(course,index,lane,x)+side*passageHalf(course,x);
        const gap=(course.world===1?33:31)-4*progress-(side===-1&&type==='spike'?3:0);
        const tip=passageCenter(course,x,lane)+side*gap;
        const sideways=type==='saw'&&sawIndex++%2===0;
        const travel=sideways?19+3*course.world+2*progress:0;
        const depth=(index+time/passageLength)/forks.length;
        const extend=spring?.24-.13*depth-.02*(course.world-1):0;
        const hidden=ambush||(spring&&finalFork);
        return {type,side,x,wall,tip,travel,extend,hidden,sawRate:9+course.world+3.5*index+3*u,w:type==='saw'?40:50,passUnder:side===1};
      });
    }
    return lanes;
  });
}
function routeSawPhase(p,o){
  return (p.x-o.x)/p.course.speed*o.sawRate+o.x*.01;
}
function routeSawX(p,o){
  return o.travel?o.x+o.travel*Math.cos(routeSawPhase(p,o)):o.x;
}
function routeSawY(p,o){
  const target=o.tip+o.side*(o.w/2+4*Math.sin(routeSawPhase(p,o)));
  if(!o.hidden)return target;
  // Emerge from beyond the rail and finish at the same lead as hidden spikes.
  const remaining=(o.x-p.x)/p.course.speed;
  const duration=2.4/o.sawRate;
  if(remaining>=.18+duration)return null;
  if(remaining<=.18)return target;
  const t=1-(remaining-.18)/duration;
  const start=o.wall+o.side*o.w/2;
  return start+(target-start)*t*t*(3-2*t);
}
function routeSpikeHeight(p,o){
  const height=Math.abs(o.wall-o.tip);
  if(!o.extend)return height;
  // Give unmarked traps an extra tenth of a second to react.
  const lead=o.hidden ? .18 : .08;
  const remaining=(o.x-p.x)/p.course.speed;
  const amount=Math.min(1,Math.max(0,1+(lead-remaining)/o.extend));
  return height*amount*amount*(3-2*amount);
}
function hitsPassageObstacle(p,o){
  const dx=Math.max(0,Math.abs(p.x-routeSawX(p,o))-15);
  if(dx>=o.w/2)return false;
  const y=p.routeY+SIZE/2;
  if(o.type==='saw'){
    const axle=routeSawY(p,o);
    if(axle===null)return false;
    const dy=Math.max(0,Math.abs(y-axle)-19);
    return dx*dx+dy*dy<(o.w/2-2)**2;
  }
  const height=routeSpikeHeight(p,o);
  if(!height)return false;
  const edge=o.wall-o.side*height*(1-dx*2/o.w);
  return (y-edge)*o.side+18>0;
}
function rampMix(elapsed){
  const t=Math.max(0,Math.min(1,(elapsed+.45)/.36,(passageLength+.5-elapsed)/.4));
  return t*t*(3-2*t);
}
// The same openings cut the ceiling in the scenery and collision model.
function passageOpen(course,x){
  const time=x/course.speed;
  return forks.some(start=>time>=start-approachTime-.08&&time<=start+passageLength+.58);
}
// Leave room to enter and merge without crossing a moving obstacle.
function obstacleTime(fraction){
  const gap=passageLength+approachTime+1.25;
  let time=2+fraction*(flightSeconds-3-forks.length*gap);
  for(const start of forks)if(time>start-approachTime-.4)time+=gap;
  return time;
}
function trapTiming(course,progress){
  const hidden=course.world===3||(course.world===2&&course.slot>=7);
  return {hidden,trigger:.62-.23*progress+(hidden?.1:0)};
}
for(const course of courses){
  course.sawRate=.58+.05*course.id;
  course.sawRamp=.28;
  if(course.flight){
    const count=7*worlds[course.world].factor;
    for(let i=0;i<count;i++){
      const time=obstacleTime((i+.5)/count);
      course.obstacles.push(saw(time*course.speed,78+3*(i%3)-12*time/flightSeconds-2*course.world,24));
    }
    continue;
  }
  let next=2,high=true,sawIndex=0;
  course.obstacles.forEach((o,i)=>{
    if(i<next||o.type!=='spikes')return;
    const progress=i/(course.obstacles.length-1);
    const drop=course.world*6+course.slot+16*progress;
    course.obstacles[i]=high?saw(o.x+o.w/2,118-drop,30,true):saw(o.x+o.w/2,44-drop/4,25);
    // Move one low and one overhead saw in each group of four.
    const blade=course.obstacles[i];
    blade.moving=course.world>0||sawIndex%4===1||sawIndex%4===2;
    if(blade.moving&&sawIndex%3===1)blade.travel=26+3*course.world;
    sawIndex++;
    high=!high;
    next=i+(course.world===0&&progress<.55?3:2);
  });
  // Preserve the jump timing and leave the first two obstacles familiar.
  const eligible=course.obstacles.filter((o,i)=>i>=2&&o.type==='spikes');
  const count=Math.min(eligible.length,Math.max(2,Math.ceil(eligible.length/3)));
  for(let i=0;i<count;i++){
    const progress=i/Math.max(1,count-1);
    const o=eligible[Math.round(progress*(eligible.length-1))];
    o.x+=(o.w-64)/2;
    Object.assign(o,{type:'popSpike',w:64,h:90+6*course.world,
      ...trapTiming(course,progress),riseTime:.18-.11*progress});
  }
}

// Insert extra jumps between beats without moving a pad away from its spikes
// or putting a wall in the landing area around a vault.
const orbInterval=.61;
function placeRunOrbs(course){
  const {speed,obstacles,world,slot}=course;
  const count=world===1?2+Math.floor(slot/4):4+Math.floor(slot/3);
  const spacing=obstacles.length/(count+1);
  course.orbs=[];
  for(let i=1;i<=count;i++){
    let index=Math.round(i*spacing);
    if(obstacles[index-1].x<course.ringX&&obstacles[index].x>course.ringX)index++;
    const prev=obstacles[index-1],next=obstacles[index];
    const x=prev.x+prev.w/2+1.14*speed;
    // Introduce pairs after a single jump, then add more in later World 3 runs.
    const pair=world===2&&i%2===0&&i/2<=1+Math.floor(slot/4);
    const lastX=pair?x+orbInterval*speed:x;
    const shift=Math.max(0,lastX+1.55*speed-(next.x+next.w/2));
    const wallWidth=.19*speed*3/4;
    course.orbs.push({type:'orb',x,wall:x+.32*speed,wallWidth});
    if(pair)course.orbs.push({type:'orb',x:lastX,wall:lastX+.32*speed,wallWidth,chained:true});
    if(next.x<course.ringX)course.ringX+=shift;
    for(const o of obstacles.slice(index)){
      o.x+=shift;
      if(o.type==='pad')o.padX+=shift;
    }
    course.end+=shift;
  }
}
for(const course of courses){
  placeSecret(course);
  if(course.world&&!course.flight)placeRunOrbs(course);
  if(course.flight){
    // Stay in free flight, outside the fork approach and vault rewind.
    const flightPoint=seconds=>{
      const x=seconds*course.speed;
      return {x,y:(flightCeiling(course,x)+98)/2};
    };
    course.levelCoins=forks.map(fork=>flightPoint(fork-3));
    course.powers={double:flightPoint(1.6),shield:flightPoint(4.1)};
  }else{
    const jumps=course.obstacles.filter(o=>!o.passUnder&&!['block','pad','ceiling'].includes(o.type))
      .map(o=>o.x+o.w/2).filter(x=>Math.abs(x-course.ringX)>course.speed*.7);
    const takeJump=fraction=>{
      const distance=x=>Math.abs(x-course.end*fraction);
      const x=jumps.reduce((a,b)=>distance(a)<distance(b)?a:b);
      jumps.splice(jumps.indexOf(x),1);
      return {x,y:150};
    };
    course.levelCoins=[.22,.5,.8].map(takeJump);
    course.powers={double:takeJump(.09),shield:takeJump(.38)};
  }
}

// Each successive blade waits longer to spring and travels faster.
function popHeight(p,o){
  const seconds=(o.x+o.w/2-p.x)/(o.sectionSpeed||p.course.speed);
  return o.h*trapExtension(o,seconds);
}
function trapExtension(o,seconds){
  const rise=Math.max(0,Math.min(1,(o.trigger-seconds)/o.riseTime));
  return rise*(2-rise);
}
function emberSpikeHeight(s,o,x){
  if(!o.spring)return 56;
  // Measure from the leading tooth so wide rows give the same reaction time.
  return 56*trapExtension(o,(o.x-o.width/2-x)/s.speed);
}

// Keep the path under overhead saws clear. Low saws and their flanking
// spikes share one jump. Flight spikes sit between saws on the floor grid.
for(const course of courses){
  course.sawSpikes=[];
  if(!course.world)continue;
  for(const o of course.obstacles){
    if(o.type!=='saw'||o.passUnder)continue;
    const center=o.x+o.w/2;
    if(course.flight){
      const x=Math.floor((center-course.speed*.29)/40)*40+20;
      course.sawSpikes.push({x,w:68,h:course.world===2?108:98});
    }else{
      for(const side of [-1,1]){
        course.sawSpikes.push({x:center+side*50,w:38,h:40});
      }
    }
  }
}

// Lay out most ceiling traps independently, reserving occasional saw combinations.
function dropPositions(course){
  const {obstacles,flight,speed,world,slot}=course;
  const saws=obstacles.filter(o=>o.type==='saw'&&(flight||o.passUnder));
  const count=flight?7*worlds[world].factor:Math.round(obstacles.length/6);
  const combos=Math.max(1,Math.round(count/4));
  const centers=[];
  for(let i=0;i<combos;i++){
    const saw=saws[Math.floor((i+.35+.1*(slot%4))*saws.length/combos)];
    centers.push(saw.x+saw.w/2+(flight?60:86));
  }
  // Measure clear space in travel time, accounting for moving blades, launch
  // pads, elevated landings, and the full flight arc of each pink orb.
  function clear(x){
    if(flight){
      if([x-90,x,x+90].some(pos=>passageOpen(course,pos)))return false;
      if(course.sawSpikes.some(o=>Math.abs(o.x-x)<52))return false;
      return saws.every(o=>Math.abs(x-o.x-o.w/2)>=(world===2?90:170));
    }
    if(Math.abs(x-course.ringX)<speed)return false;
    if(course.orbs.some(o=>x>o.x-speed*.5&&x<o.x+speed*.91))return false;
    return obstacles.every(o=>{
      const margin=o.type==='pad'?.70:o.type==='block'?.61:o.type==='ceiling'?.34:.49;
      return Math.abs(x-o.x-o.w/2)>=speed*margin+(o.travel||0);
    });
  }
  const spacing=speed*(flight?(world===2?.32:.6):.75);
  const slots=[];
  for(let x=speed;x<course.end-speed*.8;x+=speed*.02){
    if(x-(slots.at(-1)||0)<spacing||centers.some(other=>Math.abs(x-other)<spacing))continue;
    if(clear(x))slots.push(x);
  }
  const solo=Math.min(slots.length,count-combos);
  for(let i=0;i<solo;i++)centers.push(slots[Math.floor((i+.5)*slots.length/solo)]);
  return centers.sort((a,b)=>a-b);
}
for(const course of courses){
  course.drops=[];
  if(!course.world)continue;
  const positions=dropPositions(course);
  positions.forEach((center,i)=>{
    const progress=i/Math.max(1,positions.length-1);
    const roof=course.flight?flightCeiling(course,center):204;
    const h=course.flight?(course.world===1?24:18):136;
    course.drops.push({x:center-32,w:64,h,roof,...trapTiming(course,progress),
      riseTime:(.21-.13*progress)*(course.world===2?.85:1)});
  });
}

// Keep the ceiling rows clear of forks, merges and existing drop traps.
for(const course of courses.filter(c=>c.flight)){
  course.ceilingSpikes=[];
  const w=36,count=3+course.world;
  for(let start=384;start<course.end-200;start+=480-96*course.world){
    for(let i=0;i<count;i++){
      const x=start+(i+.5)*w;
      if([x-60,x,x+60].some(pos=>passageOpen(course,pos)))continue;
      if(course.drops.some(o=>Math.abs(o.x+o.w/2-x)<66))continue;
      const roof=flightCeiling(course,x);
      const h=Math.min(i%2?30:25,(roof-150)/2);
      const tooth={x,w,h,roof};
      if(course.ceilingSpikes.length%2===1){
        const progress=x/course.end;
        tooth.dropTime=.24-.16*progress;
        tooth.hidden=course.world===2;
        tooth.trigger=.44-.23*progress+(tooth.hidden ? .1 : 0);
      }
      course.ceilingSpikes.push(tooth);
    }
  }
}
// Fit saws into clear stretches between spikes, away from the fork ramps.
for(const course of courses.filter(c=>c.flight)){
  course.ceilingSaws=[];
  for(let x=course.speed*1.2;x<course.end-160;x+=12){
    if([x-130,x,x+130].some(pos=>passageOpen(course,pos)))continue;
    if(course.ceilingSpikes.some(o=>Math.abs(o.x-x)<60))continue;
    if(course.drops.some(o=>Math.abs(o.x+o.w/2-x)<76))continue;
    const progress=x/course.end,roof=flightCeiling(course,x);
    const blade={x,roof,w:48,h:Math.min(32,(roof-150)/2),passUnder:true};
    if(course.ceilingSaws.length%2===1){
      blade.hidden=course.world===2;
      blade.dropTime=.23-.14*progress;
      blade.trigger=.48-.22*progress+(blade.hidden ? .1 : 0);
    }
    course.ceilingSaws.push(blade);
    x+=course.speed*(1.06-.16*course.world);
  }
}
function ceilingDepth(p,o){
  if(!o.dropTime)return o.h;
  const remaining=(o.x-p.x)/p.course.speed;
  const t=Math.max(0,Math.min(1,(o.trigger-remaining)/o.dropTime));
  return o.h*t*t*(3-2*t);
}
function ceilingSawY(p,o){
  const depth=ceilingDepth(p,o);
  return depth>0?o.roof+o.w/2-depth:null;
}
function hitsCeilingSaw(p){
  for(const o of p.course.ceilingSaws){
    const dx=Math.max(0,Math.abs(p.x-o.x)-16);
    if(dx>=o.w/2)continue;
    const y=ceilingSawY(p,o);
    if(y===null)continue;
    const dy=Math.max(0,Math.abs(p.y+SIZE/2-y)-19);
    if(Math.hypot(dx,dy)<o.w/2-3)return true;
  }
  return false;
}
function hitsCeilingSpike(p){
  for(const o of p.course.ceilingSpikes){
    const dx=Math.max(0,Math.abs(p.x-o.x)-14);
    if(dx>=o.w/2)continue;
    const height=ceilingDepth(p,o);
    if(height>0&&p.y+SIZE-3>o.roof-height*(1-2*dx/o.w))return true;
  }
  return false;
}
function hitsDrop(p){
  const drops=p.course.drops;
  while(drops[p.dropHead]&&drops[p.dropHead].x+64<p.x-16)p.dropHead++;
  const o=drops[p.dropHead];
  if(!o||o.x>p.x+16)return false;
  const dx=Math.max(0,Math.abs(p.x-o.x-o.w/2)-13);
  return p.y+SIZE-4>o.roof-popHeight(p,o)+dx*2*o.h/o.w;
}

function hitsSawSpike(p){
  const spikes=p.course.sawSpikes;
  while(p.spikeHead<spikes.length){
    const s=spikes[p.spikeHead];
    if(s.x+s.w/2>=p.x-16)break;
    p.spikeHead++;
  }
  for(let i=p.spikeHead;i<spikes.length;i++){
    const s=spikes[i];
    if(s.x-s.w/2>p.x+16)break;
    const dx=Math.max(0,Math.abs(p.x-s.x)-13);
    if(p.y+5<s.h*(1-2*dx/s.w))return true;
  }
  return false;
}

// Distance is the simulation clock, so pauses and retries keep saws in sync.
function sawPhase(track,o,x){
  const start=track.start||0,elapsed=(x-start)/track.speed;
  const progress=(x-start)/(track.end-start);
  // Integrate a linear increase in cycles per second without phase jumps.
  return 2*Math.PI*(elapsed*(track.sawRate+track.sawRamp*progress)+o.x/track.speed*.37);
}
function sawX(track,o,x){
  return o.travel?o.x+o.travel*Math.cos(sawPhase(track,o,x)):o.x;
}
function sawHeight(p,o){
  const {world,flight}=p.course;
  if(!world&&!o.moving)return o.h;
  const sine=Math.sin(sawPhase(p.course,o,p.x));
  if(!world)return o.h+(o.passUnder?14:11)*sine;
  const wave=.5+.5*sine;
  if(flight)return Math.max(66,o.h-12)+24*wave;
  if(o.passUnder)return Math.max(78,o.h-12)+36*wave;
  return Math.max(26,o.h-12)+28*wave;
}

function hitsSaw(p,o){
  // Distance from the axle to the nearest point of the player's hitbox.
  const dx=Math.max(0,Math.abs(p.x-sawX(p.course,o,p.x)-o.w/2)-16);
  const dy=Math.max(0,Math.abs(p.y+SIZE/2-sawHeight(p,o))-SIZE/2+3);
  return dx*dx+dy*dy<(o.w/2-3)**2;
}

function tapRate(p){
  const rates=flightPatterns[p.course.world];
  const stage=Math.floor(p.flightTicks*rates.length/(flightSeconds/DT));
  return rates[Math.min(stage,rates.length-1)];
}
function flightCeiling(course,x){
  if(!course.flight)return Infinity;
  const finish=[232,201,186][course.world];
  return 305-(305-finish)*Math.max(0,Math.min(x/course.end,1));
}
function forkAhead(p){
  const remaining=forks[p.fork]-p.flightTicks*DT;
  return remaining>0&&remaining<=approachTime+1e-9;
}
function openingAt(p){
  const x=forks[p.fork]*p.course.speed;
  const lanes=p.course.world===2?[1,2,-1]:[1,-1];
  return lanes.find(lane=>Math.abs(p.y+SIZE/2-passageCenter(p.course,x,lane))<=passageHalf(p.course,x)-SIZE/2+2)||0;
}
// The ceiling and floor open into a shaft. Thrust changes height directly;
// no passage is committed until the jetpack reaches an actual opening.
function steerFlight(p){
  const {course,x}=p;
  p.vy+=(-300-p.vy)*10*DT;
  p.y+=p.vy*DT;
  p.y=Math.max(passageCenter(course,x,-1)-SIZE/2,Math.min(passageCenter(course,x,1)-SIZE/2,p.y));
  if(p.flightTicks*DT===forks[p.fork]){
    const opening=openingAt(p);
    p.lane=opening;
    if(!p.lane){
      if(!absorbHit(p)){p.missedGate=true;p.status='dead';return}
      // A shielded divider hit slides into the opening closest to the player's height.
      const lanes=course.world===2?[1,2,-1]:[1,-1];
      const distance=lane=>Math.abs(p.y+SIZE/2-passageCenter(course,x,lane));
      p.lane=lanes.reduce((a,b)=>distance(a)<distance(b)?a:b);
      p.y=passageCenter(course,x,p.lane)-SIZE/2;
    }
    // Keep the chosen exit visible until it scrolls off screen after merging.
    p.routes[p.fork]=p.lane;
    p.routeY=p.y;p.routeV=0;
    p.freeY=(flightCeiling(course,x)-SIZE+98)/2;
    p.lift=p.vy=0;
    p.charge=100;
  }
}
function routeFlight(p,rate){
  if(!p.lane)return;
  const elapsed=p.flightTicks*DT-forks[p.fork];
  if(elapsed>passageLength+.5){
    p.fork++;p.lane=0;
    return;
  }
  // Only the exit blends into free flight. Inside, taps supply thrust
  // and gravity pulls the player down independently of the tunnel walls.
  if(elapsed>=0&&elapsed<=passageLength){
    // Dampen entry momentum as the jetpack passes through the mouth.
    if(elapsed<.23)p.routeY+=(passageCenter(p.course,p.x,p.lane)-SIZE/2-p.routeY)*12*DT;
    p.routeV-=(rate*180+15*p.routeV)*DT;
    p.routeY+=p.routeV*DT;
    const center=routeCenter(p.course,p.fork,p.lane,p.x);
    const offset=p.routeY+SIZE/2-center;
    const hazards=p.course.passages[p.fork][p.lane];
    const hit=hazards?.find(o=>hitsPassageObstacle(p,o));
    if(hit){
      p.hitHazard=hit.type;p.status='dead';
    }else if(Math.abs(offset)>passageHalf(p.course,p.x)-SIZE/2+2){
      if(absorbHit(p)){
        p.routeY=center-SIZE/2+Math.sign(offset)*(passageHalf(p.course,p.x)-SIZE/2-6);
        p.routeV=0;
      }else{p.hitRail=true;p.status='dead'}
    }
  }
  p.y+=(p.routeY-p.y)*rampMix(elapsed);
}
function press(p){
  if(p.room||p.readyTicks)return;
  if(atVault(p)){enterVault(p);return}
  if(p.course.sections||p.inTwin)return emberPress(p);
  if(p.course.flight){
    p.charge=Math.min(100,p.charge+p.course.boostSize);
    p.taps++;
    if(forkAhead(p))p.vy+=650;
    else p.lift+=p.course.thrust;
    const elapsed=p.flightTicks*DT-forks[p.fork];
    if(p.lane&&elapsed>=0&&elapsed<passageLength){
      // Reduce thrust near the top of the flight band at high tap rates.
      const altitude=p.routeY+SIZE/2-passageCenter(p.course,p.x,p.lane);
      p.routeV+=180*Math.max(0,Math.min(1.5,1-altitude/14));
    }
    p.boost=.13;
  }else if(!queueOrb(p,p.course.orbs,p.course.speed))p.buffer=.12;
}
function fly(p){
  const rate=tapRate(p);
  const steering=forkAhead(p);
  if(!steering)p.charge=Math.max(0,p.charge-rate*p.course.boostSize*DT);
  p.boost=Math.max(0,p.boost-DT);
  p.flightTicks++;
  p.x=p.course.speed*(p.flightTicks*DT);
  if(steering){steerFlight(p);p.angle=.14-p.boost*2;return}
  const roof=flightCeiling(p.course,p.x);
  if(p.lane)p.y=p.freeY;
  // Matching the displayed rate centers the jetpack. Extra taps build lift,
  // independent of the much larger battery refills in the third world.
  p.lift-=(p.course.thrust*rate+1.65*p.lift)*DT;
  const target=(roof-SIZE+98)/2+p.lift-2*Math.max(0,40-p.charge);
  p.y+=Math.max(-480*DT,Math.min(480*DT,target-p.y));
  p.freeY=p.y;
  routeFlight(p,rate);
  if(p.y+SIZE>=roof&&!passageOpen(p.course,p.x)&&absorbHit(p)){
    p.y=p.freeY=roof-SIZE-3;p.lift=0;
  }
  if(hitsCeilingSaw(p)){p.hitRoof=true;p.hitHazard='saw';p.status='dead';return}
  if((p.y+SIZE>=roof&&!passageOpen(p.course,p.x))||hitsCeilingSpike(p)||hitsDrop(p)){p.hitRoof=true;p.status='dead';return}
  p.angle=.14-p.boost*2;
  const saws=p.course.obstacles;
  while(saws[p.head]&&saws[p.head].x+saws[p.head].w<p.x-16)p.head++;
  if(p.charge<=0||hitsSawSpike(p)||(saws[p.head]&&hitsSaw(p,saws[p.head])))p.status='dead';
  else if(p.x>=p.course.end)p.status='won';
}

const DT=1/120, SIZE=44;
const protectionTicks=Math.round(2/DT);
function freshRun(course,random=Math.random,godLife=false,divineFlame=false){
  const buffChance=divineFlame?.30:.10;
  const spawnDouble=random()<buffChance,spawnShield=random()<buffChance;
  return {course,section:0,sectionTick:0,spawnDouble,spawnShield,godLife,double:false,shield:false,shieldSpent:false,invincibleTicks:0,readyTicks:0,checkpoints:[],levelPickups:new Set(),levelBonus:0,room:null,visited:false,collected:new Set(),bonus:0,x:0,y:course.flight?207:0,vy:0,grounded:!course.flight,grace:0,buffer:0,angle:0,spinning:false,
          flightTicks:0,fork:0,lane:0,routes:[],lift:0,charge:100,taps:0,boost:0,status:'running',jumped:false,landed:false,head:0,spikeHead:0,dropHead:0};
}
// Save only movement state. A second life must not reset collected loot or vault visits.
function rememberPosition(p){
  if(!p.godLife)return;
  if(p.course.flight){
    if(p.lane||forkAhead(p)||p.flightTicks%30!==0)return;
  }else if(p.x&&!p.landed)return;
  const {x,y,angle,head,spikeHead,dropHead,flightTicks,fork}=p;
  const history=p.checkpoints;
  history.push({x,y,angle,head,spikeHead,dropHead,flightTicks,fork});
  while(history.length>1&&history[1].x<x-p.course.speed*1.25)history.shift();
}
// Absorb contact in place. Keep steering and horizontal motion live throughout.
function absorbHit(p){
  if(p.invincibleTicks)return true;
  if(!p.shield)return false;
  p.shield=false;p.shieldSpent=true;
  p.protectionSource='bubble';
  p.invincibleTicks=protectionTicks;
  p.popTicks=Math.round(.25/DT);
  return true;
}
function revive(p){
  p.godLife=false;
  p.protectionSource='god';
  // The ready pause freezes the timer until movement resumes.
  p.invincibleTicks=protectionTicks;
  p.status='running';p.readyTicks=Math.round(1/DT);
  if(p.course.sections||p.inTwin)return enterSection(p,p.section);
  const checkpoint=p.checkpoints[0];
  Object.assign(p,checkpoint,{
    vy:0,grounded:!p.course.flight,grace:0,buffer:0,spinning:false,jumped:false,landed:false,
    lane:0,charge:100,boost:0,lift:0,hitRoof:false,hitRail:false,missedGate:false,hitHazard:null});
  p.orb=p.queuedOrb=null;p.orbFlash=p.orbBlendTicks=0;
  p.routes.length=p.fork;
  p.checkpoints.length=0;
}
function step(p,held){
  if(p.room)return moveInVault(p);
  if(p.readyTicks){p.readyTicks--;return}
  if(p.invincibleTicks&&!--p.invincibleTicks)p.protectionSource=null;
  if(p.popTicks)p.popTicks--;
  if(p.course.sections||p.inTwin)stepEmber(p,held);
  else if(p.course.flight){rememberPosition(p);fly(p)}
  else{rememberPosition(p);runGround(p,held)}
  if(p.status==='won'&&p.course.twin&&!p.inTwin){
    p.inTwin=true;p.status='running';enterSection(p,0);return;
  }
  if(p.status==='dead'&&absorbHit(p)){
    p.status='running';
    p.hitRoof=p.hitRail=p.missedGate=false;p.hitHazard=null;
    if(p.course.flight&&!p.inTwin&&p.charge<=0)p.charge=50;
  }
  if(p.status==='dead'&&p.godLife)return revive(p);
  if(p.status!=='running'||p.room)return;
  const touches=o=>Math.abs(o.x-p.x)<34&&Math.hypot(o.x-p.x,o.y-p.y-SIZE/2)<34;
  const {powers,levelCoins}=p.course;
  if(p.spawnDouble&&!p.double&&touches(powers.double))p.double=true;
  if(p.spawnShield&&!p.shield&&!p.shieldSpent&&touches(powers.shield))p.shield=true;
  for(const coin of levelCoins)if(touches(coin))p.levelPickups.add(coin);
}
function queueOrb(p,hazards,speed){
  if(!hazards||p.grounded)return false;
  const orb=hazards.find(o=>o.type==='orb'&&o!==p.orb&&
    o.x-p.x<=speed*.16&&p.x-o.x<=speed*.12);
  if(!orb)return false;
  p.queuedOrb=orb;
  return true;
}
function advanceJump(p,speed,sign){
  const orb=p.queuedOrb;
  if(orb&&p.x>=orb.x){
    p.queuedOrb=null;
    const altitude=sign===1?p.y:emberHeight-SIZE-p.y;
    if(!p.grounded&&Math.abs(altitude-116)<90){
      // Blend a late press back onto the same arc before the next wall.
      const lag=Math.max(0,(p.x-orb.x)/speed-DT);
      p.orbBlendTicks=9;
      p.orbCatchup=(116+570*lag-920*lag*lag-altitude)/p.orbBlendTicks;
      p.vy=sign*(570-1840*lag);
      p.orb=orb;p.orbFlash=.16;p.buffer=0;
    }
  }
  p.vy-=sign*1840*DT;p.y+=p.vy*DT;
  if(p.orbBlendTicks>0){p.y+=sign*p.orbCatchup;p.orbBlendTicks--}
}
function runGround(p,held){
  const {speed,obstacles,end}=p.course;
  p.jumped=p.landed=false;
  const next=obstacles[p.head];
  const launch=next?.type==='pad'&&p.x<next.padX&&p.x+speed*DT>=next.padX&&p.grounded;
  if(launch||((held||p.buffer>0)&&(p.grounded||p.grace>0))){
    p.vy=launch?(p.course.world===2?1080:940):668; p.spinning=true; p.grounded=false; p.jumped=true;
    p.buffer=p.grace=0;
  }
  p.buffer-=DT;
  p.grace-=DT;
  const prev=p.y;
  p.x+=speed*DT;
  p.orbFlash=Math.max(0,(p.orbFlash||0)-DT);
  advanceJump(p,speed,1);
  if(p.course.orbs?.some(o=>Math.abs(p.x-o.wall)<o.wallWidth/2+13&&p.y<152))p.status='dead';
  const floor=checkGround(p,prev);
  if(p.status==='dead'&&absorbHit(p))p.status='running';
  if((p.y< -110 || (prev< -2 && floor===0))&&!p.invincibleTicks)p.status='dead';
  if(p.y<=floor && p.vy<=0 && p.status==='running'){
    p.y=floor;p.vy=0;p.landed=!p.grounded;p.grounded=true;
    p.angle=0;p.spinning=false;
  }else{
    if(p.grounded)p.grace=.065;
    p.grounded=false;
    if(p.spinning)p.angle+=DT*Math.PI*2/.728;
  }
  if(p.x>=end&&p.status==='running')p.status='won';
}
function checkGround(p,prev){
  const {obstacles}=p.course;
  const left=p.x-16,right=p.x+16;
  let floor=0;
  while(p.head<obstacles.length&&obstacles[p.head].x+obstacles[p.head].w+(obstacles[p.head].travel||0)<left) p.head++;
  for(let i=p.head;i<obstacles.length&&obstacles[i].x-(obstacles[i].travel||0)<right;i++){
    const o=obstacles[i];
    if(o.type==='saw'){
      if(hitsSaw(p,o))p.status='dead';
    }else if(o.type==='popSpike'){
      const dx=Math.max(0,Math.abs(p.x-o.x-o.w/2)-13);
      if(p.y+5<popHeight(p,o)-dx*2*o.h/o.w)p.status='dead';
    }else if(o.type==='ceiling'){
      if(p.y+SIZE>o.h)p.status='dead';
    }else if(o.type==='gap'){
      if(left>=o.x&&right<=o.x+o.w&&!(p.y<=0&&absorbHit(p)))floor=-Infinity;
    }else if(o.type==='block'){
      if(prev<o.h-.01&&!absorbHit(p)) p.status='dead';
      else floor=o.h;
    }else{
      for(let k=0;k<o.n;k++){
        const tip=o.x+19+38*k;
        const d=Math.max(0,Math.abs(p.x-tip)-13);
        if(p.y+5<35-d*2.16){
          if(!absorbHit(p))p.status='dead';
          break;
        }
      }
    }
  }
  if(hitsDrop(p)||hitsSawSpike(p))p.status='dead';
  return floor;
}
// Ember Circuit uses fixed-tick sections. Portal positions, speed and the
// tunnel outline are shared by the renderer, collisions and the input tests.
const emberHeight=390;
const emberModes={
  D:['Twin','#73fff6','Tap to jump both together'],
  R:['Run','#80ffba','Tap to jump · Tap pink orbs in midair'],
  G:['Invert','#ffa24f','Jump down · Tap pink orbs in midair'],
  W:['Wave','#53faff','Hold to rise · Release to dive'],
  F:['Jet','#ff67cb','Hold for thrust · Release to fall'],
  U:['Pulse','#c8a2ff','Tap repeatedly to bounce']
};
const emberRoutes=[
  ['Kindling','RGFWRGUWF',360],
  ['Switchback','RFGRUWGRUG',480],
  ['Ion Teeth','RWRGFWUGRW',600],
  ['Free Fall','RGRUGWFRGUF',720],
  ['Arc Weld','RUFWGRWGUWG',840],
  ['Red Shift','RFGWURFWGRFW',960],
  ['Night Rail','RGWGRUFWRGUW',1100],
  ['Viper Coil','RWFUWGRGWFURG',1250],
  ['Afterburn','RFUWFGWRUGRWUG',1400],
  ['Black Sun','RGRFWUWGFRUWFR',1600],
  ['Overheat','RWGURFWUGWRGFUW',1800],
  ['Meltdown','RUFWRGWUFGWURWFG',2100],
  ['Core Break','RGWFUGRFWUWGURGWFUGRWFRUGWF',5000]
];
function emberBand(section,x){
  const u=(x-section.start)/section.speed;
  const phase=u*section.rate;
  const wave=section.mode==='W';
  const bend=wave?2/Math.PI*Math.asin(Math.sin(phase)):Math.sin(phase);
  const center=emberHeight/2+section.sign*bend*(wave?91:section.mode==='U'?48:61);
  const opening=Math.max(0,.74-u,u-section.duration+.48);
  return {center,half:section.half+opening*232};
}
function emberRunner(mode){return mode==='R'||mode==='G'||mode==='D'}
// Both runners use one altitude measured away from their respective rail.
// Offset paired blades within the same jump arc, never across a landing.
function buildTwin(section,slot,world){
  const {speed,start}=section;
  const difficulty=world===3?slot/12:(world-1+slot/12)*.4;
  const count=world===3?9+Math.floor(slot/2):5+world+Math.floor(slot/4);
  section.height=530;
  // Short Twin finales still get one boost on each rail.
  const orbSpacing=count<7?3:4;
  let time=1.4;
  for(let i=0;i<count;i++){
    const x=start+time*speed;
    const inverted=(i+slot+3-world)%2===1;
    const pattern=(i+slot+3-world)%7;
    if(i%orbSpacing===2){
      // A single orb on either rail boosts the shared jump arc.
      section.hazards.push({type:'orb',x,wall:x+.32*speed,inverted:(slot+Math.floor(i/orbSpacing))%2===1});
      time+=1.64-.1*difficulty;
      continue;
    }
    const width=(.32+.1*difficulty)*speed;
    if(i<2){
      section.hazards.push({type:i?'saw':'spikes',x,width,inverted});
    }else if(pattern===3){
      section.hazards.push({type:'low',x,inverted});
    }else if(pattern===1||pattern===4||pattern===6){
      section.hazards.push({type:'spikes',x,width,inverted});
      section.hazards.push({type:'saw',x:x+speed*(.06+.025*difficulty),inverted:!inverted,moving:slot>=3});
    }else{
      section.hazards.push({type:pattern===0?'saw':'spikes',x,width,inverted});
    }
    time+=.98-.15*difficulty-.04*i/15+(pattern%3)*.025;
  }
  return time;
}
// Place drops over landings between jumps, never inside an orb chain.
function emberDrops(course){
  let row=course.slot;
  for(const s of course.sections){
    if(s.mode!=='R')continue;
    const gaps=[];
    for(const [i,o] of s.hazards.entries()){
      if(o.type==='spikes'&&row++%2===0){
        const progress=o.x/course.end;
        Object.assign(o,{spring:true,...trapTiming(course,progress),riseTime:.17-.11*progress});
      }
      const prev=s.hazards[i-1];
      if(o.type==='low'){
        gaps.push(o.x-.14*s.speed);
      }else if(prev&&prev.type!=='low'&&!o.chained){
        const center=o.x-(prev.type==='orb'?.49:.39)*s.speed;
        if(!gaps.length||center-gaps.at(-1)>1.1*s.speed)gaps.push(center);
      }
    }
    for(const center of gaps){
      const progress=center/course.end;
      course.drops.push({x:center-32,w:64,h:emberHeight-98,roof:emberHeight,
        sectionSpeed:s.speed,...trapTiming(course,progress),riseTime:.17-.11*progress});
    }
  }
}
function buildEmber([name,order,reward],slot){
  const id=courses.length,finale=slot===12;
  const course={id,world:3,slot,name,reward,finale,difficulty:finale?'Finale':slot<4?'Inferno':slot<9?'Ruthless':'Cataclysm',
    speed:440+slot*10,sections:[],obstacles:[],drops:[],sawSpikes:[]};
  const targets=[];
  const runs=[...order].flatMap((m,i)=>m==='R'?[i]:[]);
  const vaultSection=runs.reduce((a,b)=>Math.abs(a-order.length*.65)<Math.abs(b-order.length*.65)?a:b);
  // Slot the split between two portals without changing the original beats.
  const split=Math.floor(order.length*(.42+.07*(slot%3)));
  const modes=[...order];
  modes.splice(split,0,'D');
  let start=0,sawIndex=0;
  for(const [position,mode] of modes.entries()){
    const index=position>split?position-1:position;
    const difficulty=(slot+.9*index/order.length)/13;
    // Each portal increases speed, reaching twice the opening pace at the last one.
    const speed=Math.round(course.speed*(1+(mode==='D'?index-.5:index)/(order.length-1)));
    const tempo=speed/course.speed;
    const section={index:position,mode,start,speed,tempo,
      sawRate:2.38+.05*slot+.6*index/order.length,sawRamp:.3/order.length,
      sign:(index+slot)%2?-1:1,
      rate:(mode==='W'?5.2:3.4)+difficulty*1.35+.15*(index%3),
      half:95-27*difficulty+(mode==='U'?25:mode==='W'?10:0),hazards:[]};
    const ground=mode==='R'||mode==='G';
    let time=index===0?1.65:1.13;
    if(mode==='D')time=buildTwin(section,slot,course.world);
    const count=mode==='D'?0:(ground?6:9)+((slot+index)%3)+Math.floor(slot/5);
    for(let k=0;k<count;k++){
      const pattern=(k*5+slot*3+index*7)%11;
      const x=start+time*speed;
      if(ground){
        const type=k===0?'spikes':k===2||pattern===8?'orb':pattern<3?'saw':pattern===4?'low':'spikes';
        const inverted=mode==='G';
        const hazard={type,x,inverted,width:(.42+.07*difficulty)*speed};
        if(type==='saw'||type==='low'){
          hazard.moving=sawIndex%2===0;
          if(sawIndex%4===0)hazard.travel=42;
          sawIndex++;
        }
        if(type==='orb')hazard.wall=x+.32*speed;
        if(type==='spikes')targets.push({x,y:inverted?emberHeight-142:142,inverted});
        section.hazards.push(hazard);
        // Successive taps carry the player over back-to-back walls.
        if(type==='orb'&&k===2){
          const links=finale?2:slot>=3||index%2?1:0;
          for(let link=0;link<links;link++){
            time+=orbInterval;
            const next=start+time*speed;
            section.hazards.push({type,x:next,wall:next+.32*speed,inverted,chained:true});
          }
        }
        time+=type==='orb'?1.56-difficulty*.1:.86-.091*difficulty+(pattern%3)*.018;
      }else{
        const side=(k+index)%2?1:-1;
        section.hazards.push({x,side,type:pattern%3?'blade':'teeth'});
        time+=.62-.18*difficulty+(pattern%4)*.04;
      }
    }
    if(mode==='R'&&index===vaultSection){
      course.ringX=start+(time+.25)*speed;
      time+=1.5;
    }
    section.ticks=Math.round((time+.25)*120);
    section.duration=section.ticks*DT;
    section.end=start+section.duration*speed;
    course.sections.push(section);
    start=section.end;
  }
  course.end=start;
  emberDrops(course);
  // Reserve distinct normal jumps for the vault, powers and three coins.
  const take=fraction=>{
    const best=targets.reduce((a,b)=>Math.abs(a.x-start*fraction)<Math.abs(b.x-start*fraction)?a:b);
    targets.splice(targets.indexOf(best),1);
    return best;
  };
  course.powers={double:take(.025),shield:take(.31)};
  course.levelCoins=[.17,.5,.92].map(take);
  placeSecret(course);
  courses.push(course);
}
function emberSection(p){return p.inTwin?p.course.twin:p.course.sections[p.section]}
function enterSection(p,index){
  p.section=index;p.sectionTick=0;
  const s=emberSection(p);
  p.x=s.start;p.angle=p.vy=p.buffer=0;p.orb=p.queuedOrb=null;p.orbFlash=p.orbBlendTicks=0;
  p.grounded=emberRunner(s.mode);
  p.y=s.mode==='G'?emberHeight-SIZE:p.grounded?0:emberHeight/2-SIZE/2;
  p.boost=0;
}
function emberPress(p){
  const s=emberSection(p);
  if(s.mode==='U'){p.vy=310;p.boost=.13;return}
  if(queueOrb(p,s.hazards,s.speed))return;
  if(emberRunner(s.mode))p.buffer=.085;
}
// Distance from the running surface, including inverted sections.
function emberSawHeight(s,o,x){
  const high=o.type==='low',base=high?103:55;
  if(!o.moving)return base;
  return base+(high?21:17)*Math.sin(sawPhase(s,o,x));
}
function emberBlade(s,o){
  const {center,half}=emberBand(s,o.x);
  return center+o.side*(half-3+8*Math.sin((o.x-s.start)/80));
}
function stepEmber(p,held){
  const s=emberSection(p),mode=s.mode;
  p.jumped=p.landed=false;
  p.sectionTick++;p.x=s.start+s.speed*p.sectionTick*DT;
  p.boost=Math.max(0,p.boost-DT);p.orbFlash=Math.max(0,(p.orbFlash||0)-DT);
  if(p.sectionTick>=s.ticks){
    if(p.inTwin||p.section+1===p.course.sections.length){p.status='won';p.x=s.end}
    else enterSection(p,p.section+1);
    return;
  }
  if(emberRunner(mode)){
    const sign=mode==='G'?-1:1;
    if(p.grounded&&(p.buffer>0||held)){
      p.vy=sign*668;p.jumped=true;p.grounded=false;p.buffer=0;
    }
    p.buffer-=DT;
    advanceJump(p,s.speed,sign);
    let altitude=sign===1?p.y:emberHeight-SIZE-p.y;
    if(altitude<=0){
      p.landed=!p.grounded;p.grounded=true;p.vy=p.angle=0;
      p.y=sign===1?0:emberHeight-SIZE;altitude=0;
    }else p.angle+=sign*DT*8.65;
    if(mode==='R'&&hitsDrop(p))p.status='dead';
    for(const o of s.hazards){
      const dx=Math.abs(p.x-sawX(s,o,p.x));
      if(o.type==='low'){
        if(dx<54&&altitude>emberSawHeight(s,o,p.x)-75)p.status='dead';
      }else if(o.type==='orb'){
        if(Math.abs(p.x-o.wall)<o.wallWidth/2+13&&altitude<152)p.status='dead';
      }else if(o.type==='saw'){
        if(Math.hypot(Math.max(0,dx-16),Math.max(0,Math.abs(altitude+22-emberSawHeight(s,o,p.x))-17))<28)p.status='dead';
      }else if(dx<o.width/2+6&&altitude<emberSpikeHeight(s,o,p.x)-7)p.status='dead';
    }
  }else{
    if(mode==='W')p.vy=(held?1:-1)*Math.min(510,s.speed*.68);
    if(mode==='F')p.vy=Math.max(-370,Math.min(370,p.vy+(held?1:-1)*1950*DT));
    if(mode==='U')p.vy-=1780*DT;
    p.y+=p.vy*DT;p.angle=-Math.atan2(p.vy,s.speed);
    const {center,half}=emberBand(s,p.x),y=p.y+SIZE/2;
    if(Math.abs(y-center)>half-17||y<17||y>emberHeight-17){
      if(absorbHit(p)){
        const lo=Math.max(0,center-half),hi=Math.min(emberHeight,center+half)-SIZE;
        p.y=Math.max(lo,Math.min(hi,p.y));p.vy=0;
      }else p.status='dead';
    }
    for(const o of s.hazards){
      if(Math.abs(o.x-p.x)>50)continue;
      if(o.type==='blade'){
        if(Math.hypot(o.x-p.x,emberBlade(s,o)-y)<39)p.status='dead';
      }else if(Math.abs(o.x-p.x)<26&&(y-center)*o.side>half-39)p.status='dead';
    }
  }
}
worlds.push({name:'Ember Circuit',factor:8,color:'#ff8b54'});
emberRoutes.forEach(buildEmber);
// Keep the original end coordinate for flight timing and obstacle motion.
for(const course of courses){
  const {world,slot,speed}=course;
  if(world!==1&&world!==2)continue;
  const s={index:0,mode:'D',start:course.end,speed,tempo:1,
    sawRate:1.1+world*.4+.03*slot,sawRamp:.2,hazards:[]};
  s.ticks=Math.round((buildTwin(s,slot,world)+.25)*120);
  s.duration=s.ticks*DT;
  s.end=s.start+speed*s.duration;
  course.twin=s;
}

// Trim rows after placement to preserve jump timing, saw positions and vault spacing.
for(const course of courses){
  for(const o of course.obstacles){
    if(o.type==='ceiling'){
      const count=Math.ceil(o.w/38);
      if(count>1){
        const tooth=o.w/count;
        o.x+=tooth/2;o.w-=tooth;
      }
    }else if((o.type==='spikes'||o.type==='pad')&&o.n>1){
      o.n--;o.x+=19;o.w-=38;
    }
  }
  if(course.flight){
    // Gaps around forks can leave just one spike in a ceiling row.
    course.ceilingSpikes=course.ceilingSpikes.filter((o,i,row)=>
      row[i+1]?.x===o.x+o.w||row[i-1]?.x!==o.x-o.w);
  }
  for(const section of course.sections||(course.twin?[course.twin]:[])){
    for(const o of section.hazards){
      if(o.type==='spikes'){
        const count=Math.round(o.width/39);
        o.n=Math.max(1,count-1);
        o.width*=o.n/count;
      }else if(o.type==='orb'){
        o.wallWidth=.19*section.speed*3/4;
      }
    }
  }
}

if(typeof module!=='undefined')module.exports={emberSpikeHeight,hitsCeilingSaw,ceilingSawY,ceilingDepth,hitsCeilingSpike,sawX,emberSawHeight,emberBand,emberSection,emberHeight,enterVault,vaultPoint,leaveVault,courses,worlds,worldSize,DT,step,freshRun,press,tapRate,flightCeiling,sawHeight,popHeight,forks,passageLength,flightSeconds,forkAhead,openingAt,passageCenter,routeCenter,passageHalf,hitsPassageObstacle,routeSpikeHeight,routeSawX,routeSawY};
