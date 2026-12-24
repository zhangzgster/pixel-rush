const {courses,DT,step,freshRun}=require('../src/engine');
const assert=require('node:assert/strict');
function play(course,offset,skip=false) {
  const p=freshRun(course);
  let index=0;
  while(p.status==='running'){
    const obstacle=course.obstacles[index];
    const delta=typeof offset==='function'?offset(index):offset;
    if(!skip && obstacle && p.x>=obstacle.x+obstacle.w/2-course.speed*((obstacle.type==='block'?.505:.36)+delta)){
      p.buffer=.12;
      index++;
    }
    step(p,false);
  }
  return p;
}
for(const course of courses) {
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
