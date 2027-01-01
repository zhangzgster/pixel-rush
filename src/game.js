const $=s=>document.querySelector(s),world=$('#world'),ctx=world.getContext('2d'),skyCtx=$('#sky').getContext('2d'),modal=$('#modal');
const key='pixel-rush-save-1';
let save={musicVolume:35,musicOff:false,effectsOff:false,trailId:0,ownedTrails:[0],volume:75,muted:false,coins:0,owned:[0],selected:0,best:courses.map(()=>0),attempts:courses.map(()=>0),level:0,auto:false,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches};
try{
  const old=JSON.parse(localStorage.getItem(key));
  if(old&&Array.isArray(old.owned)&&old.owned.includes(old.selected)&&cast[old.selected]&&courses[old.level])Object.assign(save,old);
}catch{}
const worldCount=index=>index===3?13:worldSize;
// Each world has its own progression. Only the first gap blocks later levels.
function openCount(world){
  const first=world*worldSize,count=worldCount(world);
  const gap=save.best.slice(first,first+count).findIndex(score=>score!==100);
  return gap<0?count:gap+1;
}
function available(id){
  const course=courses[id];
  return !!course&&course.slot<openCount(course.world);
}
// Keep existing six-level profiles and initialize only the missing entries.
for(const field of ['best','attempts']){
  save[field]=courses.map((_,i)=>Number.isFinite(save[field]?.[i])?save[field][i]:0);
}
save.worldSlots=worlds.map((_,i)=>{
  const slot=save.worldSlots?.[i];
  return Number.isInteger(slot)&&slot>=0?Math.min(slot,openCount(i)-1):0;
});
const guardianLevels=3*worldSize;
function totalClears(){return save.best.filter(p=>p===100).length}
function clearedLevels(index){
  const first=index*worldSize;
  return save.best.slice(first,first+worldCount(index)).filter(p=>p===100).length;
}
function completedWorlds(){
  return worlds.filter((_,i)=>clearedLevels(i)===worldCount(i)).length;
}
function syncGuardian(){
  const complete=save.keptGuardian||totalClears()>=guardianLevels;
  const owned=save.owned.includes(guardianId);
  if(complete&&!owned)save.owned.push(guardianId);
  if(!complete&&owned){
    save.owned=save.owned.filter(id=>id!==guardianId);
    if(save.selected===guardianId)save.selected=0;
  }
  syncRewardTrail(guardianId,voidTrailId);
  return complete&&!owned;
}
function syncRewardTrail(character,id){
  if(save.owned.includes(character)){
    if(!save.ownedTrails.includes(id))save.ownedTrails.push(id);
  }else{
    save.ownedTrails=save.ownedTrails.filter(t=>t!==id);
    if(save.trailId===id)save.trailId=0;
  }
}
function unlockGod(){
  const earned=!save.owned.includes(godId)&&completedWorlds()===worlds.length;
  if(earned)save.owned.push(godId);
  syncRewardTrail(godId,divineTrailId);
  return earned;
}
syncGuardian();
unlockGod();
function levelReward(course){
  return course.reward*(save.owned.includes(guardianId)?2:1);
}
function rewardLabel(course,amount){
  const multiplier=amount/course.reward;
  return icon('coin')+'+'+amount+(multiplier>1?'<small class="doubleCoins">'+multiplier+'×</small>':'');
}
if(!available(save.level)){
  const world=courses[save.level].world;
  save.level=world*worldSize+openCount(world)-1;
}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(save))}
  catch{$('#notice').textContent='Storage unavailable. Progress lasts for this session.'}
}
let level=save.level,mode='lobby',run=null,W,H,scale,ground,px,dpr,accum=0,last=0,t=0;
let held=false,pointer=null,retryTime=0,particles=[],trail=[],lastSky=-1,dialogMode='',returnMode='',returnFocus;
const themes=['none','hue-rotate(42deg)','hue-rotate(-55deg)','hue-rotate(-9deg)','hue-rotate(81deg)','hue-rotate(-88deg)',
  'hue-rotate(-109deg)','hue-rotate(-27deg)','hue-rotate(85deg) saturate(1.35)',
  'hue-rotate(-67deg)','saturate(.52) brightness(.65)','hue-rotate(20deg) saturate(1.3)'];
icons.lock='<path d="M5 1h6v1h1v1h1v4h2v8H1V7h2V3h1V2h1zm1 2v1H5v3h6V4h-1V3zM7 9v4h2V9z" fill-rule="evenodd"/>';
icons.speaker='<path d="M0 6h3l4-4v12l-4-4H0z"/><path stroke="currentColor" fill="none" stroke-width="1.7" d="M9 5q3 3 0 6m2-9q6 6 0 12"/>';
icons.muted='<path d="M0 6h3l4-4v12l-4-4H0z"/><path stroke="currentColor" stroke-width="2" d="m10 6 5 5m0-5-5 5"/>';
icons.gear='<path fill-rule="evenodd" d="M6 0h4v2l1 .5 2-1 2 2-1.2 2 .5 1H16v3h-1.7l-.5 1 1.2 2-2 2-2-1-1 .5v2H6v-2l-1-.5-2 1-2-2 1.2-2-.5-1H0v-3h1.7l.5-1-1.2-2 2-2 2 1L6 2zM8 5a3 3 0 1 0 .001 0Z"/>';
$('.brand').innerHTML=letters('Bloc')+letters('City','mint');
$('#prev').innerHTML=$('#next').innerHTML=icon('left');
$('#play').innerHTML=icon('play')+letters('Play','ink');
icons.planet='<circle cx="8" cy="8" r="6" fill="#59eafa"/><path d="M4 12L13 6v5l-4 3H6z" fill="#7586ff"/><ellipse cx="8" cy="8" rx="8.5" ry="2.6" transform="rotate(-31 8 8)" stroke="white" stroke-width="1.4" fill="none"/>';
$('#worlds').innerHTML=icon('planet')+letters('Worlds');
$('#worlds').onclick=openWorlds;
$('#shop').innerHTML=icon('shop')+letters('Shop');
$('#settings').innerHTML=icon('gear');
$('#pause').innerHTML=icon('pause');
function wallet(){document.querySelectorAll('.wallet').forEach(w=>w.innerHTML=icon('coin')+save.coins)}
function resize(){
  W=$('#stage').clientWidth;H=$('#stage').clientHeight;dpr=Math.min(2,window.devicePixelRatio||1);
  for(let c of [ctx,skyCtx]){
    c.canvas.width=Math.round(W*dpr);c.canvas.height=Math.round(H*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);
  }
  // Keep enough track visible to react in portrait and wide windows.
  const wideRoutes=courses[level].flight&&courses[level].world;
  scale=courses[level].sections?Math.min(H/740,W/770):Math.min(H/(wideRoutes?770:660),W/665);
  ground=Math.round((courses[level].sections?.75:wideRoutes?.635:.685)*H);px=W*(W<H?.163:.203);
  prepareSky(W,H,level);lastSky=-1;
  render();
}
function browse(delta){
  const {slot,world}=courses[level];
  const count=openCount(world);
  if(count===1)return;
  lobby(world*worldSize+(slot+delta+count)%count);
}
function openWorlds(){
  returnFocus=$('#worlds');
  effect('tap');
  modal.className='worldPicker';
  show('worlds','<div class="storeHead">'+title('Worlds')+'<button class="navBtn close square" id="close" aria-label="Close worlds">'+icon('cross')+'</button></div>');
  $('#close').onclick=dismiss;
  worlds.forEach(({name,factor,color},index)=>{
    const first=index*worldSize;
    const cleared=clearedLevels(index);
    const card=document.createElement('button');
    card.className='worldCard';
    card.style.setProperty('--tint',color);
    card.setAttribute('aria-pressed',courses[level].world===index);
    card.innerHTML='<canvas aria-hidden="true" width="330" height="132"></canvas>'+
      '<small>WORLD '+(index+1)+' &nbsp;·&nbsp; '+(index===3?'EXTREME':factor+'×')+'</small><strong>'+name+'</strong>'+
      '<span>'+cleared+' / '+worldCount(index)+' cleared'+'</span>'+
      '<i aria-hidden="true">'+icon('check')+'</i>';
    const context=card.firstChild.getContext('2d');
    for(const layer of backgroundLayers(330,244,first))context.drawImage(layer,0,-35);
    card.onclick=()=>{
      recordEvent('world_select',{world_number:index+1,world_name:name});
      lobby(first+save.worldSlots[index]);
      returnFocus.focus({preventScroll:true});
    };
    modal.append(card);
  });
}
function lobby(id=level){
  if(!available(id))return;
  if(id!==level)effect('tap');
  clearCheckpoint();
  closeModal();mode='lobby';level=save.level=id;save.worldSlots[courses[id].world]=courses[id].slot;persist();selectMusic();
  $('#vaultResult').hidden=true;$('#vault').hidden=true;$('#hud').hidden=true;$('#lobby').hidden=false;world.classList.remove('active');
  const course=courses[level];
  wallet();
  $('#number').textContent='WORLD '+(course.world+1)+(course.finale?' · FINALE ':' · LEVEL ')+String(course.slot+1).padStart(2,'0');
  $('#title').innerHTML=letters(course.name);
  let bars='';
  for(let i=0;i<4;i++)bars+='<b style="height:'+(34+22*i)+'%;opacity:'+(i<Math.min(4,course.world+(course.slot<2?2:course.slot<4?3:4))?1:.24)+'"></b>';
  $('#info').style.setProperty('--accent',['#71ffa0','#59edff','#ffe063','#ffa967','#ff749a','#fd7bff','#79ffca','#afcaff','#ffa869','#6dfaff','#ff99c5','#ffdf48','#ff805c'][course.slot]);
  $('#info').innerHTML='<span class="bars">'+bars+'</span>'+course.difficulty+'<i></i><strong>'+rewardLabel(course,levelReward(course))+'</strong>';
  const best=save.best[level];
  if(best)$('#info').insertAdjacentHTML('beforeend','<i></i><span class="best">'+(best===100?icon('check'):'Best ')+best+'%</span>');
  $('#prev').disabled=$('#next').disabled=openCount(course.world)===1;
  $('#dots').replaceChildren();
  const first=course.world*worldSize;
  courses.slice(first,first+worldCount(course.world)).forEach((course,slot)=>{
    const i=first+slot;
    const b=document.createElement('button');
    b.title='Level '+(slot+1)+' · '+course.name+(save.best[i]?' · Best '+save.best[i]+'%':'');
    b.disabled=!available(i);
    if(course.finale)b.dataset.finale='true';
    if(b.disabled){
      b.title=(course.finale?'Finale':'Level '+(slot+1))+' locked · Clear level '+openCount(course.world)+' next';
      b.innerHTML=icon('lock');
    }
    b.setAttribute('aria-label',b.title);if(i===level)b.setAttribute('aria-current','true');
    if(!b.disabled&&save.best[i]===100)b.className='done';b.onclick=()=>lobby(i);$('#dots').append(b);
  });
  resize();
}
let checkpoint=null;
function clearCheckpoint(){
  checkpoint=null;
  $('#checkpoint').hidden=true;
  $('#deleteCheckpoint').disabled=true;
}
function checkpointMessage(text){
  $('#vaultResult').textContent=text;
  $('#vaultResult').hidden=false;
  run.feedbackTicks=121;
}
function deleteCheckpoint(){
  if(mode!=='play'||!checkpoint)return;
  clearCheckpoint();
  checkpointMessage('Checkpoint deleted');
  effect('tap');
}
function markCheckpoint(){
  if(mode!=='play'||run.room||run.readyTicks)return;
  // Keep course object identities for orbs and coins, but isolate mutable motion history.
  checkpoint={...run,routes:run.routes.slice(),checkpoints:run.checkpoints.slice()};
  const percent=100*run.x/(run.course.twin?.end??run.course.end);
  $('#checkpoint').style.left=percent+'%';
  $('#checkpoint').hidden=false;
  $('#deleteCheckpoint').disabled=false;
  checkpointMessage('Checkpoint saved · '+Math.floor(percent)+'%');
  effect('tap');
}
function restoreCheckpoint(){
  // Rewards already banked and spent lives must survive every rewind.
  const {levelPickups,levelBonus,visited,collected,bonus,godLife,shieldSpent}=run;
  return {...checkpoint,routes:checkpoint.routes.slice(),checkpoints:checkpoint.checkpoints.slice(),
    levelPickups,levelBonus,visited,collected,bonus,godLife,shieldSpent,shield:checkpoint.shield&&!shieldSpent,
    jumped:false,landed:false,protectionSource:null,invincibleTicks:0,popTicks:0,readyTicks:120};
}
function showLives(){
  const lives=1+Number(run.godLife);
  const label=$('#shieldState');
  const count=save.owned.includes(godId)?(lives===1?'1 life left':'2 lives'):'';
  label.hidden=!run.shield&&!count;
  label.textContent=[count,run.shield?'Shield':''].filter(Boolean).join(' · ');
}
function start(id=level,retry=false){
  if(!available(id))return;
  if(mode!=='dead'||!save.auto)effect('tap');
  release();closeModal();document.activeElement?.blur();
  const change=id!==level;
  const rewind=retry&&mode==='dead'&&checkpoint?.course===courses[id];
  if(!rewind)clearCheckpoint();
  level=save.level=id;save.worldSlots[courses[id].world]=courses[id].slot;save.attempts[level]++;persist();
  mode='play';selectMusic();
  run=rewind?restoreCheckpoint():freshRun(courses[level],undefined,save.owned.includes(godId),save.trailId===divineTrailId);
  trail=[];particles=[];accum=0;last=performance.now();lastSky=-1;
  recordEvent('level_start',{level_name:run.course.name,level_number:run.course.slot+1,world_number:run.course.world+1});
  $('#vaultResult').hidden=true;$('#vault').hidden=true;$('#lobby').hidden=true;$('#hud').hidden=false;world.classList.add('active');
  $('#doubleCoins').hidden=true;showLives();
  $('#runInfo').innerHTML=run.course.name+'<small>ATTEMPT '+save.attempts[level]+'</small>';
  const touch=matchMedia('(pointer:coarse)').matches;
  $('#flight').hidden=!run.course.flight;
  world.setAttribute('aria-label',run.course.flight?'Tap rapidly to fly over spikes and saws':'Jump over spikes and gaps and onto raised blocks. Yellow warnings mark rising spikes. Follow the arrows to dodge saws');
  if(run.course.world===2&&run.course.slot>=7)world.setAttribute('aria-label','Jump over rising spikes and stay low under dropping spikes');
  $('#hint').textContent=run.course.flight
    ?(touch?'Tap rapidly to fly · Don’t hold':'Click or press Space rapidly · Don’t hold')
    :(touch?'Tap to jump · Follow saw arrows':'Space or click to jump · Follow saw arrows');
  if(run.course.world===1)$('#hint').textContent=run.course.flight?'Tap in waves · Watch the rate':'Run onto white pads to launch';
  if(run.course.world===2)$('#hint').textContent=run.course.flight?'Fast bursts · Watch the rate':'White pads launch higher · Dodge spikes';
  if(run.course.flight&&!run.course.world){
    $('#hint').textContent='Match the tap rate · Dodge ceiling spikes';
    world.setAttribute('aria-label','Match the tap rate to fly between the saws and ceiling spikes');
  }else if(run.course.flight){
    $('#hint').textContent='Match the tap rate · Dodge ceiling spikes';
    world.setAttribute('aria-label','Match the tap rate to fly between saws and spikes dropping from the lowering ceiling');
  }
  if(run.course.orbs)world.setAttribute('aria-label',world.getAttribute('aria-label')+'. Jump at pink arrows and tap once at each orb.');
  if(run.course.sections)world.setAttribute('aria-label','Hold to rise in wave and jet modes. Tap to jump, activate pink orbs, or bounce in pulse mode. In Twin, one tap jumps both runners.');
  if(run.course.flight){
    run.flightHint=$('#hint').textContent;
    world.setAttribute('aria-label',world.getAttribute('aria-label')+'. At forks, tap to rise or ease off to descend. Fly into a passage.');
  }
  $('#hint').style.color='';$('#hint').hidden=false;
  if(rewind){
    checkpointMessage('Checkpoint · Get ready!');
    $('#doubleCoins').hidden=!run.double;
    $('#doubleCoins').textContent=pickupValue(2)+'× level coins';
    if(run.inTwin)world.setAttribute('aria-label','Twin mode. Tap to jump both runners together. Tap again at a pink orb to boost both.');
  }
  progress();
  if(change)resize();else render();
}
function progress(){
  const saveButton=$('#saveCheckpoint');
  const unavailable=mode!=='play'||!!run.readyTicks;
  if(saveButton.disabled!==unavailable)saveButton.disabled=unavailable;
  const pct=Math.min(100,Math.floor(run.x/(run.course.twin?.end??run.course.end)*100));
  if(run.room){
    if($('#vault').hidden){
      release();trail=[];particles=[];
      $('#hud').hidden=true;$('#vault').hidden=false;
      $('#vaultHint').textContent=matchMedia('(pointer:coarse)').matches?'Tap or drag to move':'Click to move · WASD or arrows';
    }
    const remaining=run.course.vaultSeconds/DT-run.room.ticks;
    const timer=$('#vaultTimer'),label=(Math.ceil(remaining/(.1/DT))/10).toFixed(1)+'s';
    if(timer.textContent!==label)timer.textContent=label;
    timer.classList.toggle('low',remaining<=3/DT);
    const count=run.collected.size,total=run.course.pickups.length;
    const tally=count+' / '+total+'   ·   '+pickupValue(count)+' at risk';
    if($('#vaultCount').textContent!==tally)$('#vaultCount').textContent=tally;
    if(remaining<=3/DT)$('#vaultHint').textContent='Save before time runs out!';
    else if(count===total)$('#vaultHint').textContent='All collected! Return to save.';
    return pct;
  }
  $('#fill').style.width=pct+'%';$('#pct').textContent=pct+'%';
  if(run.inTwin){
    $('#flight').hidden=true;
    $('#hint').hidden=false;
    $('#hint').textContent='Twin · Tap pink to boost both';
  }else if(run.course.sections){
    const s=emberSection(run),[name,color,how]=emberModes[s.mode];
    const ring=!run.visited&&run.x<run.course.ringX+s.speed*.12&&run.course.ringX-run.x<s.speed*run.course.revealTime;
    const next=run.course.sections[s.index+1];
    const approaching=next&&s.end-run.x<s.speed*.72;
    const hint=ring?'Tap at the gold ring to enter':approaching?
      'Next · '+emberModes[next.mode][0]+' · '+next.tempo.toFixed(2)+'×':s.mode==='D'?'Twin · Tap pink to boost both':name+' · '+how;
    if($('#hint').textContent!==hint){
      $('#hint').textContent=hint;
      $('#hint').style.color=ring?'#ffdf65':approaching?emberModes[next.mode][1]:color;
    }
  }else if(run.course.flight){
    const steering=forkAhead(run);
    const name=run.lane===2?'Middle':run.lane===1?'Sky':'Underground';
    const nearVault=steering&&!run.visited&&run.fork===run.course.world;
    const hint=nearVault?'Drop low · Tap at gold to enter':steering?'Fly into a gap · Tap to rise, release to drop':
      run.lane?name+' · Keep tapping to fly':run.flightHint;
    if($('#hint').textContent!==hint)$('#hint').textContent=hint;
    const amount=Math.ceil(run.charge);
    $('#charge').style.width=amount+'%';
    $('.battery').setAttribute('aria-valuenow',amount);
    $('#flight').classList.toggle('low',amount<30);
    $('#tapTarget').textContent=steering?'Steer':(amount<30?'LOW! ':'')+tapRate(run)+' taps/sec';
    $('#flightTime').textContent=Math.ceil((run.course.end-run.x)/run.course.speed)+'s';
    $('#tapCount').textContent=run.taps+' taps';
  }else if(!run.visited&&run.x<run.course.ringX+run.course.speed*.12&&run.course.ringX-run.x<run.course.speed*run.course.revealTime){
    $('#hint').hidden=false;
    $('#hint').textContent='Tap at the gold ring to enter';
  }else if(run.course.orbs?.some(o=>o.x-run.x<run.course.speed*1.1&&run.x-o.x<run.course.speed*.12)){
    $('#hint').hidden=false;
    const pair=run.course.orbs.some(o=>o.chained&&o.x-run.x<run.course.speed*(1.1+orbInterval)&&run.x-o.x<run.course.speed*.12);
    $('#hint').textContent=pair?'Jump · Tap each pink orb':'Jump at the arrows · Tap again at pink';
  }else if(run.visited||run.x>run.course.ringX||run.x/run.course.speed>3.3)$('#hint').hidden=true;
  return pct;
}
function closeModal(){
  dialogMode='';
  if(modal.open)modal.close();
  modal.className='';
}
function show(kind,content){
  dialogMode=kind;
  modal.innerHTML=content;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function title(text){return '<h2 id="modalTitle">'+letters(text)+'</h2>'}
function btn(text,id,major=false){return '<button class="'+(major?'primary':'secondary')+'" id="'+id+'">'+text+'</button>'}
function pause(){
  if(mode!=='play')return;
  release();mode='pause';adjustMusic();
  show('pause',title('Paused')+'<p>'+run.course.name+' · '+progress()+'%</p>'+btn('Resume','resume',true)+'<div class="row">'+btn('Restart','restart')+btn('Levels','levels')+'</div>'+audioControls());
  bindAudio();
  $('#resume').onclick=resume;$('#restart').onclick=()=>start();$('#levels').onclick=()=>lobby();
}
function resume(){
  closeModal();mode='play';adjustMusic();last=performance.now();accum=0;
}
function result(){
  const won=mode==='won',index=run.course.world;
  const advance=won&&run.course.flight;
  const target=!won||run.course.finale?level:advance?(index+1)*worldSize:level+1;
  const action=!won?(checkpoint?'Retry checkpoint':'Retry'):advance?'Next world':run.course.finale?'Play again':courses[target].finale?'Play finale':'Next level';
  const message=run.godEarned?'<div class="godPrize">GOD unlocked! Divine Flame earned.<br>+1 life with any character from your next run.</div>':
    run.guardianEarned?'<div class="guardianPrize">Void Guardian &amp; Void Flame unlocked!<br>2× coins from your next run</div>':
    run.unlockedNext?'<p>'+(courses[target].finale?'Finale':'Level '+(courses[target].slot+1))+' unlocked!</p>':'';
  const report=run.inTwin&&!won?'<p>Twin · Watch both rails and jump together.</p>':run.course.flight?'<p>'+run.taps+' taps · '+(won?'Flight cleared!':run.missedGate?'Missed the opening! Tap to rise or release to drop.':run.hitHazard?'Hit a '+run.hitHazard+'! Adjust your taps.':run.hitRail?'Hit the passage wall! Match the tap rate.':run.hitRoof?'Hit the ceiling! Tap a little slower.':'Tap faster to clear saws and spikes.')+'</p>':'';
  show('result',title(won?(run.course.finale?'Victory':'Complete'):'Crashed')+
    (won?'<div class="earned">'+rewardLabel(run.course,run.payout)+'</div><p>'+run.course.name+' · Balance '+save.coins+' coins</p>':
    '<p>'+run.course.name+' · '+progress()+'% &nbsp; / &nbsp; Best '+save.best[level]+'%</p>')+
    (run.levelBonus?'<p>'+run.levelPickups.size+'/3 level coins · +'+run.levelBonus+' saved</p>':'')+
    (run.bonus?'<div class="guardianPrize">'+icon('coin')+' +'+run.bonus+' secret coins saved</div>':'')+
    (won&&run.course.finale?'<p>Ember Circuit conquered'+(save.best.every(v=>v===100)?' · All 49 levels cleared!':'!')+'</p>':'')+
    report+message+btn(action,'retry',true)+
    '<div class="row">'+btn('Levels','levels')+btn('Shop','openStore')+'</div>');
  $('#retry').onclick=()=>start(target,!won);
  $('#levels').onclick=()=>lobby();$('#openStore').onclick=openShop;
}
function dismiss(){
  if(dialogMode==='reset'){settings();$('#resetProgress').focus()}
  else if(dialogMode==='pause')resume();
  else if(dialogMode==='store'&&returnMode==='result'){modal.className='';result()}
  else if(dialogMode==='result')lobby();
  else{closeModal();returnFocus?.focus({preventScroll:true})}
}
modal.oncancel=e=>{e.preventDefault();dismiss()};
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}};
function settings(){
  returnFocus=$('#settings');
  show('settings',title('Settings')+audioControls()+'<label class="option">Instant retry<input type="checkbox" id="auto"></label><label class="option">Reduced effects<input type="checkbox" id="reduced"></label>'+
    btn('Reset level progress','resetProgress')+btn('Done','done',true));
  bindAudio();
  for(const k of ['auto','reduced']){const el=$('#'+k);el.checked=save[k];el.onchange=()=>{save[k]=el.checked;persist()}}
  $('#done').onclick=dismiss;
  $('#resetProgress').onclick=confirmProgressReset;
}
function confirmProgressReset(){
  show('reset',title('Reset levels')+
    '<p>This clears best scores and attempts in all four worlds. Each world starts again at Level 1.</p>'+
    '<p>You keep your coins, characters, trails and settings. This cannot be undone.</p>'+
    btn('Cancel','cancelReset',true)+btn('Reset all levels','confirmReset'));
  $('#cancelReset').onclick=dismiss;
  $('#cancelReset').focus();
  $('#confirmReset').onclick=()=>{
    // Keep the completion rewards even when the next page load sees zero clears.
    if(save.owned.includes(guardianId))save.keptGuardian=true;
    save.best.fill(0);
    save.attempts.fill(0);
    save.worldSlots.fill(0);
    lobby(0);
    $('#play').focus();
  };
}
let trailShop=false,swatches=[];
function openShop(){
  recordEvent('shop_open');
  trailShop=false;
  effect('tap');
  returnMode=dialogMode;returnFocus=$('#shop');
  modal.className='store';
  show('store','<div class="storeHead">'+title('Shop')+'<div class="wallet"></div><button class="navBtn close square" id="close" aria-label="Close shop">'+icon('cross')+'</button></div><div class="shopTabs"><button id="characters">Characters</button><button id="trails">Trails</button></div><div class="grid"></div><p id="storeNote" role="status">Finish levels to earn coins. Select a character to buy or equip.</p>');
  $('#close').onclick=dismiss;
  for(const tab of ['characters','trails'])$('#'+tab).onclick=()=>{
    trailShop=tab==='trails';effect('tap');populate();
  };
  populate();
}
function populate(){
  wallet();$('.grid').replaceChildren();
  swatches=[];
  const catalog=trailShop?trails:cast;
  const inventory=trailShop?save.ownedTrails:save.owned;
  const slot=trailShop?'trailId':'selected';
  $('#characters').setAttribute('aria-pressed',!trailShop);
  $('#trails').setAttribute('aria-pressed',trailShop);
  $('#storeNote').textContent=trailShop?(save.owned.includes(godId)?'Divine Flame raises each buff’s chance from 10% to 30%.':save.owned.includes(guardianId)?'Clear all 4 worlds for GOD and Divine Flame.':'Clear 36 levels for Void Flame. Unlock GOD for Divine Flame.'):'';
  $('.grid').classList.toggle('characters',!trailShop);
  catalog.forEach(([name,price],i)=>{
    const owned=inventory.includes(i),active=i===save[slot];
    const b=document.createElement('button');
    b.className='item'+(owned?' owned':'')+(active?' selected':'');
    b.innerHTML='<canvas width="144" height="144"></canvas>'+name+'<span>'+(active?icon('check')+'Equipped':owned?'Equip':icon('coin')+price)+'</span>';
    b.setAttribute('aria-label',name+' '+(active?'equipped':owned?'equip':'buy for '+price+' coins'));
    if(!trailShop&&(i===guardianId||i===godId)){
      const god=i===godId,required=god?worlds.length:guardianLevels;
      const cleared=god?completedWorlds():totalClears();
      const status=owned?(active?'Equipped':'Equip'):cleared+' / '+required;
      const detail=god?(owned?'+1 life active':'Clear all 4 worlds'):(owned?'2× coins active':'Clear 36 levels for 2× coins');
      b.classList.add(god?'god':'guardian');
      b.disabled=!owned;
      b.innerHTML='<canvas width="180" height="180"></canvas><strong>'+name+'<small>'+detail+'</small></strong><span>'+
        (owned?(active?icon('check'):''):icon('lock'))+status+'</span>';
      b.setAttribute('aria-label',name+' '+(owned?status:'locked, '+cleared+' of '+required+(god?' worlds cleared':' levels cleared')));
      sprite(b.firstChild.getContext('2d'),i,90,100,god?104:112);
    }else if(!trailShop&&i===voidKingId){
      b.classList.add('voidKing');
      b.firstChild.width=b.firstChild.height=180;
      b.childNodes[1].replaceWith(Object.assign(document.createElement('strong'),{textContent:name}));
      sprite(b.firstChild.getContext('2d'),i,90,100,112);
    }else if(trailShop){
      if(i===voidTrailId||i===divineTrailId){
        const divine=i===divineTrailId;
        b.classList.add(divine?'divineTrail':'voidTrail');
        b.disabled=!owned;
        if(!owned){
          b.querySelector('span').innerHTML=icon('lock')+'Locked';
          b.setAttribute('aria-label',name+' locked. Unlock '+(divine?'GOD':'Void Guardian')+' to earn it.');
        }
      }
      b.firstChild.width=280;b.firstChild.className='swatch';
      swatches.push(b.firstChild.getContext('2d'));
    }else sprite(b.firstChild.getContext('2d'),i,72,80,108);
    b.onclick=()=>{
      if(!owned){
        if(price===null)return;
        if(save.coins<price){
          $('#storeNote').textContent='Earn '+(price-save.coins)+' more coins to unlock '+name+'.';return;
        }
        save.coins-=price;inventory.push(i);
        recordEvent('spend_virtual_currency',{virtual_currency_name:'coin',value:price,item_name:name,item_type:trailShop?'trail':'character'});
      }
      effect(owned?'tap':'reward');
      save[slot]=i;persist();populate();if(mode==='lobby')render();$('.grid').children[i].focus({preventScroll:true});
      $('#storeNote').textContent=trailShop&&i===divineTrailId
        ?'Divine Flame equipped! 30% chance for each buff.'
        :name+(owned?' equipped!':' unlocked and equipped!');
    };
    $('.grid').append(b);
  });
  animateSwatches();
}
function animateSwatches(){
  swatches.forEach((c,i)=>{
    c.clearRect(0,0,280,144);
    paintTrail(c,i,save.reduced?0:t,220,68,66);
    sprite(c,save.selected,222,68,66,-.12);
  });
}
function burst(x,y,n,colors,power=1){
  if(save.reduced)return;
  for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*450*power,vy:(Math.random()-.75)*480*power,
     life:.28+Math.random()*.42,s:3+Math.random()*8,color:colors[i%colors.length]});
}
function pickupValue(count){
  return count*(save.owned.includes(guardianId)?2:1);
}
// Only a safe exit commits the vault haul to the wallet and analytics.
function bankVault(){
  const value=pickupValue(run.collected.size);
  if(!value||run.bonus)return;
  run.bonus=value;save.coins+=value;persist();wallet();
  recordEvent('earn_virtual_currency',{virtual_currency_name:'coin',value,level_name:run.course.name,source:'secret'});
}
function update(){
  if(mode==='play'){
    const before=run.collected.size,inVault=!!run.room,levelBefore=run.levelPickups.size;
    const oldSection=run.section,oldOrb=run.orb,wasTwin=run.inTwin;
    const hadDouble=run.double,hadShield=run.shield,hadGodLife=run.godLife;
    step(run,held);
    if(run.orb&&run.orb!==oldOrb){
      effect('tap');burst(run.x,run.y+22,20,['#ff7dff','white'],.4);
      const s=run.inTwin||run.course.sections?emberSection(run):null;
      if(s?.mode==='D')burst(run.x,s.height-run.y-22,20,['#ff7dff','white'],.4);
    }
    if(run.section!==oldSection||run.inTwin!==wasTwin){
      if(run.inTwin){
        release();
        world.setAttribute('aria-label','Twin mode. Tap to jump both runners together. Tap again at a pink orb to boost both.');
      }
      trail=[];effect('tap');
      burst(run.x,run.y+22,24,[emberModes[emberSection(run).mode][1],'white'],.75);
    }
    if(!hadDouble&&run.double){
      $('#doubleCoins').hidden=false;
      $('#doubleCoins').textContent=pickupValue(2)+'× level coins';
      effect('tap');burst(run.x,run.y+22,20,['#ffce32','#fff9c4'],.65);
    }
    const godRevive=hadGodLife&&!run.godLife;
    if(hadShield!==run.shield||godRevive){
      showLives();
      if(godRevive){
        release();trail=[];particles=[];
        $('#vaultResult').textContent='GOD revive · Get ready!';
        $('#vaultResult').hidden=false;
        run.feedbackTicks=run.readyTicks+1;
      }
      effect('tap');burst(run.x,run.y+22,22,godRevive?['#ffcf38','#fff6bc','white']:['#69ffff','#258aff','white'],.7);
    }
    if(run.levelPickups.size>levelBefore){
      const value=pickupValue(run.levelPickups.size-levelBefore)*(run.double?2:1);
      run.levelBonus+=value;save.coins+=value;persist();wallet();
      recordEvent('earn_virtual_currency',{virtual_currency_name:'coin',value,level_name:run.course.name,source:'level_pickup'});
      effect('tap');burst(run.x,run.y+22,15,['#ffcc2a','#fff7a6'],.55);
    }
    if(inVault&&!run.room){
      release();
      $('#vault').hidden=true;$('#hud').hidden=false;
      const lost=pickupValue(before);
      $('#vaultResult').textContent=run.vaultExit+(lost?' · '+lost+(lost===1?' coin lost':' coins lost'):'');
      $('#vaultResult').hidden=false;
      run.feedbackTicks=Math.round(1.25/DT);
      effect('crash');
      return;
    }
    if(run.feedbackTicks&&!--run.feedbackTicks)$('#vaultResult').hidden=true;
    if(run.collected.size>before)effect('tap');
    if(run.room)return;
    if(run.jumped&&run.status==='running')effect('jump');
    if(!save.reduced){
      if(run.jumped||run.landed)burst(run.x,run.y,8,[cast[save.selected][2],'white'],.36);
      if(!trail.length||run.x-trail[trail.length-1].x>7)trail.push({x:run.x,y:run.y,a:run.angle});
      if(trail.length>(run.course.sections?30:save.trailId?19:10))trail.shift();
    }
    if(run.status!=='running'){
      release();mode=run.status;adjustMusic();
      effect(mode==='won'?'reward':'crash');
      const percent=Math.min(mode==='won'?100:99,progress());
      recordEvent('level_end',{level_name:run.course.name,level_number:run.course.slot+1,world_number:run.course.world+1,success:mode==='won'?1:0,progress_percent:percent});
      const firstClear=save.best[level]!==100;
      save.best[level]=Math.max(save.best[level],percent);
      if(mode==='won'){
        clearCheckpoint();
        // Stack the pickup with an already-owned Guardian before checking unlocks.
        run.payout=levelReward(run.course)*(run.double?2:1);
        run.guardianEarned=firstClear&&syncGuardian();
        run.godEarned=firstClear&&unlockGod();
        run.unlockedNext=firstClear&&run.course.slot+1<worldCount(run.course.world);
        recordEvent('earn_virtual_currency',{virtual_currency_name:'coin',value:run.payout,level_name:run.course.name});
        save.coins+=run.payout;wallet();burst(run.x,run.y+50,80,['#ffdf47','#4ffff1','#ff5eb0','white'],1.7);
      }else burst(run.x,run.y+22,42,[cast[save.selected][2],'white',cast[save.selected][3]]);
      persist();retryTime=.4;
    }
  }else if((mode==='dead'||mode==='won')&&!modal.open){
    retryTime-=DT;
    if(retryTime<=0){
      if(mode==='dead'&&save.auto)start(level,true);else result();
    }
  }
  if(mode==='pause')return;
  for(const p of particles){
    p.x+=p.vx*DT;p.y-=p.vy*DT;p.vy+=870*DT;p.life-=DT;
  }
  particles=particles.filter(p=>p.life>0);
}
function preview(c){
  const s=Math.min(H*.094,W*.119),x=.282*W,y=ground-s*((courses[level].flight?1.9:1.26)+.084*Math.sin(save.reduced?0:t*2.9));
  const col=cast[save.selected][2],tick=save.reduced?0:t;
  // The idle character hovers in the arc of a jump.
  c.save();
  glow(c,x,y,1.45*s,col+'42');
  if(save.trailId)paintTrail(c,save.trailId,tick,x,y,s);
  else{
  c.translate(x,y);c.rotate(-.205);
  for(let i=3;i>0;i--){
    c.globalAlpha=.18/i;rect(c,-s*(.46+i*.29),-s*.394,s*.79,s*.79,col);
  }
  const rng=randomSource(92);
  for(let j=0;j<27;j++){
    const a=(rng()+tick*.51)%1,b=(rng()-.45)*s*1.05;
    c.globalAlpha=(1-a)*.95;
    let sz=s*(.04+rng()*.085);
    rect(c,-s*(.35+a*1.8),b,sz*(j%5===1?3:1),sz,j%4?col:'#ffffff');
  }
  }
  c.restore();
  if(courses[level].flight){
    thruster(c,x,y,s,.85);
    sprite(c,save.selected,x,y,s,-.1);
    for(let a=0;a<W;a+=s*.56)spike(c,a,ground,s*.56,s*.57);
    floorStrip(c,0,ground,W,H-ground,Math.round(s*.93));
    return;
  }
  sprite(c,save.selected,x,y,s,-.20+Math.sin(tick*2.9)*.049);
  if(courses[level].sections){
    const unit=Math.min(s/52,W/625);
    c.save();c.translate(W*.49,ground);c.scale(unit,unit);
    for(let j=0;j<3;j++)spike(c,38*j,0,38,46);
    emberOrb(c,56,-128);emberPortal(c,230,-173,courses[level].sections[1]);
    c.restore();floorStrip(c,0,ground,W,H-ground,Math.round(s*.93));return;
  }
  if(courses[level].world===1){
    c.save();c.translate(W*.44,ground);c.scale(s/44,s/44);launchPad(c,0);c.restore();
  }
  if(courses[level].world===2){
    const unit=Math.min(s/60,W*.00138);
    c.save();c.translate(W*.405,ground);c.scale(unit,unit);ceiling(c,0,128,72);c.restore();
    floorStrip(c,0,ground,W,H-ground,Math.round(s*.93));
    return;
  }
  const count=level<3?2:3,sp=s*(count===2?.68:.62);
  for(let i=0;i<count;i++)spike(c,W*.542+i*sp-(count===3?sp*.5:0),ground,sp,sp*1.04);
  const bw=Math.round(s*.93);
  floorStrip(c,W*.79,ground-bw,bw*2,bw,bw,0,true);
  floorStrip(c,W*.79+bw*2,ground-bw*2,W*.22,bw*2,bw,0,true);
  floorStrip(c,0,ground,W,H-ground,bw);
}
function drawRunner(c){
  if(run.course.sections&&emberSection(run).mode==='W')drawWaveTrail(c,run);
  else if(save.trailId)paintTrail(c,save.trailId,t,0,-run.y-SIZE/2,SIZE,trail);
  else for(let i=0;i<trail.length;i++){
    const r=trail[i];c.save();c.globalAlpha=.21*i/trail.length;
    c.translate(r.x-run.x,-r.y-SIZE/2);c.rotate(r.a);rect(c,-20,-20,40,40,cast[save.selected][2]);c.restore();
  }
  if(run.course.flight&&!run.inTwin)thruster(c,0,-run.y-SIZE/2,SIZE,run.boost/.13);
  // Both twins pulse on the same gameplay clock. Reduced effects keeps a steady glow.
  const protectedNow=run.invincibleTicks>0&&!run.readyTicks;
  if(protectedNow){
    c.save();
    const pulse=save.reduced?1:.5+.5*Math.cos(run.invincibleTicks*DT*4*Math.PI);
    c.globalAlpha=.35+.65*pulse;
    const gold=run.protectionSource==='god';
    const y=-run.y-SIZE/2;
    glow(c,0,y,54+14*pulse,gold?'#ffbf14ff':'#8cffffef');
    if(gold){
      glow(c,0,y,34+10*pulse,'#ffffffee');
      for(const side of [-1,1])star(c,side*29,y-side*14,3+2*pulse,'#fff');
    }
    c.shadowColor=gold?'#ffdf65':'#baffff';
    c.shadowBlur=6+8*pulse;
  }
  if(run.course.sections||run.inTwin)emberSprite(c,run);
  else{
    if(run.orbFlash)glow(c,0,-run.y-SIZE/2,70,'#ff56eeaa');
    sprite(c,save.selected,0,-run.y-SIZE/2,SIZE,run.angle);
  }
  if(protectedNow)c.restore();
  if(run.shield)shieldBubble(c,0,-run.y-SIZE/2,36);
  else if(run.popTicks&&!save.reduced){
    const fade=run.popTicks*DT/.25;
    c.save();c.globalAlpha=fade;
    c.strokeStyle='#97fbff';c.lineWidth=3*fade;
    for(let i=0;i<10;i++){
      const angle=i*Math.PI/5+(1-fade)*.4;
      c.beginPath();c.arc(0,-run.y-SIZE/2,36+(1-fade)*(i%2?42:28),angle,angle+.46*fade);c.stroke();
    }
    c.restore();
  }
}
function track(c){
  const twin=run.inTwin||(run.course.sections&&emberSection(run).mode==='D');
  const zoom=twin?Math.min((ground-H*.18)/emberSection(run).height,W/770):scale;
  c.save();c.translate(px,ground);c.scale(zoom,zoom);
  const left=-px/zoom-2,right=(W-px)/zoom+2,depth=(H-ground)/zoom+1;
  if(run.course.sections||run.inTwin)drawEmber(c,run,left,right,depth,zoom);
  else drawCourse(c,left,right,depth);
  if(!run.inTwin)drawDrops(c,left,right);
  for(const coin of run.course.levelCoins){
    const x=coin.x-run.x;
    if(x>left-34&&x<right+34&&!run.levelPickups.has(coin))drawCoin(c,x,-coin.y);
  }
  const {double,shield}=run.course.powers;
  if(run.spawnDouble&&!run.double&&double.x-run.x<right+45&&double.x-run.x>left-45)drawPower(c,double,false);
  if(run.spawnShield&&!run.shield&&!run.shieldSpent&&shield.x-run.x<right+45&&shield.x-run.x>left-45)drawPower(c,shield,true);
  if(mode!=='dead'){
    drawRunner(c);
    if(twin){
      // Mirror the whole player, including the equipped trail and shared shield.
      c.save();c.translate(0,-emberSection(run).height);c.scale(1,-1);
      drawRunner(c);
      c.restore();
    }
  }
  for(let p of particles){c.globalAlpha=Math.min(1,p.life*4);rect(c,p.x-run.x,-p.y,p.s,p.s,p.color)}
  c.restore();
}
function drawCourse(c,left,right,depth){
  if(!run.course.flight&&!run.visited)secretRing(c,run,run.course.ringX-run.x,-run.course.ringY);
  let start=left;
  for(const o of run.course.obstacles){
    const x=sawX(run.course,o,run.x)-run.x;
    if(o.type==='pad'&&o.padX-run.x<right+30&&o.padX-run.x>left-30)launchPad(c,o.padX-run.x);
    if(x+o.w<left||x>right)continue;
    if(o.type==='popSpike'){
      const height=popHeight(run,o);
      if(!o.hidden||height>0)popSpike(c,x,o,height);
      continue;
    }
    if(o.type==='saw'){hoverSaw(c,x,o,sawHeight(run,o));continue}
    if(o.type==='ceiling'){ceiling(c,x,o.w,o.h);continue}
    if(o.type==='gap'){
      if(x>start)floorStrip(c,start,0,x-start,depth,60,start+run.x);
      start=x+o.w;
      rect(c,x-4,0,4,depth,'#cb47c3');rect(c,start,0,4,depth,'#cb47c3');
      for(let k=0;k<o.w-18;k+=18)spike(c,x+k,110,18,30);
    }else if(o.type==='block')floorStrip(c,x,-o.h,o.w,o.h,o.h,0,true);
    else for(let k=0;k<o.n;k++)spike(c,x+k*38,0,38,40);
  }
  if(right>start)floorStrip(c,start,0,right-start,depth,60,start+run.x);
  if(run.course.flight){
    const first=Math.floor((run.x+left)/40)*40;
    for(let a=first;a<Math.min(run.course.end,run.x+right);a+=40){
      const time=(a+20)/run.course.speed;
      if(forks.some(start=>(time>=start-approachTime-.08&&time<start+.1)||Math.abs(time-start-passageLength)<.54))continue;
      spike(c,a-run.x,0,40,42);
    }
  }
  for(let i=0;i<run.course.sawSpikes.length;i++){
    const s=run.course.sawSpikes[i],x=s.x-run.x;
    if(x+s.w/2<left)continue;
    if(x-s.w/2>right)break;
    spike(c,x-s.w/2,0,s.w,s.h);
  }
  if(run.course.orbs){
    c.save();c.translate(-run.x,0);
    for(const orb of run.course.orbs){
      if(orb.wall-run.x>left-100&&orb.x-run.x<right+run.course.speed*(orb.chained?orbInterval:.36)+40)
        emberObstacle(c,run.course,orb,run.x);
    }
    c.restore();
  }
  const finish=run.course.end-run.x;
  if(run.course.twin&&finish<right+90)emberPortal(c,finish,-emberHeight/2,run.course.twin);
  else if(finish<right){
    glow(c,finish,-80,160,'#45ffd690');
    rect(c,finish-4,-208,8,208,'#60ffdb');
    for(let i=0;i<6;i++)for(let j=0;j<4;j++)rect(c,finish+i*13,-208+j*13,13,13,(i+j)%2?'#1a1647':'white');
  }
  if(run.course.flight)drawPassages(c,run,left,right);
  if(run.course.flight)drawFlightCeiling(c,run,left,right);
}
function drawDrops(c,left,right){
  for(const o of run.course.drops){
    const x=o.x-run.x;
    if(x>right)break;
    if(x+o.w<left)continue;
    const height=popHeight(run,o);
    if(o.hidden&&!height)continue;
    c.save();
    c.translate(x,-o.roof);
    c.scale(1,-1);
    if(!run.course.flight){
      rect(c,-14,-31,o.w+28,31,'#190e3b');
      rect(c,-10,-27,o.w+20,15,'#613875');
      rect(c,-14,-5,o.w+28,5,'#ff559a');
    }
    popSpike(c,0,o,height);
    c.restore();
  }
}
function render(){
  const travel=mode==='lobby'||save.reduced?0:run.x*scale;
  if(travel!==lastSky){drawSky(skyCtx,W,H,travel);lastSky=travel}
  ctx.clearRect(0,0,W,H);
  if(mode==='lobby')preview(ctx);else if(run.room)drawVault(ctx,run);else track(ctx);
}
function frame(now){
  const elapsed=Math.max(0,Math.min(.09,(now-last)/1000));last=now;t+=elapsed;
  if(dialogMode==='store'&&trailShop&&!save.reduced)animateSwatches();
  if(!modal.open && !(mode==='lobby'&&save.reduced)){
    if(mode!=='lobby'){
      accum+=elapsed;
      while(accum>=DT){accum-=DT;update()}
      progress();
    }
    render();
  }
  requestAnimationFrame(frame);
}
function jump(){
  if(mode!=='play')return;
  if(run.room||run.readyTicks)return;
  press(run);
  if(run.course.sections&&emberSection(run).mode==='U'){
    effect('tap');burst(run.x,run.y+22,10,['#ff7dff','white'],.4);
  }
  if(run.room){release();return}
  if(run.course.flight&&!run.inTwin){
    effect('tap');
    burst(run.x-16,run.y+8,5,['#ffbd36','#ff6730','#ffface'],.4);
  }else held=true;
}
const directions={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
const moving=new Set();
function steerRoom(){
  const room=run.room;
  room.dx=room.dy=0;
  for(const code of moving){room.dx+=directions[code][0];room.dy+=directions[code][1]}
}
function release(){
  held=false;pointer=null;moving.clear();
  if(run?.room){run.room.target=null;steerRoom()}
}
function aimRoom(e){
  const {x,y,s}=vaultView();
  run.room.target={x:Math.max(42,Math.min(vaultWidth-42,(e.clientX-x)/s)),y:Math.max(42,Math.min(vaultHeight-42,(e.clientY-y)/s))};
}
$('#vaultTitle').innerHTML=letters('Secret Vault','#ffdf65');
$('#leaveVault').onclick=()=>{
  if(mode!=='play'||!run.room)return;
  release();leaveVault(run);bankVault();accum=0;last=performance.now();
  $('#vaultResult').hidden=true;$('#vault').hidden=true;$('#hud').hidden=false;
  effect('tap');progress();render();
};
world.addEventListener('pointermove',e=>{
  if(run?.room&&pointer===e.pointerId)aimRoom(e);
});
world.addEventListener('pointerdown',e=>{
  if(e.button!==0||mode!=='play')return;
  e.preventDefault();
  if(run.room){pointer=e.pointerId;world.setPointerCapture(pointer);aimRoom(e);return}
  if(run.course.flight&&!run.inTwin){jump();return}
  if(pointer!==null)return;
  pointer=e.pointerId;world.setPointerCapture(pointer);jump();
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(name,e=>{if(e.pointerId===pointer){pointer=null;held=false}});
const jumpKeys=['Space','ArrowUp','KeyW'];
window.addEventListener('keydown',e=>{
  if(modal.open){
    if(e.code==='Space'&&dialogMode==='result'&&!e.repeat){e.preventDefault();$('#retry').click()}
    else if(e.code==='KeyP'&&mode==='pause'&&!e.repeat)resume();
    return;
  }
  if(mode==='play'&&run.room){
    if(directions[e.code]){
      e.preventDefault();moving.add(e.code);run.room.target=null;steerRoom();return;
    }
    if(e.code==='Enter'){e.preventDefault();if(!e.repeat)$('#leaveVault').click();return}
    if(e.code==='KeyR')return;
  }
  if(e.repeat){if(jumpKeys.includes(e.code))e.preventDefault();return}
  if(mode==='lobby'){
    if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();browse(e.code==='ArrowRight'?1:-1)}
    if((e.code==='Space'||e.code==='Enter')&&!e.target.closest('button')){e.preventDefault();start()}
  }else if(mode==='play'){
    if(jumpKeys.includes(e.code)){e.preventDefault();jump()}
    else if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause()}
    else if((e.code==='Digit1'||e.code==='Numpad1'||e.key==='1')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      e.preventDefault();markCheckpoint();
    }else if((e.code==='Digit2'||e.code==='Numpad2'||e.key==='2')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      e.preventDefault();deleteCheckpoint();
    }else if(e.code==='KeyR')start();
  }
});
window.addEventListener('keyup',e=>{if(moving.delete(e.code))steerRoom();if(jumpKeys.includes(e.code))held=false});
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('resize',resize);
$('#play').onclick=()=>start();$('#prev').onclick=()=>browse(-1);$('#next').onclick=()=>browse(1);
$('#saveCheckpoint').onclick=markCheckpoint;
$('#deleteCheckpoint').onclick=deleteCheckpoint;
$('#pause').onclick=pause;$('#shop').onclick=openShop;$('#settings').onclick=settings;
// Queue the saved level's loop on entry. The input listeners resume blocked audio.
if(musicLevel())enableAudio();
lobby();requestAnimationFrame(frame);
