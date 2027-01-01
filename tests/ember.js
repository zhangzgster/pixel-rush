const assert=require('node:assert/strict');
const {emberSpikeHeight,popHeight,sawX,emberSawHeight,courses,step,freshRun,press,emberBand,emberSection,vaultPoint,leaveVault}=require('../src/engine');
function control(p,lead=0){
  const s=emberSection(p),x=p.x,center=t=>emberBand(s,x+t*s.speed).center;
  if(s.mode==='W')return center(.05)>p.y+22?'hold':'release';
  if(s.mode==='F')return center(.20)>p.y+22+p.vy*.19?'hold':'release';
  if(s.mode==='U')return p.vy<195&&p.y+22<center(.12)-16?'tap':'release';
  for(const o of s.hazards){
    if(o.type==='low')continue;
    const until=(o.x-x)/s.speed;
    if(p.grounded&&until>0&&until<=.36)return 'tap';
    if(o.type==='orb'&&o!==p.orb&&until<lead&&until>lead-.02)return 'tap';
  }
  return 'release';
}
function check(){
  assert.equal(courses.length,49);
  for(const c of courses.slice(36)){
    assert.equal(c.sections[0].speed,c.speed);
    assert.equal(c.sections.at(-1).speed,2*c.speed);
    for(const [i,s] of c.sections.entries()){
      if(i)assert.ok(s.speed>c.sections[i-1].speed,c.name);
      assert.equal(s.tempo,s.speed/c.speed);
    }
    const rows=c.sections.flatMap(s=>s.mode==='R'?s.hazards.filter(o=>o.type==='spikes').map(o=>({s,o})):[]);
    assert.ok(rows.some(({o})=>o.spring)&&rows.some(({o})=>!o.spring));
    for(const {s,o} of rows){
      if(!o.spring)continue;
      assert.equal(o.hidden,true);
      const edge=o.x-o.width/2;
      const start=edge-(.72-.23*o.x/c.end)*s.speed;
      assert.equal(emberSpikeHeight(s,o,start-1),0);
      assert.ok(Math.abs(emberSpikeHeight(s,o,start+o.riseTime*s.speed/2)-42)<1e-8);
      assert.equal(emberSpikeHeight(s,o,edge),56);
      const miss=freshRun(c,()=>1);
      miss.section=s.index;
      miss.sectionTick=Math.floor((edge-s.start)*120/s.speed);
      miss.x=s.start+miss.sectionTick*s.speed/120;
      step(miss,false);
      assert.equal(miss.status,'dead');
    }
    assert.ok(c.drops.length>0);
    for(const [i,o] of c.drops.entries()){
      const center=o.x+o.w/2;
      const s=c.sections.find(s=>s.start<=center&&center<s.end);
      assert.equal(s.mode,'R');
      assert.equal(o.sectionSpeed,s.speed);
      assert.equal(o.hidden,true);
      assert.ok(Math.abs(o.trigger-(.72-.23*center/c.end))<1e-9);
      if(i)assert.ok(o.riseTime<c.drops[i-1].riseTime);
      const probe=freshRun(c,()=>1);
      probe.x=center-(o.trigger+.01)*s.speed;
      assert.equal(popHeight(probe,o),0);
      probe.x=center-(o.trigger-o.riseTime/2)*s.speed;
      assert.ok(Math.abs(popHeight(probe,o)-o.h*.75)<.001);
      probe.section=s.index;
      probe.sectionTick=Math.floor((center-s.start)*120/s.speed);
      probe.x=s.start+probe.sectionTick*s.speed/120;
      probe.y=90;
      probe.grounded=false;
      step(probe,false);
      assert.equal(probe.status,'dead');
    }
    // A short early or late press must work through full inverted and triple chains.
    for(const lead of [.15,-.11]){
      const test=freshRun(c,()=>1);
      let held=false,activations=0;
      while(test.status==='running'){
        const action=test.sectionTick%6&&['W','F','U'].includes(emberSection(test).mode)?(held?'hold':'release'):control(test,lead);
        if(action==='tap'||action==='hold'&&!held)press(test);
        held=action==='hold';
        const before=test.orb;
        step(test,held);
        if(test.orb&&test.orb!==before)activations++;
      }
      assert.equal(test.status,'won',c.name+' orb lead '+lead+' section '+test.section);
      assert.equal(activations,c.sections.flatMap(s=>s.hazards).filter(o=>o.type==='orb').length);
    }
    const twin=c.sections.filter(s=>s.mode==='D');
    assert.equal(twin.length,1);
    const split=twin[0];
    assert.equal(new Set(split.hazards.filter(o=>o.type==='orb').map(o=>o.inverted)).size,2);
    assert.notEqual(split.hazards[0].inverted,split.hazards[1].inverted);
    assert.notEqual(split.hazards[0].type,split.hazards[1].type);
    // Miss the first floor and ceiling obstacles separately, then test a shared shield.
    for(const target of split.hazards.slice(0,2)){
      for(const shield of [false,true]){
        const miss=freshRun(c,()=>1);
        miss.section=split.index;
        miss.sectionTick=Math.floor(((target.x-split.start)/split.speed-.3)*120);
        miss.x=split.start+miss.sectionTick*split.speed/120;
        miss.shield=shield;
        for(let tick=0;tick<40&&miss.status==='running'&&!miss.shieldSpent;tick++)step(miss,false);
        assert.equal(miss.status,shield?'running':'dead');
        if(shield)assert.ok(miss.shieldSpent&&!miss.shield&&miss.x>split.start&&!miss.readyTicks&&miss.grounded);
      }
    }
    const vaultRun=c.sections.find(s=>s.start<=c.ringX&&s.end>c.ringX);
    assert.equal(vaultRun.mode,'R');
    assert.ok(vaultRun.end-c.ringX>vaultRun.speed*1.4);
    assert.ok(vaultRun.hazards.every(o=>o.x<c.ringX));
    const blades=c.sections.flatMap(s=>s.hazards.filter(o=>['low','saw'].includes(o.type)).map(o=>({s,o})));
    assert.ok(blades.some(({o})=>o.moving)&&blades.some(({o})=>!o.moving),c.name);
    assert.ok(blades.some(({o})=>o.travel));
    for(const {s,o} of blades){
      const xs=Array.from({length:121},(_,i)=>sawX(s,o,o.x-s.speed*i/120));
      const sweep=Math.max(...xs)-Math.min(...xs);
      assert.ok(o.travel?sweep>83:sweep===0);
      const heights=Array.from({length:121},(_,i)=>emberSawHeight(s,o,o.x-s.speed*i/120));
      const travel=Math.max(...heights)-Math.min(...heights);
      assert.ok(o.moving?travel>33:travel===0);
    }
    const p=freshRun(c,()=>0);
    let held=false;
    while(p.status==='running'){
      const action=p.sectionTick%6&&['W','F','U'].includes(emberSection(p).mode)?(held?'hold':'release'):control(p);
      if(action==='tap'||action==='hold'&&!held)press(p);
      held=action==='hold';
      if(!p.visited&&p.x>=c.ringX&&p.x<c.ringX+10)press(p);
      if(p.room){
        for(const radius of [.36,.68,1])for(let i=0;i<=32;i++){
          p.room.target=vaultPoint(radius,-.95+i*Math.PI/16);
          while(p.room?.target)step(p,false);
          assert.ok(p.room,c.name);
        }
        assert.equal(p.collected.size,45);
        leaveVault(p);
      }
      step(p,held);
    }
    assert.equal(p.status,'won',c.name+' '+p.section+' '+emberSection(p).mode+' '+p.sectionTick);
    assert.ok(p.visited&&p.shield&&p.double&&!p.shieldSpent,c.name);
    assert.equal(p.levelPickups.size,3);
    assert.equal(new Set(c.sections.map(s=>s.mode)).size,6);
    const idle=freshRun(c,()=>1);
    for(let i=0;i<400&&idle.status==='running';i++)step(idle,false);
    assert.equal(idle.status,'dead');
    const retry=freshRun(c,()=>0);
    for(let i=0;i<30000&&!retry.shieldSpent&&retry.status==='running';i++){
      const action=retry.shield?'release':control(retry);
      if(action==='tap')press(retry);
      step(retry,action==='hold');
    }
    assert.ok(retry.shieldSpent&&!retry.shield&&retry.status==='running',c.name+' shield');
    assert.ok(retry.x>emberSection(retry).start&&!retry.readyTicks&&retry.invincibleTicks>0);

    console.log(c.name,Math.round(c.sections.reduce((sum,s)=>sum+s.duration,0))+'s',c.sections.length,'sections');
  }
}

module.exports={control,check};
if(require.main===module)check();
