const fs=require('node:fs');
const read=file=>fs.readFileSync('src/'+file,'utf8');
const clips=Object.fromEntries(['jump','crash','reward'].map(name=>[
  name,fs.readFileSync('src/sound/'+name+'.wav').toString('base64')
]));
const html=read('page.html').replace('/*STYLES*/',()=>read('style.css'))
  .replace('/*CODE*/',()=>['engine.js','art.js','scene.js','audio.js','analytics.js','game.js'].map(read).join('\n'))
  .replace('/*CLIPS*/{}',()=>JSON.stringify(clips));
fs.writeFileSync('index.html',html);

if(process.argv.includes('--offline')){
  const music=Array.from({length:12},(_,i)=>fs.readFileSync('music/'+String(i+1).padStart(2,'0')+'.mp3').toString('base64'));
  fs.writeFileSync('Bloc City.html',html.replace('/*MUSIC*/null',()=>JSON.stringify(music)));
}
