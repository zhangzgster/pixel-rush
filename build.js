const fs=require('node:fs');
const {courses}=require('./src/engine');
const read=file=>fs.readFileSync('src/'+file,'utf8');
const clips=Object.fromEntries(['jump','crash','reward'].map(name=>[
  name,fs.readFileSync('src/sound/'+name+'.wav').toString('base64')
]));
const html=read('page.html').replace('/*STYLES*/',()=>read('style.css'))
  .replace('/*CODE*/',()=>['engine.js','art.js','scene.js','ember-art.js','landscapes.js','audio.js','analytics.js','game.js'].map(read).join('\n'))
  .replace('/*CLIPS*/{}',()=>JSON.stringify(clips));
fs.writeFileSync('index.html',html);

if(process.argv.includes('--offline')){
  const music=courses.map(({id})=>fs.readFileSync('music/'+String(id+1).padStart(2,'0')+'.mp3').toString('base64'));
  if(new Set(music).size!==courses.length)throw Error('Every level needs a distinct music file');
  fs.writeFileSync('Bloc City.html',html.replace('/*MUSIC*/null',()=>JSON.stringify(music)));
}
