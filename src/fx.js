const makeFx=(kind,duration,data={})=>{
 if(effects.length<350)effects.push({kind,duration,life:0,...data})
};
function particles(x,y,palette,n,spd=96){
 if(prefs.reduce)n=Math.ceil(n/3);
 for(let i=0;i<n;i++){
   const a=(i+Math.random()*.5)*TAU/n,v=spd*(.42+Math.random()*.86);
   makeFx('bit',.33+Math.random()*.36,{x,y,dx:cos(a)*v,dy:sin(a)*v-35,r:Math.random()*4+2,col:palette[i%palette.length],star:i%3===0})
 }
}
const textFx=(x,y,txt,col='#fff3a2',sz=21)=>makeFx('text',1.03,{x,y,txt,col,sz});
const puff=(x,y,r,col)=>makeFx('burst',.39,{x,y,r,col});
function animEvent(ev,a){
 const e=a.e;
 switch(ev){
  case 'build':case 'upgrade':{
    const {x,y}=a.s;puff(x,y,50,'#ffffa6');particles(x,y-23,['#fff19a','#fff','#ffb338'],13);
    if(ev==='upgrade')textFx(x,y-69,a.s.t.l===2?'满级啦！':'升级！','#fff284');
    sound(ev);break;
  }
  case 'sell':puff(a.s.x,a.s.y,38,'#fff1ad');textFx(a.s.x,a.s.y-38,'+'+a.gain);sound('get');break;
  case 'pop':particles(a.at.x,a.at.y-18,[TOWERS[a.k]?.color||'#ff77a8','#fffce0'],3,58);break;
  case 'gold':
    if(a.bonus)particles(a.x,a.y-16,['#ffef84','#ffe734','#fff'],10,128);
    makeFx('money',a.bonus?1.16:.86,{x:a.x,y:a.y-(a.bonus?62:38),n:a.n,big:a.bonus});
    if(a.bonus)sound('get');break;
  case 'clear':puff(e.x,e.y,62,'#ffefb5');particles(e.x,e.y-20,['#bd7e40','#69bc37','#e5f09c'],13);break;
  case 'poof':{
    makeFx('cloud',.41,{x:e.x,y:e.y-15,r:e.boss?48:28});
    particles(e.x,e.y-8,['#ffbdaf','#fbf9e0','#ffec68'],e.boss?17:5);
    sound('pop');break;
  }
  case 'splash':case 'frost':case 'meteor':{
    const ice=ev==='frost',sugar=ev==='meteor';
    puff(a.at.x,a.at.y-14,a.r,ice?'#7feaff':sugar?'#ffda44':'#ff6c35');
    particles(a.at.x,a.at.y-22,ice?['#c3f8ff','#64dcff','#fff']:sugar?['#fff','#ff8877','#ffec52']:['#ff6b39','#ffb430','#fffad9'],sugar?16:9,a.r*1.6);
    if(sugar){shake=Math.max(shake,.15);sound('meteor')}else if(!ice)sound('splat');
    break;
  }
  case 'arc':makeFx('arc',.23,{pts:[a.src,...a.points],key:Math.random()*17});sound('arc');break;
  case 'daze':puff(e.x,e.y-20,43,'#d789ff');particles(e.x,e.y-24,['#f0aaff','#b979ff','#fefa9d'],6);break;
  case 'blizzard':
    makeFx('snow',1.5,{});sound('ice');baseFlash=.62;break;
  case 'shower':puff(a.x,a.y,155,'#ffcc34');baseFlash=.68;sound('star');break;
  case 'hero':baseFlash=.39;sound('starlet');break;
  case 'leak':shake=.28;textFx(game.goal.x,game.goal.y-90,'−'+a.hurt+' ♥','#ff8390',32);sound('ouch');break;
  case 'heart':textFx(game.goal.x,game.goal.y-98,'+1 ♥','#ff9cc4',26);sound('get');break;
  case 'heal':textFx(e.x,e.y-55,'+','#a3ff6e',24);break;
  case 'aura':puff(e.x,e.y-21,128,e.type===6?'#ffd863':e.type===4?'#adff78':'#dbafff');break;
  case 'rally':puff(e.x,e.y-24,106,'#ff8746');textFx(e.x,e.y-85,'小的们，上！','#ffde71');sound('boss');break;
  case 'fire':if(a.k===0||a.k===1||a.k===4||a.k===5)sound('shot'+a.k);break;
  case 'boss':sound('boss');textFx(e.x+42,e.y-92,'南瓜大王','#ffcb46',25);break;
  case 'focus':sound('select');puff(a.unit.x,a.unit.y-23,45,'#ff8346');break;
 }
}
function coinDot(c,x,y,r){
 disc(c,x,y+1,r,'#d88415','#8d4509',r*.23);
 disc(c,x,y-r*.13,r*.95,'#ffe345','#a2540d',r*.13);
 disc(c,x,y-r*.12,r*.72,'#ffbf16','#fff182',r*.13);
 shapeStar(c,x,y-r*.1,r*.64,'#fff397','#da8119',r*.08)
}
function drawFlying(c){
 for(let p of game.missiles){
   if(p.age<0)continue;
   let {x,y,k}=p;
   const a=Math.atan2(p.e.y-18-p.src.y,p.e.x-p.src.x);
   let col=TOWERS[k]?.color||'#ff92a6';
   c.save();c.translate(x,y);c.rotate(a);
   line(c,[[-20,0],[0,0]],'#fff8cd83',6);
   if(k===0){
     disc(c,0,0,7,'#b4ea31','#467220',1.9);disc(c,-1,-3,2.8,'#fbffb9')
   }else if(k===1)art(c,'ice',0,13,27,1,p.age*6);
   else if(k===2){
     disc(c,0,0,11,'#ff472d','#ae2312',2.2);disc(c,-3,-4,3.7,'#ffb481');leafPair(c,-6,-5,9,.1)
   }else if(k===5){
     oval(c,0,0,9,6,'#ffce1d','#673819',1.9);line(c,[[-3,-5],[-3,5]],'#673819',3.4);
     oval(c,-3,-7,5.8,3.2,'#f7f4e5','#765031',1,-.4);disc(c,5,0,1.3,'#342013')
   }else{
     glow(c,0,0,19,col);shapeStar(c,0,0,11,col,'#fffada',2.4,5,.57,p.age*4)
   }
   c.restore();
 }
 for(let a of game.rain)if(a.elapsed>=0){
   let k=1-a.elapsed/.45;
   art(c,'comet',a.x+210*k,a.y+10-380*k,75,1,-.41)
 }
}
function drawEffects(c){
 for(let f of effects){
   let u=f.life/f.duration,inv=1-u;
   if(inv<=0)continue;
   const {x,y,col,r}=f;
   c.save();c.globalAlpha=Math.min(1,inv*2.6);
   if(f.kind==='bit'){
     let cx=x+f.dx*f.life,cy=y+f.dy*f.life+110*f.life*f.life;
     if(f.star)shapeStar(c,cx,cy,r*(1+inv),col,'#fff6c7',1,5,.45,u*6);
     else disc(c,cx,cy,r*inv,col,'#fff7d5',.7)
   }else if(f.kind==='cloud'){
     for(let j=0;j<6;j++){
       const a=j*TAU/6,d=r*(.31+.67*u);
       disc(c,x+cos(a)*d,y+sin(a)*d*.63-22*u,r*.52*inv,'#fffbdf','#eed3ad',1.3)
     }
   }else if(f.kind==='money'){
     const by=y-(f.big?59:44)*(1-inv*inv);
     const sz=f.big?23:17;const xx=x-Math.max(14,String(f.n).length*6.9);
     coinDot(c,xx-5,by,sz*.47);
     label(c,'+'+f.n,xx+7,by,sz,'#fff270','#784213',4,'left');
   }else if(f.kind==='text'){
     label(c,f.txt,x,y-50*(1-inv*inv),f.sz,col,'#743714',4)
   }else if(f.kind==='burst'){
     c.globalAlpha=inv*.73;
     const sz=r*(1-inv*inv)*.93+1;
     disc(c,x,y,sz,col+'49',col,1+inv*5);disc(c,x,y,sz*.88,null,'#fffdeb',2.3)
   }else if(f.kind==='arc'){
     c.globalAlpha=Math.min(1,inv*1.69);
     for(let j=1;j<f.pts.length;j++){
       const a=f.pts[j-1],b=f.pts[j],p=[[a.x,a.y]];
       for(let k=1;k<7;k++){
         p.push([lerp(a.x,b.x,k/7)+sin(34*k+f.key+Math.floor(u*4))*9,lerp(a.y,b.y,k/7)+cos(21*k+f.key+Math.floor(u*4))*10])
       }
       p.push([b.x,b.y]);line(c,p,'#537aff87',12);line(c,p,'#3fdfff',7);line(c,p,'#fffad3',3.6);
       shapeStar(c,b.x,b.y,17*inv,'#ffffae','#71ebff',1.9,5,.43,u*2)
     }
   }else if(f.kind==='snow'){
     c.globalAlpha=.24*inv;c.fillStyle='#dafcff';c.fillRect(-5,-5,W+10,H+10);c.globalAlpha=inv;
     for(let j=0;j<43;j++)art(c,'ice',(j*337-u*120+W)%W,(j*163+u*450)%H,22+12*sin(j*3),1,u*3+sin(j))
   }else if(f.kind==='confetti'){
     c.translate(x+f.dx*u,y+f.dy*u+680*u*u);c.rotate(f.a+f.w*u);
     box(c,-5,-3,12,7,2,col)
   }
   c.restore()
 }
}
function drawScene(){
 const c=ctx,m=game.m;
 c.setTransform(graphScale,0,0,graphScale,0,0);c.imageSmoothingQuality="high";c.lineCap='round';c.lineJoin='round';
 c.clearRect(0,0,W,H);c.save();
 if(shake>0&&!prefs.reduce)c.translate(sin(visual*87)*shake*14,cos(visual*112)*shake*12);
 ambient(c,visual);pathArrows(c);
 const sHover=game.sites[hoverSite],sel=game.sites[select];
 const preview=hoverCard>=0?hoverCard:picked;
 if(!aim){
   const site=sel||sHover;
   if(site){
     let k=site.t?.k??preview,lv=site.t?.l??0;
     if(k>=0&&!site.o&&(sel||site.t||preview>=0)){
       radiusCircle(c,site.x,site.y,game.range(k,lv),k===5?'#fe9d27':'#f8fff2',k===5?'#ffc63644':'#378e972d');
       if(k===5)for(let s of game.sites)if(s.t&&s!==site&&dist2(s,site)<=game.range(k,lv)**2)oval(c,s.x,s.y,44,22,'#ffc72250','#fff999',3);
     }
   }
 }
 for(let s of game.sites)if(!s.t&&!s.o)pad(c,s,s.i===select,picked>=0,s.i===hoverSite);
 const layers=[];
 for(let s of game.sites)if(s.t||s.o)layers.push({y:s.y,draw:s.t?()=>drawTower(c,s):()=>drawObject(c,s)});
 if(!game.combat&&!game.finished){
   m.paths.forEach((p,i)=>{
     const units=game.plan.events.filter(e=>e.route===i);
     if(!units.length)return;
     let types=[...new Set(units.map(e=>e.type))];
     if(types.includes(8))types=[8,...types.filter(t=>t!==8)];
     const n=m.paths.length===1?3:2;
     for(let j=n-1;j>=0;j--){
       let d=13+j*(n===3?43:48),pos=p.at(d),ty=types[(n-1-j)%types.length];
       let x=pos.x+sin(visual*2+i)*1.2,y=pos.y+(j%2?-8:10);
       layers.push({y:y+j*.3,draw:()=>drawPig(c,{x,y,type:ty,face:1},visual,true)})
     }
   })
 }
 for(let e of game.foes)if(e.hp>0)layers.push({y:e.y,draw:()=>drawPig(c,e,visual)});
 layers.push({y:game.goal.y+7,draw:()=>drawBaby(c,visual)});
 layers.sort((a,b)=>a.y-b.y);
 for(let o of layers)o.draw();
 if(picked>=0&&sHover&&!sHover.t&&!sHover.o){
   c.globalAlpha=.79;art(c,'tower'+picked,sHover.x,sHover.y+9,88);c.globalAlpha=1;
 }
 if(drag?.active&&(!sHover||sHover.t||sHover.o)){
   c.globalAlpha=.85;art(c,'tower'+drag.k,mouse.x,mouse.y+8,95);c.globalAlpha=1
 }
 drawFocus(c);drawFlying(c);drawEffects(c);
 if(aim){
   const x=cap(mouse.x,45,W-45),y=cap(mouse.y,96,641);
   radiusCircle(c,x,y,136,'#fff9cd','#ff693962',true);
   art(c,'comet',x+12,y,46)
 }
 c.restore();
}
function setGeometry(){
 const w=window.innerWidth,h=window.innerHeight,vertical=h>w*1.1;
 const scale=Math.min((vertical?h:w)/W,(vertical?w:h)/H);
 const g=$('game');
 g.style.transform='translate(-50%,-50%) '+(vertical?'rotate(90deg) ':'')+'scale('+scale+')';
 uiScale=scale;portrait=vertical;
 const want=Math.max(1,Math.min(2,Math.ceil(scale*devicePixelRatio*8)/8));
 if(want!==graphScale||renderedStage!==game.stage){
   graphScale=want;
   for(let c of [world,map]){c.width=Math.round(W*graphScale);c.height=Math.round(H*graphScale)}
   initBackdrop()
 }
}
