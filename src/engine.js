// Units are logical pixels and seconds. Each course is a list of timed
// obstacles. Spacing is measured from the preceding obstacle's center.
// s/d/t/q are 1–4 spikes, g/w are gaps, b/h are low and high blocks.
// Keep speed and jump physics steady, tightening the rhythm in each closing run.
const courses = [
  ['Neon City','Easy',30,310,0,'s 1.80s 1.64d 1.85s 1.50s 1.48d 1.40s 1.32d 1.25d 1.18d'],
  ['Coral Bay','Normal',40,335,1,'s 1.48d 1.52g 1.54s 1.25d 1.54g 1.28g 1.24s 1.15d 1.14g 1.10d 1.08w 1.05d'],
  ['Ice Circuit','Tricky',50,365,2,'s 1.36b 1.50s 1.17d 1.24b 1.48g 1.18d 1.18b 1.35b 1.30s 1.08d 1.10g 1.12h 1.28d 1.04g 1.00d'],
  ['Violet Volt','Hard',60,395,3,'d 1.25t 1.32b 1.35d 1.12g 1.07s 1.02t 1.25h 1.36g 1.10d 1.00d 1.12b 1.28t 1.05w .99d .97t 1.08h 1.24t .96t'],
  ['Solar Flare','Expert',80,425,4,'d 1.08t 1.1w 1.12h 1.25d .96s .92t 1.12b 1.24g .97t 1.08w 1.08h 1.24t .96d .91d .94t 1.04b 1.19w .98t .92d 1.02h 1.18t .90t'],
  ['Overdrive','Extreme',100,460,5,'t 1.0w .96t 1.0h 1.16d .87s .84d .95w .94t .92d .95h 1.18t .89d .90w .94t .95b 1.14w .92t .86d .83t .86q .97h 1.15w .89t .84t .85q .95h 1.14t .83q']
].map(([name,difficulty,reward,speed,id,pattern])=>{
  let time=1.95;
  const obstacles=pattern.split(' ').map((token,i)=>{
    const type=token.slice(-1);
    if(i) time+=parseFloat(token);
    const n={s:1,d:2,t:3,q:4}[type], gap='gw'.includes(type);
    const width=n?n*38:speed*({g:.32,w:.48,b:.48,h:.44}[type]);
    return {x:time*speed-width/2,w:width,h:n?40:gap?0:type==='h'?84:56,
      type:n?'spikes':gap?'gap':'block',n};
  });
  return {name,difficulty,reward,speed,id,obstacles,end:(time+1.5)*speed};
});

const DT=1/120, SIZE=44;
function freshRun(course){
  return {course,x:0,y:0,vy:0,grounded:true,grace:0,buffer:0,angle:0,spinning:false,
          startY:0,status:'running',jumped:false,landed:false,head:0};
}
function step(p,held){
  const {speed,obstacles,end}=p.course;
  p.jumped=p.landed=false;
  if((held||p.buffer>0)&&(p.grounded||p.grace>0)){
    p.vy=668; p.spinning=true; p.grounded=false; p.jumped=true;
    p.buffer=p.grace=0;
  }
  p.buffer-=DT;
  p.grace-=DT;
  const prev=p.y;
  p.x+=speed*DT;
  p.vy-=1840*DT;
  p.y+=p.vy*DT;
  const left=p.x-16,right=p.x+16;
  let floor=0;
  while(p.head<obstacles.length&&obstacles[p.head].x+obstacles[p.head].w<left) p.head++;
  for(let i=p.head;i<obstacles.length&&obstacles[i].x<right;i++){
    const o=obstacles[i];
    if(o.type==='gap'){
      if(left>=o.x&&right<=o.x+o.w) floor=-Infinity;
    }else if(o.type==='block'){
      if(prev<o.h-.01) p.status='dead';
      else floor=o.h;
    }else{
      for(let k=0;k<o.n;k++){
        const tip=o.x+19+38*k;
        const d=Math.max(0,Math.abs(p.x-tip)-13);
        if(p.y+5<35-d*2.16) p.status='dead';
      }
    }
  }
  if(p.y< -110 || (prev< -2 && floor===0))p.status='dead';
  if(p.y<=floor && p.vy<=0 && p.status==='running'){
    p.y=floor;p.vy=0;p.landed=!p.grounded;p.grounded=true;
    p.angle=0;p.spinning=false;
  }else{
    if(p.grounded)p.grace=.065;
    p.grounded=false;
    if(p.spinning)p.angle+=DT*Math.PI*2/.728;
  }
  if(p.x>=end&&p.status==='running')p.status='won';
}
if(typeof module!=='undefined')module.exports={courses,DT,step,freshRun};
