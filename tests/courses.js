const {courses,DT,step,freshRun,press,tapRate}=require('../src/engine');
const assert=require('node:assert/strict');
function play(course,offset,skip=false) {
  const p=freshRun(course);
  let index=0;
  while(p.status==='running'){
    const obstacle=course.obstacles[index];
    const delta=typeof offset==='function'?offset(index):offset;
    if(!skip && obstacle && p.x>=obstacle.x+obstacle.w/2-course.speed*((obstacle.type==='block'?.505:.36)+delta)){
      press(p);
      index++;
    }
    step(p,false);
  }
  return p;
}
assert.equal(courses.length,12);
for(const course of courses.slice(0,-1)) {
  assert.ok(course.obstacles.every(o=>o.w>0&&Number.isFinite(o.h)));

  const centers=course.obstacles.map(o=>(o.x+o.w/2)/course.speed);
  const gaps=centers.slice(1).map((time,i)=>time-centers[i]);
  const third=Math.floor(gaps.length/3);
  const mean=times=>times.reduce((a,b)=>a+b,0)/times.length;
  const opening=mean(gaps.slice(0,third));
  const middle=mean(gaps.slice(third,-third));
  const finale=mean(gaps.slice(-third));
  assert.ok(opening>middle && middle>finale,course.name+' should build in pace');
  assert.equal(play(course,0,true).status,'dead');
  const margins=[];
  for (let i=-24;i<=24;i++) if(play(course,i*DT).status==='won') margins.push(i);
  console.log(course.name, Math.round(course.end/course.speed)+'s',margins[0],margins.at(-1));
  for(const delta of [-.04,0,.04,i=>i%2?.04:-.04,i=>i%2?-.04:.04]){
    const p=play(course,delta);
    assert.equal(p.status,'won',course.name+' at '+p.x/course.speed);
  }
}
const finale=courses.at(-1);
assert.ok(finale.flight);
function flight(interval){
  const run=freshRun(finale);
  let steps=0;
  const rates=new Set();
  while(run.status==='running'&&steps<2000){
    rates.add(tapRate(run));
    if(steps%interval===0)press(run);
    step(run,true);
    steps++;
  }
  return {run,steps,rates:[...rates]};
}
const hold=flight(Infinity),slow=flight(40),rapid=flight(20);
assert.equal(hold.run.taps,1);
assert.equal(hold.run.status,'dead');
assert.equal(slow.run.status,'dead');
assert.equal(rapid.run.status,'won');
assert.deepEqual(rapid.rates,[3,4,5.5]);
assert.ok(Math.abs(rapid.steps*DT-15)<.01);
console.log(finale.name,rapid.rates,'taps per second, holds fail and rapid presses win');
