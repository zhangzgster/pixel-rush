// Course order matches the map. Sky, horizon, light, rim, middle and near inks.
const vistas=[
  ['harbor','100f43 2646a6 32c7d1 feda85 125598 102860 091535'],
  ['arches','290d46 932457 ff9051 fff4a3 b44150 621545 260e38'],
  ['reef','021334 054589 1be3d1 b3ffef 1470ab 224684 081935'],
  ['rail','14073a 512bac fa52c3 afffff 69238f 401269 190932'],
  ['temple','241244 833565 e89a55 ffe692 994876 541f58 210d37'],
  ['dunes','351034 b52750 ff7343 fff89a ce433b 892343 370e32'],
  ['forge','170a28 612040 ef603c ffd05b a53542 50204b 1b102c'],
  ['islands','111d60 237fc0 78e5fd fffffa 5e9dd7 3852a2 171d59'],
  ['lake','080f40 392798 c36edf 4bfffc 673ea6 362570 100f39'],
  ['forest','200c37 821842 ff6131 ffd16e a52547 501531 200c26'],
  ['signal','08143e 174392 197ecb 74ffe9 134682 122a62 0b1237'],
  ['tempest','170530 621476 c535a0 ffbfef 87168b 461162 1b092e'],
  ['abyss','010b1e 073452 1e957e 54fbd9 0a5060 072b42 041022'],
  ['shrine','10061d 4b0c36 b1204d ff6264 641439 380c29 150818'],
  ['gate','0a071e 261153 6448be 9efbff 472888 1f1353 0e0b29'],
  ['ash','140c20 433042 9a5861 ffa35f 5a3548 30203c 150f24'],
  ['rift','0b0d37 3b0d6a 962cbb ffa6fd 632293 32104b 160a2a'],
  ['clock','031327 083845 197a87 fff1b3 105364 0b303e 041724'],
  ['warp','080524 1a1563 5468d4 6affff 171745 100c36 070624'],
  ['peaks','130f35 452660 c97086 ffdbbf 713869 371d56 190d34'],
  ['flare','190622 6d1031 d84027 ffba37 992032 4a0a33 20091e'],
  ['beacon','04112c 1b385c 597eab e3ffcf 224571 101f46 070b1f'],
  ['singularity','05031a 180e35 632264 ffabe4 481445 210d31 0b0617'],
  ['citadel','120220 550833 c91352 ff4969 82113b 3b0a28 120419'],
  ['reactor','100317 650e28 dc3326 ff8c51 912839 410b23 19061b'],
  ['switch','070624 412354 e34948 ffad5a 6f2948 380d39 160c29'],
  ['gear','020d24 133955 177a94 5bfff0 255676 111f39 0d0a22'],
  ['fall','17062f 652147 d95157 ffb8af 9c3d5b 511a41 120720'],
  ['weld','210c29 93252e d76b21 ffe376 7b332b 561521 240b22'],
  ['shift','1b071c 8a0924 d82334 ff4c79 931037 480922 1a0412'],
  ['railway','040924 291b53 783cc7 c592ff 542678 260c46 0c0926'],
  ['coil','001411 113942 07886d 72ff92 16625b 0e3131 071020'],
  ['burn','190513 6e102f d8472b ff9e30 9c2734 4b0b21 1b0516'],
  ['eclipse','09061d 3e103b 8d2f45 ffcc6c 552241 2a102d 0f0715'],
  ['heat','160622 6e0d55 c12d70 ff82ae 7c2549 410933 17041f'],
  ['melt','1a0413 800b16 eb4524 ffa95b ab2423 4e0b1a 180311'],
  ['core','0d041b 59081d b71f2b ffd779 8e1824 450918 180511']
].map(([kind,colors])=>({kind,colors:colors.split(' ').map(s=>'#'+s)}));

// Low resolution art is drawn only on level changes and resizes.
function brushes(c){
  function poly(fill,...xy){
    c.fillStyle=fill;c.beginPath();
    for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.closePath();c.fill();
  }
  function line(color,width,...xy){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();
    for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.stroke();
  }
  function oval(x,y,rx,ry,color,width=0,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  return {poly,line,oval};
}
function landscape(w,h,id){
  const {kind,colors}=vistas[id-12], [night,mid,skylineColor,light,rim,far,dark]=colors;
  const c=sheet(w,h),rng=randomSource(17011+id*233),{poly,line,oval}=brushes(c);
  const x=Math.round(w*(w<h?.73:.742)),y=Math.round(h*.455),r=Math.min(w*.128,h*.118);
  const base=Math.floor(h*.56),sea=['harbor','lake','abyss','beacon'].includes(kind);
  rect(c,0,0,w,h,gradient(c,0,base,[night,mid,skylineColor]));
  glow(c,x,y,3*r,light+'88');
  for(let i=0;i<w*h/285;i++){
    const a=Math.floor(rng()*w),b=Math.floor(rng()*base);
    if(rng()<.05)star(c,a,b,2,light);else rect(c,a,b,1,1,rng()<.6?'#ffffff66':light);
  }
  if(kind!=='reef'&&kind!=='warp')for(let i=0;i<43;i++){
    const a=Math.floor(rng()*w),b=Math.floor(h*(.2+rng()*.35));
    rect(c,a,b,Math.floor(5+rng()*w*.11),1+Math.floor(rng()*2),light+'25');
  }
  // Coordinate system for the main landmark. Side detail remains visible in portrait.
  function at(cx,cy,size,draw){
    c.save();c.translate(cx,cy);c.scale(size/32,size/32);draw();c.restore();
  }
  function disc(radius=30){oval(0,0,radius,radius,gradient(c,-radius,radius*2,['#fffbe3',light,skylineColor]))}
  function spokes(count,inner,outer,color,width=1){
    c.save();for(let i=0;i<count;i++){line(color,width,0,-inner,0,-outer);c.rotate(Math.PI*2/count)}c.restore();
  }
  function bolt(a,b,len){
    for(let i=0;i<9;i++){
      const dx=(rng()-.5)*len*.28;
      line(light,3,a,b,a+dx,b+len/9);line('white',1,a,b,a+dx,b+len/9);
      a+=dx;b+=len/9;
    }
  }
  function pine(a,b,s,col){
    rect(c,a-s*.05,b-s,s*.1,s,col);
    for(let j=0;j<3;j++){
      const u=b-s*(1.1-j*.2),v=s*(.18+j*.04);
      poly(col,a,u,a-v,u+s*.52,a+v,u+s*.52);
    }
  }
  at(x,y,r,()=>{
    switch(kind){
      case 'reactor':case 'switch':case 'gear':case 'fall':case 'weld':
      case 'shift':case 'railway':case 'coil':case 'burn':case 'eclipse':
      case 'heat':case 'melt':case 'core':{
        const n=id-36;
        c.rotate(n*.27);
        for(let j=0;j<3;j++){
          const radius=26+j*10;
          oval(0,0,radius,radius,far,5);
          oval(0,0,radius+2,radius+2,light,1);
          spokes(8+n+j,radius-3,radius+3,light,1.5);
        }
        for(let i=0;i<4+n%5;i++){
          c.rotate(Math.PI*2/(4+n%5));
          line(rim,4,0,48,0,68,13,81,13,135);
          line(light,1,0,48,0,68,13,81,13,135);
          rect(c,-4,55,8,8,light);
        }
        oval(0,0,22,22,dark);
        if(kind==='eclipse')oval(0,0,19,19,light,2);
        else if(n%3===1)for(let k=-1;k<2;k++)line(light,4,-14,k*10-5,0,k*10+2,14,k*10-5);
        else if(n%3===2)spokes(5+n%6,4,20,light,4);
        else {poly(light,0,-20,14,0,0,20,-14,0);poly(far,0,-12,8,0,0,12,-8,0)}
        glow(c,0,0,38,light+'55');
        break;
      }
      case 'harbor':
        disc(23);oval(-28,-17,7,7,light);
        for(const a of [-39,30]){
          poly(far,a-16,26,a+16,26,a+10,30,a-11,30);
          poly(light,a,23,a,-9,a-14,23);poly(rim,a+2,23,a+2,0,a+13,23);
        }break;
      case 'arches':
        disc(22);spokes(32,25,31,light);
        for(const u of [35,46,57]){
          oval(0,4,u,u,far,6);oval(0,4,u-3,u-3,light,1);
          for(const sign of [-1,1])rect(c,sign*u-3,4,6,80,far);
        }break;
      case 'reef':
        for(let i=0;i<25;i++)oval(rng()*90-45,rng()*95-68,2+rng()*4,3+rng()*4,light+'77',.7);
        for(const a of [-26,0,24]){
          const b=a===0?-34:-10;
          poly(far,a-14,46,a-11,b+20,a,b,a+12,b+18,a+9,46);
          poly(light,a-11,b+20,a,b,a+2,b+14);
          poly(rim,a-11,b+20,a+2,b+14,a-4,46);
          line(light,1,a,b,a+12,b+18,a+9,46);
        }break;
      case 'rail':
        for(const u of [19,27,36])oval(0,0,u,u,light,1.4);
        for(let i=0;i<7;i++)line(i%2?light:'#ff68ea',1,-430,68+i*2,180,-25+i*2);
        c.rotate(-.15);poly(dark,-77,4,5,4,22,15,-77,15);
        for(let i=-75;i<4;i+=8)rect(c,i,6,6,4,light);
        rect(c,-76,12,94,1,'#ff92af');break;
      case 'temple': case 'citadel':{
        const gold=kind==='temple';
        oval(0,0,33,33,light,gold?1:0);
        if(gold)spokes(20,35,39,light);
        for(let i=-2;i<=2;i++){
          const a=i*15,b=-20+Math.abs(i)*11;
          rect(c,a-6,b,12,76,far);poly(dark,a-9,b,a,b-26,a+9,b);
          rect(c,a-5,b,2,59,light);rect(c,a+1,b,4,59,dark);
          if(gold)for(let j=0;j<4;j++)rect(c,a-8,b+j*7,16,1,light);
          else star(c,a,b-25,2,'#fff');
        }break;
      }
      case 'dunes':
        disc(32);
        for(const a of [-35,7,44]){
          const b=a===7?-17:1;
          poly(far,a-36,42,a,b,a+36,42);poly(rim,a-36,42,a,b,a-6,42);
          line(light,1,a-36,42,a,b);
        }break;
      case 'forge':
        for(const [a,b,s] of [[0,0,28],[-39,27,16],[35,-21,10]]){
          at(a,b,s,()=>{spokes(14,26,34,far,7);oval(0,0,24,24,far,10);oval(0,0,19,19,light,1);spokes(6,4,21,far,5);oval(0,0,7,7,dark);oval(0,0,4,4,light)});
        }break;
      case 'islands':
        for(const [a,b] of [[-44,10],[31,-14],[5,25],[-15,-26]]){
          poly(far,a-18,b,a+17,b,a+7,b+16,a,b+22);
          poly(rim,a-18,b,a+3,b,a,b+22);
          rect(c,a-18,b-3,36,4,light);
          rect(c,a+7,b,3,52,'#b6ffff88');pine(a,b-3,14,far);
        }break;
      case 'lake':
        for(let i=-16;i<=16;i++){
          const d=4+Math.cos(i*.61)**2*(29-Math.abs(i));
          rect(c,i*3,-d,2,d*2,light);
        }
        oval(0,0,34,34,light,1);break;
      case 'forest':
        disc(35);
        for(let i=-55;i<55;i+=7)pine(i,41,24+37*rng(),i%2?far:dark);
        break;
      case 'signal':
        for(const u of [12,22,32,42])oval(0,0,u,u,light,1);
        line(light,1,-49,0,49,0);line(light,1,0,-49,0,49);
        poly(light+'66',0,0,0,-41,30,-29);line(light,2,0,0,30,-29);
        for(const [a,b] of [[-12,14],[15,-22],[27,6]])star(c,a,b,2,'white');
        break;
      case 'tempest':
        for(let i=0;i<7;i++)bolt(i*15-48,-21,43+rng()*27);
        for(let i=0;i<18;i++)oval(i*7-60,-23-rng()*8,14,11,far);
        break;
      case 'abyss':
        for(const sign of [-1,1]){
          c.save();c.scale(sign,1);
          for(let i=0;i<63;i++){
            const d=24+Math.sin(i/12)*10;
            rect(c,d,-24+i,2+i*.16,2,dark);
            if(i%6===0)rect(c,d,-24+i,2,2,light);
          }c.restore();
        }
        oval(0,31,21,31,dark);oval(-8,11,3,2,light);oval(8,11,3,2,light);break;
      case 'shrine':
        oval(0,0,36,36,light);
        for(let i=0;i<5;i++){
          const s=14+i*5,b=-15+i*12;
          rect(c,-s*.52,b,s,14,dark);
          poly(dark,-s,b-4,-s*.8,b-2,0,b-11,s*.8,b-2,s,b-4,s-3,b+2,3-s,b+2);
          for(let a=-s*.42;a<s*.45;a+=4)rect(c,a,b+3,2,3,'#ffd279');
        }rect(c,-1,-35,2,18,dark);break;
      case 'gate':
        for(let i=0;i<6;i++){
          const s=37-i*5;c.rotate(.12);
          line(i%2?light:dark,2,-s,s,-s,-s,s,-s,s,s,-s,s);
        }
        poly(dark,0,-14,12,0,0,14,-12,0);break;
      case 'ash':
        for(const a of [-34,-11,6,25]){
          const b=rng()*24-14;
          for(let i=0;i<15;i++)oval(a+i*2,b-6-i*3,4+i*.68,6,far+'77');
          rect(c,a-4,b,8,65,dark);rect(c,a-5,b,10,2,light);
          rect(c,a-4,b+6,8,2,rim);
        }break;
      case 'rift':
        for(let i=0;i<3;i++){
          c.rotate(.34);line(i===0?light:'#ff8af0',3,-11,-85,0,-30,-13,-4,12,-6,-5,19,12,72);
        }
        poly(dark,0,-23,12,0,0,24,-12,0);
        for(let i=0;i<20;i++){
          const a=rng()*68-34,b=rng()*80-40;
          poly(light,a,b,a+4,b-3,a+1,b+4);
        }break;
      case 'clock':
        oval(0,0,34,34,dark);oval(0,0,33,33,light,2);
        spokes(60,29,31,light);spokes(12,24,30,light,2);
        line(light,2,-15,-10,0,0,16,-19);oval(0,0,3,3,light);break;
      case 'warp':
        for(let j=0;j<85;j++){c.rotate(rng()*6);const d=12+rng()*120;line(j%2?light+'88':'#b791ff99',1,d,0,d*1.75,0)}
        for(const u of [8,15,29,52])oval(0,0,u,u,light,1);
        break;
      case 'peaks':
        disc(19);
        for(const a of [-53,-27,16,45]){
          const b=a===16?-31:rng()*35-21;
          poly(far,a-34,41,a,b,a+35,41);poly(rim,a-34,41,a,b,a-6,41);
          poly(light,a-8,b+14,a,b,a+9,b+14,a+1,b+9,a-2,b+14,a-4,b+10);
        }break;
      case 'flare':
        for(let j=0;j<12;j++){c.rotate(.524);oval(0,-28,6+rng()*11,10+rng()*17,light,1.5)}
        disc(32);oval(0,0,27,27,'#a11c32');spokes(30,34,38,light);break;
      case 'beacon':
        poly(light+'77',0,-14,-152,-60,-152,-15,0,-9);
        poly(dark,-13,47,-5,-10,5,-10,13,47);
        rect(c,-7,-17,14,8,light);rect(c,-10,-10,20,3,dark);
        poly(dark,-10,-17,0,-26,10,-17);glow(c,0,-14,24,light);
        break;
      case 'singularity':
        c.rotate(-.24);
        oval(0,0,28,28,light,3);oval(0,0,26,26,'#03010d');
        for(let i=0;i<8;i++)oval(0,0,39+i*5,3+i,light+'bb',.85);
        oval(0,-6,18,12,'#03010d');break;
    }
  });
  // Distant terrain and horizontally broken reflections.
  c.beginPath();
  for(let i=0;i<=w;i++){
    const edge=Math.abs(i/w-.5);
    const d=(.02+edge**2*.53)*h*(.65+.24*Math.sin(i*.065)+.16*Math.cos(i*.031)+.05*Math.sin(i*.19));
    c.lineTo(i,base-d);
  }
  if(!sea){c.strokeStyle=rim;c.lineWidth=1.5;c.stroke()}
  c.lineTo(w,base+1);c.lineTo(0,base+1);c.fillStyle=far;c.fill();
  rect(c,0,base,w,h-base,gradient(c,base,h*.15,[sea?mid:rim,dark]));
  if(sea){
    for(let i=0;i<260;i++){
      const a=Math.floor(rng()*w),b=Math.floor(base+rng()*h*.14);
      rect(c,a,b,2+Math.floor(rng()*11),1,Math.abs(a-x)<r*rng()?light:rim);
    }
  }
  if(['ash','forest','forge','flare','tempest','citadel'].includes(kind)){
    for(let i=0;i<w*.4;i++){
      const a=Math.round(rng()*w),b=Math.round(h*(.17+rng()*.47));
      rect(c,a,b,1,1+rng()*2,light+'ab');
    }
  }
  if(kind==='tempest'||kind==='rift')bolt(.16*w,.28*h,.28*h);
  if(kind==='reef'||kind==='abyss'){
    for(let j=0;j<10;j++)poly('#93ffff10',w*j/9,0,w*j/9+14,0,w*j/9-56,base,w*j/9-110,base);
  }
  if(kind==='forest'||kind==='islands')for(let j=0;j<15;j++)pine(w*rng()*.41,base+3,h*(.05+rng()*.14),far);
  const scenes=[c.canvas];
  // Separate, tileable parallax bands, with a dark foreground behind the course.
  for(let layer=0;layer<3;layer++){
    const b=sheet(w,h),ink=[far,dark,night][layer],{poly:facet}=brushes(b);
    const spacing=Math.ceil(w/Math.ceil(w/(17+layer*7)));
    for(let a=0;a<w;a+=spacing){
      const y0=Math.round(h*(.58+layer*.043-(.045+rng()*.067)*(sea||kind==='dunes'?.46:1)));
      const y=layer===0?y0:Math.round(h*(.63+layer*.021-rng()*.058));
      const bottom=Math.ceil(.71*h),m=Math.floor(spacing*.5);
      if(sea&&layer===0)continue;
      if(['temple','shrine','citadel','clock','ash','rail','forge','signal'].includes(kind)){
        const top=y+Math.floor(rng()*9),bw=spacing-2;
        rect(b,a,top,bw,bottom-top,ink);
        rect(b,a,top,bw,1,rim);
        if(kind==='shrine'||kind==='temple'||kind==='citadel')facet(ink,a,top,a+m,top-10,a+bw,top);
        for(let j=top+4;j<bottom;j+=5)for(let k=3;k<bw-1;k+=5)if(rng()<.55)rect(b,a+k,j,2,2,light+'70');
      }else if(kind==='forest'||kind==='peaks'||kind==='islands'){
        facet(ink,a,y+14,a+m,y-6,a+spacing,y+14,a+spacing,bottom,a,bottom);
      }else if(['reef','gate','rift','tempest','arches'].includes(kind)){
        facet(ink,a,bottom,a+2,y+12,a+m,y-5,a+spacing,y+11,a+spacing,bottom);
        facet(rim+'77',a+2,y+12,a+m,y-5,a+m-2,y+16);
      }else{
        // Whole wavelengths keep the rolling ridges continuous across tiles.
        b.beginPath();
        for(let i=0;i<=w;i++){
          const t=2*Math.PI*i/w,phase=id+layer*2;
          const wave=.017*Math.sin(3*t+phase)+.011*Math.cos(5*t-phase)+.005*Math.sin(11*t+phase);
          b.lineTo(i,h*(.52+layer*.054+wave));
        }
        if(layer===0){b.strokeStyle=rim;b.stroke()}
        b.lineTo(w,bottom);b.lineTo(0,bottom);b.fillStyle=ink;b.fill();
        break;
      }
    }
    scenes.push(b.canvas);
  }
  const shade=sheet(w,h);
  rect(shade,0,h*.51,w,h*.22,gradient(shade,h*.51,h*.18,['#08062900','#08062985']));
  scenes.push(shade.canvas);
  return scenes;
}

// Additional details for the original neon skylines.
function district(c,w,h,id){
  if(id===0)return;
  const {line,oval,poly}=brushes(c),r=Math.min(w*.11,h*.095);
  const x=w*.2,y=h*.435,random=randomSource(532+id);
  c.save();c.translate(x,y);c.scale(r/26,r/26);
  if(id===1){
    line('#78225f',3,-16,45,0,0,16,45);
    oval(0,0,24,24,'#fff9b9',1);
    for(let i=0;i<12;i++){
      c.rotate(Math.PI/6);line('#ffb3ce',1,0,0,24,0);rect(c,22,-2,5,5,i%2?'#fff893':'#ff71bf');
    }
  }else if(id===2){
    for(let a=-64;a<112;a++){
      const top=-53+Math.sin(a/24)*12+Math.sin(a/17)*8;
      rect(c,a,top,1,20+random()*15,gradient(c,top,33,['#61ffc300','#61ffc35c','#71faff00']));
    }
  }else if(id===3){
    for(const a of [-16,16]){
      poly('#44175c',a-9,44,a,-12,a+9,44);
      for(let j=0;j<6;j++)rect(c,a-5,-8+j*4,10,2,'#ffcaff');
      glow(c,a,-11,14,'#ffaaff');star(c,a,-11,4,'white');
    }
    line('#ffffff',1,-16,-11,-4,-17,-7,-10,3,-14,2,-7,16,-11);
  }else if(id===4){
    for(let i=0;i<6;i++)line('#ffe3a5',1,i*16-30,-42+i*4,i*16-52,-17+i*4);
  }else if(id===5){
    for(let j=0;j<4;j++)line(j%2?'#6ffffa':'#e377ff',1,-150,20+j*5,55,-7+j*4,120,4+j*4);
  }else if(id===6){
    for(let i=0;i<7;i++){
      const a=i*10-34,b=-43+random()*23;
      oval(a,b,3,4,'#f8ff91');glow(c,a,b,13,'#b8ff47bb');
      line('#85ffc3',1,a,b+4,a+2,b+11);
    }
  }else if(id===7){
    for(const [a,b,s] of [[-21,-32,7],[12,-11,16],[43,-26,4]]){
      oval(a,b,s,s,'#abacff');oval(a-2,b-2,s*.86,s*.86,'#5455af');
    }
  }else if(id===8){
    poly('#6a1241',-44,44,-9,-17,9,-17,44,44);
    line('#ffb735',3,-8,-16,6,-16,0,-3,9,12,4,21);
    glow(c,0,-17,29,'#ff7038bb');
    for(let i=0;i<50;i++)rect(c,random()*34-17,-17-random()*28,2,2,'#ffcc42');
  }else if(id===9){
    oval(0,-17,26,10,'#9bceff');oval(0,-19,25,5,'#fbffff');
    poly('#2d5492',-24,-18,-34,-28,-34,-9);rect(c,-9,-8,18,5,'#31518e');
    for(let a=-7;a<9;a+=4)rect(c,a,-7,2,2,'#fcff9c');
  }else if(id===10){
    for(let a=-22;a<=22;a+=11){
      const b=-22+Math.abs(a);
      rect(c,a,b,9,78,'#12092d');rect(c,a,b,9,1,'#ff465d');glow(c,a,b,7,'#ff4177aa');
    }
  }else{
    for(const [a,b,col] of [[0,-22,'#ffdc83'],[-26,3,'#64fff4'],[31,2,'#ff92e5']]){
      for(let j=0;j<18;j++){
        const t=j*Math.PI/9;
        line(col,1,a+7*Math.cos(t),b+7*Math.sin(t),a+17*Math.cos(t),b+17*Math.sin(t));
      }
    }
  }
  c.restore();
}
