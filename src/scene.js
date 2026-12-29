function randomSource(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function sheet(w,h){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  return canvas.getContext('2d');
}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function gradient(c,y,h,colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
  return g;
}
function glow(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,'transparent');rect(c,x-r,y-r,r*2,r*2,g);
}
function star(c,x,y,s,color){
  rect(c,x-s,y,s*2+1,1,color);rect(c,x,y-s,1,s*2+1,color);
  if(s>2)rect(c,x-1,y-1,3,3,color);
}
const palettes=[
  ['#0b0a32','#211465','#5028ad','#9442da','#ff73bf','#ffae82'],
  ['#190833','#461450','#a02a71','#ef5085','#ff9775','#ffcb91'],
  ['#031633','#073667','#105799','#28b5ce','#8fe5ff','#d4f5ff'],
  ['#10082f','#29065f','#630893','#ae28da','#de67ff','#f28ae3'],
  ['#1b0928','#520e38','#a21c30','#ed443c','#ff944e','#ffc252'],
  ['#030b27','#0a1642','#242167','#315baa','#169eaa','#55f6cd'],
  ['#04182e','#003246','#006565','#24a888','#88e99b','#ffe89a'],
  ['#070825','#0d1750','#263a97','#5c65cd','#b4a8ff','#f5cdff'],
  ['#17061c','#390c35','#811039','#cc242a','#ff620c','#ffd338'],
  ['#050e34','#152975','#0745b8','#087fcf','#47f9fc','#9ffff7'],
  ['#030415','#080820','#231340','#501858','#ac265a','#ff5370'],
  ['#14072c','#390645','#7a116f','#de277c','#ff7860','#ffcc44']
];
function terrain(c,w,h,level,rng){
  // The ice ridges and volcanic fields form the skyline behind the towers.
  if(level===2||level===4||level===8){
    let ice=level===2;
    for(let peak=0;peak<9;peak++){
      let x=Math.floor((peak+rng()*.25)*w/8),y=Math.floor((ice?.374:.414)*h+h*.11*rng());
      if(x>w*.31&&x<w*.68)y+=Math.floor(h*.08);
      const height=Math.floor(h*.24);
      for(let i=-height;i<height;i++){
        let d=Math.abs(i),depth=Math.round(d*.94+Math.sin(i*.32)*1.6+Math.sin(i*.7));
        let shade=i<0?(ice?'#519bdf':'#932545'):(ice?'#2977b1':'#6b1943');
        rect(c,x+i,y+depth,1,height,shade);
        if(d<height*.29)rect(c,x+i,y+depth,1,Math.max(0,Math.floor(height*.22-d*.78+rng()*4)),ice?(i<0?'#efffff':'#b5eaff'):'#ff854e');
      }
    }
  }
  if(level===3||level===9||level===11){
    for(let x of [w*.17,w*.85]){
      let y=Math.floor(h*.256),a=Math.floor(x);
      for(let i=0;i<8;i++){
        let width=Math.round(2+rng()*12),height=Math.round(5+rng()*11);
        let b=a+(i%2===0?-1:1)*width;
        c.beginPath();c.moveTo(a,y);c.lineTo(b,y+height);c.strokeStyle='#ffbcff';c.lineWidth=1;c.stroke();
        glow(c,b,y+height,8,'#e264ff6b');a=b;y+=height;
      }
    }
  }
  if(level===1||level===6){
    if(level===6){
      const leaves=['#17695c','#18535c','#247b5a'];
      for(let i=0;i<w;i+=5){
        let height=Math.round(h*(.07+.07*rng()+.10*Math.abs(i/w-.5)));
        const y=Math.floor(h*.68)-height,col=leaves[i%3];
        rect(c,i,y,2,height,col);
        for(let j=0;j<6;j++)rect(c,i-j*2,y+j*3,4+j*4,4,col);
      }
    }
    for(let q=0;q<4;q++){
      const x=Math.round(w*[.08,.185,.858,.956][q]),y=Math.round(h*(.415+rng()*.102));
      const scale=Math.min(1.25,w/380);
      c.save();c.translate(x,y);c.scale(scale,scale);
      for(let i=0;i<68;i++)rect(c,Math.round(Math.sin(i/33)*6),i,3,1,level===6?'#11394b':'#772556');
      for(let i=-1;i<=1;i+=2)for(let j=0;j<3;j++){
        for(let k=0;k<25;k++){
          const yy=Math.round(k*(j*.69-1.38)+k*k*.045);
          const xx=Math.round(i*k*(j*.22+.59));
          rect(c,xx,yy,2,Math.ceil((25-k)*.17)+k%4,level===6?'#0b4b42':'#902760');
        }
      }
      c.restore();
    }
  }
}
function sky(w,h,level){
  const c=sheet(w,h),rng=randomSource(9846+level);
  rect(c,0,0,w,h,gradient(c,0,h*.7,palettes[level]));
  const sx=Math.floor(w*(w<h?.77:.721)),sy=Math.round(h*.517),rad=Math.round(Math.min(w*.161,h*.126));
  const cold=[2,5,7,9].includes(level);
  glow(c,sx,sy,rad*2.7,cold?'#85fffaaa':'#ff7557aa');
  glow(c,w*.27,h*.47,h*.29,'#ea48f641');
  for(let i=0;i<w*h/385;i++){
    let x=Math.floor(rng()*w),y=Math.floor(rng()*h*.54);
    if(Math.abs(x-w*.5)<Math.min(w*.25,h*.35)&&y>h*.14&&y<h*.395)continue;
    c.globalAlpha=rng()*.7+.18;
    if(rng()<.091){glow(c,x,y,5,'#eba6ff88');star(c,x,y,2,'#ffdeff')}
    else rect(c,x,y,rng()>.9?2:1,1,'#edeaff');
  }
  c.globalAlpha=1;
  for(const [a,b,s] of [[.155,.307,2],[.823,.21,3],[.32,.134,2],[.59,.443,2],[.936,.345,2],[.067,.194,1]]){
    star(c,Math.floor(w*a),Math.floor(h*b),s,'#ffe1fa');
  }
  // Long pixel meteors.
  for(const [a,b,l] of [[.21,.25,23],[.803,.313,16],[.104,.398,9],[.653,.143,12]]){
    let x=Math.floor(w*a),y=Math.floor(h*b);
    for(let i=0;i<l;i++){
      c.globalAlpha=(1-i/l)*.94;rect(c,x+i,y-Math.floor(i*.45),2,1,'#ffaeff');
    }
    c.globalAlpha=1;rect(c,x,y,2,1,'white');
  }
  // Stepped cloud ridges catching the sunset.
  function cloud(cx,y,width,height,shade,edge){
    for(let i=-width;i<width;i++){
      const d=i/width;
      const k=(.74+.153*Math.sin(i*.21)+.094*Math.sin(i*.47)+.04*Math.cos(i*1.2));
      const a=Math.floor(Math.max(0,1-d*d)*height*k);
      rect(c,cx+i,y-a,1,a,shade);
      if(a>0)rect(c,cx+i,y-a,1,1,edge);
    }
    for(let i=0;i<8;i++)rect(c,Math.floor(cx-width+rng()*width*1.65),y+Math.floor(rng()*5),Math.floor(rng()*width*.53),1,shade);
  }
  for(let i=0;i<22;i++){
    const x=Math.floor(w*rng()), y=Math.floor(h*(rng()*.18+.398));
    if(Math.abs(x-w/2)<w*.255&&y<h*.49)continue;
    cloud(x,y,Math.floor(8+rng()*29),Math.floor(2+rng()*7),'#ff83c652','#ffa2dd88');
  }
  const sun=gradient(c,sy-rad,2*rad,cold?['#fdffff','#a5ffff','#93c8ff','#7597f4']:['#fff9b6','#ffca73','#ff718c','#ff459a']);
  for(let j=-rad;j<=rad;j++){
    const t=j/rad;
    if(!cold&&level!==10&&t>-.18 && (j+rad)%Math.ceil(rad*.157)<Math.ceil((t+.185)*rad*.10))continue;
    const span=Math.round(Math.sqrt(rad*rad-j*j));
    rect(c,sx-span,sy+j,span*2,1,sun);
  }
  if(level===7||level===10){
    // Offset shadow for the crescent, centered shadow for the eclipse.
    const shift=level===7?-rad*.38:0;
    const radius=Math.floor(rad*(level===7?.89:.92));
    for(let j=-radius;j<=radius;j++){
      const span=Math.round(Math.sqrt(radius*radius-j*j));
      rect(c,Math.round(sx+shift)-span,sy+j,span*2,1,level===7?'#4853ac':'#170e2b');
    }
  }
  if(level===5||level===11){
    c.beginPath();c.ellipse(sx,sy,rad*1.72,rad*.24,-.38,0,Math.PI);c.lineWidth=3;c.strokeStyle='#67ffe5';c.stroke();
    c.beginPath();c.ellipse(sx,sy,rad*1.84,rad*.31,-.38,0,Math.PI);c.lineWidth=1;c.strokeStyle='#e3ffe8';c.stroke();
  }
  c.globalAlpha=cold||level===6?.22:1;
  cloud(Math.floor(w*.108),Math.floor(h*.493),Math.floor(w*.18),16,'#b348cc','#fc89cd');
  cloud(Math.floor(w*.897),Math.floor(h*.535),Math.floor(w*.19),10,'#cf51c3','#ff99bf');
  cloud(Math.floor(w*.35),Math.floor(h*.565),Math.floor(w*.20),7,'#d34dc7','#ffabbd');
  c.globalAlpha=1;terrain(c,w,h,level,rng);district(c,w,h,level);
  return c.canvas;
}
function towers(w,h,layer,level){
  const c=sheet(w,h),rng=randomSource(877+layer*421+level*33),int=n=>Math.floor(n*rng());
  const base=Math.round(.71*h);
  let x=0;
  const shades=[['#c151c0','#7733bb','#ff9fc3'],['#8236bd','#40229a','#f56ac7'],['#3f218c','#1b1457','#ad56fc'],['#221559','#110d3d','#7342de']][layer];
  while(x<w){
    const bw=6+layer*3+int(8+layer*3),edge=Math.abs(x/w-.5)*2;
    const ht=Math.round(h*(.102+int(13)*.01-layer*.019+Math.pow(edge,3)*(.10+layer*.025)));
    const y=base-ht;
    rect(c,x,y,bw,ht,gradient(c,y,ht,shades.slice(0,2)));
    rect(c,x,y,1,ht,shades[2]);rect(c,x,y,bw,1,shades[2]);
    rect(c,x+bw-3,y+1,3,ht,shades[1]);
    if(int(3)!==0){
      const p=x+int(bw-6),a=2+int(4);
      rect(c,p,y-a,6,a,shades[0]);rect(c,p,y-a,6,1,shades[2]);
      if(int(2)){
        const l=5+int(14);
        rect(c,p+2,y-a-l,1,l,shades[0]);rect(c,p+2,y-a-l,1,1,'#ffd9d9');
        if(layer>1)glow(c,p+2,y-a-l,4,'#ff3787ae');
      }
    }
    const lights=layer>1?['#7462f5','#e650bd','#5e37c1','#ff9cc7','#5996ff']:['#fa8cce','#ffbcba','#ae6cee'];
    let light=lights[int(lights.length)],wide=int(3)===1;
    for(let j=y+3;j<base;j+=3+int(2)){
      for(let k=x+2;k<x+bw-4;k+=wide?7:3){
        if(int(3)){
          c.globalAlpha=(4+int(7))/10;
          rect(c,k,j,wide?5:1+int(2),1+int(2),int(8)?light:lights[int(lights.length)]);
        }
      }
    }
    c.globalAlpha=1;
    if(layer>1&&int(3)===1){
      rect(c,x+bw-4,y+3,2,Math.min(ht-3,22),'#ff53ae');
      rect(c,x+bw-4,y+3,1,Math.min(ht-3,22),'#ffc7ed');
    }
    x+=bw+int(3);
  }
  return c.canvas;
}
function nearCity(w,h){
  const c=sheet(w,h),base=Math.floor(h*.72);
  for(let side=0;side<2;side++){
    c.save();if(side){c.translate(w,0);c.scale(-1,1)}
    const x=Math.round(w*.052),y=Math.round(h*(side?.394:.418));
    rect(c,0,y,x,base-y,'#150f42');rect(c,0,y,x,1,'#9959eb');rect(c,x-2,y,2,base-y,'#593ac6');
    for(let j=y+4;j<base;j+=6){
      rect(c,0,j,x-4,3,'#2c1a78');rect(c,0,j,x-4,1,j%4?'#794bd9':'#4844bb');
    }
    const pole=Math.floor(w*(side?.105:.143)),py=Math.floor(h*(side?.531:.489));
    rect(c,pole,py,2,base-py,'#160e45');rect(c,pole-3,py+3,8,1,'#140b37');
    rect(c,pole-2,py+3,1,2,'#140b37');rect(c,pole,py-1,2,1,'#ff65bb');
    for(let j=0;j<3;j++){
      c.beginPath();c.lineWidth=.8;c.strokeStyle='#201248';
      c.moveTo(-1,y-j*8);c.quadraticCurveTo(.5*pole,py+23-j*5,pole,py+4+j*2);
      c.quadraticCurveTo(pole*1.8,py+25+j*6,pole*2.45,py+16+j*9);c.stroke();
    }
    // Rooftop neon arrow signs.
    const left=Math.floor(w*.078),top=Math.floor(h*.586);
    rect(c,left-3,top-3,25,16,'#100a38');
    rect(c,left-2,top-2,23,14,'#6541c6');rect(c,left-1,top-1,21,12,'#281259');
    for(let j=0;j<3;j++){
      let a=left+1+j*6;
      for(let k=0;k<9;k++)rect(c,a+4-Math.abs(4-k),top+k,2,1,side?'#3cfafa':'#ff65c6');
    }
    glow(c,left+10,top+4,18,side?'#00ecfb42':'#fb319844');
    rect(c,left,top+13,2,18,'#100b30');rect(c,left+17,top+13,2,18,'#100b30');
    c.restore();
  }
  return c.canvas;
}
let skyline;
function backgroundLayers(w,h,id){
  if(id>=worldSize)return landscape(w,h,id);
  const layers=[0,1,2,3].map(i=>towers(w,h,i,id));
  layers.push(nearCity(w,h));
  return [sky(w,h,id),...layers.map(layer=>{
    if(!id)return layer;
    const c=sheet(w,h);c.filter=themes[id];c.drawImage(layer,0,0);return c.canvas;
  })];
}
function prepareSky(W,H,id){
  const unit=Math.max(1,Math.min(H/288,W/202));
  skyline=backgroundLayers(Math.ceil(W/unit),Math.ceil(H/unit),id);
}
function drawSky(c,W,H,travel){
  c.imageSmoothingEnabled=false;
  for(let i=0;i<skyline.length;i++){
    const offset=Math.floor(travel*[0,.025,.055,.11,.18,.26][i])%W;
    c.drawImage(skyline[i],-offset,0,W,H);
    if(offset)c.drawImage(skyline[i],W-offset,0,W,H);
  }
}
function floorStrip(c,x,y,width,depth,tile,scroll=0,block=false){
  c.save();c.beginPath();c.rect(x,y,width,depth);c.clip();
  const u=tile/24;
  rect(c,x,y,width,depth,'#0f0b33');
  for(let j=0;j<depth/tile;j++){
    for(let i=-1;i<width/tile+1;i++){
      const a=Math.round(x+i*tile-scroll%tile), b=y+tile*j;
      rect(c,a+u,b+u,tile-2*u,tile-2*u,block?'#5033a8':'#302071');
      rect(c,a+u*2,b+u*2,tile-4*u,tile-4*u,block?'#231b69':'#1b1451');
      rect(c,a+u*3,b+u*3,tile-6*u,tile-6*u,block?'#342384':'#20195b');
      for(let k=0;k<4;k++)rect(c,a+u*(k%2?19:3),b+u*(k>1?19:3),2*u,2*u,block?'#6845bf':'#362674');
      if(block){
        for(let n=0;n<5;n++)rect(c,a+(8+n)*u,b+(12-Math.abs(n-2))*u,3*u,2*u,'#9771ed');
      }
    }
  }
  if(!block)rect(c,x,y,width,depth,gradient(c,y,depth,['#1c115511','#0e0b37ca','#0a092afb','#0a092a']));
  const colors=block?['#efffff','#5afaff','#1895da']:['#ecfaff','#88ecff','#5669fa'];
  for(let i=0;i<3;i++)rect(c,x,y+i*u,width,u+.5,colors[i]);
  rect(c,x,y+3*u,width,u,'#151041');
  if(!block)rect(c,x,y+4*u,width,5*u,gradient(c,y+4*u,5*u,['#493dbeaa','#3929a300']));
  c.restore();
}
function popSpike(c,x,o,height){
  const center=x+o.w/2;
  glow(c,center,-8,54,'#ff791480');
  const slot=o.roof?0:-9;
  rect(c,x-4,slot,o.w+8,9,'#230d30');
  for(let i=0;i<6;i++)rect(c,x-1+12*i,slot+2,7,5,'#ffb62e');
  if(height>0){
    // Reveal a rigid blade from below the slot.
    c.save();
    c.beginPath();c.rect(x-2,-o.h-3,o.w+4,o.h+3);c.clip();
    spike(c,x,o.h-height,o.w,o.h);
    c.restore();
  }else{
    c.save();
    if(o.roof)c.translate(0,30);
    c.beginPath();
    c.moveTo(center,-48);c.lineTo(center+21,-12);c.lineTo(center-21,-12);c.closePath();
    c.fillStyle='#ffce38';c.fill();c.strokeStyle='#2c1033';c.lineWidth=3;c.stroke();
    if(o.roof){
      c.beginPath();c.moveTo(center-8,-21);c.lineTo(center,-29);c.lineTo(center+8,-21);
      c.lineWidth=5;c.stroke();
    }else{
      rect(c,center-3,-36,6,12,'#2c1033');rect(c,center-3,-22,6,5,'#2c1033');
    }
    c.restore();
  }
}

function spike(c,x,y,w,h){
  function tri(inset,top,col){
    c.fillStyle=col;c.beginPath();c.moveTo(x+inset,y);c.lineTo(x+w*.5,y-top);c.lineTo(x+w-inset,y);c.fill();
  }
  tri(-1,h+2,'#120b32');tri(w*.074,h*.89,'#ffb9dd');tri(w*.13,h*.72,'#ff438d');tri(w*.225,h*.53,'#710e55');
  rect(c,x,y-w*.053,w,w*.053,'#180d36');
}

// A short jet below the character responds to each fresh press in Tap Frenzy.
function thruster(c,x,y,size,power){
  const unit=size/16;
  c.save();c.translate(x,y+size*.45);c.scale(unit,unit);
  glow(c,0,5,13+8*power,'#ff973577');
  for(const offset of [-4,4]){
    rect(c,offset-2.5,-1,5,3,'#0b0828');
    rect(c,offset-2,1,4,1,'#9e96ff');
    const h=4+Math.round(7*power);
    rect(c,offset-2,2,4,h,'#ff5529');
    rect(c,offset-1,2,2,h+2,'#ffd637');
    rect(c,offset-1,2,2,h*.65,'#fffcc9');
  }
  c.restore();
}

function launchPad(c,x){
  glow(c,x,-17,48,'#ffffff80');
  rect(c,x-30,-13,60,13,'#100c30');
  rect(c,x-27,-10,54,8,'#ffffff');
  for(const border of [2,0]){
    for(const y of [-25,-38]){
      for(let i=-3;i<=3;i++){
        rect(c,x+i*4-2-border,y+Math.abs(i)*3-border,4+2*border,6+2*border,border?'#100c30':'#ffffff');
      }
    }
  }
}
function ceiling(c,x,w,h){
  rect(c,x,-216,w,104,'#170b38');
  for(let i=0;i<4;i++)rect(c,x+5,-206+i*22,w-10,7,'#62248a');
  rect(c,x,-119,w,7,'#ff76de');
  c.save();c.scale(1,-1);
  const count=Math.ceil(w/38);
  for(let k=0;k<count;k++)spike(c,x+k*w/count,h+40,w/count,40);
  c.restore();
}

function hoverSaw(c,x,o,height){
  const radius=o.w/2;
  c.save();
  c.translate(x+radius,-height);
  glow(c,0,0,radius*2,'#ff174fce');
  c.save();
  if(!save.reduced)c.rotate(t*3.6);
  c.beginPath();
  for(let i=0;i<12;i++){
    c.lineTo(radius,0);
    c.lineTo(radius*.65,radius*.26);
    c.rotate(Math.PI/6);
  }
  c.closePath();
  c.fillStyle='#ff375c';c.fill();
  c.strokeStyle='#fff0b8';c.lineWidth=2;c.stroke();
  c.restore();
  for(const [size,color] of [[.64,'#410d40'],[.51,'#ff3654'],[.39,'#220e35']]){
    c.beginPath();c.arc(0,0,radius*size,0,Math.PI*2);
    c.fillStyle=color;c.fill();
  }
  // The arrow stays upright while the teeth spin.
  if(o.passUnder)c.scale(1,-1);
  c.beginPath();c.moveTo(-6,3);c.lineTo(0,-3);c.lineTo(6,3);
  c.lineWidth=5;c.strokeStyle='#fffac4';c.stroke();
  c.restore();
}

function drawFlightCeiling(c,run,left,right){
  const {course,x}=run;
  const y=-flightCeiling(course,x);
  const slope=(305-flightCeiling(course,course.end))/course.end;
  c.save();
  c.beginPath();
  let from=left;
  for(const start of forks){
    const edge=(start-approachTime-.08)*course.speed-x;
    if(edge>from)c.rect(from,-400,edge-from,500);
    from=Math.max(from,(start+passageLength+.58)*course.speed-x);
  }
  if(from<right)c.rect(from,-400,right-from,500);
  c.clip();
  // Shear the underside to match the collision height ahead of the player.
  c.transform(1,slope,0,1,0,y);
  const neon=['#54fff0','#ffbb37','#ff4698'][course.world];
  rect(c,left,-38,right-left,38,'#130e31');
  rect(c,left,-37,right-left,3,'#725399');
  rect(c,left,-4,right-left,4,neon);
  for(let a=Math.floor((left+x)/96)*96-x;a<right;a+=96){
    rect(c,a,-32,92,24,'#3d285a');
    rect(c,a+3,-29,86,18,'#1d163c');
    for(let j=0;j<3;j++){
      const b=a+9+j*15;
      c.fillStyle=neon;
      c.beginPath();c.moveTo(b,-27);c.lineTo(b+9,-27);c.lineTo(b+17,-13);c.lineTo(b+8,-13);c.fill();
    }
    glow(c,a+70,-19,24,neon+'88');
    c.beginPath();c.moveTo(a+61,-24);c.lineTo(a+70,-16);c.lineTo(a+79,-24);
    c.strokeStyle='#fff3cf';c.lineWidth=4;c.stroke();
  }
  c.save();
  c.beginPath();c.rect(left,0,right-left,100);c.clip();
  for(const o of course.ceilingSaws){
    const dx=o.x-x;
    if(dx+o.w<left||dx-o.w>right)continue;
    const axle=ceilingSawY(run,o);
    if(axle!==null)hoverSaw(c,dx-o.w/2,o,axle-o.roof);
    else if(!o.hidden){
      rect(c,dx-25,0,50,5,'#30132f');
      for(let j=-1;j<=1;j++){
        const a=dx+j*14;
        c.beginPath();c.moveTo(a-5,4);c.lineTo(a,10);c.lineTo(a+5,4);
        c.lineWidth=3;c.strokeStyle='#ffbe37';c.stroke();
      }
    }
  }
  c.restore();
  c.scale(1,-1);
  for(const o of course.ceilingSpikes){
    const dx=o.x-x;
    if(dx-o.w/2>right)break;
    if(dx+o.w/2<left)continue;
    const height=ceilingDepth(run,o);
    if(o.dropTime&&!o.hidden){
      rect(c,dx-17,-3,34,6,'#250d31');
      for(let i=-1;i<=1;i++)rect(c,dx+i*10-3,-1,6,3,'#ffbd33');
      if(!height){
        c.beginPath();c.moveTo(dx-8,-7);c.lineTo(dx,-15);c.lineTo(dx+8,-7);
        c.lineWidth=4;c.strokeStyle='#ffda48';c.stroke();
      }
    }
    if(height)spike(c,dx-o.w/2,0,o.w,height);
  }
  c.restore();
}

// Sample the same curved walls used for passage collisions.
function drawPassages(c,p,left,right){
  const {course,x}=p;
  const options=course.world===2?[1,2,-1]:[1,-1];
  forks.forEach((time,index)=>{
    const start=time*course.speed,end=start+passageLength*course.speed;
    if(start-x>right+course.speed*approachTime||end-x+course.speed*.5<left)return;
    const steering=index===p.fork&&forkAhead(p);
    const entered=p.routes[index];
    const lanes=entered?[entered]:options;
    const active=steering?openingAt(p):entered;
    const half=passageHalf(course,start),tail=passageHalf(course,end);
    const width=end-start;
    c.save();c.translate(start-x,0);
    // Open the ground for the full approach, so the low route is flyable.
    const shaft=course.speed*approachTime;
    const low=passageCenter(course,start,-1)-half;
    if(!entered||entered===-1){
      rect(c,-shaft,-5,shaft,5-low,'#100928');
      rect(c,-shaft,-low,shaft,3,'#ff73ec');
    }
    if(steering){
      const y=-p.y-SIZE/2;
      c.save();c.setLineDash([6,7]);c.lineWidth=2;
      c.strokeStyle=active?'#9affcf':'#ff898e';
      c.beginPath();c.moveTo(x-start+23,y);c.lineTo(0,y);c.stroke();c.restore();
    }
    // The solid bands between openings are impassable.
    const borders=lanes.map(l=>-passageCenter(course,start,l));
    for(let i=1;i<borders.length;i++){
      const y=borders[i-1]+half,h=borders[i]-half-y;
      rect(c,-5,y,10,h,'#471438');
      rect(c,-4,y,4,h,'#ff567a');
      for(let k=4;k<h-5;k+=13)rect(c,-4,y+k,8,4,'#fff1c9');
    }
    if(!p.visited&&!entered&&index===course.world){
      const dx=course.ringX-start,ledge=course.ringY-course.ringRadius*1.15;
      rect(c,dx-44,-ledge,88,ledge-low,'#241340');
      rect(c,dx-44,-ledge,88,4,'#ffcf60');
      secretRing(c,p,dx,-course.ringY);
    }
    lanes.forEach(lane=>{
      const color=lane===1?'#44fff0':lane===2?'#ffdf5e':'#ff73ec';
      const a=passageCenter(course,start,lane),b=passageCenter(course,end,lane);
      const chosen=active===lane;
      if(steering){
        glow(c,0,-a,half*1.3,color+(chosen?'99':'33'));
        rect(c,-21,-a-half,24,5,color);rect(c,-21,-a+half-5,24,5,color);
      }
      // Draw just the exit ramp. Entry is controlled by actual altitude.
      {
        const edge=width,distance=.5*course.speed,y=b,r=tail;
        const junction=(flightCeiling(course,start+edge+distance)+98)/2;
        const ramp=new Path2D();
        for(let i=0;i<=24;i++){
          const dx=distance*i/24;
          const mix=rampMix((edge+dx)/course.speed);
          ramp.lineTo(edge+dx,-junction+(junction-y)*mix);
        }
        c.save();
        if(lane===-1){
          const cut=new Path2D();cut.rect(-400,-6,width+800,200);c.clip(cut);
          c.strokeStyle='#110c31';c.lineWidth=r*2;c.stroke(ramp);
        }
        c.restore();
        c.save();c.setLineDash([10,10]);c.lineWidth=chosen?5:3;
        c.strokeStyle=color+(chosen?'ff':'99');c.stroke(ramp);c.restore();
      }
      const top=new Path2D(),base=new Path2D(),tube=new Path2D();
      for(let i=0;i<=64;i++){
        const dx=width*i/64;
        const y=-routeCenter(course,index,lane,start+dx);
        const r=passageHalf(course,start+dx);
        tube.lineTo(dx,y-r);top.lineTo(dx,y-r);base.lineTo(dx,y+r);
      }
      for(let i=64;i>=0;i--){
        const dx=width*i/64;
        tube.lineTo(dx,-routeCenter(course,index,lane,start+dx)+passageHalf(course,start+dx));
      }
      tube.closePath();
      c.fillStyle=lane===-1?'#100928':chosen?'#090e32d9':'#120c30ac';c.fill(tube);
      if(chosen){c.fillStyle=color+'28';c.fill(tube)}
      c.lineWidth=lane===-1?9:6;c.strokeStyle=lane===-1?'#642565':'#151536';
      c.stroke(top);c.stroke(base);
      c.lineWidth=3;c.strokeStyle=color;c.stroke(top);c.stroke(base);
      const hazards=course.passages[index][lane]||[];
      for(let dx=28;dx<width;dx+=86){
        if(hazards.some(o=>!o.hidden&&Math.abs(o.x-start-dx)<38+o.travel))continue;
        const y=-routeCenter(course,index,lane,start+dx);
        const slope=routeCenter(course,index,lane,start+dx-5)-routeCenter(course,index,lane,start+dx+5);
        c.save();c.translate(dx,y);c.rotate(Math.atan2(slope,10));
        c.globalAlpha=chosen||dx===28?1:.42;
        if(chosen)glow(c,0,0,30,color+'75');
        c.strokeStyle=color;c.lineWidth=5;
        c.beginPath();c.moveTo(-7,-10);c.lineTo(4,0);c.lineTo(-7,10);c.stroke();
        c.restore();
      }
      for(const o of hazards){
        const dx=routeSawX(p,o)-start;
        if(o.type==='saw'){
          const axle=routeSawY(p,o);
          if(axle===null)continue;
          if(o.hidden){c.save();c.clip(tube)}
          hoverSaw(c,dx-o.w/2,o,axle);
          if(o.hidden)c.restore();
        }else{
          c.save();c.translate(dx,-o.wall);c.scale(1,-o.side);
          const height=routeSpikeHeight(p,o);
          if(o.extend&&!o.hidden){
            rect(c,-27,-3,54,8,'#240f36');
            for(let i=-2;i<=2;i++)rect(c,i*10-3,-1,6,4,'#ffbd33');
            if(!height){
              c.beginPath();c.moveTo(-10,-8);c.lineTo(0,-18);c.lineTo(10,-8);
              c.lineWidth=4;c.strokeStyle='#ffda48';c.stroke();
            }
          }
          if(height)spike(c,-o.w/2,0,o.w,height);
          c.restore();
        }
      }

    });
    c.restore();
  });
}

function secretRing(c,p,x,y){
  const {ringX,revealTime,ringRadius}=p.course;
  const speed=p.course.sections?emberSection(p).speed:p.course.speed;
  const remaining=(ringX-p.x)/speed;
  if(remaining>revealTime||remaining<-.12)return;
  c.save();c.translate(x,y);c.scale(ringRadius/32,ringRadius/32);
  c.globalAlpha*=Math.min(1,(revealTime-remaining)*8);
  goldRing(c,0,0);
  c.restore();
}
function goldRing(c,x,y){
  c.save();c.translate(x,y);
  glow(c,0,0,62,'#ffac24bb');
  c.fillStyle='#32124b';c.beginPath();c.arc(0,0,30,0,Math.PI*2);c.fill();
  glow(c,0,0,28,'#f79f5788');
  star(c,0,0,7,'#fff4aa');
  for(const [radius,color,width] of [[33,'#401538',9],[33,'#ffba20',5],[29,'#fffab7',2]]){
    c.strokeStyle=color;c.lineWidth=width;
    c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.stroke();
  }
  if(!save.reduced)c.rotate(t*1.6);
  for(let i=0;i<4;i++){star(c,33,0,4,'#fff9d0');c.rotate(Math.PI/2)}
  c.restore();
}
function drawCoin(c,x,y){
  glow(c,x,y,33,'#ffb41caa');
  c.save();c.translate(x,y);
  if(!save.reduced)c.scale(.78+.22*Math.cos(t*6+y),1);
  for(const [r,color] of [[16,'#4a1533'],[14,'#fffaa0'],[12,'#ffbb21'],[9,'#d5780b'],[7,'#ffda31']]){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  rect(c,-2,-6,4,12,'#fffce5');star(c,-8,-10,3,'white');c.restore();
}

function vaultView(){
  const s=Math.min((W-24)/vaultWidth,H*.62/vaultHeight);
  return {x:(W-vaultWidth*s)/2,y:(H-vaultHeight*s)/2,s};
}
function drawVault(c,p){
  const {x,y,s}=vaultView(),room=p.room;
  const neon=['#4affed','#ff83ce','#ba95ff','#ff734d'][p.course.world];
  rect(c,0,0,W,H,'#060323df');
  c.save();c.translate(x,y);c.scale(s,s);
  for(const [d,color] of [[0,'#090729'],[4,'#ffdf7a'],[8,'#874965'],[15,'#382559'],[19,neon],[21,'#100b32']]){
    const w=vaultWidth-d,h=vaultHeight-d,b=34-d*.4;
    c.beginPath();c.moveTo(d+b,d);c.lineTo(w-b,d);c.lineTo(w,d+b);c.lineTo(w,h-b);
    c.lineTo(w-b,h);c.lineTo(d+b,h);c.lineTo(d,h-b);c.lineTo(d,d+b);c.closePath();
    c.fillStyle=color;c.fill();
  }
  for(let i=0;i<14;i++)for(let j=0;j<10;j++){
    rect(c,27+i*42,26+j*41,40,39,(i+j)%2?'#20164b':'#241951');
  }
  glow(c,320,230,235,neon+'32');
  c.save();c.translate(320,230);
  for(const r of [92,138,260]){
    c.strokeStyle=neon+'55';c.lineWidth=2;c.beginPath();c.ellipse(0,0,r,r*.66,0,0,Math.PI*2);c.stroke();
  }
  for(const a of [-1,1])for(const b of [-1,1]){
    c.save();c.scale(a,b);c.translate(287,197);c.rotate(Math.PI/4);
    for(const [r,color] of [[18,'#110c32'],[14,'#ffd26c'],[10,'#51336f'],[7,neon]])rect(c,-r,-r,r*2,r*2,color);
    glow(c,0,0,36,neon+'99');star(c,0,0,6,'white');c.restore();
  }
  c.rotate(Math.PI/4);
  for(const [r,color] of [[36,'#100a36'],[33,neon],[30,'#332461'],[24,'#15113f']])rect(c,-r,-r,2*r,2*r,color);
  star(c,0,0,19,neon);c.restore();
  for(const saw of p.course.vaultSaws){
    c.beginPath();
    c.ellipse(320,230,260*saw.radius,172*saw.radius,0,saw.angle-.56,saw.angle+.56);
    c.strokeStyle='#ff547d99';c.lineWidth=3;c.stroke();
  }
  for(const coin of p.course.pickups)if(!p.collected.has(coin))drawCoin(c,coin.x,coin.y);
  for(const {x,y} of p.course.vaultSpikes){
    glow(c,x,y,24,'#ff1755bb');
    spike(c,x-16,y+12,32,28);
  }
  for(const saw of room.saws)hoverSaw(c,saw.x-16,{w:32},-saw.y);
  if(room.target)star(c,room.target.x,room.target.y,10,'white');
  glow(c,room.x,room.y,48,neon+'99');
  sprite(c,save.selected,room.x,room.y,32,0);c.restore();
}

function shieldBubble(c,x,y,r){
  c.save();c.translate(x,y);
  const glass=c.createRadialGradient(-r*.2,-r*.3,0,0,0,r);
  glass.addColorStop(0,'#59fbff09');glass.addColorStop(.74,'#37ceff28');glass.addColorStop(1,'#38faff99');
  c.fillStyle=glass;c.strokeStyle='#83ffff';c.lineWidth=2.5;
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.stroke();
  c.strokeStyle='white';c.lineCap='round';
  c.beginPath();c.arc(0,0,r-5,3.7,4.4);c.stroke();
  star(c,r*.72,r*.59,4,'#ddffff');
  c.restore();
}
function drawPower(c,point,shield){
  const x=point.x-run.x,y=-point.y;
  c.save();c.translate(x,y);
  glow(c,0,0,50,shield?'#26e6ff99':'#ffb428aa');
  c.beginPath();c.arc(0,0,25,0,Math.PI*2);c.fillStyle='#101238';c.fill();
  if(shield){
    shieldBubble(c,0,0,23);
    c.beginPath();c.moveTo(0,-13);c.lineTo(12,-9);c.lineTo(10,5);c.lineTo(0,14);c.lineTo(-10,5);c.lineTo(-12,-9);c.closePath();
    c.fillStyle='#3cfbff';c.fill();c.strokeStyle='white';c.lineWidth=2;c.stroke();
    c.fillStyle='#0877d0';c.beginPath();c.moveTo(0,-10);c.lineTo(9,-7);c.lineTo(7,4);c.lineTo(0,10);c.fill();
  }else{
    c.lineWidth=4;c.strokeStyle='#ffb329';c.stroke();
    c.lineWidth=1.5;c.strokeStyle='#fffba6';c.stroke();
    c.fillStyle='#ffdf4c';c.font='900 26px Arial';c.textAlign='center';c.fillText('2×',0,9);
    star(c,-17,-17,6,'#fffbd2');star(c,19,14,4,'white');
  }
  c.restore();
}
