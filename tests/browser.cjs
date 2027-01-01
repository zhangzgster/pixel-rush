// Requires Playwright and Chrome. Run after building the standalone page.
const {control}=require('./ember');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('path').resolve('index.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(3200);
   const snap=async n=>{if(process.env.PREVIEW)await p.screenshot({path:'/tmp/pixel-'+n+'.png'})};
   const getSave=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pixel-rush-save-1')));
   const click=s=>p.locator(s).click();
   const checkStore=async()=>{
     const size=await p.evaluate(()=>[modal.clientHeight,modal.scrollHeight,modal.clientWidth,modal.scrollWidth]);
     console.log('Shop dimensions',size);
     assert.equal(size[0],size[1]);assert.equal(size[2],size[3]);
   };
   const finish=async id=>{
     // Drive keyboard input on the fixed simulation clock. No state edits.
     const result=await p.evaluate(()=>{
       const {modal,run,save,update,render}=window.gameTest;
       if(run.course.sections){
         let holding=false;
         const key=type=>window.dispatchEvent(new KeyboardEvent(type,{code:'KeyW'}));
         for(let i=0;i<36000&&!modal.open;i++){
           if(run.course.sections[run.section].mode==='D'&&run.sectionTick%120===0)render();
           if(run.sectionTick%6===0||'RGD'.includes(run.course.sections[run.section].mode)){
             const action=window.gameTest.control(run);
             if(holding&&action!=='hold')key('keyup');
             if(action==='tap'||action==='hold'&&!holding)key('keydown');
             if(action==='tap')key('keyup');
             holding=action==='hold';
           }
           update();
         }
         if(holding)key('keyup');
         render();return [run.course.id,window.gameTest.mode,save.coins];
       }
       let j=0;
       for(let i=0;i<30000&&!modal.open;i++){
         if(run.inTwin){
           if(run.sectionTick%120===0)render();
           if(window.gameTest.control(run)==='tap')for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'Space'}));
           update();continue;
         }
         if(run.course.flight&&i%120===0)render();
         for(const orb of run.course.orbs||[]){
           const until=(orb.x-run.x)/run.course.speed;
           if(!orb.chained&&until<=.36&&until>.36-1/120||until<=0&&until>-1/120){
             render();
             for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'Space'}));
           }
         }
         const o=run.course.obstacles[j];
         if(run.course.flight?i%15===0:o&&run.x>o.x+o.w*.5-run.course.speed*(o.type==='block'?.51:.36)){
           if(!o||!['ceiling','pad'].includes(o.type)&&!o.passUnder)for(const key of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(key,{code:'Space'}));
           j++;
         }
         update();
       }
       render();return [run.course.id,window.gameTest.mode,save.coins];
     });
     console.log('Level',result);
     assert.deepEqual(result.slice(0,2),[id,'won']);
   };
   await p.addInitScript(()=>{
     // Exercise Safari's audio session selection on Chromium as well.
     Object.defineProperty(navigator,'audioSession',{value:{type:'auto'}});
     window.played=[];
     const start=AudioBufferSourceNode.prototype.start;
     AudioBufferSourceNode.prototype.start=function(...args){
       if(!this.loop)played.push(Math.round((args[2]??this.buffer.duration)*1000));
       return start.apply(this,args);
     };
   });
   // Some browser extensions create globals before the game loads.
   await p.addInitScript(()=>{
     Object.defineProperty(window,'t',{value:123,configurable:false});
     Object.defineProperty(window,'$',{value:'existing',configurable:false});
   });
   await p.goto(url);
   assert.equal(await p.title(),'Bloc City');
   assert.equal(await p.locator('.brand').getAttribute('aria-label'),'Bloc City');
   assert.deepEqual(await p.locator('.brand svg').evaluateAll(words=>words.map(word=>word.getAttribute('aria-label'))),['Bloc','City']);
   assert.equal(await p.locator('#dots button').count(),12);
   assert.equal(await p.evaluate(()=>window.t),123);
   await snap('home');
   await click('#worlds');
   assert.equal(await p.locator('.worldCard:enabled').count(),4);
   await snap('worlds-open');
   for(const w of [3,1,2,0]){
     await p.locator('.worldCard').nth(w).click();
     assert.equal(await p.locator('#dots button:enabled').count(),1);
     assert.ok(await p.locator('#dots button:first-child').isEnabled());
     assert.ok(await p.locator('#next').isDisabled());
     await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowLeft');
     assert.equal((await getSave()).level,w*12);
     if(w)await click('#worlds');
   }
   // Expose simulation internals only in the in-memory browser test fixture.
   const fixture=require('node:fs').readFileSync('index.html','utf8')
     .replace('random=Math.random,godLife=false','random=()=>window.buffRoll??(window.skipPowers?1:0),godLife=false')
     .replace('})();\n</script>',`
     window.gameTest={control: ${control.toString()},update,render,modal,save,sounds,enterVault,progress,start,
       sweepVault(){
         progress();
         for(const radius of [.49,1])for(let i=0;i<=32;i++){
           run.room.target=vaultPoint(radius,-.95+i*Math.PI/16);
           while(run.room?.target)update();
         }
         document.querySelector('#leaveVault').click();
       },
       get run(){return run},get mode(){return mode},
       get music(){return song},get mixer(){return mixer},get output(){return output}};
     })();
     </script>`);
   const testURL='https://zhangzgster.github.io/pixel-rush/';
   // Stub the SDK before serving our in-memory fixture. No test events go to Firebase.
   await p.route('https://www.gstatic.com/firebasejs/**',route=>route.fulfill({
     contentType:'text/javascript',body:`
       export const initializeApp=config=>config,isSupported=async()=>true;
       export function initializeAnalytics(app){window.events=[];return app}
       export function logEvent(app,name,params){window.events.push({name,...params})}
     `
   }));
   await p.route(testURL+'?progress=complete',route=>route.fulfill({contentType:'text/html',body:fixture}));
   await p.route(testURL,route=>route.fulfill({contentType:'text/html',body:fixture}));
   await p.route('**/music/*.mp3',route=>route.fulfill({
     path:require('path').join('music',require('path').basename(route.request().url())),contentType:'audio/mpeg'
   }));
   await p.goto(testURL);
   assert.equal(await p.evaluate(()=>navigator.audioSession.type),'playback');
   await p.waitForFunction(()=>window.gameTest.music?.source.loop && window.gameTest.mixer.currentTime>0);
   assert.equal(await p.evaluate(()=>window.gameTest.music.id),0);
   // Simulate upgrading a six-level save before visiting any new courses.
   await p.evaluate(()=>{
     const key='pixel-rush-save-1',old=JSON.parse(localStorage.getItem(key));
     old.attempts=[0,1,2,3,4,5];old.best=[0,10,20,30,40,50];
     localStorage.setItem(key,JSON.stringify(old));
   });
   await p.reload();
   assert.deepEqual((await getSave()).best,[0,10,20,30,40,50,...Array(43).fill(0)]);
   assert.equal((await getSave()).attempts[5],5);
   await click('#settings');
   await p.waitForFunction(()=>window.gameTest.mixer?.state==='running');
   await p.evaluate(async()=>{
     const {mixer,output,sounds}=window.gameTest;
     const buffers=await Promise.all(Object.values(sounds));
     if(buffers.length!==3||buffers.some(b=>!b||!b.length))throw Error('Missing game sounds');
     const meter=mixer.createAnalyser();
     meter.fftSize=8192;
     output.connect(meter);
     window.hasSignal=()=>{
       const samples=new Float32Array(meter.fftSize);
       meter.getFloatTimeDomainData(samples);
       return samples.some(value=>Math.abs(value)>.001);
     };
   });
   const backgrounds=new Set();
   const waitTrack=async id=>{
     await p.waitForFunction(id=>window.gameTest.music?.id===id&&window.gameTest.music.source.loop,id);
     const path=await p.evaluate(()=>performance.getEntriesByType('resource')
       .filter(r=>r.name.endsWith('.mp3')).at(-1)?.name);
     assert.equal(path,testURL+'music/'+String(id+1).padStart(2,'0')+'.mp3');
     backgrounds.add(await p.evaluate(()=>{
       const small=document.createElement('canvas');
       small.width=64;small.height=36;
       small.getContext('2d').drawImage(document.querySelector('#sky'),0,0,64,36);
       return small.toDataURL();
     }));
   };
   await waitTrack(0);
   await p.evaluate(()=>{
     const ctx=window.gameTest.mixer,meter=ctx.createAnalyser();
     window.gameTest.music.gain.connect(meter);
     window.musicPeak=()=>{
       const data=new Float32Array(meter.fftSize);
       meter.getFloatTimeDomainData(data);
       return data.reduce((m,s)=>Math.max(m,Math.abs(s)),0);
     };
   });
   await p.waitForFunction(()=>musicPeak()>.001);
   await click('#musicMute');
   await p.waitForFunction(()=>musicPeak()<.0001);
   await click('#musicMute');
   await p.waitForFunction(()=>musicPeak()>.001);
   await snap('audio');
   await p.focus('#volume');await p.keyboard.press('ArrowLeft');
   await p.waitForFunction(()=>hasSignal());
   assert.equal((await getSave()).volume,70);
   await p.keyboard.press('m');await click('#done');await p.reload();
   assert.equal(await p.evaluate(()=>navigator.audioSession.type),'auto');
   assert.equal(await p.evaluate(()=>window.gameTest.music),null);
   await click('#settings');
   assert.equal(await p.innerText('#volumeText'),'Off');
   await click('#done');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowLeft');
   assert.deepEqual(await p.evaluate(()=>played),[]);
   await p.keyboard.press('m');
   assert.equal(await p.evaluate(()=>navigator.audioSession.type),'playback');
   await p.evaluate(async()=>{
     await window.gameTest.mixer.suspend();
     window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
   });
   await p.waitForFunction(()=>window.gameTest.mixer.state==='running');
   await p.waitForFunction(()=>played.includes(82));
   assert.equal((await getSave()).volume,70);
   await click('#shop');await snap('shop2');await checkStore();
   await click('#trails');await checkStore();await snap('trails');
   await click('.item:nth-child(2)');
   assert.match(await p.innerText('#storeNote'),/30 more/);
   await click('#characters');await click('.item:nth-child(2)');
   assert.match(await p.innerText('#storeNote'),/50 more/);
   await click('#close');await click('#play');await click('#pause');
   await snap('pauseAudio');
   await p.keyboard.press('Escape');await p.waitForFunction(()=>window.gameTest.mode==='play');
   await p.keyboard.press('Space');await p.keyboard.up('Space');
   await p.waitForFunction(()=>window.gameTest.run.y>10);
   await p.waitForSelector('#retry');
   assert.deepEqual(await p.evaluate(()=>played.slice(-2)),[304,270]);
   assert.equal((await getSave()).coins,0);
   await p.evaluate(()=>window.skipPowers=true);
   await click('#retry');await finish(0);await snap('win');
   assert.equal(await p.textContent('.earned'),'+30');
   await p.evaluate(()=>window.skipPowers=false);
   assert.equal(await p.evaluate(()=>played.at(-1)),633);
   assert.equal((await getSave()).coins,33);
   await click('#openStore');await click('.item:nth-child(2)');
   assert.match(await p.innerText('#storeNote'),/17 more/);
   await click('#close');await click('#levels');
   assert.equal(await p.locator('#dots button:enabled').count(),2);
   await click('#prev');await waitTrack(1);await click('#next');await waitTrack(0);
   await click('#play');await finish(0);
   assert.equal(await p.textContent('.earned'),'+602×');
   await click('#openStore');await click('.item:nth-child(2)');
   assert.equal(await p.evaluate(()=>played.at(-1)),633);
   assert.equal((await getSave()).selected,1);assert.equal((await getSave()).coins,49);
   const logged=await p.evaluate(()=>window.events);
   assert.equal(logged.filter(e=>e.name==='level_start').length,3);
   assert.deepEqual(logged.filter(e=>e.name==='level_end').map(e=>e.success),[0,1,1]);
   assert.deepEqual(logged.filter(e=>e.name==='earn_virtual_currency').map(e=>e.value),[1,1,1,30,2,2,2,60]);
   assert.deepEqual(logged.filter(e=>e.name==='spend_virtual_currency').map(e=>e.value),[50]);
   assert.equal(logged.filter(e=>e.name==='shop_open').length,3);
   await click('#close');await p.reload();await click('#shop');
   assert.equal(await p.locator('.selected').getAttribute('aria-label'),'Mochi equipped');
   await click('.item:first-child');await click('.item:nth-child(2)');
   assert.equal((await getSave()).coins,49);await click('#close');
   await click('#play');await finish(0);
   for(let i=1;i<6;i++){await click('#retry');await finish(i)}
   assert.equal((await getSave()).coins,805);
   for(let i=6;i<11;i++){await click('#retry');await finish(i)}
   assert.equal((await getSave()).coins,2295);
   await click('#levels');
   for(let i=1;i<=12;i++){
     await click('#next');await waitTrack((10+i)%12);
   }
   for(let i=7;i<=12;i++){
     await click('#dots button:nth-child('+i+')');
     assert.equal(await p.innerText('#number'),'WORLD 1 · LEVEL '+String(i).padStart(2,'0'));
     await snap('level'+i);
   }
   await click('#play');
   await p.mouse.click(480,500);
   await p.keyboard.down('Space');
   await p.keyboard.down('Space');
   assert.equal(await p.innerText('#flightTime'),'36s');
   assert.equal(await p.innerText('#tapTarget'),'4 taps/sec');
   await snap('flight');
   await p.evaluate(()=>{
     const g=window.gameTest;
     for(let i=0;i<600&&!g.modal.open;i++)g.update();
   });
   await p.keyboard.up('Space');
   assert.equal(await p.evaluate(()=>window.gameTest.run.taps),2);
   assert.equal((await getSave()).coins,2295);
   await click('#retry');await finish(11);
   assert.equal((await getSave()).coins,2801);
   assert.equal((await getSave()).best[11],100);
   assert.equal(await p.innerText('#flightTime'),'0s');
   assert.equal(await p.innerText('#tapTarget'),'8 taps/sec');
   await snap('flightwin');
   await click('#levels');await snap('final');
   await p.setViewportSize({width:360,height:780});
   await p.waitForFunction(()=>innerWidth===360);
   await p.waitForTimeout(150);
   await snap('mobile12');
   await click('#play');await snap('mobileflight');
   await click('#pause');await click('#levels');
   await p.setViewportSize({width:390,height:844});await click('#next');await snap('mob2');
   await click('#shop');await snap('shop3');await checkStore();await click('#close');
   await click('#next');await click('#next');await snap('ice');await click('#play');await p.waitForTimeout(340);await snap('iceplay');
   await p.mouse.down();await p.waitForFunction(()=>window.gameTest.run.y>20);await p.mouse.up();
   await click('#pause');await click('#levels');
   await p.setViewportSize({width:844,height:390});await p.waitForTimeout(150);
   await snap('land');await click('#shop');await snap('landshop');await checkStore();
   const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   phone.on('pageerror',e=>errors.push(e.message));
   await phone.goto(url);
   await phone.evaluate(()=>{
     const key='pixel-rush-save-1',s=JSON.parse(localStorage.getItem(key));
     s.best.fill(100,0,11);localStorage.setItem(key,JSON.stringify(s));
   });
   await phone.reload();await phone.locator('#prev').tap();
   await phone.locator('#play').tap();
   const flag=phone.getByRole('button',{name:'Save checkpoint'});
   const trash=phone.getByRole('button',{name:'Delete checkpoint'});
   assert.ok(await trash.isDisabled());
   await flag.tap();
   assert.ok(await phone.locator('#checkpoint').isVisible());
   assert.ok(await trash.isEnabled());
   await trash.tap();
   assert.ok(await trash.isDisabled());
   assert.ok(await phone.locator('#checkpoint').isHidden());
   assert.equal(await phone.textContent('#tapCount'),'0 taps');
   for(let i=0;i<5;i++)await phone.touchscreen.tap(140,420);
   await phone.getByText('5 taps',{exact:true}).waitFor({state:'visible'});
   if(process.env.PREVIEW)await phone.screenshot({path:'/tmp/pixel-touch.png'});
   await phone.locator('#pause').tap();
   await phone.locator('#levels').tap();
   await phone.setViewportSize({width:844,height:390});
   await phone.locator('#dots button:first-child').tap();
   await phone.locator('#play').tap();
   await flag.tap();
   const firstMark=await phone.locator('#checkpoint').evaluate(el=>el.style.left);
   await flag.tap();
   assert.notEqual(await phone.locator('#checkpoint').evaluate(el=>el.style.left),firstMark);
   if(process.env.PREVIEW)await phone.screenshot({path:'/tmp/pixel-checkpoint-landscape.png'});
   await trash.tap();
   assert.equal(await phone.textContent('#vaultResult'),'Checkpoint deleted');
   await phone.close();
   await p.setViewportSize({width:390,height:844});
   await p.evaluate(()=>{
     const key='pixel-rush-save-1',profile=JSON.parse(localStorage.getItem(key));
     profile.coins=11500;
     localStorage.setItem(key,JSON.stringify(profile));
   });
   await p.reload();await click('#shop');
   assert.deepEqual(await p.locator('.item:not(.guardian,.god) span').allTextContents(),['Equip','Equipped','70','80','100','110','120','140','170','500','1000','10000','50000']);
   assert.ok(await p.locator('.guardian').isDisabled());
   for(const [id,balance] of [[9,11000],[10,10000],[11,0]]){
     await click('.item:nth-child('+(id+1)+')');
     assert.equal((await getSave()).coins,balance);
     assert.equal((await getSave()).selected,id);
     await click('#close');await p.reload();await click('#shop');
     assert.equal(await p.locator('.item.selected').getAttribute('aria-label'),['ALIEN','MONSTER','KNIGHT'][id-9]+' equipped');
   }
   await click('.item:nth-child(10)');assert.equal((await getSave()).coins,0);
   const prices=[30,50,75,100,150,200,300,450,650,1000];
   let balance=prices.reduce((a,b)=>a+b);
   await p.evaluate(coins=>{
     const key='pixel-rush-save-1',profile=JSON.parse(localStorage.getItem(key));
     profile.coins=coins;delete profile.trailId;delete profile.ownedTrails;
     localStorage.setItem(key,JSON.stringify(profile));
   },balance);
   await p.reload();await click('#shop');await click('#trails');
   await checkStore();await snap('trailsMobile');
   assert.equal(await p.locator('.item').count(),13);
   assert.ok(await p.locator('.voidTrail').isDisabled());
   assert.ok(await p.locator('.divineTrail').isDisabled());
   for(let i=1;i<=10;i++){
     await click('.item:nth-child('+(i+1)+')');
     balance-=prices[i-1];
     const s=await getSave();
     assert.equal(s.coins,balance);assert.equal(s.trailId,i);assert.equal(s.selected,9);
     await click('#close');await click('#play');await p.waitForTimeout(120);
     if(i===10)await snap('rainbow');
     await click('#pause');await click('#levels');await click('#shop');await click('#trails');
   }
   await p.reload();await click('#shop');await click('#trails');
   assert.equal(await p.locator('.selected').getAttribute('aria-label'),'Rainbow equipped');
   await click('.item:first-child');await click('.item:nth-child(2)');
   assert.equal((await getSave()).coins,0);
   assert.equal((await getSave()).trailId,1);
   await click('#close');await click('#worlds');await snap('worldmobile');
   assert.equal(await p.locator('.worldCard').count(),4);
   await p.setViewportSize({width:1366,height:768});await snap('worlds');
   for(const w of [1,2,3]){
     assert.equal(await p.locator('.worldCard:enabled').count(),4);
     await p.locator('.worldCard').nth(w).click();
     if(w===3){
       assert.equal(await p.locator('#dots button').count(),13);
       assert.ok(await p.locator('#dots button:last-child').isDisabled());
     }
     await waitTrack(12*w);
     assert.equal(await p.innerText('#number'),'WORLD '+(w+1)+' · LEVEL 01');
     assert.equal(await p.locator('#dots button:enabled').count(),1);
     await snap('world'+w);
     await click('#play');await finish(12*w);
     for(let i=1;i<12;i++){
       if(w===2&&i===11){
         await click('#openStore');
         assert.ok(await p.locator('.guardian').isDisabled());
         assert.equal(await p.textContent('.guardian span'),'35 / 36');
         await click('#trails');
         assert.ok(await p.locator('.voidTrail').isDisabled());
         assert.ok(!(await getSave()).ownedTrails.includes(11));
         await click('#close');
       }
       await click('#retry');await finish(12*w+i);
     }
     if(w===2){
       assert.match(await p.textContent('.guardianPrize'),/2× coins/);
       const profile=await getSave();
       assert.ok(profile.owned.includes(12)&&profile.ownedTrails.includes(11));
       assert.equal(profile.coins,21584);
       assert.ok(!profile.owned.includes(14));
     }
     if(w===3){
       assert.equal(await p.textContent('#retry'),'Play finale');
       await click('#openStore');
       assert.ok(await p.locator('.god').isDisabled());
       assert.equal(await p.textContent('.god span'),'3 / 4');
       await click('#close');
       await click('#levels');await click('#dots button:last-child');await waitTrack(48);
       await click('#play');await finish(48);
       assert.equal(await p.textContent('#retry'),'Play again');
       assert.equal(await p.locator('.guardianPrize').count(),0);
       assert.match(await p.textContent('.godPrize'),/GOD unlocked/);
       const coins=(await getSave()).coins;
       assert.equal(coins,94580);
       assert.equal(await p.textContent('.earned'),'+200004×');
       await click('#openStore');await click('.god');
       assert.equal((await getSave()).selected,14);
       assert.equal((await getSave()).coins,coins);
       await snap('godshop');await click('#trails');await click('.divineTrail');
       assert.equal((await getSave()).trailId,12);
       assert.equal((await getSave()).coins,coins);
       await click('#characters');await click('.guardian');
       await click('#trails');await click('.voidTrail');
       assert.equal((await getSave()).trailId,11);
       assert.equal((await getSave()).coins,coins);
       assert.equal((await getSave()).selected,12);
       await click('#close');
     }
     await click('#levels');
     const count=w===3?13:12;
     assert.equal(await p.locator('#dots button:enabled').count(),count);
     for(let i=0;i<count;i++){await click('#next');await waitTrack(12*w+i)}
     await p.reload();
     assert.equal(await p.innerText('#number'),w===3?'WORLD 4 · FINALE 13':'WORLD '+(w+1)+' · LEVEL 12');
     await click('#worlds');
   }
   assert.ok((await getSave()).best.every(x=>x===100));
   assert.equal(backgrounds.size,49);
   await p.locator('.worldCard').first().click();
   assert.equal((await getSave()).selected,12);
   assert.equal((await getSave()).trailId,11);
   await snap('guardian');
   await click('#play');await p.waitForTimeout(550);await snap('voidtrail');
   await click('#pause');await click('#levels');
   // Existing Guardian owners receive the trail without changing their loadout.
   await p.evaluate(()=>{
     const s=window.gameTest.save;
     s.trailId=1;s.ownedTrails=s.ownedTrails.filter(id=>id<11);
     localStorage.setItem('pixel-rush-save-1',JSON.stringify(s));
   });
   await p.reload();
   assert.ok((await getSave()).ownedTrails.includes(11));
   assert.ok((await getSave()).ownedTrails.includes(12));
   assert.equal((await getSave()).trailId,1);
   await p.evaluate(()=>{
     const s=window.gameTest.save;
     s.selected=0;s.owned=s.owned.filter(id=>id!==12&&id!==14);
     localStorage.setItem('pixel-rush-save-1',JSON.stringify(s));
   });
   await p.reload();await click('#shop');
   assert.ok(await p.locator('.guardian').isEnabled());
   assert.ok(await p.locator('.god').isEnabled());
   await click('#close');
   assert.equal((await getSave()).selected,0);
   await click('#dots button:first-child');
   assert.equal(await p.textContent('#info strong'),'+602×');
   const beforeBonus=(await getSave()).coins;
   await click('#play');await finish(0);
   assert.equal(await p.textContent('.earned'),'+1204×');
   assert.equal((await getSave()).coins,beforeBonus+132);
   assert.equal(await p.evaluate(()=>window.events.filter(e=>e.name==='earn_virtual_currency').at(-1).value),120);
   await click('#levels');await click('#shop');
   await click('.guardian');await click('#close');
   assert.ok((await getSave()).level<12);
   assert.equal((await getSave()).trailId,1);
   // A gap only limits its own world. Preserve later scores and purchases.
   await p.evaluate(()=>{
     const s=window.gameTest.save;
     s.best.fill(0,38);s.owned=s.owned.filter(id=>id!==14);
     s.level=11;s.best[2]=99;s.best[11]=0;s.best[16]=0;s.worldSlots[1]=11;
     localStorage.setItem('pixel-rush-save-1',JSON.stringify(s));
   });
   await p.reload();assert.equal((await getSave()).level,2);
   assert.ok(!(await getSave()).owned.includes(12));
   assert.ok(!(await getSave()).ownedTrails.includes(11));
   assert.equal((await getSave()).trailId,1);
   assert.equal(await p.locator('#dots button:enabled').count(),3);
   await click('#play');await finish(2);
   assert.ok((await getSave()).owned.includes(12));
   assert.ok(!(await getSave()).ownedTrails.includes(12));
   await click('#levels');await click('#dots button:last-child');await click('#play');await finish(11);
   assert.equal(await p.textContent('#retry'),'Next world');
   await click('#retry');await finish(12);
   await click('#levels');await click('#worlds');
   assert.equal(await p.locator('.worldCard:enabled').count(),4);
   await click('#close');assert.equal(await p.locator('#dots button:enabled').count(),5);
   await click('#dots button:nth-child(5)');await click('#play');await finish(16);
   assert.ok((await getSave()).owned.includes(12));
   assert.ok((await getSave()).ownedTrails.includes(11));
   assert.equal(await p.textContent('#retry'),'Next level');
   await click('#retry');await finish(17);
   for(const coins of [49999,50000]){
     await p.evaluate(coins=>{
       const s=window.gameTest.save;
       s.best.fill(0);s.coins=coins;
       localStorage.setItem('pixel-rush-save-1',JSON.stringify(s));
     },coins);
     await p.reload();await click('#shop');await click('.voidKing');
     const profile=await getSave();
     assert.equal(profile.coins,coins===50000?0:49999);
     assert.equal(profile.owned.includes(13),coins===50000);
     assert.ok(!profile.owned.includes(12));
   }
   await p.reload();assert.equal((await getSave()).selected,13);
   await click('#shop');await click('.item:first-child');await click('.voidKing');
   assert.equal((await getSave()).coins,0);
   assert.equal((await getSave()).selected,13);
   await click('#close');await snap('voidking');
   await click('#play');await p.waitForTimeout(350);
   await p.evaluate(()=>{
     const {run,render}=window.gameTest;
     const saw=run.course.obstacles.find(o=>o.passUnder);
     run.x=saw.x-165;
     render();
   });
   await snap('saw');
   // World 1 coins stay provisional until the player exits safely.
   for(const exit of ['Spike hit','Saw hit','Time up']){
     await p.evaluate(()=>{
       const s=window.gameTest.save;
       s.level=0;s.best.fill(100);s.coins=77;
       localStorage.setItem('pixel-rush-save-1',JSON.stringify(s));
     });
     await p.reload();await click('#play');
     const outcome=await p.evaluate(exit=>{
       const {run,update,save,enterVault,progress}=window.gameTest;
       enterVault(run);progress();
       const timer=document.querySelector('#vaultTimer').textContent;
       run.room.target=run.course.pickups[0];
       while(run.room.target)update();
       const pending=[run.collected.size,save.coins,JSON.parse(localStorage.getItem('pixel-rush-save-1')).coins];
       if(exit==='Spike hit')Object.assign(run.room,run.course.vaultSpikes[0]);
       if(exit==='Saw hit')Object.assign(run.room,run.room.saws[0]);
       for(let i=0;i<1800&&run.room;i++)update();
       const x=run.x;
       update();
       return [timer,pending,run.vaultExit,run.bonus,save.coins,run.x>x,
         document.querySelector('#vault').hidden,document.querySelector('#hud').hidden,
         document.querySelector('#vaultResult').textContent];
     },exit);
     assert.deepEqual(outcome,['15.0s',[1,77,77],exit,0,77,true,true,false,exit+' · 2 coins lost']);
     await p.reload();assert.equal((await getSave()).coins,77);
   }
   for(const guardian of [false,true]){
     await p.evaluate(complete=>{
       const s=window.gameTest.save;
       s.level=0;s.best.fill(complete?100:0);s.coins=0;
       localStorage.setItem('pixel-rush-save-1',JSON.stringify(s));
     },guardian);
     await p.reload();await click('#play');
     const picked=await p.evaluate(()=>{
       const {run,update,render,modal}=window.gameTest;
       const jump=()=>{for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyW'}))};
       for(let i=0;i<5000&&!modal.open;i++){
         if(!run.visited&&run.x>=run.course.ringX)jump();
         if(run.room){window.gameTest.sweepVault();break}
         update();
       }
       render();return run.collected.size;
     });
     assert.equal(picked,15);
     assert.equal((await getSave()).coins,guardian?30:15);
     await p.reload();assert.equal((await getSave()).coins,guardian?30:15);
   }
   // Fly through the first gold ring with the Guardian bonus active.
   await click('#prev');await click('#play');
   const flightBonus=await p.evaluate(()=>{
     const {run,update,render,modal}=window.gameTest;
     for(let i=0;i<10000&&!modal.open;i++){
       if(run.room)window.gameTest.sweepVault();
       const tick=run.flightTicks;
       if(!run.visited&&tick>=576&&tick<720?run.x>=run.course.ringX:tick%15===0){
         for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyW'}));
       }
       update();
     }
     render();return [run.status,run.collected.size,run.bonus];
   });
   assert.deepEqual(flightBonus,['won',12,24]);
   assert.equal((await getSave()).coins,30+24+1000+12);
   // Mixed clears count toward Guardian, but Divine Flame always requires GOD.
   for(const omitted of [0,1,2,3]){
     await p.evaluate(omitted=>{
       const s=window.gameTest.save;
       s.best.fill(100);s.best[omitted*12]=99;
       s.owned=s.owned.filter(id=>id!==12&&id!==14);
       s.ownedTrails=s.ownedTrails.filter(id=>id!==11);
       localStorage.setItem('pixel-rush-save-1',JSON.stringify(s));
     },omitted);
     await p.reload();
     const profile=await getSave();
     assert.ok(profile.owned.includes(12)&&profile.ownedTrails.includes(11));
     assert.ok(!profile.owned.includes(14));
     if(omitted===0){
       await p.evaluate(()=>{
         const s=window.gameTest.save;
         s.best=s.best.map((_,i)=>i%12<9&&i<48?100:0);
         localStorage.setItem('pixel-rush-save-1',JSON.stringify(s));
       });
       await p.reload();
       assert.ok((await getSave()).owned.includes(12));
       assert.ok(!(await getSave()).ownedTrails.includes(12));
     }
   }
   // Existing Guardian owners keep the reward on a 36-level save upgrade.
   await p.evaluate(()=>{
     const s=window.gameTest.save;
     s.best=Array(36).fill(100);s.level=35;
     localStorage.setItem('pixel-rush-save-1',JSON.stringify(s));
   });
   await p.reload();const upgraded=await getSave();
   assert.ok(upgraded.owned.includes(12)&&upgraded.ownedTrails.includes(11));
   assert.equal(upgraded.best.length,49);
   assert.equal(upgraded.best[36],0);
   await p.goto(testURL+'?progress=complete');
   assert.equal(await p.locator('#completeProgress').count(),0);
   assert.deepEqual(await getSave(),upgraded);
   // Reset a test profile with the completion rewards equipped.
   await p.evaluate(()=>{
     const s=window.gameTest.save;
     s.best.fill(100);s.selected=12;s.trailId=11;
     localStorage.setItem('pixel-rush-save-1',JSON.stringify(s));
   });
   await p.reload();
   const beforeReset=await getSave();
   assert.ok(beforeReset.owned.includes(14)&&beforeReset.ownedTrails.includes(12));
   await p.setViewportSize({width:390,height:844});
   await click('#settings');await snap('reset-settings');await click('#resetProgress');
   await snap('reset-confirm');await click('#cancelReset');
   assert.deepEqual(await getSave(),beforeReset);
   await click('#resetProgress');await p.keyboard.press('Escape');
   assert.deepEqual(await getSave(),beforeReset);
   await click('#resetProgress');await click('#confirmReset');await p.reload();
   assert.deepEqual(await getSave(),{...beforeReset,level:0,worldSlots:[0,0,0,0],
     best:Array(49).fill(0),attempts:Array(49).fill(0),keptGuardian:true});
   assert.equal(await p.textContent('#info strong'),'+602×');
   for(let w=0;w<4;w++){
     await click('#worlds');await p.locator('.worldCard').nth(w).click();
     assert.equal((await getSave()).level,w*12);
     assert.equal(await p.locator('#dots button:enabled').count(),1);
   }
   // A roll of 0.20 succeeds only with Divine Flame equipped, even for GOD owners.
   await p.evaluate(()=>window.buffRoll=.2);
   for(const divine of [false,true,false]){
     await click('#shop');await click('#trails');
     await click(divine?'.divineTrail':'.voidTrail');
     if(divine)assert.match(await p.textContent('#storeNote'),/30%/);
     await click('#close');await click('#play');
     assert.deepEqual(await p.evaluate(()=>{
       const {spawnDouble,spawnShield}=window.gameTest.run;
       return [spawnDouble,spawnShield];
     }),[divine,divine]);
     await click('#pause');await click('#levels');
   }
   await p.evaluate(()=>delete window.buffRoll);
   // A real shield pickup must pop in place, keeping GOD's revive for later.
   const bubble=await p.evaluate(()=>{
     const g=window.gameTest;
     g.start(0);
     const r=g.run,label=document.querySelector('#shieldState');
     let i=0,active;
     for(let t=0;t<2500&&g.mode==='play';t++){
       const o=r.course.obstacles[i];
       if(!r.shield&&o&&r.x>=o.x+o.w/2-r.course.speed*.36){
         if(!o.passUnder)for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'Space'}));
         i++;
       }
       if(r.shield)active=label.textContent;
       const x=r.x;
       g.update();
       if(r.shieldSpent){
         g.render();
         const uninterrupted=r.x>x&&r.readyTicks===0&&r.godLife&&r.popTicks>0;
         const after=label.textContent;
         for(let n=0;n<1500&&!r.readyTicks&&g.mode==='play';n++)g.update();
         const pause=r.readyTicks;
         for(let n=0;n<120;n++)g.update();
         const start=r.invincibleTicks;
         for(let n=0;n<239;n++){
           g.update();
           if(n%30===0)g.render();
         }
         return [active,uninterrupted,after,pause,r.godLife,start,r.invincibleTicks,r.status];
       }
     }
   });
   assert.deepEqual(bubble,['2 lives · Shield',true,'2 lives',120,false,240,1,'running']);
   // Save twice, crash after a coin, then cross it again on both retry paths.
   const checkpoints=await p.evaluate(()=>{
     const g=window.gameTest;
     const key=code=>{
       for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}));
     };
     const tick=n=>{for(let i=0;i<n;i++)g.update()};
     const marker=document.querySelector('#checkpoint');
     window.skipPowers=true;g.save.auto=false;g.start(0);
     const lives=()=>document.querySelector('#shieldState').textContent;
     const startingLives=lives();
     const coins=g.save.coins;
     tick(30);key('Digit1');
     const first=marker.style.left;
     tick(185);key('Space');tick(35);key('Numpad1');
     const replaced=!marker.hidden&&marker.style.left!==first;
     const pos=()=>[g.run.x,g.run.y,g.run.vy,g.run.head].join(',');
     const saved=pos();
     const resumed=[];
     for(const auto of [false,true]){
       g.save.auto=auto;
       for(let i=0;i<1500&&g.mode==='play';i++){
         const r=g.run,o=r.course.obstacles[1];
         if(r.grounded&&r.x<o.x&&r.x>=o.x+o.w/2-r.course.speed*.36)key('Space');
         g.update();
       }
       for(let i=0;i<60&&g.mode==='dead'&&!g.modal.open;i++)g.update();
       if(!auto)document.querySelector('#retry').click();
       resumed.push([pos()===saved,g.run.readyTicks,g.save.coins-coins,g.run.levelPickups.size,lives()]);
       tick(120);
     }
     const beforeDelete=pos();
     key('Digit2');
     const deleted=marker.hidden&&pos()===beforeDelete&&document.querySelector('#vaultResult').textContent==='Checkpoint deleted';
     for(let n=0;n<1500&&g.mode==='play';n++)g.update();
     for(let n=0;n<60&&g.mode==='dead';n++)g.update();
     const fresh=g.run.x===0&&!g.run.readyTicks;
     key('Digit1');key('Numpad2');
     const padDeleted=marker.hidden;
     key('Digit1');key('KeyR');
     return [replaced,resumed,marker.hidden,g.run.x,startingLives,lives(),deleted,fresh,padDeleted];
   });
   assert.deepEqual(checkpoints,[true,[[true,120,2,1,'1 life left'],[true,120,2,1,'1 life left']],true,0,'2 lives','2 lives',true,true,true]);
   assert.deepEqual(errors,[]);console.log('All browser checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
