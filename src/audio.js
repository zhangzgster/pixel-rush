// The standalone build embeds the edited Sound clips so file:// works offline.
const soundClips=/*CLIPS*/{};
let mixer,output;
const sounds={};
// On iOS the default ambient session can silence Web Audio with the ringer.
// Release playback priority when the game is hidden or both channels are off.
function syncSession(){
  const audible=!document.hidden&&!save.muted&&(!save.musicOff||!save.effectsOff);
  try{
    const session=navigator.audioSession;
    const type=audible?'playback':'auto';
    if(session&&session.type!==type)session.type=type;
  }catch{} // Some embedded browsers expose a read-only session.
}
function enableAudio(){
  syncSession();
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  if(!AudioEngine||save.muted||document.hidden)return;
  if(!mixer){
    try{mixer=new AudioEngine({latencyHint:'interactive'})}catch{return}
    output=mixer.createGain();
    output.gain.value=save.effectsOff?0:save.volume/100;
    output.connect(mixer.destination);
    for(const [name,data] of Object.entries(soundClips)){
      const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0));
      sounds[name]=mixer.decodeAudioData(bytes.buffer).catch(()=>null);
    }
  }
  if(mixer.state==='suspended'||mixer.state==='interrupted')mixer.resume().catch(()=>{});
}
// Browsers unlock playback during a click, key press, or touch.
for(const type of ['click','keydown','pointerdown','pointerup','touchend']){
  window.addEventListener(type,enableAudio,{capture:true,passive:true});
}
async function effect(name){
  if(!mixer||save.muted||save.effectsOff||document.hidden)return;
  const tap=name==='tap';
  const buffer=await sounds[tap?'jump':name];
  if(!buffer||save.muted||save.effectsOff||document.hidden)return;
  const source=mixer.createBufferSource(),level=mixer.createGain();
  source.buffer=buffer;
  level.gain.value=tap?.46:name==='jump'?.74:1;
  source.connect(level);
  level.connect(output);
  source.onended=()=>level.disconnect();
  // Use only the first blip of the jump clip for navigation.
  if(tap)source.start(0,0,.082);
  else source.start();
}
const channels=[
  ['Effects','mute','volume','volume','effectsOff'],
  ['Music','musicMute','musicVolume','musicVolume','musicOff']
];
function audioControls(){
  return channels.map(([label,button,slider])=>
    '<div class="audioRow"><button id="'+button+'" type="button"></button>'+
    '<input type="range" id="'+slider+'" min="0" max="100" step="5" aria-label="'+label+' volume">'+
    '<span id="'+slider+'Text"></span></div>').join('');
}
function syncAudio(){
  if(output)output.gain.setTargetAtTime(save.muted||save.effectsOff?0:save.volume/100,mixer.currentTime,.006);
  selectMusic();
  if(!modal.open||!$('#mute'))return;
  for(const [label,id,slider,value,off] of channels){
    const button=$('#'+id),silent=save.muted||save[off];
    button.setAttribute('aria-label',(silent?'Unmute ':'Mute ')+label);
    button.innerHTML=icon(silent?'muted':'speaker')+label;
    $('#'+slider).value=silent?0:save[value];
    $('#'+slider+'Text').textContent=silent?'Off':save[value]+'%';
  }
}
let audioToast;
function toggleSound(){
  save.muted=!save.muted;
  enableAudio();syncAudio();persist();
  if(!save.muted)effect('tap');
  if(!modal.open){
    const message=$('#soundStatus');
    message.textContent=save.muted?'Sound off':'Sound on';
    clearTimeout(audioToast);
    audioToast=setTimeout(()=>message.textContent='',1200);
  }
}
function bindAudio(){
  syncAudio();
  for(const [,id,slider,value,off] of channels){
    const apply=()=>{
      if(save.muted){save.effectsOff=save.musicOff=true;save.muted=false}
      save[off]=false;
    };
    $('#'+id).onclick=()=>{
      if(save.muted||save[off])apply();else save[off]=true;
      enableAudio();syncAudio();persist();
      if(id==='mute')effect('tap');
    };
    $('#'+slider).oninput=e=>{
      const amount=Number(e.target.value);
      if(amount){apply();save[value]=amount}else save[off]=true;
      enableAudio();syncAudio();persist();
    };
    if(id==='mute')$('#'+slider).onchange=()=>effect('tap');
  }
}
window.addEventListener('keydown',e=>{
  if(e.code==='KeyM'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey)toggleSound();
});

// Only decode the selected level. A generation counter discards late downloads
// when players flick through the selector or switch music off mid-load.
const bundledMusic=/*MUSIC*/null;
let song=null,requestId=0,loadingLevel=-1,download;
function musicLevel(){
  if(save.muted||save.musicOff||document.hidden)return 0;
  return save.musicVolume/100*(mode==='play'?1:mode==='pause'?.22:.55);
}
function adjustMusic(){
  if(!song)return;
  const gain=musicLevel();
  if(song.element){
    song.element.volume=gain;
    if(!gain)song.element.pause();
    else if(song.element.paused)song.element.play().catch(()=>{});
  }else song.gain.gain.setTargetAtTime(gain,mixer.currentTime,.045);
}
function stopTrack(){
  if(!song)return;
  if(song.element)song.element.pause();
  else{
    song.gain.gain.setTargetAtTime(0,mixer.currentTime,.035);
    song.source.stop(mixer.currentTime+.18);
  }
  song=null;
}
async function selectMusic(){
  if(!mixer)return;
  if(song?.id===level){adjustMusic();return}
  if(loadingLevel===level)return;
  const id=level,token=++requestId;
  download?.abort();
  stopTrack();
  loadingLevel=-1;
  if(!musicLevel())return;
  const {world,slot,flight}=courses[id];
  const songIndex=flight?slot:(slot+world*3)%11;
  const path='music/'+String(songIndex+1).padStart(2,'0')+'.mp3';
  // Local file URLs cannot use fetch. The optional offline build embeds all tracks.
  if(location.protocol==='file:'&&!bundledMusic){
    const element=new Audio(path);
    element.loop=true;
    song={id,element};adjustMusic();return;
  }
  loadingLevel=id;
  try{
    let bytes;
    if(bundledMusic)bytes=Uint8Array.from(atob(bundledMusic[songIndex]),ch=>ch.charCodeAt(0)).buffer;
    else{
      download=new AbortController();
      const response=await fetch(path,{signal:download.signal});
      if(!response.ok)throw Error('Track unavailable');
      bytes=await response.arrayBuffer();
    }
    const buffer=await mixer.decodeAudioData(bytes);
    if(token!==requestId)return;
    const source=mixer.createBufferSource(),gain=mixer.createGain();
    source.buffer=buffer;source.loop=true;
    gain.gain.value=0;source.connect(gain);gain.connect(mixer.destination);
    source.onended=()=>gain.disconnect();
    song={id,source,gain};
    source.start();adjustMusic();
  }catch(error){
    if(error.name!=='AbortError')console.warn('Unable to play level music',error);
  }finally{if(token===requestId)loadingLevel=-1}
}
function wakeMusic(){
  if(!mixer||save.muted||save.musicOff)return;
  if(!song&&loadingLevel!==level)selectMusic();
  else if(song?.element?.paused)adjustMusic();
}
window.addEventListener('click',wakeMusic);
window.addEventListener('keydown',wakeMusic);
function restoreAudio(){
  enableAudio();
  selectMusic();
}
document.addEventListener('visibilitychange',restoreAudio);
window.addEventListener('pageshow',event=>{
  if(event.persisted)restoreAudio();
});
window.addEventListener('focus',()=>{
  if(mixer&&mixer.state!=='running')restoreAudio();
});
navigator.audioSession?.addEventListener?.('statechange',()=>{
  if(navigator.audioSession.state==='active'&&mixer?.state==='interrupted')restoreAudio();
});
