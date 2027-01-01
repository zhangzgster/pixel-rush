// World 4 is drawn in the same upward-positive course coordinates as the runner.
function emberOrb(c,x,y){
  c.save();c.translate(x,y);c.scale(1.2,1.2);
  // Keep a dark rim against bright skies and a luminous pink halo on dark ones.
  const halo=c.createRadialGradient(0,0,21,0,0,60);
  halo.addColorStop(0,'#ff9aff');
  halo.addColorStop(.32,'#ff28ec99');
  halo.addColorStop(1,'#ff28ec00');
  c.save();c.globalCompositeOperation='screen';
  rect(c,-60,-60,120,120,halo);
  c.restore();
  const core=c.createRadialGradient(0,0,0,0,0,12);
  core.addColorStop(0,'#fff4ff');
  core.addColorStop(.52,'#ff90ed');
  core.addColorStop(1,'#ff18ce');
  for(const [r,col] of [[23,'#33083e'],[21,'#ff94fb'],[17,'#fff'],[12,core]]){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=col;c.fill();
  }
  for(let i=0;i<6;i++){
    const angle=i*Math.PI/3+(save.reduced?0:t*3);
    rect(c,29*Math.cos(angle)-2,29*Math.sin(angle)-2,4,4,'#fff4ff');
  }
  c.restore();
}
function emberPortal(c,x,y,s){
  const [label,col]=emberModes[s.mode];
  c.save();c.translate(x,y);
  c.scale(1,2.9);glow(c,0,0,84,col+'72');c.restore();
  c.save();c.translate(x,y);
  for(const [r,ink,width] of [[36,'#08061d',13],[36,col,7],[35,'white',2],[26,col,2]]){
    c.beginPath();c.ellipse(0,0,r,r*4.7,0,0,2*Math.PI);c.strokeStyle=ink;c.lineWidth=width;c.stroke();
  }
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12+(save.reduced?0:t*1.6);
    rect(c,45*Math.cos(a)-3,174*Math.sin(a)-3,6,6,i%2?col:'white');
  }
  rect(c,-71,-34,142,68,'#0b0929f0');
  c.font='900 24px Arial';c.textAlign='center';c.fillStyle=col;c.fillText(label.toUpperCase(),0,-6);
  c.font='bold 19px Arial';c.fillStyle='white';c.fillText(s.tempo.toFixed(2)+'×',0,20);
  c.restore();
}
function emberRail(c,s,from,to,side,edge,col){
  const wall=x=>{
    if(emberRunner(s.mode))return side>0?-(s.height||emberHeight):0;
    const {center,half}=emberBand(s,x);
    return -Math.max(0,Math.min(emberHeight,center+side*half));
  };
  const points=new Path2D();
  points.moveTo(from,wall(from));
  for(let x=from+9;x<to;x+=9)points.lineTo(x,wall(x));
  points.lineTo(to,wall(to));
  const panel=new Path2D(points);
  panel.lineTo(to,edge);panel.lineTo(from,edge);panel.closePath();
  c.save();c.clip(panel);c.fillStyle='#0b0317e3';c.fill(panel);
  for(let x=Math.floor(from/84)*84;x<to+84;x+=84){
    const y=wall(x);
    rect(c,x,y,2,-side*138,col+'44');
    rect(c,x+7,y-side*46,68,side*22,col+'24');
    rect(c,x+14,y-side*35,27,side*3,col);
    rect(c,x+47,y-side*35,12,side*3,col+'88');
  }
  for(const [width,ink] of [[40,col+'23'],[19,col+'48'],[9,col],[3,'#ffece5']]){
    c.lineWidth=width;c.strokeStyle=ink;c.stroke(points);
  }
  c.restore();
}
function emberObstacle(c,s,o,x){
  c.save();
  if(o.side){
    const {center,half}=emberBand(s,o.x);
    if(o.type==='blade')hoverSaw(c,o.x-24,{w:48,passUnder:o.side===1},emberBlade(s,o));
    else{
      c.translate(o.x,-center-o.side*half);c.scale(1,-o.side);
      for(let i=-1;i<1;i++)spike(c,i*24,0,24,27);
    }
  }else{
    c.translate(sawX(s,o,x),o.inverted?-(s.height||emberHeight):0);if(o.inverted)c.scale(1,-1);
    if(o.type==='orb'){
      if(o.chained){
        for(let i=1;i<12;i++){
          const t=.05*i;
          rect(c,(t-orbInterval)*s.speed,-138-570*t+920*t*t,5,5,'#ffaff8');
        }
      }else{
        // Mark the takeoff point and arc for jumps that need an extra tap.
        const takeoff=-s.speed*.36;
        rect(c,takeoff-31,-5,62,10,'#ff60eb');
        for(let i=0;i<2;i++){
          c.beginPath();c.moveTo(takeoff-13,-14-i*11);c.lineTo(takeoff,-23-i*11);c.lineTo(takeoff+13,-14-i*11);
          c.lineWidth=4;c.strokeStyle='#ffe2fa';c.stroke();
        }
        for(let i=1;i<8;i++){
          const t=.04*i;
          rect(c,takeoff+s.speed*t,-22-668*t+920*t*t,5,5,'#ffaff8');
        }
      }
      emberOrb(c,0,-138);
      const x=o.wall-o.x,w=o.wallWidth;
      rect(c,x-w/2,-121,w,121,'#21081e');
      rect(c,x-w/2,-121,w,6,'#ff4573');
      for(let i=0;i<3;i++){
        spike(c,x-w/2+i*w/3,-121,w/3,36);
        rect(c,x-w/2+i*w/3,-110,4,110,'#ba1c4c');
      }
      glow(c,x,-100,w*.75,'#ff003632');
    }else if(o.type==='low'||o.type==='saw'){
      const high=o.type==='low',height=emberSawHeight(s,o,x);
      if(high)for(let y=s.mode==='D'?-s.height/2:-emberHeight;y<-height-28;y+=17)rect(c,-4,y,8,11,'#df467e');
      hoverSaw(c,-31,{w:62,passUnder:high},height);
    }else{
      const n=o.n,height=emberSpikeHeight(s,o,x);
      if(height>0){
        if(height<56){
          c.beginPath();c.rect(-o.width/2-2,-60,o.width+4,60);c.clip();
        }
        for(let i=0;i<n;i++)spike(c,-o.width/2+i*o.width/n,56-height,o.width/n,56);
      }
    }
  }
  c.restore();
}
function drawEmber(c,p,left,right,depth,zoom){
  const {course,x}=p;
  const sections=p.inTwin?[course.twin]:course.sections;
  const finish=course.twin?.end??course.end;
  const height=emberSection(p).height||emberHeight;
  const col=vistas[course.id-12].colors[3];
  rect(c,left,-height,right-left,height,'#10051b66');
  if(!save.reduced){
    for(let i=0;i<36;i++){
      const a=left+((i*1391+x*.19)%(right-left)),b=(i*73+t*32)%height;
      rect(c,a,-b,3,3,i%2?col+'ac':'#ffcca666');
    }
  }
  c.save();c.translate(-x,0);
  const lo=left+x,hi=right+x;
  for(const s of sections){
    if(s.end<lo-220||s.start>hi+120)continue;
    const from=Math.max(lo,s.index?s.start:lo),to=Math.min(hi,s.end);
    if(from<to){
      const twin=s.mode==='D';
      for(const side of [-1,1]){
        const ink=twin?(side>0?'#ff80c8':'#73fff6'):col;
        emberRail(c,s,from,to,side,side>0?-H/zoom:depth,ink);
      }
      if(twin){
        const mid=-s.height/2;
        rect(c,from,mid-2,to-from,4,'#0b092988');
        for(let a=s.start+Math.ceil((from-s.start)/52)*52;a<to;a+=52){
          rect(c,a,mid-1,17,2,'#d1d7ff99');
        }
      }
      if(s.mode==='W'||s.mode==='F'||s.mode==='U'){
        for(let a=s.start+110;a<to;a+=98){
          if(a<from)continue;
          const {center}=emberBand(s,a);
          rect(c,a,-center,6,6,emberModes[s.mode][1]+'91');
        }
      }
    }
    for(const o of s.hazards)if(o.x>lo-450&&o.x<hi+230)emberObstacle(c,s,o,x);
  }
  for(const s of sections){
    if(!s.index||s.start<lo-90||s.start>hi+90)continue;
    emberPortal(c,s.start,-emberHeight/2,s);
  }
  if(!p.visited)secretRing(c,p,course.ringX,-course.ringY);
  if(hi>finish-80){
    glow(c,finish,-180,240,'#ffbe50aa');
    for(let i=0;i<14;i++)for(let j=0;j<3;j++)rect(c,finish+j*28,-28*(i+1),28,28,(i+j)%2?'#ffc74f':'#160b25');
  }
  c.restore();
}
function drawWaveTrail(c,p){
  if(!trail.length)return;
  c.beginPath();c.moveTo(0,-p.y-22);
  for(let i=trail.length-1;i>=0;i--)c.lineTo(trail[i].x-p.x,-trail[i].y-22);
  c.lineJoin='round';
  for(const [w,ink] of [[16,'#38f9ff44'],[8,'#33d9ff'],[3,'white']]){
    c.lineWidth=w;c.strokeStyle=ink;c.stroke();
  }
}
function emberSprite(c,p){
  const s=emberSection(p),color=emberModes[s.mode][1];
  c.save();c.translate(0,-p.y-22);
  if(p.orbFlash)glow(c,0,0,70,'#ff56eeaa');
  if(emberRunner(s.mode)){
    if(s.mode==='G')c.scale(1,-1);
    sprite(c,save.selected,0,0,44,p.angle);
  }else{
    c.rotate(p.angle);glow(c,0,0,42,color+'66');
    c.strokeStyle=color;c.fillStyle='#0c1238';c.lineWidth=3;
    if(s.mode==='W'){
      c.beginPath();c.moveTo(27,0);c.lineTo(-21,-20);c.lineTo(-12,0);c.lineTo(-21,20);c.closePath();c.fill();c.stroke();
      sprite(c,save.selected,-2,0,16,0);
    }else{
      if(s.mode==='F'){
        rect(c,-37,-5,19,10,'#ff9635');rect(c,-30,-3,12,6,'white');
        c.beginPath();c.moveTo(-23,-16);c.lineTo(31,5);c.lineTo(-21,17);c.closePath();c.fill();c.stroke();
      }else{
        c.beginPath();c.ellipse(0,6,26,10,0,0,Math.PI*2);c.fill();c.stroke();
        if(p.boost)glow(c,0,17,29,'#f475ffbb');
      }
      sprite(c,save.selected,0,-5,26,0);
    }
  }
  c.restore();
}
