// Hand-inked banks. Draw the broad washes once, beneath roads and planting
// cells. The two bridge centers are sampled from the simulation, never guessed
// from screen pixels. Crossing a stream never removes a building spot.
const RIVER_INK=[
 // outer edge, sand, deep water, shallows, reflection, bright ink, deck, type
 ['#837338','#fadc8e','#367f80','#57b9b4','#7ed3c0','#f2ffdd','#df994a','brook'],
 ['#945e52','#f9ceb0','#40839d','#72bfd0','#9edcdd','#fff5e7','#db7567','sakura'],
 ['#6996ae','#f2fbff','#4c85aa','#91c8e8','#c5e9f2','#fafeff','#89b7cc','ice'],
 ['#426047','#ceba71','#255c67','#3b9186','#70b59a','#fbfbc4','#af8167','marsh'],
 ['#a17136','#ffd980','#4a8d81','#65b19b','#a5d8a4','#ffffd5','#c6853c','fields'],
 ['#57884e','#dce28e','#367c82','#4caeab','#72d7c6','#ecfffa','#c89154','lotus'],
 ['#79412d','#e69a57','#77382d','#bd4d30','#ec803b','#ffce67','#b56e45','gorge'],
 ['#54763b','#dbd991','#247876','#56aa92','#83c9a4','#f4ffce','#9cae49','bamboo'],
 ['#485470','#d4b9d5','#494c85','#706baa','#9d8acb','#ffe7ce','#ae737a','night']
];
function riverCourse(m){
 if(m.river)return m.river;
 const sites=crossingPlan(m);
 const horizontal=sites[0].vertical;
 const u=p=>horizontal?p.x:p.y,v=p=>horizontal?p.y:p.x;
 const [start,end]=sites.slice().sort((a,b)=>u(a)-u(b));
 const a=u(start),b=u(end),span=b-a,twist=(m.stage%3===0?-1:1);
 const wide=[55,67,64,57,48,85,69,52,61][m.biome];
 const at=x=>{
   const t=cap((x-a)/Math.max(1,span),0,1);
   const curve=t*t*(3-2*t);
   const mid=Math.sin(PI*t)**2,lean=(x<a?x-a:x-b);
   const turn=Math.sin((1+m.stage%3)*PI*t+.4*m.biome);
   // Taper to the same width at both bridge abutments. Widen to a pool
   // in the meander, then turn towards the other bank.
   const around=lean<0?-1:1;
   const tail=(t===0||t===1)?around*twist*(1-Math.cos(lean*.011))*52:0;
   const height=lerp(v(start),v(end),curve)+twist*mid*turn*Math.min(span*.138,116)+tail;
   const half=46+(wide-39)*mid+7.2*cos(x*.029+m.stage)+3*sin(x*.082+1.5)+
     21*(t===0||t===1?Math.min(1,Math.abs(lean)/120):0);
   return {x:horizontal?x:height,y:horizontal?height:x,r:half};
 };
 const raw=[];
 for(let x=-888;x<(horizontal?W:H)+888;x+=9)raw.push(at(x));
 const nodes=raw.map((p,i)=>{
   const from=raw[i-1]||p,to=raw[i+1]||p,dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy);
   return {...p,nx:-dy/len,ny:dx/len,angle:Math.atan2(dy,dx)};
 });
 return m.river={nodes,horizontal,at};
}
function riverBand(c,points,width,fill,dy=0){
 c.beginPath();
 for(const side of [1,-1]){
   for(let i=0;i<points.length;i++){
     const p=points[side===1?i:points.length-1-i];
     c.lineTo(p.x+side*p.nx*(p.r+width),p.y+dy+side*p.ny*(p.r+width));
   }
 }
 c.closePath();c.fillStyle=fill;c.fill();
}
function currentStroke(c,x,y,a,l,col,w){
 const u=cos(a),v=sin(a);
 c.beginPath();c.moveTo(x-u*l,y-v*l);
 c.quadraticCurveTo(x-u*l*.58-v*4,y-v*l*.58+u*4,x,y);
 c.quadraticCurveTo(x+u*l*.58+v*4,y+v*l*.58-u*4,x+u*l,y+v*l);
 c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function riverLily(c,x,y,size,floral){
 localDraw(c,x,y,size,()=>{
   oval(c,0,3,14,8,'#24535066');
   pathInk(c,'M0 0 L7 -7 C-2 -12 -16 -7 -15 0 C-15 12 14 11 14 0 Q14 -3 11 -5 Z','#9ac248','#426641',1.8);
   line(c,[[-10,-3],[-3,0],[-6,5]],'#d3df73',1.6);
   if(floral){
     for(let i=-2;i<=2;i++)oval(c,i*3.5,-7+Math.abs(i)*2.7,3.8,6.6,'#ffd8de','#ae6c61',1.2,i*.55);
     oval(c,0,-2,4,2.9,'#ffce59');
   }
 });
}
function stoneBank(c,x,y,size,ink,i){
 const frost=ink[7]==='ice',hot=ink[7]==='gorge';
 localDraw(c,x,y,size,()=>{
   oval(c,1,4,11,4.3,'#49361635');
   pathInk(c,'M-10 2 L-6 -5 L-1 -7 L6 -5 L10 2 Q8 7 -8 5Z',
     frost?'#c1e6f2':hot?'#9f5740':'#b3ab89',hot?'#6f3926':frost?'#647d9c':'#68603e',1.7);
   pathInk(c,'M-8 -1 L-4 -5 L0 -6 L5 -4 L2 -1 L-3 0Z',frost?'#ffffff':hot?'#de9161':'#e3d9b1');
 },i*.18);
}
function paintRiver(c,m,preview=false){
 const {nodes}=riverCourse(m),ink=RIVER_INK[m.biome];
 const [rim,sand,deep,water,light,bright,wood,style]=ink,hot=style==='gorge',ice=style==='ice';
 const rand=rngSeed(m.seed^41815);
 c.save();c.lineJoin='round';c.lineCap='round';
 for(const [w,clr,d] of [[18,rim+'38',4],[12,rim,2],[9,sand,1],[4,bright+'dc',0],
   [2,deep,0],[-2,water,-1],[-8,light+'9b',-2],[-14,light+'92',-2],[-27,water+'66',0]]){
   riverBand(c,nodes,w,clr,d);
 }
 if(!preview)for(const [i,p] of nodes.entries()){
   if(p.x<-810||p.x>W+810||p.y<-175||p.y>H+142)continue;
   const side=rand()>.5?1:-1,u=(rand()-.5)*1.27*p.r;
   const x=p.x+u*p.nx,y=p.y+u*p.ny;
   if(i%2===0){
     const l=5+rand()*14;
     currentStroke(c,x,y,p.angle+(rand()-.5)*.53,l,rand()<.8?bright+'8c':deep+'66',1+rand()*1.7);
     if(i%6===0)currentStroke(c,x+p.nx*6,y+p.ny*6,p.angle,l*.59,bright+'89',1.5);
   }
   if(ice&&i%8===3)localDraw(c,x,y,.58+rand()*.66,()=>{
     pathInk(c,'M-19 1 L-4 -14 L13 -7 L22 1 L0 14Z','#e8f9fa9e','#ffffffbc',1.8);
     pathInk(c,'M-19 1 L1 0 L13 -7 L22 1 L0 14Z','#f5ffff77');
   },rand()-.5);
   if(hot&&i%5===1)oval(c,x,y,3+rand()*3.4,2.8,'#ffaa3f','#ffd55c',1.6);
   if((style==='lotus'||style==='marsh')&&i%7===2)riverLily(c,x,y,.68+rand()*.54,i%3===0);
   if(style==='sakura'&&i%2===0)oval(c,x,y,5,2.7,'#ffd7db','#dc8391',.8,rand()*3);
   if(style==='night'&&i%5===2)localDraw(c,x,y,rand()*.42+.6,()=>pathInk(c,'M0 -9 Q2 -1 7 0 Q0 1 0 9 Q-2 1 -7 0 Q-1 -3 0 -9','#fff5a3'));
   if(i%3===1){
     const r=side*(p.r+6),u=p.x+p.nx*r,v=p.y+p.ny*r;
     if(rand()<.38){
       stoneBank(c,u,v,rand()*.52+.6,ink,side);
       if(i%2)stoneBank(c,u-10,v+4,.48,ink,-side);
     }else if(!(hot||ice)){
       tuft(c,u,v,rand()*.65+.52,'#536933');
       if(i%4===0)daisy(c,u-7,v+2,.65,'#ffbc3e');
     }
   }
 }
 c.restore();
}

// A bridge deck runs along the existing lane. The posts carry its two
// sockets so no lettering floats over the road during play.
function paintSpan(c,m,b){
 const ink=RIVER_INK[m.biome],wood=ink[6],ice=m.biome===2,reed=m.biome===7;
 const dark=ice?'#3c6077':reed?'#4d532e':'#64361e',rim=ice?'#effcff':'#ffdf98';
 localDraw(c,b.x,b.y,1,()=>{
   c.beginPath();c.roundRect(-64,-41,128,88,8);c.fillStyle='#3c251d5c';c.fill();
   c.beginPath();c.roundRect(-65,-43,130,86,6);c.fillStyle=dark;c.fill();
   for(let i=0;i<9;i++){
     const x=-63+14*i;
     c.beginPath();c.roundRect(x,-38,13,76,2.3);c.fillStyle=wood;c.fill();
     c.fillStyle=i%2?'#fff7bb49':'#fff7cd26';c.fill();
     line(c,[[x+2,-35],[x+2,34]],rim+'c7',1.9);
     for(const s of [-1,1]){
       const y=s*(i%2?23:17);
       line(c,[[x+7,y],[x+8,y+8]],dark+'54',1.3);
     }
     if(reed)line(c,[[x+2,i%2?0:18],[x+11,i%2?0:18]],dark,2.25);
   }
   for(const s of [-1,1]){
     const y=s*37;
     for(const [clr,w,dy] of [[dark,11,1],[wood,7,0],[rim,2,-2]]){
       c.beginPath();c.moveTo(-61,y+dy);c.quadraticCurveTo(0,y+dy-6,61,y+dy);
       c.strokeStyle=clr;c.lineWidth=w;c.stroke();
     }
     for(const x of [-59,59]){
       oval(c,x,y,7.9,7.6,wood,dark,2.4);
       oval(c,x,y-3,7.4,6.2,rim,dark,2.25);
       oval(c,x,y-3,3.6,2.8,null,wood,1.7);
     }
   }
 },b.vertical?PI/2:0);
}
function paintWaterPads(c){
 // Already occupied wet squares sit on their own timber rafts. Bare water
 // never catches an extra tap or turns into a permanent placement prompt.
 const {at,horizontal}=riverCourse(game.m),col=RIVER_INK[game.m.biome][6];
 for(const t of game.sites){
   const x=t.x,y=t.y,q=at(horizontal?x:y);
   if(!near(t,q,q.r+10))continue;
   const z=t.object?game.land.parcels[t.zone]:null;
   const w=z?.cols===2?155:77,h=z?.rows===2?145:65;
   c.save();c.translate(x,y+6);
   c.beginPath();c.roundRect(-w/2,-h/2,w,h,20);
   c.fillStyle='#ffefb8';c.fill();c.strokeStyle='#644429b8';c.lineWidth=2.3;c.stroke();
   c.clip();c.fillStyle=col+'85';c.fill();
   for(let v=-h/2+12;v<h/2;v+=14){
     line(c,[[-w/2,v],[w/2,v]],'#8763399c',1.9);
     line(c,[[-w/2,v+2],[w/2,v+2]],'#fff6b184',1.6);
   }
   c.restore();
 }
}
function riverGlints(c){
 if(prefs.reduce)return;
 const {nodes}=riverCourse(game.m);
 const shade=RIVER_INK[game.m.biome][5];
 for(let j=0;j<12;j++){
   const i=(j*37+Math.floor(visual*.6)*11)%nodes.length,p=nodes[i];
   if(p.x<40||p.x>1400||p.y<42||p.y>810)continue;
   const f=frac(visual*.6),d=(f-.5)*32;
   const x=p.x+d*cos(p.angle),y=p.y+d*sin(p.angle);
   if(groundError(game.m,x,y)||game.sites.some(t=>near(t,p,t.object?78:51)))continue;
   c.save();c.globalAlpha=sin(f*PI)*.8;
   currentStroke(c,x,y,p.angle,6+9*sin(f*PI),shade,2.7);c.restore();
 }
}
function paintBridge(c,b){
 const tier=bridgeTier(b),ready=tier&&!b.cd,look=bridgePin===b.index;
 const close=game.foes.some(e=>e.hp>0&&near(e,b,61));
 const pulse=prefs.reduce?0:sin(visual*3.4+b.index*.31);
 const x=b.x,y=b.y,k=b.kind,col=CROSSINGS[k].ink;
 if(look){
   ring(c,x,y,bridgeRadius(b),col,col+'1e',2.7,[8,7]);
   for(const p of plots(game.m))if(near(p,b,BANK)){
     c.beginPath();c.roundRect(p.x-41,p.y-41,82,82,14);c.strokeStyle='#fff9ce';c.lineWidth=5.1;c.stroke();
     c.strokeStyle='#1d805c';c.lineWidth=2.7;c.stroke();
   }
   for(const t of bridgeTowers(game,b))line(c,[[b.x,b.y],[t.x,t.y]],'#ffec77',4);
 }
 c.save();c.translate(x,y);
 if(close&&!look)c.globalAlpha=.28;
 const face=ready?'#fff0ac':'#f4deac',edge=ready?tier>1?'#ffd638':'#85ecb0':'#be9658';
 shadow(c,0,19,32);
 if(ready)oval(c,0,-1,37+pulse*2,36+pulse*2,tier===2?'#ffea6d60':'#9afcc566','#fffcd598',3.3);
 oval(c,0,-1,31,30,face,'#5f391f',3.6);oval(c,0,-1,28,27,null,edge,3.2);
 if(!tier||b.cd)c.globalAlpha*=b.cd?.62:.9;
 Art.paint(c,'crossing'+k,0,-7+(ready?pulse*1.6:0),62,1,ready?pulse*.039:0);
 if(b.cd){
   c.beginPath();c.arc(0,-1,27,-PI/2,-PI/2+TAU*Math.min(1,b.cd/BRIDGE_CD));
   c.lineWidth=4.2;c.strokeStyle='#694934';c.stroke();
 }
 c.restore();
 for(let j=0;j<2;j++){
   const x1=x+(j*2-1)*9,lit=tier>j;
   oval(c,x1,y+25,7.5,7.5,lit?(tier===2?'#ffcc22':'#56dba0'):'#80634b','#533827',2.4);
   if(lit)oval(c,x1-2,y+23,2.9,2.5,'#fffbd1');
 }
}
function bridgeText(){
 if(bridgePin<0)return '';
 const b=game.crossings.find(v=>v.index===bridgePin);if(!b)return '';
 const tier=bridgeTier(b),a=CROSSINGS[b.kind],how=game.duo?'双方各放一塔强化':'两种塔可强化';
 return a.name+' · '+a.short+'　'+(b.cd?'还需 '+Math.ceil(b.cd)+' 秒':tier===2?'已强化 · '+a.tip:tier?how:'在框内放塔启动');
}

function crossingDetail(q){
 const desc=[
   '逆风把来敌吹回原路，打断冲刺和啃咬。首领只后退一小段。',
   '花雨暂时消去护甲，并使目标多受 18% 伤害，适合搭配连射塔。',
   '让来敌短暂停在冰面上，给蓄力和爆破塔争取时间。',
   '孢子让一群来敌入睡。唤醒目标的第一发直接攻击造成 2.6 倍伤害。',
   '过桥时收一茬麦子。一次最多收 8 金，强化后 11 金。双人各分 55%，向上取整。',
   '水浪冲走护盾、隐身和加速，随后减速。先破盾，再让后排集火。',
   '岩浆在桥边爆发，造成普通机关 3.35 倍的爆发伤害。用减速把来敌聚拢。',
   '竹篱从脚下冒出，缠住来敌并封住技能。适合拦下冲刺和治疗。',
   '闪电跳到下一个目标。最多命中 4 个，强化后 6 个，可以追出桥外。'
 ][q.kind];
 return `<aside class="detail bridge-guide">
   <div class="detail-title">${Art.tag('crossing'+q.kind,'book-art')}<div><h3>${q.name}</h3><small>${q.short}</small></div></div>
   <p>${desc}</p>
   <div class="book-stats"><span>冷却<b>13 → 10 秒</b></span><span>范围<b>120 → 154</b></span></div>
   <div class="field-note"><b>${ico('sprout',22)} 点桥看相邻地块</b><p>相邻八格放塔，来敌过桥自动触发。双人各放一塔、单人放两种塔，第二盏灯会亮起，机关强化。</p></div>
   <div class="field-note"><b>${ico('bolt',22)} 护送途中刷新</b><p>蛋车中途到站会刷新双桥，4 秒内强化一次。分区局两人各守一桥，也能同时点亮双桥。</p></div>
 </aside>`;
}
function fieldPrompt(){
 if(!game||game.finished||game.focusFor(me)||selected||aim||point||routePin>=0||picked>=0)return '';
 if(game.play!=='ready'||game.wave)return '';
 const [a,b]=game.crossings.map(q=>CROSSINGS[q.kind]);
 if(game.duo)return (game.zone?'分区防守 · 你守'+regionName(game,me):'全图共建')+'　·　选塔查看可种空格　·　点桥看机关';
 if(!profile.learned)return '选塔看可用空格　·　点障碍清地　·　点桥看机关';
 return '桥边放塔启动机关　·　'+a.name+a.tag+'　·　'+b.name+b.tag;
}

// Bridge effects are short enough that enemies, tower upgrade hints and
// destination markers stay readable. No full-screen flashes.
function crossingFx(c,e,f){
 const t=brake(f),u=1-f;
 if(e.kind==='fork'){
   let from=e;
   for(const [j,[x,y]] of e.points.entries()){
     const delay=j*.48/e.points.length;
     if(f<delay)break;
     const charge=clamp01((f-delay)/.11);
     const pts=[[from.x,from.y]];
     for(let i=1;i<=6;i++){
       const z=i*charge/6,amp=i===6?0:sin(i*13+j*6+Math.floor(f*15))*13;
       pts.push([lerp(from.x,x,z)+amp,lerp(from.y,y,z)-Math.sin(z*PI)*22-amp*.8]);
     }
     for(const [col,w] of [['#66389b',7],['#d990fb',4.5],['#fff6a6',2.5]])line(c,pts,col,w);
     if(charge===1){sheen(c,x,y,36,'#ffdb8c',u);rays(c,5,24,t,j,'#fff093',3.2)}
     from={x,y};
   }
   return;
 }
 const k=e.k,col=CROSSINGS[k].ink,r=e.r||64;
 c.translate(e.x,e.y);
 if(e.kind==='prime'){
   const rad=31+19*t;
   oval(c,0,0,rad,rad*.96,null,'#ffeb86',4.4*u);
   if(!prefs.reduce)for(let i=0;i<5;i++){
     const a=i*TAU/5+f*.7;
     localDraw(c,cos(a)*rad,sin(a)*rad,Math.max(.03,u),()=>pathInk(c,'M0 -10 Q1 -1 7 0 Q1 1 0 10 Q-1 1 -7 0 Q-1 -2 0 -10','#fffed7','#c98d24',1.7));
   }
   return;
 }
 if(prefs.reduce){
   oval(c,0,0,r,r,null,col,2.7);
   inkText(c,CROSSINGS[k].tag,0,-52,24,col,'#fff9df',4);return;
 }
 sheen(c,0,-6,87,e.strong?'#ffe774':'#c2fbe1',u*.8);
 if(k===0){
   for(let i=0;i<3;i++)for(const [stroke,width] of [['#35867e',9],['#a1efd8',6],['#ffffdf',2.9]]){
     const a=i*TAU/3+f*4.6;
     c.beginPath();c.ellipse(0,0,26+r*t*.73,20+r*t*.55,0,a,a+1.43);
     c.strokeStyle=stroke;c.lineWidth=width*u;c.stroke();
   }
 }else if(k===5){
   for(let i=0;i<3;i++){
     const left=Math.max(0,f-.13*i),d=Math.max(2,r*brake(left));
     if(left>0)oval(c,0,4,d,d*.69,null,i===1?'#257eaf':'#affaff',8*u);
   }
 }else if(k===6){
   oval(c,0,7,r*t*.9,r*t*.61,'#ff912d30','#f86c2d',7*u);
   rays(c,14,r*.88,t,.25,'#ffcf4d',6);
   sheen(c,0,0,160,'#ff7727',u);
 }else if(k===8){
   for(let i=0;i<2;i++){
     c.save();c.rotate(f*(i?-1:1)*2.15);
     c.beginPath();
     for(let j=0;j<10;j++){
       const a=j*PI/5,d=(25+r*t*.57)*(j%2?.49:1);
       c.lineTo(cos(a)*d,sin(a)*d);
     }
     c.closePath();c.strokeStyle=i?'#fff29e':'#c97cf6';c.lineWidth=4*u;c.stroke();c.restore();
   }
 }
 const n=[9,19,8,13,9,15,14,9,0][k];
 for(let i=0;i<n;i++){
   const z=clamp01((f-(i%3)*.055)*1.18);
   if(z<=0||z>=1)continue;
   const arc=sin(PI*z),a=i*2.39996+k+.1+z*(k===1?2.4:k===0?3.7:.2);
   const d=(.52+.44*frac(i*.38+.26))*r*(k===2||k===7?.91:brake(z));
   const x=cos(a)*d,y=sin(a)*d*.77,scale=Math.max(.02,Math.min(1,arc*2.5));
   if(k===0){
     oval(c,x,y,5*scale,12*scale,'#bded8c','#3b8f63',1.7,a);
   }else if(k===1){
     localDraw(c,x,y-arc*(14+i%5*6),scale,()=>pathInk(c,'M0 10 Q-13 -5 -4 -10 L0 -6 L4 -10 Q13 -5 0 10','#ffe4ec','#e0709b',1.9),a+z*6);
   }else if(k===2){
     localDraw(c,x,y,scale,()=>{
       const h=29+(i*23)%27;
       pathInk(c,'M-9 -7 L-6 -'+(h-8)+' L3 -'+h+' L10 -9 L1 1Z','#7ad5ef','#3d8aba',2.4);
       line(c,[[1,-5],[0,-h+9]],'#f3ffff',3.2);
     },Math.sin(a)*.27);
   }else if(k===3){
     const q=5+(i%4)*2.5;
     oval(c,x,y-41*z,q*scale,q*scale,'#c58cffaf','#7b449e',1.8);
     oval(c,x-1,y-41*z-q*.35,2.1*scale,1.8*scale,'#ffe7f9');
   }else if(k===4){
     Art.paint(c,'coin',x*.8,y*.76-68*arc,23*scale,1,z*4);
   }else if(k===5){
     const h=y-(24+31*(i%4)/3)*arc;
     oval(c,x,h,4.6*scale,9*scale,'#6de8fc','#367fa2',1.3,a-1.55);
     oval(c,x-1,h-1,1.8*scale,2.4*scale,'#ffffff');
   }else if(k===6){
     const h=y-arc*(55+i%4*18);
     line(c,[[x*.79,lerp(h,0,.4)],[x,h]],'#ffbd48',4*scale);
     localDraw(c,x,h,scale,()=>{
       pathInk(c,'M0 -9 L8 -3 L6 6 L-4 8 L-8 -3Z','#e14d1d','#9f3019',2);
       oval(c,0,-1,4,5,'#ffdc4c');
     },a+z*6);
   }else if(k===7){
     localDraw(c,x,y,scale,()=>{
       const h=22+18*(i%3);
       line(c,[[0,3],[0,-h]],'#335727',10);
       line(c,[[0,1],[0,-h]],'#8bb54a',6.6);
       line(c,[[-4,-h*.51],[4,-h*.51]],'#f2ef95',2.4);
       oval(c,7,-h,10,4,'#8ccc53','#46722f',1.85,-.6);
     },.14*sin(a+i));
   }
 }
}
