// The standalone build embeds the edited Sound clips so file:// works offline.
const soundClips=/*CLIPS*/{};
let mixer,output;
const sounds={};
function enableAudio(){
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  if(!AudioEngine||save.muted)return;
  if(!mixer){
    try{mixer=new AudioEngine({latencyHint:'interactive'})}catch{return}
    output=mixer.createGain();
    output.gain.value=save.volume/100;
    output.connect(mixer.destination);
    for(const [name,data] of Object.entries(soundClips)){
      const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0));
      sounds[name]=mixer.decodeAudioData(bytes.buffer).catch(()=>null);
    }
  }
  if(mixer.state==='suspended'||mixer.state==='interrupted')mixer.resume().catch(()=>{});
}
// Browsers unlock playback during a click, key press, or touch.
for(const type of ['click','keydown','pointerdown','touchend']){
  window.addEventListener(type,enableAudio,{capture:true,passive:true});
}
async function effect(name){
  if(!mixer||save.muted||document.hidden)return;
  const tap=name==='tap';
  const buffer=await sounds[tap?'jump':name];
  if(!buffer||save.muted||document.hidden)return;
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
function audioControls(){
  return '<div class="audioRow"><button id="mute" type="button" title="Toggle sound (M)"></button>'+
    '<input type="range" id="volume" min="0" max="100" step="5" aria-label="Sound effects volume">'+
    '<span id="volumeText"></span></div>';
}
function syncAudio(){
  if(output)output.gain.setTargetAtTime(save.muted?0:save.volume/100,mixer.currentTime,.006);
  if(!modal.open||!$('#mute'))return;
  const button=$('#mute');
  button.setAttribute('aria-label',save.muted?'Unmute sound':'Mute sound');
  button.innerHTML=icon(save.muted?'muted':'speaker')+'Sound';
  $('#volume').value=save.muted?0:save.volume;
  $('#volumeText').textContent=save.muted?'Off':save.volume+'%';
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
  $('#mute').onclick=toggleSound;
  $('#volume').oninput=e=>{
    const value=Number(e.target.value);
    save.muted=value===0;
    if(value)save.volume=value;
    enableAudio();syncAudio();
  };
  $('#volume').onchange=()=>{persist();effect('tap')};
}
window.addEventListener('keydown',e=>{
  if(e.code==='KeyM'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey)toggleSound();
});
