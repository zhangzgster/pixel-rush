// Requires Playwright and Chrome. Run after building the standalone page.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('path').resolve('index.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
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
       let j=0;
       for(let i=0;i<5000&&!modal.open;i++){
         const o=run.course.obstacles[j];
         if(o&&run.x>o.x+o.w*.5-run.course.speed*(o.type==='block'?.51:.36)){
           for(const key of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(key,{code:'Space'}));
           j++;
         }
         update();
       }
       render();return [run.course.id,mode,save.coins];
     });
     console.log('Level',result);
     assert.deepEqual(result.slice(0,2),[id,'won']);
   };
   await p.addInitScript(()=>{
     window.played=[];
     const start=AudioBufferSourceNode.prototype.start;
     AudioBufferSourceNode.prototype.start=function(...args){
       played.push(Math.round((args[2]??this.buffer.duration)*1000));
       return start.apply(this,args);
     };
   });
   await p.goto(url);await snap('home');
   await click('#settings');
   await p.waitForFunction(()=>mixer?.state==='running');
   await p.evaluate(async()=>{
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
   await snap('audio');
   await p.focus('#volume');await p.keyboard.press('ArrowLeft');
   await p.waitForFunction(()=>hasSignal());
   assert.equal((await getSave()).volume,70);
   await click('#mute');await click('#done');await p.reload();
   await click('#settings');
   assert.equal(await p.innerText('#volumeText'),'Off');
   await click('#done');await click('#next');await click('#prev');
   assert.deepEqual(await p.evaluate(()=>played),[]);
   await p.keyboard.press('m');
   await p.waitForFunction(()=>played.includes(82));
   assert.equal((await getSave()).volume,70);
   await click('#shop');await snap('shop2');await checkStore();
   await click('.item:nth-child(2)');
   assert.match(await p.innerText('#storeNote'),/30 more/);
   await click('#close');await click('#play');await click('#pause');
   await snap('pauseAudio');
   await p.keyboard.press('Escape');await p.waitForFunction(()=>mode==='play');
   await p.keyboard.press('Space');await p.keyboard.up('Space');
   await p.waitForFunction(()=>run.y>10);
   await p.waitForSelector('#retry');
   assert.deepEqual(await p.evaluate(()=>played.slice(-2)),[304,270]);
   assert.equal((await getSave()).coins,0);
   await click('#retry');await finish(0);await snap('win');
   assert.equal(await p.evaluate(()=>played.at(-1)),633);
   assert.equal((await getSave()).coins,30);
   await click('#openStore');await click('.item:nth-child(2)');
   assert.equal(await p.evaluate(()=>played.at(-1)),633);
   assert.equal((await getSave()).selected,1);assert.equal((await getSave()).coins,0);
   await click('#close');await p.reload();await click('#shop');
   assert.equal(await p.locator('.selected').getAttribute('aria-label'),'Mochi equipped');
   await click('.item:first-child');await click('.item:nth-child(2)');
   assert.equal((await getSave()).coins,0);await click('#close');
   await click('#play');await finish(0);
   for(let i=1;i<6;i++){await click('#retry');await finish(i)}
   assert.equal((await getSave()).coins,360);
   await click('#levels');await snap('final');
   await p.setViewportSize({width:390,height:844});await click('#next');await snap('mob2');
   await click('#shop');await snap('shop3');await checkStore();await click('#close');
   await click('#next');await click('#next');await snap('ice');await click('#play');await p.waitForTimeout(340);await snap('iceplay');
   await p.mouse.down();await p.waitForFunction(()=>run.y>20);await p.mouse.up();
   await click('#pause');await click('#levels');
   await p.setViewportSize({width:844,height:390});await p.waitForTimeout(150);
   await snap('land');await click('#shop');await snap('landshop');await checkStore();
   assert.deepEqual(errors,[]);console.log('All browser checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
