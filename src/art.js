// Wide, beveled pixel lettering. Each row is a bitmap, including the counters.
const alphabet={
 A:[30,63,51,51,63,51,51],B:[62,63,51,62,51,63,62],C:[31,63,48,48,48,63,31],
 D:[62,63,51,51,51,63,62],E:[63,63,48,62,48,63,63],F:[63,63,48,62,48,48,48],
 G:[31,63,48,55,51,63,31],H:[51,51,51,63,51,51,51],I:[15,15,6,6,6,15,15],
 J:[15,15,3,3,51,63,30],K:[51,51,54,60,54,51,51],L:[48,48,48,48,48,63,63],
 M:[99,119,127,107,99,99,99],N:[51,51,59,63,55,51,51],O:[30,63,51,51,51,63,30],
 P:[62,63,51,63,62,48,48],Q:[30,63,51,51,55,62,29],R:[62,63,51,62,60,54,51],
 S:[31,63,48,30,3,63,62],T:[63,63,12,12,12,12,12],U:[51,51,51,51,51,63,30],
 V:[51,51,51,51,51,30,12],W:[99,99,99,107,127,119,99],X:[51,51,30,12,30,51,51],
 Y:[51,51,51,30,12,12,12],Z:[63,63,6,12,24,63,63],
 '0':[30,63,51,51,51,63,30],'1':[4,12,28,12,12,30,30],'2':[62,63,3,30,48,63,63],
 '3':[62,63,3,30,3,63,62],'4':[51,51,51,63,31,3,3],'5':[63,63,48,62,3,63,62],
 '6':[31,63,48,62,51,63,30]
};
let svgIndex=0;
function letters(str,color='white'){
  let x=0,d='';
  for(let ch of str.toUpperCase()){
    if(ch===' '){x+=3;continue}
    const w=ch==='I'?4:'MW'.includes(ch)?7:6;
    alphabet[ch].forEach((row,y)=>{
      for(let i=0;i<w;i++)if(row&(1<<(w-1-i)))d+='M'+(x+i)+' '+y+'h1v1h-1z';
    });
    x+=w+1;
  }
  const id='px'+(++svgIndex), mint=color==='mint',ink=color==='ink';
  const front=mint?'#51fff1':ink?'#111335':'#ffffff',bottom=mint?'#14d8de':ink?'#111335':'#e4edff';
  return `<svg aria-label="${str}" role="img" class="word" viewBox="-.8 -.8 ${x+.6} 9.6" xmlns="http://www.w3.org/2000/svg">
  <defs>
  <linearGradient id="${id}g" x2="0%" y2="100%"><stop offset=".68" stop-color="${front}"/><stop offset=".69" stop-color="${bottom}"/></linearGradient>
  <path id="${id}p" d="${d}"/></defs>
  ${ink?'':`<g stroke="#0e0a31" stroke-width="1.45"><use href="#${id}p"/><use href="#${id}p" y="1"/></g><use href="#${id}p" y=".92" stroke-width=".08" stroke="${mint?'#08768f':'#7860cd'}" fill="${mint?'#08768f':'#7860cd'}"/>`}
  <use href="#${id}p" stroke="url(#${id}g)" stroke-width=".09" fill="url(#${id}g)"/></svg>`;
}
const icons={
 coin:'<path fill="#c36617" d="M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2z"/><path fill="#ffdb28" d="M5 0h6v1h2v2h1v2h1v5h-1v2h-2v1h-2v1H5v-1H3v-2H2V9H1V5h1V3h2V1h1z"/><path fill="#fffba2" d="M5 1h6v1H5v2H3v4H2V4h1V3h2z"/><path fill="#e98d12" d="M6 3h4v1h2v6h-2v2H6v-1H4V5h2z"/><path fill="#ffe540" d="M7 4h2v7H7z"/><path fill="#fffac0" d="M7 4h2v4H7z"/>',
 shop:'<path fill="#ece9ff" d="M1 7h14v8H1z"/><path fill="#36245d" d="M3 9h5v4H3zm7 0h3v6h-3z"/><path fill="#bc96ff" d="M2 1h12l2 4v2h-1v1h-2V7h-2v1H9V7H7v1H5V7H3v1H1V7H0V5z"/><path fill="white" d="M5 1h2v6H4V5zm4 0h2l1 4v2H9z"/>',
 left:'<path d="M10 1h3v3h-2v2H9v2H7v1h2v2h2v2h2v3h-3v-1H8v-2H6v-2H4v-1H3V7h1V6h2V4h2V2h2z"/>',
 play:'<path d="M2 1h2v1h2v1h2v1h2v1h2v1h2v1h1v2h-1v1h-2v1h-2v1h-2v1H6v1H4v1H2z"/>',
 pause:'<path d="M2 2h4v12H2zm8 0h4v12h-4z"/>',
 cross:'<path d="M2 2l12 12M2 14 14 2" stroke="currentColor" stroke-width="3"/>',
 check:'<path fill="none" stroke="currentColor" stroke-width="3" d="m1 8 4 4L15 2"/>'
};
function icon(id){return '<svg aria-hidden="true" class="icon '+id+'" fill="currentColor" viewBox="0 0 16 16">'+icons[id]+'</svg>'}
const cast=[
 ['Bolt',0,'#31f6f6','#009bbe','#beffff'],
 ['Mochi',50,'#ff90cc','#d24da3','#ffdeed'],
 ['Ember',70,'#ff8641','#d43530','#ffde82'],
 ['Sprout',80,'#98f34c','#29984e','#ecff98'],
 ['Glitch',100,'#b587ff','#6122c2','#fed0ff'],
 ['Bee Byte',110,'#ffda23','#ec8724','#fff6ad'],
 ['Ghost',120,'#edf1ff','#88a4ed','#ffffff'],
 ['Ninja',140,'#424365','#22213c','#7573aa'],
 ['King',170,'#ffe042','#e88718','#ffffba'],
 ['ALIEN',500,'#56ffa4','#099574','#d3ff94'],
 ['MONSTER',1000,'#ff4565','#a81b59','#ff9888'],
 ['KNIGHT',10000,'#a9c7ef','#455e9a','#f4fcff'],
 ['Void Guardian',null,'#b672ff','#5526dc','#70fff9'],
 ['VOID KING',50000,'#bc74ff','#6020bd','#ffcf38'],
 ['GOD',null,'#fffbed','#ffb62b','#87faff']
];
// Character IDs are stored in player saves.
const guardianId=12,voidKingId=13,godId=14;
function godSprite(c,r,white,gold,ice){
  const pulse=save.reduced?.5:.5+.5*Math.sin(t*3);
  const ink='#24133b',bronze='#b85a14',shade='#a8c6ed';
  glow(c,10,7,21+pulse*3,'#ffdc6fef');
  glow(c,10,-4,11,'#fffca9eb');
  // Floating halo, swept wings and a faceted sun mask.
  r(4,-6,12,1,gold);r(3,-5,14,1,white);r(4,-4,12,1,gold);
  r(1,0,18,20,ink);r(0,2,20,16,ink);
  for(let side=0;side<2;side++){
    c.save();
    if(side){c.translate(20,0);c.scale(-1,1)}
    for(let i=0;i<3;i++){
      const x=-6+i,y=2+4*i;
      r(x,y,2-x,3,bronze);r(x,y,2,2,white);
      r(x+1,y+1,1-x,2,white);r(x+2,y+3,-x,1,gold);
    }
    r(1,2,9,15,gold);r(2,1,8,17,white);r(3,17,7,2,gold);
    r(2,5,8,10,ink);r(2,4,4,2,gold);r(4,5,4,2,white);
    r(2,12,2,4,shade);r(3,14,4,3,white);r(6,15,4,2,shade);
    r(4,8,3,3,ice);r(6,9,3,3,ice);r(5,9,2,1,white);
    glow(c,6,10,5,'#60edff99');
    star(c,-3,15+2*pulse,1,white);
    c.restore();
  }
  r(8,1,4,5,bronze);r(7,2,6,3,gold);r(9,-1,2,9,gold);
  r(9,2,2,2,white);r(9,14,2,4,gold);r(9,15,2,2,white);
}
function voidKingSprite(c,r,main,low,gold){
  const pulse=save.reduced?.5:.5+.5*Math.sin(t*3);
  const ink='#100523',amber='#c46913',shine='#fff5a2';
  glow(c,10,12,17+3*pulse,'#ad35ffff');
  glow(c,10,2,16-2*pulse,'#ffbe36ed');
  r(1,1,18,19,ink);r(0,3,20,15,ink);
  for(let side=0;side<2;side++){
    c.save();
    if(side){c.translate(20,0);c.scale(-1,1)}
    // A gold crown with amethysts above the visor.
    r(0,-3,3,8,amber);r(0,-3,2,5,shine);r(1,-2,2,5,gold);
    r(2,0,8,6,amber);r(3,0,7,4,gold);r(4,-2,2,5,gold);
    r(4,-2,2,1,shine);r(3,2,3,2,low);r(4,2,1,1,main);
    r(1,5,8,1,shine);
    r(1,6,2,11,low);r(1,6,1,8,main);
    r(2,14,2,4,gold);r(4,16,3,2,amber);r(4,16,2,1,shine);
    r(6,17,4,2,low);r(8,16,2,2,main);
    glow(c,6,11,5,'#9523ffdd');
    r(4,9,2,3,main);r(6,10,3,3,main);r(5,10,1,2,'white');r(6,11,2,1,'white');
    c.restore();
  }
  r(9,-5,2,12,shine);r(8,-3,4,9,gold);r(7,0,6,5,shine);
  r(9,-1,2,7,low);r(8,1,4,3,main);r(9,1,2,2,'white');
  star(c,-2,6+pulse*4,1,shine);star(c,22,14-pulse*4,1,gold);
}
function guardianSprite(c,r,main,low,hi){
  const pulse=save.reduced?.5:.5+.5*Math.sin(t*3);
  const ink='#080423',violet='#34136e';
  const aura=c.createRadialGradient(10,9,8,10,9,18+pulse*4);
  aura.addColorStop(0,'#edfcff');
  aura.addColorStop(.24,'#b48bffef');
  aura.addColorStop(.56,'#8932ff99');
  aura.addColorStop(1,'#7d28ff00');
  r(-13,-14,46,46,aura);
  // Mirrored, stepped pauldrons and a split crown around a hollow visor.
  for(let side=0;side<2;side++){
    c.save();
    if(side){c.translate(20,0);c.scale(-1,1)}
    r(1,0,9,20,hi);r(0,1,2,17,main);r(1,1,9,18,ink);
    r(2,2,8,5,low);r(2,3,6,2,main);
    r(-1,-5,3,9,ink);r(0,-2,4,8,ink);r(2,1,4,6,ink);
    r(0,-5,1,6,hi);r(1,-2,2,5,main);r(2,2,2,3,low);
    r(4,5,3,2,main);r(6,6,2,2,violet);
    r(1,7,2,10,low);r(2,13,2,5,main);r(4,16,3,2,low);
    r(4,9,3,2,hi);r(6,10,3,2,hi);r(5,9,2,1,'white');
    r(7,14,3,1,violet);r(8,15,2,2,main);
    r(3,0,4,2,'#edd2ff');
    c.restore();
  }
  glow(c,10,2,7,'#f13bffdf');
  r(9,-3,2,10,ink);r(7,0,6,4,ink);r(8,0,4,4,hi);r(9,-2,2,8,hi);r(9,0,2,3,'white');
  for(const x of [6,14])glow(c,x,10,4,'#4affff88');
  for(const x of [-3,23])star(c,x,5+(x<0?pulse:1-pulse)*5,1,'#fcf1ff');
}
function sprite(c,id,x,y,size,angle=0){
  const [,,main,low,hi]=cast[id],dark='#090b27',white='#fff';
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size/20,size/20);c.translate(-10,-10);
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w+.018,h+.018)};
  if(id===godId){godSprite(c,r,main,low,hi);c.restore();return}
  if(id===voidKingId){voidKingSprite(c,r,main,low,hi);c.restore();return}
  if(id===guardianId){guardianSprite(c,r,main,low,hi);c.restore();return}
  r(1,0,18,20,dark);r(0,1,20,18,dark);r(1.3,1.3,17.4,17.4,low);r(1.3,1.3,16,15.4,main);
  r(2,1.4,15,1.3,hi);r(1.4,2,1.3,12,hi);r(3,3,3,1,white);r(3,4,1,1,white);
  const eyes=(y=7,clr=dark)=>{for(let a of [6,14]){r(a,y,2.8,4.5,clr);r(a+.3,y+.4,1,1,white)}};
  if(!id){
    eyes();r(10,12,5,1.4,dark);r(14,11,1,1,dark);r(4.5,12,3,1,low);
  }else if(id===1){
    for(let a of [2,13]){r(a,-3,5,5,dark);r(a+1,-2,3,5,main);r(a+2,-1,1,3,hi)}
    eyes(8);r(4,13,3,1,'#ff4488');r(16,13,2,1,'#ff4488');r(10,13,3,1,dark);r(11,12,1,1,dark);
  }else if(id===2){
    r(4,11,14,5,hi);eyes(7);r(10,11,3,2,dark);r(3,1,3,3,dark);r(15,1,3,3,dark);
  }else if(id===3){
    r(9,-3,2,5,dark);r(10,-5,6,4,dark);r(11,-4,4,2,main);eyes(8);r(10,13,3,2,dark);
  }else if(id===4){
    r(3,6,16,7,dark);r(5,8,12,3,'#fc54e3');r(6,8,5,2,hi);r(13,8,3,2,white);r(10,14,4,1,dark);
  }else if(id===5){
    r(2,3,2,13,dark);r(5,3,2,13,dark);r(3,-2,3,4,dark);r(13,-2,3,4,dark);eyes(7);r(10,12,3,1,dark);
  }else if(id===6){
    eyes(6);r(10,11,3,4,dark);for(let a=3;a<18;a+=5)r(a,17,2,3,dark);
  }else if(id===7){
    r(0,4,20,3,'#fa3657');r(4,8,14,5,dark);r(6,9,3,2,white);r(14,9,3,2,white);r(-4,5,6,2,'#fa3657');
  }else if(id===8){
    r(2,-5,16,7,dark);r(3,-4,14,5,main);r(5,-5,4,3,dark);r(11,-5,4,3,dark);r(9,-2,2,2,'#ff4164');eyes();r(9,13,5,1,dark);
  }else if(id===9){
    // Twin antennae and large angled eyes.
    for(const x of [4,14]){
      r(x,-3,2,5,dark);r(x-1,-5,4,4,dark);r(x,-4,2,2,'#fb89ff');
    }
    for(let i=0;i<2;i++){
      const x=4+i*8;
      r(x,7,5,5,dark);r(x+i,6,4,1,dark);r(x+2-i*2,12,3,1,dark);
      r(x+1,7,2,2,white);r(x+3,10,1,1,low);
    }
    r(9,14,3,1,dark);r(9,3,3,2,low);
  }else if(id===10){
    // A horned cyclops with a pair of fangs.
    for(const x of [1,14]){
      r(x,-2,5,5,dark);r(x+1,-4,3,3,dark);
      r(x+1,-1,3,3,'#ffcb55');r(x+2,-3,1,4,'#fff9ba');
    }
    r(6,3,9,9,dark);r(5,5,11,5,dark);r(7,4,7,7,white);r(6,5,9,5,white);
    r(9,5,5,5,'#ffad22');r(10,5,3,5,dark);r(10,5,1,2,white);
    r(4,13,13,4,dark);r(8,16,5,1,'#ff6986');
    for(const x of [5,13]){r(x,13,3,2,white);r(x+1,15,1,1,white)}
  }else if(id===11){
    // Silver helm, gold trim, and swept crimson plume.
    r(3,-5,10,5,dark);r(1,-4,5,4,dark);r(4,-4,8,2,'#ff3157');r(2,-3,4,2,'#ff3157');
    r(5,-4,5,1,'#ff94a6');r(9,-2,3,4,'#ffba35');
    r(8,1,4,5,low);r(9,1,2,5,hi);
    r(1,5,18,7,dark);r(1,5,18,2,'#ffbd24');r(2,5,14,1,'#fff1a0');
    r(5,8,5,2,'#5efaff');r(13,8,5,2,'#5efaff');
    r(10,6,3,10,main);r(10,6,1,10,white);
    r(1,8,3,3,'#ffc236');r(2,8,1,1,white);
    for(const a of [5,8,14,17])r(a,13,1,4,dark);
  }
  c.restore();
}

// Stable IDs keep trail purchases independent of character unlocks.
const trails=[
 ['Classic',0,[]],
 ['Blaze',30,['#ff4530','#ff9317','#ffed85']],
 ['Bubbles',50,['#5afaff','#34afff','#b9ffff']],
 ['Hearts',75,['#ff418e','#ff97d5','#ffcedd']],
 ['Stardust',100,['#ffaf1b','#ffdf48','#fff9c7']],
 ['Toxic',150,['#69ef24','#dbff34','#00fa80']],
 ['Frost',200,['#4eaeff','#92edff','#f6ffff']],
 ['Volt',300,['#8d55fa','#ea80ff','#ffffff']],
 ['Orbit',450,['#ff6fa4','#62efff']],
 ['Galaxy',650,['#6041fc','#ad79ff','#ff83e6','#ffffff']],
 ['Rainbow',1000,['#ff4869','#ff9b32','#ffef4e','#57ff91','#4edaff','#bc88ff']],
 ['Void Flame',null,['#6400ff','#a62aff','#e395ff','#fff2ff']],
 ['Divine Flame',null,['#ee800b','#ffc321','#fff492','#ffffff']]
];
// Trail IDs persist in existing saves.
const voidTrailId=11,divineTrailId=12;
// Sample the actual jump path in play and a short arc in the shop and lobby.
function paintTrail(c,id,time,x,y,size,path){
  const colors=trails[id][2],n=path?path.length:23;
  if(!n)return;
  c.save();c.translate(x,y);c.scale(size/40,size/40);
  if(id===voidTrailId||id===divineTrailId){
    const divine=id===divineTrailId;
    // Follow the recorded jump arc. Flame tongues taper and drift up as they cool.
    const points=[];
    for(let i=0;i<n;i++){
      const p=path?.[n-1-i],d=i/n;
      const a=p?(p.x-run.x)*40/SIZE:-i*4.8;
      const b=(p?(run.y-p.y)*40/SIZE:0)-12*d*d+Math.sin(d*9-time*6)*6*d;
      points.push([a,b]);
      c.globalAlpha=.78*(1-d);
      glow(c,a,b,(divine?35:28)-9*d,divine?'#ffcf38d9':'#9700ffbd');
    }
    c.globalAlpha=1;
    function flame(offset,width,length,phase,color){
      const end=Math.min(n-1,Math.floor((n-1)*length));
      if(!end)return;
      c.fillStyle=color;c.beginPath();
      for(const side of [-1,1]){
        for(let j=0;j<=end;j++){
          const i=side===1?j:end-j,u=i/end;
          const [a,b]=points[i];
          const wave=Math.sin(i*.83-time*9+phase);
          const bend=offset*(.75+u*.65)+u*(wave*4+Math.sin(i*.44-time*6+phase)*3);
          const r=width*Math.pow(1-u,.68)*(1+.24*Math.sin(i*1.72-time*12+side+phase));
          c.lineTo(a,Math.round(b+bend+side*r));
        }
      }
      c.closePath();c.fill();
    }
    flame(0,21,1,0,colors[0]);
    for(const side of [-1,1]){
      const reach=.77+.13*Math.sin(time*7+side*2);
      flame(side*11,9,reach,side*2,colors[1]);
      flame(side*11,4,reach-.08,side*2,colors[2]);
    }
    flame(0,17,.94,0,colors[1]);
    flame(0,13,.84,0,colors[2]);
    flame(0,10,.75,0,colors[3]);
    if(divine){
      for(const side of [-1,1])flame(side*8,4,.87,side*2,'#fffefa');
      flame(0,8,.86,0,'#ffffff');
    }else{
      flame(0,8,.68,0,'#270054');
      flame(0,5,.56,0,'#0a0225');
    }
    for(let j=0;j<9;j++){
      const age=(time*1.3+j*.618)%1;
      const [a,b]=points[Math.floor((.3+.7*age)*(n-1))];
      const y=b+(j%3?-1:1)*(12+age*16+5*Math.sin(j*9+time*5));
      c.globalAlpha=1-age;
      const s=4-age*3;
      glow(c,a,y,s*2.8,divine?'#ffd338':'#d863ff');
      if(divine)star(c,a,y,s*1.4,j%2?'#fff':'#ffdf54');
      else{rect(c,a,y,s,s,colors[3]);rect(c,a+s,y+1,s,.5*s,colors[1])}
    }
    c.restore();return;
  }
  for(let i=n-1;i>=0;i--){
    const d=i/n,k=1-d,p=path?.[n-1-i];
    const a=p?(p.x-run.x)*40/SIZE:-i*4.8;
    const b=p?(run.y-p.y)*40/SIZE:14*d+5*Math.sin(d*5+time*3)*d;
    const phase=i*2.41+time*5,wave=Math.sin(phase)*12,sz=2+5*k;
    const color=colors[i%colors.length];
    c.globalAlpha=Math.min(1,k*1.65);
    if(!id){
      c.globalAlpha=k*.28;rect(c,a-14,b-14,28,28,cast[save.selected][2]);
    }else if(id===1){
      for(let j=0;j<3;j++){
        const h=(16-j*5)*k;
        rect(c,a,b-h+wave*(1-k)*.6,12,h*2,colors[j]);
      }
    }else if(id===2){
      if(i%2)continue;
      c.strokeStyle=color;c.lineWidth=1.8;c.beginPath();c.arc(a,b+wave,sz,0,Math.PI*2);c.stroke();
      rect(c,a-2,b+wave-3,2,2,'white');
    }else if(id===3){
      if(i%4)continue;
      const u=1.4+k;
      for(let j=0;j<5;j++){
        const h=j<2?0:j-1;
        rect(c,a+h*u,b+wave*.8+(j-2)*u,(7-2*h)*u,u+.2,color);
      }
      rect(c,a+u,b+wave*.8-3*u,2*u,u,color);rect(c,a+4*u,b+wave*.8-3*u,2*u,u,color);
    }else if(id===4){
      if(i%2===0)star(c,a,b+wave,sz,color);
      else rect(c,a,b-wave,3,3,'white');
    }else if(id===5){
      rect(c,a,b+wave,sz,sz,color);rect(c,a,b-wave*.55,4,4,colors[1]);
    }else if(id===6){
      const h=i%3?3:sz+2;
      c.fillStyle=color;c.beginPath();c.moveTo(a,b+wave-h);c.lineTo(a+h*.65,b+wave);c.lineTo(a,b+wave+h);c.lineTo(a-h*.65,b+wave);c.fill();
    }else if(id===7){
      const bolt=b+8*Math.sin(i*1.7+Math.floor(time*12));
      for(let j=0;j<3;j++)rect(c,a,bolt-5+j*2,9,10-j*4,colors[j]);
    }else if(id===8){
      const arc=Math.sin(i*.43+time*6)*13;
      for(let j=0;j<2;j++)rect(c,a,b+(j?arc:-arc),8,5,colors[j]);
    }else if(id===9){
      glow(c,a,b+wave*.55,15,colors[i%3]+'bc');
      star(c,a,b+wave,i%4===0?4:1,i%2?'#fff':colors[2]);
    }else{
      for(let j=0;j<6;j++)rect(c,a,b+Math.sin(i*.32+time*4)*5+(j-3)*4,11,4.3,colors[j]);
    }
  }
  c.restore();
}
