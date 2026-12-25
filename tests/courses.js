const {courses,DT,step,freshRun,press,tapRate}=require('../src/engine');
const assert=require('node:assert/strict');
function play(course,offset,skip=false) {
  const p=freshRun(course);
  let index=0;
  while(p.status==='running'){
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
assert.equal(courses.length,36);
for(const course of courses.filter(c=>!c.flight)) {
  assert.ok(course.obstacles.every(o=>o.w>0&&Number.isFinite(o.h)));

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
for(const course of courses){
  const saws=course.obstacles.filter(o=>o.type==='saw');
  assert.ok(saws.length>=2,course.name);
  for(const o of saws){
    const p=freshRun(course);
    p.x=o.x+o.w/2;
    if(course.flight){
      p.flightTicks=Math.floor(p.x/course.speed/DT);
      p.charge=20;
    }else if(o.passUnder){
      p.y=118;p.grounded=false;
    }
    step(p,false);
    assert.equal(p.status,'dead',course.name+' missed saw collision');
  }
}
const finale=courses[11];
assert.ok(finale.flight);
function flight(interval){
  const run=freshRun(finale);
  let steps=0;
  const rates=new Map();
  while(run.status==='running'&&steps<4000){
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
assert.deepEqual([...rapid.rates],[[4,720],[5,720],[6,720],[7,720],[8,720]]);
assert.equal(rapid.steps*DT,30);
console.log(finale.name,[...rapid.rates.keys()],'taps per second, holds fail and rapid presses win');
for(let world=1;world<=2;world++){
  const factor=world===1?2:6;
  for(let slot=0;slot<12;slot++){
    const c=courses[world*12+slot];
    assert.equal(c.obstacles.length,courses[slot].obstacles.length*factor);
    assert.equal(c.reward,courses[slot].reward*factor);
    if(!c.flight)continue;
    assert.equal(c.boostSize,10*factor);
    for(const interval of [15,20]){
      const p=freshRun(c);
      for(let tick=0;tick<3600&&p.status==='running';tick++){
        if(tick%interval===0)press(p);
        step(p,false);
      }
      assert.equal(p.status,interval===15?'won':'dead');
    }
  }
}
