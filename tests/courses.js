const {hitsCeilingSaw,ceilingSawY,ceilingDepth,hitsCeilingSpike,sawX,enterVault,vaultPoint,leaveVault,courses:allCourses,DT,step,freshRun:newRun,press,tapRate,flightCeiling,sawHeight,popHeight,forks,passageLength,flightSeconds,forkAhead,passageCenter,routeCenter,passageHalf,hitsPassageObstacle,routeSpikeHeight,routeSawX,routeSawY}=require('../src/engine');
const courses=allCourses.slice(0,36);
const assert=require('node:assert/strict');
// Baseline obstacle tests use no powers. Check both independent rolls at the cutoff.
const freshRun=course=>newRun(course,()=>1);
for(const course of allCourses)for(const divine of [false,true]){
  const chance=divine?.3:.1;
  for(const a of [chance-.00001,chance])for(const b of [chance-.00001,chance]){
    const rolls=[a,b],r=newRun(course,()=>rolls.shift(),true,divine);
    assert.deepEqual([r.spawnDouble,r.spawnShield],[a<chance,b<chance],course.name);
    assert.equal(rolls.length,0);
  }
}
const {control}=require('./ember');
function playTwin(p){
  if(control(p)==='tap')press(p);
  step(p,false);
}
for(const c of courses){
  assert.equal(!!c.twin,c.world>0);
  if(!c.twin)continue;
  const orbs=c.twin.hazards.filter(o=>o.type==='orb');
  assert.equal(new Set(orbs.map(o=>o.inverted)).size,2,c.name);
  for(const lead of [.15,-.11]){
    const p=freshRun(c);
    Object.assign(p,{inTwin:true,section:0,sectionTick:0,x:c.twin.start,y:0,grounded:true});
    const activated=new Set();
    while(p.status==='running'){
      if(control(p,lead)==='tap')press(p);
      step(p,false);
      if(p.orb)activated.add(p.orb);
      assert.ok(2*(p.y+44)<c.twin.height,c.name);
    }
    assert.equal(p.status,'won',c.name);
    assert.equal(activated.size,orbs.length,c.name);
  }
}
function tapRunOrb(p,lead=0){
  if(p.course.orbs?.some(o=>{
    const until=(o.x-p.x)/p.course.speed;
    const target=p.grounded?.36:lead;
    return until<=target&&until>target-DT;
  }))press(p);
}
function play(course,offset,skip=false,lead=0) {
  const p=freshRun(course);
  let index=0;
  while(p.status==='running'){
    if(p.inTwin){playTwin(p);continue}
    if(!skip)tapRunOrb(p,lead);
    const obstacle=course.obstacles[index];
    const delta=typeof offset==='function'?offset(index):offset;
    if(!skip && obstacle && p.x>=obstacle.x+obstacle.w/2-course.speed*((obstacle.type==='block'?.505:.36)+delta)){
      if(!['ceiling','pad'].includes(obstacle.type)&&!obstacle.passUnder)press(p);
      index++;
    }
    step(p,false);
  }
  return p;
}
assert.equal(allCourses.length,49);
for(const course of courses.filter(c=>!c.flight)) {
  assert.ok(course.obstacles.every(o=>o.w>0&&Number.isFinite(o.h)));

  if(course.world){
    assert.ok(course.orbs.length>=2);
    const pairs=course.orbs.filter(o=>o.chained);
    assert.equal(pairs.length,course.world===2?1+Math.floor(course.slot/4):0);
    for(const second of pairs){
      const first=course.orbs[course.orbs.indexOf(second)-1];
      assert.ok(!first.chained);
      for(const missed of [first,second,null]){
        const p=freshRun(course);
        p.x=first.x-.36*course.speed;
        press(p);
        for(const orb of [first,second]){
          while(p.status==='running'&&p.x<orb.x)step(p,false);
          if(p.status==='running'&&orb!==missed)press(p);
        }
        while(p.status==='running'&&p.x<second.wall+.2*course.speed)step(p,false);
        assert.equal(p.status,missed?'dead':'running',course.name);
        if(missed)assert.ok(Math.abs(p.x-missed.wall)<missed.wallWidth/2+13);
        else assert.equal(p.orb,second);
      }
    }
    for(const lead of [.15,-.11])assert.equal(play(course,0,false,lead).status,'won',course.name+' orb lead '+lead);
  }
  const traps=course.obstacles.filter(o=>o.type==='popSpike');
  assert.ok(traps.length>=2,course.name);
  for(const [i,trap] of traps.entries()){
    if(i){
      assert.ok(trap.trigger<traps[i-1].trigger);
      assert.ok(trap.riseTime<traps[i-1].riseTime);
    }
    const center=trap.x+trap.w/2;
    const p=freshRun(course);
    p.x=center-(trap.trigger+DT)*course.speed;
    assert.equal(popHeight(p,trap),0);
    p.x=center-(trap.trigger-trap.riseTime/2)*course.speed;
    assert.ok(popHeight(p,trap)>0&&popHeight(p,trap)<trap.h);
    p.x=center-(trap.trigger-trap.riseTime-DT)*course.speed;
    assert.equal(popHeight(p,trap),trap.h);
    while(p.x<center&&p.status==='running')step(p,false);
    assert.equal(p.status,'dead',course.name+' missed trap');
  }
  const centers=course.obstacles.map(o=>(o.x+o.w/2)/course.speed);
  const gaps=centers.slice(1).map((time,i)=>time-centers[i]);
  const third=Math.floor(gaps.length/3);
  const mean=times=>times.reduce((a,b)=>a+b,0)/times.length;
  const opening=mean(gaps.slice(0,third));
  const middle=mean(gaps.slice(third,-third));
  const finale=mean(gaps.slice(-third));
  if(!course.world)assert.ok(opening>middle && middle>finale,course.name+' should build in pace');
  assert.equal(play(course,0,true).status,'dead');
  const margins=[];
  for (let i=-24;i<=24;i++) if(play(course,i*DT).status==='won') margins.push(i);
  console.log(course.name, Math.round(course.end/course.speed)+'s',margins[0],margins.at(-1));
  for(const delta of course.world?[-.015,0,.015]:[-.04,0,.04,i=>i%2?.04:-.04,i=>i%2?-.04:.04]){
    const p=play(course,delta);
    assert.equal(p.status,'won',course.name+' at '+p.x/course.speed);
  }
}
let previousRate=0;
for(const course of courses){
  const saws=course.obstacles.filter(o=>o.type==='saw');
  assert.ok(saws.length>=2,course.name);
  if(!course.world)assert.equal(course.drops.length,0);
  else{
    const paired=course.drops.filter(drop=>saws.some(s=>
      Math.abs(drop.x+drop.w/2-s.x-s.w/2)<90));
    assert.ok(paired.length>0&&paired.length*2<course.drops.length,course.name);
    for(const drop of course.drops){
      const x=drop.x+drop.w/2;
      if(course.flight){
        assert.ok(forks.every(f=>x/course.speed<f-1.28||x/course.speed>f+passageLength+.58));
        assert.ok(course.ceilingSaws.every(s=>Math.abs(s.x-x)>=76));
      }else if(!paired.includes(drop)){
        assert.ok(Math.abs(x-course.ringX)>=course.speed);
        assert.ok(saws.every(s=>Math.abs(x-s.x-s.w/2)-(s.travel||0)>=course.speed*.48));
      }
    }
  }
  for(const [index,o] of course.drops.entries()){
    if(index){
      const prev=course.drops[index-1];
      assert.ok(o.riseTime<prev.riseTime&&o.trigger<prev.trigger);
    }
    const center=o.x+o.w/2;
    const probe=freshRun(course);
    probe.x=center-course.speed*(o.trigger+DT);
    assert.equal(popHeight(probe,o),0);
    probe.x=center-course.speed*(o.trigger-o.riseTime/2);
    assert.ok(popHeight(probe,o)>0&&popHeight(probe,o)<o.h);
    for(const clear of [true,false]){
      const p=freshRun({...course,obstacles:[],sawSpikes:[],drops:[o]});
      p.x=center-course.speed*DT;
      p.flightTicks=Math.floor(p.x/course.speed/DT);
      p.y=o.roof-o.h-44+(clear?-12:13);
      p.grounded=false;
      step(p,false);
      assert.equal(p.status,clear?'running':'dead',course.name+' ceiling spike '+index);
    }
  }
  for(const traps of [course.drops,course.obstacles.filter(o=>o.type==='popSpike')]){
    if(!traps.length)continue;
    const hidden=course.id>=31&&course.id<=35;
    assert.ok(traps.every(o=>o.hidden===hidden));
    assert.ok(Math.abs(traps[0].trigger-(hidden?.72:.62))<1e-8);
    assert.ok(Math.abs(traps.at(-1).trigger-(hidden?.49:.39))<1e-8);
  }
  const spikes=course.sawSpikes;
  assert.equal(spikes.length>0,course.world!==0);
  for(const [index,s] of spikes.entries()){
    if(index)assert.ok(s.x>spikes[index-1].x);
    // Isolate each new spike from the saw to verify its own hitbox.
    for(const clear of [false,true]){
      const p=freshRun({...course,obstacles:[],sawSpikes:[s]});
      p.x=s.x-course.speed*DT;
      p.flightTicks=Math.floor(p.x/course.speed/DT);
      p.y=clear?s.h+8:s.h-16;
      p.grounded=false;
      step(p,false);
      assert.equal(p.status,clear?'running':'dead',course.name+' spike at '+s.x);
    }
  }
  const sample=freshRun(course);
  const path=Array.from({length:481},(_,tick)=>{
    sample.x=tick*DT*course.speed;
    return sawHeight(sample,saws[0]);
  });
  if(!course.world){
    assert.ok(path.every(h=>h===saws[0].h));
    if(!course.flight)for(const high of [false,true]){
      const o=saws.find(o=>o.moving&&o.passUnder===high);
      assert.ok(o,course.name);
      const heights=path.map((_,i)=>sawHeight({...sample,x:i*DT*course.speed},o));
      assert.ok(Math.max(...heights)-Math.min(...heights)>21);
      if(high)assert.ok(Math.min(...heights)>44+o.w/2);
    }
  }
  else{
    assert.ok(Math.max(...path)-Math.min(...path)>23);
    sample.x=0;
    assert.equal(sawHeight(sample,saws[0]),path[0]);
    // Measure cycles at the start and finish using consecutive local peaks.
    function measuredRate(start){
      const peaks=[];
      let before,last;
      for(let i=0;i<=480;i++){
        sample.x=start+i*DT*course.speed;
        const height=sawHeight(sample,saws[0]);
        if(before<last&&last>=height)peaks.push(i-1);
        before=last;last=height;
      }
      return (peaks.length-1)/((peaks.at(-1)-peaks[0])*DT);
    }
    const rate=measuredRate(0);
    assert.ok(rate>previousRate,course.name);
    assert.ok(measuredRate(course.end-4*course.speed)>rate);
    previousRate=rate;
  }
  if(!course.flight){
    const slider=saws.find(o=>o.travel);
    assert.ok(slider&&saws.some(o=>!o.travel),course.name);
    const positions=path.map((_,i)=>sawX(course,slider,i*DT*course.speed));
    assert.ok(Math.max(...positions)-Math.min(...positions)>50);
    // At either extreme, a player beyond the original bounds still hits the blade.
    for(const sign of [-1,1]){
      const blade={...slider,x:500};
      const x=blade.x+blade.w/2+sign*(blade.w/2+23);
      const track={...course,obstacles:[blade],drops:[],sawSpikes:[],sawRamp:0,
        sawRate:(2+(sign<0?.5:0)-blade.x/course.speed*.37)*course.speed/x};
      const p=freshRun(track);
      p.x=x-course.speed*DT;p.y=blade.h-22;p.grounded=false;
      step(p,false);
      assert.equal(p.status,'dead',course.name+' lateral hit');
    }
  }
  const overhead=saws.filter(o=>o.passUnder);
  if(!course.flight){
    assert.ok(overhead.length>=2,course.name);
    assert.ok(overhead.every((o,i)=>o.h-o.w/2>44&&(!i||o.h<overhead[i-1].h)));
  }
  for(const o of saws){
    const p=freshRun(course);
    p.x=o.x+o.w/2;
    if(course.flight){
      p.flightTicks=Math.floor(p.x/course.speed/DT);
      p.charge=20;p.y=sawHeight(p,o)-22;
    }else if(o.passUnder){
      p.y=sawHeight(p,o)-22;p.grounded=false;
    }
    step(p,false);
    assert.equal(p.status,'dead',course.name+' missed saw collision');
  }
}
// Every combination must enter the selected passage, rejoin and finish.
for(const course of courses.filter(c=>c.flight)){
  const lanes=course.world===2?[1,2,-1]:[1,-1];
  for(const [index,passages] of course.passages.entries()){
    if(!course.world){assert.deepEqual(passages,{});continue}
    const patterns=new Set();
    for(const lane of lanes){
      const hazards=passages[lane];
      const intervals=hazards.slice(1).map((o,i)=>o.x-hazards[i].x);
      assert.ok(intervals.slice(1).every((d,i)=>d<intervals[i]));
      assert.ok(hazards.at(-1).x<course.speed*(forks[index]+passageLength-.2));
      if(index){
        const previous=course.passages[index-1][lane];
        assert.ok(hazards.length>previous.length);
        assert.ok(hazards.find(o=>o.type==='saw').sawRate>previous.filter(o=>o.type==='saw').at(-1).sawRate);
      }
      const traps=hazards.filter(o=>o.extend);
      assert.ok(hazards.some(o=>o.type==='spike'&&!o.extend));
      assert.equal(new Set(traps.map(o=>o.side)).size,2);
      if(index)assert.ok(traps[0].extend<course.passages[index-1][lane].filter(o=>o.extend).at(-1).extend);
      for(const [i,o] of traps.entries()){
        if(i)assert.ok(o.extend<traps[i-1].extend);
        const p=freshRun(course),height=Math.abs(o.wall-o.tip);
        const hidden=course.world===2&&index===forks.length-1;
        assert.equal(o.hidden,hidden);
        const lead=hidden ? .18 : .08;
        p.x=o.x-course.speed*(lead+.001+o.extend);
        assert.equal(routeSpikeHeight(p,o),0);
        p.x=o.x-course.speed*(lead+o.extend/2);
        if(hidden)assert.equal(routeSpikeHeight(p,{...o,hidden:false}),0);
        assert.ok(Math.abs(routeSpikeHeight(p,o)-height/2)<1e-6);
        p.x=o.x-o.w/2-15;
        assert.ok(Math.abs(routeSpikeHeight(p,o)-height)<1e-6);
      }
      const blades=hazards.filter(o=>o.type==='saw');
      const concealed=blades.filter(o=>o.hidden);
      if(course.world===2&&index===forks.length-1){
        assert.deepEqual(concealed.map(o=>o.side).sort(),[-1,1]);
        for(const blade of concealed){
          const p=freshRun(course);
          p.x=blade.x-course.speed*.33;
          assert.equal(routeSawY(p,blade),null);
          assert.ok(!hitsPassageObstacle(p,blade));
          p.x=blade.x-course.speed*.24;
          const mid=routeSawY(p,blade);
          assert.notEqual(mid,null);
          assert.ok((mid-routeSawY(p,{...blade,hidden:false}))*blade.side>0);
          p.x=blade.x-course.speed*.17;
          assert.equal(routeSawY(p,blade),routeSawY(p,{...blade,hidden:false}));
        }
      }else assert.equal(concealed.length,0);
      assert.ok(blades.some(o=>o.travel)&&blades.some(o=>!o.travel));
      assert.ok(blades.every((o,i)=>!i||o.sawRate>blades[i-1].sawRate));
      for(const blade of blades.filter(o=>o.travel)){
        // Sample a full cycle and check both edges outside the parked hitbox.
        const p=freshRun(course);
        const offsets=Array.from({length:121},(_,i)=>{
          p.x=blade.x+course.speed*2*Math.PI*i/(120*blade.sawRate);
          return routeSawX(p,blade)-blade.x;
        });
        assert.ok(Math.max(...offsets)-Math.min(...offsets)>43);
        for(const sign of [-1,1]){
          const atEdge={...blade,sawRate:0};
          // Set an exact crest at the probe by shifting the anchor and player together.
          atEdge.x=(sign===1?2:3)*Math.PI*100;
          p.x=atEdge.x+sign*42;
          p.routeY=routeSawY(p,atEdge)-22;
          assert.ok(hitsPassageObstacle(p,atEdge));
          assert.ok(!hitsPassageObstacle(p,{...atEdge,travel:0}));
        }
      }
      patterns.add(hazards.map(o=>o.type+o.side).join(','));
      assert.ok(hazards.some(o=>o.type==='spike')&&hazards.some(o=>o.type==='saw'));
      for(const o of hazards){
        const p=freshRun(course);
        p.x=o.x;
        assert.ok(passageHalf(course,p.x)>=60);
        const center=routeCenter(course,index,lane,p.x);
        const contact=o.type==='saw'?routeSawY(p,o)-o.side*20:o.tip;
        p.routeY=contact-22;
        assert.ok(hitsPassageObstacle(p,o));
        p.routeY=center-22-o.side*20;
        assert.ok(!hitsPassageObstacle(p,o));
      }
    }
    assert.equal(patterns.size,lanes.length);
  }
  for(const a of lanes)for(const b of lanes)for(const c of lanes){
    const choices=[a,b,c],p=freshRun(course);
    let seen=0;
    for(let i=0;i<flightSeconds/DT&&p.status==='running';i++){
      // Identical one-button input, varying only the rhythm in the shaft.
      const desired=choices[p.fork];
      const interval=!forkAhead(p)||desired===1?15:desired===2?26:0;
      if(interval&&i%interval===0)press(p);
      step(p,false);
      if(p.flightTicks===(forks[seen]+.25)*120){
        // Stop pressing mid-passage with a fresh charge. Coasting cannot
        // reach the exit, even on the easiest route.
        const idle={...p,charge:100},boosted={...idle};
        press(boosted);
        step(idle,false);step(boosted,false);
        assert.ok(boosted.y>idle.y);
        while(idle.status==='running'&&idle.flightTicks<(forks[seen]+passageLength)*120)step(idle,false);
        assert.equal(idle.status,'dead');
        assert.ok(idle.y<p.y);
      }
      if(p.flightTicks===(forks[seen]+1)*120){
        assert.equal(p.lane,choices[seen++]);
        const center=routeCenter(course,p.fork,p.lane,p.x);
        assert.ok(Math.abs(p.y+22-center)<passageHalf(course,p.x)-20);
        if(p.lane===-1)assert.ok(p.y+44<0);
        if(p.lane===1)assert.ok(p.y>240);
        if(p.lane===2)assert.equal(passageCenter(course,p.x,2),(42+flightCeiling(course,p.x))/2);
      }
    }
    while(p.inTwin&&p.status==='running')playTwin(p);
    assert.equal(p.status,'won',course.name+' '+choices);
    assert.equal(seen,3);
    assert.deepEqual(p.routes,choices);
    assert.deepEqual(freshRun(course).routes,[]);
    assert.equal(p.lane,0);
  }
}
const finale=courses[11];
assert.ok(finale.flight);
assert.ok(flightCeiling(finale,0)>flightCeiling(finale,finale.end));
assert.ok(flightCeiling(finale,finale.end)>flightCeiling(courses[23],courses[23].end));
function flight(interval){
  const run=freshRun(finale);
  let steps=0;
  const rates=new Map();
  while(run.status==='running'&&steps<flightSeconds/DT+1){
    const rate=tapRate(run);
    rates.set(rate,(rates.get(rate)||0)+1);
    if(steps%interval===0)press(run);
    step(run,true);
    steps++;
  }
  return {run,steps,rates};
}
const hold=flight(Infinity),slow=flight(20),rapid=flight(15);
assert.equal(hold.run.taps,1);
assert.equal(hold.run.status,'dead');
assert.equal(slow.run.status,'dead');
assert.equal(rapid.run.status,'won');
assert.deepEqual([...rapid.rates],[[4,864],[5,864],[6,864],[7,864],[8,864]]);
assert.equal(rapid.steps*DT,36);
console.log(finale.name,[...rapid.rates.keys()],'taps per second, holds fail and rapid presses win');
for(let world=1;world<=2;world++){
  const factor=world===1?2:6;
  for(let slot=0;slot<12;slot++){
    const c=courses[world*12+slot];
    assert.equal(c.obstacles.length,courses[slot].obstacles.length*factor);
    assert.equal(c.reward,courses[slot].reward*factor);
    if(!c.flight)continue;
    assert.equal(c.boostSize,10*factor);
    assert.ok(flightCeiling(c,0)>flightCeiling(c,c.end/2));
    assert.ok(flightCeiling(c,c.end/2)>flightCeiling(c,c.end));
    // A flight aimed at the divider must crash, never auto-select a lane.
    const missed=freshRun(c);
    while(missed.flightTicks<720&&missed.status==='running'){
      if(missed.flightTicks%(forkAhead(missed)?24:15)===0)press(missed);
      step(missed,false);
    }
    assert.ok(missed.missedGate);
    assert.equal(missed.lane,0);
  }
}
// Follow the charge rate between forks and steer high at each entrance.
for(const c of courses.filter(c=>c.flight)){
  const traps=c.ceilingSaws.filter(o=>o.dropTime);
  assert.ok(traps.length>=2&&traps.length<c.ceilingSaws.length);
  for(const o of c.ceilingSaws){
    const p=freshRun(c);
    assert.ok(forks.every(f=>o.x/c.speed<f-1.28||o.x/c.speed>f+passageLength+.58));
    if(o.dropTime){
      assert.equal(o.hidden,c.world===2);
      p.x=o.x-c.speed*(o.trigger+DT);
      assert.equal(ceilingSawY(p,o),null);
      p.x=o.x-c.speed*(o.trigger-o.dropTime/2);
      assert.ok(Math.abs(ceilingSawY(p,o)-(o.roof+o.w/2-o.h/2))<1e-6);
    }
    p.x=o.x;
    p.y=o.roof-o.h-44-2;
    assert.ok(!hitsCeilingSaw(p));
    p.y+=12;
    assert.ok(hitsCeilingSaw(p));
  }
  const moving=c.ceilingSpikes.filter(o=>o.dropTime);
  assert.ok(moving.length>1&&moving.length<c.ceilingSpikes.length);
  for(const [i,o] of moving.entries()){
    if(i)assert.ok(o.dropTime<moving[i-1].dropTime&&o.trigger<moving[i-1].trigger);
    const probe=freshRun(c);
    assert.equal(o.hidden,c.world===2);
    const normalTrigger=.44-.23*o.x/c.end;
    probe.x=o.x-c.speed*(normalTrigger+.05);
    assert.equal(ceilingDepth(probe,o)>0,c.world===2);
    assert.ok(Math.abs(o.trigger-normalTrigger-(c.world===2 ? .1 : 0))<1e-8);
    probe.x=o.x-c.speed*(o.trigger+DT);
    assert.equal(ceilingDepth(probe,o),0);
    probe.x=o.x-c.speed*(o.trigger-o.dropTime/2);
    assert.ok(Math.abs(ceilingDepth(probe,o)-o.h/2)<1e-6);
    probe.x=o.x-o.w/2-14;
    assert.equal(ceilingDepth(probe,o),o.h);
  }
  for(const o of c.ceilingSpikes){
    const p=freshRun(c);
    p.x=o.x;
    assert.equal(o.roof,flightCeiling(c,p.x));
    assert.ok(forks.every(f=>p.x/c.speed<f-1.28||p.x/c.speed>f+passageLength+.58));
    p.y=o.roof-o.h-44-2;
    assert.ok(!hitsCeilingSpike(p));
    p.y+=9;
    assert.ok(hitsCeilingSpike(p));
  }
  const paced=freshRun(c);
  let credit=120;
  for(let tick=0;tick<flightSeconds/DT&&paced.status==='running';tick++){
    if(credit>=120){press(paced);credit-=120}
    credit+=forkAhead(paced)?8:tapRate(paced);
    step(paced,false);
  }
  while(paced.inTwin&&paced.status==='running')playTwin(paced);
  assert.equal(paced.status,'won');
  for(const interval of [9,15,20]){
    const p=freshRun(c);
    for(let tick=0;tick<flightSeconds/DT&&p.status==='running';tick++){
      if(tick%interval===0)press(p);
      step(p,false);
    }
    while(p.inTwin&&p.status==='running')playTwin(p);
    assert.equal(p.status,interval===15?'won':'dead');
    if(interval===9)assert.ok(p.hitRoof);
  }
}

// Ground vaults allow a full second to react even after a late entry.
for(const c of courses.filter(c=>!c.flight)){
  const next=c.obstacles.find(o=>o.x>c.ringX);
  assert.ok((next.padX??next.x)-(next.travel||0)-c.ringX>=1.12*c.speed,c.name);
  assert.equal(c.ringY,c.ringRadius*1.15);
  const p=freshRun(c);
  p.x=c.ringX+.11*c.speed;
  press(p);assert.ok(p.room,c.name);leaveVault(p);
  for(let i=0;i<120;i++)step(p,false);
  assert.ok(p.grounded&&!p.room&&p.status==='running',c.name);
  if(!c.world)continue;
  const pads=c.obstacles.filter(o=>o.type==='pad');
  assert.ok(pads.length,c.name);
  if(c.world===2)assert.ok(c.obstacles.some(o=>o.type==='ceiling'));
  for(const pad of pads){
    const launch=freshRun(c);
    launch.head=c.obstacles.indexOf(pad);
    launch.x=pad.padX-c.speed*DT/2;
    let apex=0;
    do{
      step(launch,false);
      apex=Math.max(apex,launch.y);
      assert.equal(launch.status,'running',c.name);
    }while(!launch.grounded);
    assert.ok(c.world===2?apex>310:apex>230&&apex<240,c.name);
  }
}

// Force both pickups, explore every vault, then finish the original course.
for(const course of courses){
  const p=newRun(course,()=>0);
  let index=0;
  for(let tick=0;tick<30000&&p.status==='running';tick++){
    if(p.inTwin){playTwin(p);continue}
    if(p.room){
      const snapshot=()=>[p.x,p.y,p.vy,p.angle,p.flightTicks];
      const entry=snapshot();
      // Sweep the rings and cross between patrols in the upper right.
      for(const radius of course.world?[.36,.68,1]:[.49,1]){
        for(let i=0;i<=32;i++){
          p.room.target=vaultPoint(radius,-.95+i*Math.PI/16);
          while(p.room?.target)step(p,false);
          assert.ok(p.room,course.name+' '+p.vaultExit);
        }
      }
      assert.deepEqual(snapshot(),entry);
      leaveVault(p);
      if(!course.flight)assert.deepEqual(snapshot(),entry);
    }
    if(course.flight){
      const seekRing=!p.visited&&forkAhead(p)&&p.fork===course.world;
      if(seekRing?p.x>=course.ringX:p.flightTicks%15===0)press(p);
    }else{
      tapRunOrb(p);
      const o=course.obstacles[index];
      if(!p.visited&&p.x>=course.ringX)press(p);
      else if(o&&p.x>=o.x+o.w/2-course.speed*(o.type==='block'?.505:.36)){
        if(!o.passUnder&&!['ceiling','pad'].includes(o.type))press(p);
        index++;
      }
    }
    step(p,false);
  }
  assert.ok(p.visited&&!p.room,course.name);
  assert.equal(course.levelCoins.length,3);
  assert.equal(p.levelPickups.size,3,course.name);
  assert.ok(p.double&&p.shield&&!p.shieldSpent,course.name);
  assert.equal(freshRun(course).levelPickups.size,0);
  assert.equal(p.status,'won',course.name);
  assert.equal(p.collected.size,course.flight?12+8*course.world:15+10*course.world,course.name);
  if(course.id){
    assert.ok(course.ringRadius<courses[course.id-1].ringRadius);
    assert.ok(course.revealTime<courses[course.id-1].revealTime);
  }
  const retry=freshRun(course);
  assert.equal(retry.collected.size,0);
  const idle=freshRun(course);
  enterVault(idle);
  idle.collected=new Set(course.pickups);
  const limit=[15,12,10][course.world]/DT;
  for(let i=1;i<limit;i++)step(idle,false);
  assert.equal(idle.room.ticks,limit-1);
  step(idle,false);
  assert.equal(idle.room,null);
  assert.equal(idle.vaultExit,'Time up');
  assert.equal(idle.collected.size,0);
  assert.equal(idle.status,'running');
  const resumedAt=idle.x;
  step(idle,false);
  assert.ok(idle.x>resumedAt);
  if(course.id){
    assert.ok(course.patrolSpeed>courses[course.id-1].patrolSpeed);
    assert.ok(course.vaultSpikes.length>=courses[course.id-1].vaultSpikes.length);
  }
  for(const hit of ['Spike hit','Saw hit']){
    const trap=freshRun(course);
    enterVault(trap);
    trap.collected.add(course.pickups[0]);
    const start=trap.room.saws[0];
    step(trap,false);
    assert.notDeepEqual(trap.room.saws[0],start);
    Object.assign(trap.room,hit==='Spike hit'?course.vaultSpikes[0]:start);
    step(trap,false);
    assert.equal(trap.room,null);
    assert.equal(trap.vaultExit,hit);
    assert.equal(trap.collected.size,0);
    assert.equal(trap.status,'running');
  }
  const above=freshRun(course);
  above.x=course.ringX;above.grounded=false;above.y=120;
  press(above);assert.equal(above.room,null);
}

// Stop jumping after collecting the bubble. The impact must not stop the clock.
for(const course of courses){
  const p=newRun(course,()=>0);
  let index=0,previous=0;
  for(let tick=0;tick<32000&&p.status==='running';tick++){
    if(p.inTwin){playTwin(p);continue}
    if(!p.readyTicks&&!p.shield){
      if(course.flight){
        if(p.flightTicks%15===0)press(p);
      }else{
        tapRunOrb(p);
        const o=course.obstacles[index];
        if(o&&p.x>=o.x+o.w/2-course.speed*(o.type==='block'?.505:.36)){
          if(!o.passUnder&&!['ceiling','pad'].includes(o.type))press(p);
          index++;
        }
      }
    }
    const shield=p.shield,banked=p.levelPickups.size;
    step(p,false);
    if(shield&&p.shieldSpent){
      assert.ok(p.x>previous);
      assert.equal(p.readyTicks,0);
      assert.equal(p.levelPickups.size,banked);
      const missAgain={...p,levelPickups:new Set(p.levelPickups)};
      for(let i=0;i<2000&&missAgain.status==='running';i++)step(missAgain,false);
      assert.equal(missAgain.status,'dead',course.name);
      index=course.obstacles.findIndex(o=>o.x+o.w/2>p.x+course.speed*.36);
      if(index<0)index=course.obstacles.length;
    }
    previous=p.x;
  }
  assert.ok(p.shieldSpent&&!p.shield&&p.double,course.name);
  assert.equal(p.status,'won',course.name);
  // Skipping a jump can miss the airborne coin above that obstacle.
  assert.ok(p.levelPickups.size>=2,course.name);
}

// Continuous contact cannot extend the two seconds or kill the player early.
{
  const track={...courses[0],obstacles:[{type:'spikes',x:0,n:40,w:1520,h:40}]};
  const p=freshRun(track);
  p.shield=true;
  for(let i=0;i<240;i++){
    step(p,false);
    assert.equal(p.status,'running');
    assert.equal(p.invincibleTicks,240-i);
    assert.equal(p.protectionSource,'bubble');
  }
  step(p,false);
  assert.equal(p.invincibleTicks,0);
  assert.equal(p.status,'dead');
  const god=newRun(track,()=>1,true);
  step(god,false);
  assert.equal(god.readyTicks,120);
  for(let i=0;i<120;i++)step(god,false);
  assert.equal(god.invincibleTicks,240);
  for(let i=1;i<240;i++){
    step(god,false);
    assert.equal(god.status,'running');
    assert.equal(god.invincibleTicks,240-i);
    assert.equal(god.protectionSource,'god');
  }
  step(god,false);
  assert.equal(god.invincibleTicks,0);
  assert.equal(god.status,'dead');
}
// A bubble lets the player pass the first obstacle, leaving GOD's revive intact.
for(const c of allCourses){
  for(const bubble of [false,true]){
    const p=newRun(c,()=>1,true);
    p.shield=bubble;
    for(let remaining=bubble?2:1;remaining>=0;remaining--){
      for(let t=0;t<3000&&p.status==='running'&&!p.readyTicks;t++){
        const x=p.x,shield=p.shield;
        step(p,false);
        if(shield&&!p.shield){
          assert.ok(p.x>x&&p.invincibleTicks===240,c.name);
          for(let i=1;i<240;i++){
            step(p,false);
            assert.equal(p.invincibleTicks,240-i,c.name);
            assert.ok(p.status==='running'&&p.godLife&&!p.readyTicks,c.name);
          }
          break;
        }
      }
      assert.equal(p.status,remaining?'running':'dead',c.name);
      assert.equal(p.godLife,remaining===2,c.name);
      assert.equal(p.shield,false);
      assert.equal(p.shieldSpent,bubble);
      if(remaining===2)assert.equal(p.readyTicks,0,c.name);
      if(remaining===1){
        assert.equal(p.readyTicks,120,c.name);
        for(let t=0;t<120;t++)step(p,false);
        assert.equal(p.invincibleTicks,240,c.name);
        for(let i=1;i<240;i++){
          step(p,false);
          assert.equal(p.invincibleTicks,240-i,c.name);
          assert.equal(p.status,'running',c.name);
        }
      }
    }
  }
}
require('./ember').check();
