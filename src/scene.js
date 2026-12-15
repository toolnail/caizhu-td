// Rendering is deliberately separate from the fixed-step battle simulation.
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos,PI=Math.PI;
const $=id=>document.getElementById(id);
const map=$('map'),world=$('world'),ctx=world.getContext('2d'),images={};
let routePin=-1,hoverLane=-1;
let game,visual=0,simAccumulator=0,graphScale=1,hoverSite=-1,mouse={x:-100,y:-100},
    picked=-1,select=-1,aim=false,drag=null,effects=[],skies=[],baseFlash=0,shake=0,
    hoverCard=-1,hint=true,modal='',dialogParent='',endTimer=-1,uiDirty=true,renderedStage=-1;
function rngSeed(n){return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}}
const flat=(c,color,stroke,w)=>{
 if(color){c.fillStyle=color;c.fill()}
 if(stroke&&w){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
};
function oval(c,x,y,rx,ry,color,stroke,w=0,rot=0){
 c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);flat(c,color,stroke,w)
}
function disc(c,x,y,r,color,stroke,w=0){oval(c,x,y,r,r,color,stroke,w)}
function box(c,x,y,w,h,r,color,stroke,sw){
 c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,r,h/2));flat(c,color,stroke,sw)
}
function line(c,points,stroke,w){
 c.beginPath();for(let [x,y] of points)c.lineTo(x,y);
 flat(c,null,stroke,w);
}
function gradient(c,x,y,x2,y2,...colors){
 const g=c.createLinearGradient(x,y,x2,y2);
 colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;
}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,255,255,0)');
 disc(c,x,y,r,g)
}
function shapeStar(c,x,y,r,color,stroke,w=0,points=5,t=.52,a=-PI/2){
 c.beginPath();
 for(let j=0;j<points*2;j++){
   const f=a+PI*j/points,d=j%2?r*t:r;
   c.lineTo(x+cos(f)*d,y+sin(f)*d);
 }
 c.closePath();flat(c,color,stroke,w);
}
function label(c,txt,x,y,px=20,col='#fff',outline='#552c1c',sw=4,align='center'){
 c.font='950 '+px+'px "Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif';
 c.textAlign=align;c.textBaseline='middle';
 if(sw){c.strokeStyle=outline;c.lineWidth=sw;c.strokeText(txt,x,y)}
 c.fillStyle=col;c.fillText(txt,x,y);
}
function art(c,name,x,foot,h,dir=1,tilt=0,w=0){
 const im=images[name];if(!im)return;
 if(!w)w=h*im.width/im.height;
 if(dir===1&&tilt===0){c.drawImage(im,x-w/2,foot-h,w,h);return}
 c.save();c.translate(x,foot-h/2);c.rotate(tilt);c.scale(dir,1);c.drawImage(im,-w/2,-h/2,w,h);c.restore()
}
function shadow(c,x,y,w,h=w*.24){
 oval(c,x+2,y+3,w*1.16,h*1.13,'#462c131f');oval(c,x,y,w,h,'#4d31183d')
}
function blade(c,x,y,sz,a,color,outline){
 c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);
 c.quadraticCurveTo(-sz*.55,-sz*.64,0,-sz);
 c.quadraticCurveTo(sz*.55,-sz*.58,0,0);c.closePath();
 flat(c,color,outline,sz*.055);
 c.restore();
}
function leafPair(c,x,y,s,a,night=false){
 c.save();c.translate(x,y);c.rotate(a);
 blade(c,-1,0,s,-.71,night?'#20adbd':'#8bd737',night?'#136574':'#477522');
 blade(c,0,0,s*.85,.36,night?'#9cd9f8':'#c6eb40',night?'#136574':'#507824');
 line(c,[[0,0],[-s*.32,-s*.39]],'#5e92269e',1.1);c.restore()
}
function daisy(c,x,y,r,tint='#fffdf0'){
 for(let k=0;k<5;k++){
   const a=k*TAU/5;
   oval(c,x+cos(a)*r*.55,y+sin(a)*r*.55,r*.55,r*.38,tint,'#99602d5e',.66,a)
 }
 disc(c,x,y,r*.39,'#ffbf22','#ba7622',.74)
}
function addRoad(c,m){
 const rng=rngSeed(m.seed);
 const config=[
  ['#6c872a','#bd7b33','#eaa651','#ffda86','#ffdf99','#f9c96d','#fff0ad','#ca8732','#b56b21'],
  ['#5b9f67','#ad6840','#e4915c','#ffc185','#ffdb9e','#ffbd77','#ffedb0','#c0763d','#9d6235'],
  ['#73aed2','#6c99c4','#97d0f6','#d4efff','#e2fbff','#bcdeff','#ffffff','#82b7dc','#6086c4'],
  ['#193958','#513578','#8563a1','#c7a0c9','#d5b2da','#b791cc','#f6d8eb','#9569b0','#72588a']
 ][game.stage];
 const [border,low,edge,midtone,light,base,shine,stone,dirt]=config;
 const route=new Path2D();
 const pts=[];
 m.paths.forEach(r=>{
   route.moveTo(r.pts[0].x,r.pts[0].y);
   for(let p of r.pts)route.lineTo(p.x,p.y);
   for(let d=0;d<=r.length;d+=5)pts.push(r.at(d));
 });
 const paint=(p,w,col,off=0,context=c)=>{
   context.save();context.lineCap='round';context.lineJoin='round';context.translate(0,off);
   context.strokeStyle=col;context.lineWidth=w;context.stroke(p);context.restore();
 };
 paint(route,90,'#28400f20',5);paint(route,85,border,1);
 paint(route,80,shine,3);paint(route,79,low,-1);
 paint(route,75,edge,0);paint(route,72,midtone,1.8);
 paint(route,67,gradient(c,0,142,0,610,light,midtone,light,midtone),2.2);
 const minDist=(x,y,max=80)=>{
   let d2=max*max;for(let p of pts){const dx=x-p.x;if(dx*dx>d2)continue;d2=Math.min(d2,dx*dx+(y-p.y)**2)}
   return Math.sqrt(d2);
 };
 // Granules, exposed pebbles and shallow patches are sampled against the union of all trails.
 for(let i=0;i<14800;i++){
   const x=65+rng()*1305,y=100+rng()*545,d=minDist(x,y);
   if(d>37)continue;
   const z=rng();
   if(z<.18){
     c.globalAlpha=.16+rng()*.18;
     oval(c,x,y,Math.min(39-d,4+rng()*14),1.6+rng()*4,rng()<.5?shine:base,null,0,(rng()-.5)*.6);
   }else{
     c.globalAlpha=rng()*.39+.13;
     oval(c,x,y,.55+rng()**2*2.2,.52+rng()*1.26,rng()<.5?shine:stone)
   }
 }
 c.globalAlpha=1;
 for(let r of m.paths){
   for(let d=24;d<r.length-10;d+=7+rng()*16){
     const p=r.at(d),s=rng()<.5?-1:1,of=(rng()<.34?46+rng()*7:30+rng()*10)*s;
     let x=p.x-sin(p.angle)*of,y=p.y+cos(p.angle)*of;
     const dd=minDist(x,y);
     if(dd<Math.abs(of)-4)continue;
     if(dd>=43){
       if(rng()<.48){
         const sz=4+rng()*8;
         const a=(rng()-.5)*.72;blade(c,x-1,y,sz,a-.45,game.stage===2?'#76c5eb':game.stage===3?'#129399':'#74b132');
         blade(c,x+1,y,sz*.8,a+.44,game.stage===2?'#eefaff':game.stage===3?'#22cdae':'#91c92a');
       }else if(rng()<.65){
         let sz=2+rng()*3.8;
         oval(c,x,y+1,sz*1.2,sz*.78,border);oval(c,x,y,sz,sz*.65,game.stage===3?'#9e80a8':'#f1cd90')
       }
     }else{
       const sz=1+rng()**2*4.4;
       c.globalAlpha=.68;
       oval(c,x,y+1.2,sz,sz*.62,dirt);
       oval(c,x,y-.3,sz,sz*.68,rng()>.45?base:shine,stone,.62);
       c.globalAlpha=1;
     }
   }
   for(let i=100;i<r.length-60;i+=85+rng()*101){
     const p=r.at(i),of=(rng()<.5?-1:1)*(14+rng()*8);
     const x=p.x-sin(p.angle)*of,y=p.y+cos(p.angle)*of;
     c.save();c.translate(x,y);c.rotate(p.angle+(rng()-.5)*.48);c.globalAlpha=.3;
     oval(c,-2,0,4.4,5.2,stone);
     for(let [u,v] of [[3,-5],[5,0],[3,5]])oval(c,u,v,2.1,1.75,stone);
     c.restore();
   }
 }
 // Exterior leaf clumps and flowers, kept off the gameplay positions.
 const free=(x,y)=>{
  if(m.sites.some(([u,v])=>(u-x)**2+(v-y)**2<74**2))return false;
  if(m.paths.some(p=>Math.hypot(p.first.x-x,p.first.y-y)<96||Math.hypot(p.end.x-x,p.end.y-y)<92))return false;
  return minDist(x,y)>61;
 };
 for(let i=0;i<125;i++){
   const x=96+rng()*1250,y=127+rng()*521;
   if(!free(x,y))continue;
   if(game.stage===2){
     shapeStar(c,x,y,rng()*6+3,'#faffff',null,0,4,.33);continue;
   }
   if(rng()<.55){
     const s=rng()*12+8;
     leafPair(c,x,y,s,(rng()-.5),game.stage===3);
     if(rng()<.32)daisy(c,x+7,y,rng()*3+4,game.stage===3?'#81f6ff':'#fff7eb')
   }else{
     daisy(c,x,y,rng()*4.2+4,game.stage===3?'#cda5ff':rng()<.5?'#fff8d9':'#fff');
     if(rng()<.7)daisy(c,x+12,y+7,rng()*2.6+3,game.stage===3?'#81f6ff':'#ffcd43');
   }
 }
}
function initBackdrop(){
 const c=map.getContext('2d'),m=game.m;
 c.setTransform(graphScale,0,0,graphScale,0,0);c.imageSmoothingQuality="high";
 c.lineJoin='round';c.lineCap='round';
 if(images[m.bg])c.drawImage(images[m.bg],0,0,W,H);
 else{
   c.fillStyle=['#b3e142','#abdd6b','#b6e6ff','#4e5b98'][game.stage];
   c.fillRect(0,0,W,H);loadBackdrop(m.bg)
 }
 addRoad(c,m);
 for(let r of m.paths){
   const p=r.first;
   shadow(c,p.x,p.y+10,68,16);
   art(c,'gate',p.x,p.y+18,p.y<220?112:137,1,-.035);
 }
 const a=game.goal;
 shadow(c,a.x,a.y+15,72,19);
 art(c,'seat',a.x,a.y+28,86,1,0,144);
 const fog=gradient(c,0,628,0,810,'#1f381200','#152e0715','#12250260');c.fillStyle=fog;c.fillRect(0,620,W,193);
 let rnd=rngSeed(m.seed);skies=Array.from({length:game.stage===2?57:game.stage===3?66:25},(_,i)=>({x:rnd()*W,y:rnd()*H,r:rnd()*3+1.5,a:rnd()*TAU,speed:6+rnd()*18,i}));
 renderedStage=game.stage;
 $('surround').style.backgroundImage=images[m.bg]?'url("'+ASSETS[m.bg]+'")':'none';
}
function ambient(c,t){
 for(const f of skies){
   const ty=game.stage;
   if(prefs.reduce&&f.i>6)continue;
   let y=f.y+sin(t*.8+f.a*2)*17,x=f.x+cos(t*.51+f.a)*14;
   if(ty===3||ty===0){
     c.globalAlpha=Math.max(0,.35+.4*sin(t*1.32+f.a));
     if(ty===3)glow(c,x,y,f.r*4,'#faff59cf');
     shapeStar(c,x,y,f.r*(ty===3?1.1:1.3),ty===3?'#fffdea':'#ffffe5',null,0,4,.31,t*.25+f.a);
   }else{
     y=(f.y+t*f.speed)%(H+24)-12;x=(x+W+t*f.speed*.4)%W;
     c.globalAlpha=ty===2?.75:.8;
     if(ty===2)disc(c,x,y,f.r*.69,'#fff');
     else oval(c,x,y,f.r*1.58,f.r*.8,'#ffbacc','#f494ae',.8,t*1.2+f.a);
   }
 }
 c.globalAlpha=1;
 if(game.stage<2&&!prefs.reduce)for(let i=0;i<3;i++){
   const x=[170,721,1272][i]+sin(t*.49+2*i)*54,y=[567,115,145][i]+cos(t*.88+2*i)*18+sin(t*.5)*11;
   c.save();c.translate(x,y);c.rotate(cos(t*.65+i)*.64);
   const flap=.17+.83*Math.abs(sin(t*6+i));
   const col=i===0?'#ff9231':i===1?'#fff097':'#5bcdfb';
   for(let j of [-1,1]){
     c.save();c.scale(j*flap,1);
     oval(c,5,-2,6,4,col,'#804626',.9,-.6);
     oval(c,4,3,4,3,col,'#804626',.85,.3);
     disc(c,8,-3,1.6,'#fff8d6');c.restore()
   }
   oval(c,0,0,1.5,4,'#713e26');c.restore()
 }
}
function pad(c,s,current,preview,hover){
 const {x,y}=s;
 c.save();c.translate(x,y);
 const lit=current||hover||preview;
 if(lit){
   c.globalAlpha=.75+.2*sin(visual*5+s.i*.5);
   glow(c,0,0,70,'#ffffb9');
   oval(c,0,2,44,30,'#fefe9140',current?'#fff':'#fff8a5',current?5:3);
   c.globalAlpha=1;
 }
 const f=hover||current?1.09:1;
 c.scale(f,f);
 shadow(c,0,10,35,16);
 oval(c,0,6,35,23,'#92502b','#6e4020',2.5);
 for(let i=-2;i<=2;i++){
   line(c,[[i*12,19-Math.abs(i)*4],[i*12-.5,27-Math.abs(i)*4]],'#673519',2.35)
 }
 oval(c,0,0,35,23,gradient(c,0,-23,0,29,'#fff4b2','#efbd6c','#d79342'),'#77451f',2.65);
 oval(c,0,0,31.7,19.8,gradient(c,0,-20,0,23,'#edb85d','#ffe8a5'),'#ffefaa',2.3);
 oval(c,0,0,27,16.7,null,'#c8893e94',1.45);
 oval(c,0,0,21.4,13.2,null,'#d2984985',1);
 c.save();c.translate(0,-2-(preview?sin(visual*5)*1.8:0));
 const plus=(color,w,y)=>{line(c,[[-9.5,y],[9.5,y]],color,w);line(c,[[0,y-9],[0,y+9]],color,w)};
 plus('#bb7729',10,2);plus(lit?'#489322':'#9d6026',10,0);plus(lit?'#ccff59':'#fffad4',6.6,0);c.restore();
 leafPair(c,-27,17,14,-.85);if(s.i%3===1)daisy(c,28,15,5.2);c.restore()
}
function indicator(c,p,dx,dy,alpha,sz=1,col='#fff5ba'){
 c.save();c.globalAlpha=alpha;c.translate(p.x+dx,p.y+dy);c.rotate(p.angle);c.scale(sz,sz);
 for(let i=0;i<2;i++){
   const x=-9+i*11;
   let points=[[x-2,-8],[x+5,0],[x-2,8]];
   line(c,points,'#c4772c',8);line(c,points,col,4.3)
 }
 c.restore()
}
function gateAt(p){
 if(game.combat||game.finished)return -1;
 return game.m.paths.findIndex(r=>Math.hypot(r.first.x+14-p.x,(r.first.y-34-p.y)*.96)<82||Math.hypot(r.first.x+71-p.x,r.first.y-p.y)<42);
}
function pinned(){
 return game.play==='ready'&&!aim&&picked<0&&select<0&&!game.focusLive?(routePin>=0?routePin:hoverLane):-1;
}
function lanePaint(c,p,i){
 const pal=['#ef7522','#2196d8','#b149cd'][i];
 c.save();c.beginPath();c.moveTo(p.first.x,p.first.y);
 for(let pos of p.pts)c.lineTo(pos.x,pos.y);
 c.globalAlpha=.79;c.lineCap='round';c.lineWidth=15;c.strokeStyle='#fff8d3';c.stroke();
 c.lineWidth=10;c.strokeStyle=pal;c.stroke();
 c.lineWidth=5;c.strokeStyle='#fffbd1';c.setLineDash([2,20]);c.lineDashOffset=-visual*54;c.stroke();
 c.restore();
 for(let d=101+(visual*74)%173;d<p.length-57;d+=173){
   const at=p.at(d);
   disc(c,at.x,at.y,17,'#fff9ca',pal,2.7);
   c.save();c.translate(at.x,at.y);c.rotate(at.angle);
   line(c,[[-4,-7],[4,0],[-4,7]],pal,5.8);c.restore()
 }
}
function pathArrows(c){
 const active=game.combat,lit=pinned();
 if(lit>=0){lanePaint(c,game.m.paths[lit],lit);return}
 for(let [i,p] of game.m.paths.entries()){
   const len=p.length;
   if(active){
     if(game.time<3)indicator(c,p.at(65+game.time*48),0,0,Math.max(0,1-game.time/3),1.05);
     continue;
   }
   // Routes that share an edge are highlighted in sequence.
   const light=game.m.paths.length===1||Math.floor(visual/2.2)%game.m.paths.length===i;
   if(!light)continue;
   let a=game.stage===3?'#ffe2ff':'#fff7c9';
   const offset=game.stage===0?170:110;
   for(let d=offset;d<len-80;d+=255){
     indicator(c,p.at(d+sin(visual*2.6)*4),0,0,.60+.19*sin(visual*2.6-d*.004),.85,a)
   }
 }
}
function radiusCircle(c,x,y,r,clr,fill,aiming=false){
 c.save();c.setLineDash([10,7]);c.lineDashOffset=-visual*16;
 disc(c,x,y,r,fill,clr,2.7);c.setLineDash([]);
 disc(c,x,y,r-3,null,'#ffffff78',1.7);
 if(aiming){
   for(let i=0;i<4;i++){
     const a=i*PI*.5;
     line(c,[[x+cos(a)*(r-13),y+sin(a)*(r-13)],[x+cos(a)*(r+11),y+sin(a)*(r+11)]],clr,4);
   }
   disc(c,x,y,6,'#fff4a6','#ae4415',2)
 }
 c.restore()
}
function rankBadge(c,x,y,level){
 const w=12+level*14;
 box(c,x-w/2,y-8,w,16,8,'#80441c','#522d18',1.7);
 for(let j=0;j<level;j++){
   const dx=x-(level-1)*7+j*14;
   shapeStar(c,dx,y,7.8,'#ffdf31','#db7915',1.1,5,.58);disc(c,dx-1.3,y-2.4,1.1,'#fff9b8')
 }
}
function drawTower(c,s){
 const {t,x,y}=s, over=hoverSite===s.i&&picked<0&&!aim, u=t.l;
 let flash=t.jump>0?Math.sin(Math.min(1,t.jump/.18)*PI):0;
 let h=(85+u*8+(over?5:0));
 let rise=sin(visual*2+s.i)*1.48,tilt=0;
 if(t.jump>.18){rise+=sin((t.jump-.18)*PI/.24)*10}
 if(flash){h-=3.5*flash;tilt=-t.face*.07*flash}
 if(t.perk){oval(c,x,y,43,17,'#ffcd3170','#fffdb890',2)}
 shadow(c,x,y+6,38+u*3,11);
 if(u===2){
   glow(c,x,y-27,64,'#fff67783');
   for(let j=0;j<3;j++){
     let a=visual+j*2.094;shapeStar(c,x+sin(a)*38,y-25+cos(a)*16,4+sin(2*a)*1.4,'#fffbe8','#e99025',.7,4,.34)
   }
 }
 if(over||select===s.i)glow(c,x,y-24,68,'#fff6bdba');
 art(c,'tower'+t.k,x-(t.face*flash*3),y+13-rise,h,-t.face,tilt);
 rankBadge(c,x,y+13,t.l+1);
 if(t.k===2||t.k===3||t.k===4){
   let a=visual*2+s.i;
   const f=(Math.sin(a*2)+1)*.5;
   shapeStar(c,x+sin(a)*26,y-h*.74-6,3+3*f,'#fffada',null,0,4,.34,visual)
 }
}
function progressBar(c,x,y,w,h,f,col,stroke='#54291b'){
 box(c,x,y,w,h,h*.5,'#5b2e25',stroke,2);
 const ww=(w-2)*cap(f,0,1);
 if(ww>.7){
   box(c,x+1,y+1,ww,h-2,h*.45,col);
   if(ww>5)box(c,x+2,y+1.4,ww-3,1.5,.7,'#ffffff89')
 }
}
function drawObject(c,s){
 const e=s.o,h=OBJS[e.k].size,over=s.i===hoverSite||game.focus===e;
 const j=e.hit>0?sin(e.hit*40)*3:0;
 shadow(c,s.x,s.y+7,38,12);
 if(over)glow(c,s.x,s.y-15,h*.79,'#fffeaece');
 art(c,'obj'+e.k,s.x+j,s.y+17,h*(e.k===1?.92:.82)+(over?4:0),1,j*.012);
 if(e.k===0){
   for(let i=0;i<2;i++)shapeStar(c,s.x-30+i*58,s.y-46-i*10,5+sin(visual*4+i*2)*3,'#fffdf2','#dfa227',.8,4,.27)
 }
 if((e.hp<e.max||over)&&e.hp>0)progressBar(c,e.x-29,e.y+17,58,8,e.hp/e.max,'#ffcf4d')
}
function drawPig(c,e,t,peek=false){
 let x=e.x,y=e.y;
 const data=PIGS[e.type],edge=cap((211-y)/53,0,1);
 // Preserve room for the wave sign along the upper bend.
 const s=e.mini?38:data.size-(e.type===8?15*edge:0);
 y+=edge*(e.type===8?23:15);
 const step=peek?sin(t*3+e.type+x):sin(e.march*.16);
 let bounce=Math.abs(step)*(peek?3.4:e.mini?3:e.boss?3.5:5);
 if(e.freeze>0)bounce=0;
 const lean=(e.freeze>0?0:step*.058)+(e.hit>0?e.face*.09:0);
 const foot=y+9-bounce;
 shadow(c,x,y+6,s*.352,s*.10);
 if(e.dash>0||e.boost>0){
   for(let j=0;j<3;j++){
     const y0=y-25+j*8;
     line(c,[[x-e.face*(30+j*4),y0],[x-e.face*(51+j*3),y0]],e.dash>0?'#40fbff':'#ffeb65',3.2);
   }
 }
 if(e.boss)glow(c,x,y-13,70,'#ff79319c');
 if(e.hit>0)glow(c,x,y-22,s*.8,'#fff5cce8');
 art(c,'pig'+e.type,x,foot,s,e.face||1,lean);
 if(peek)return;
 if(e.shield>0){
   disc(c,x,y-s*.37,s*.52,'#b28aff32','#bc80fc',3);disc(c,x,y-s*.37,s*.49,null,'#f9e8ff',1.5)
 }
 if(e.cold>0||e.freeze>0){
   oval(c,x,y+5,s*.42,8,'#5ddfff8d','#e4fdff',1.8);
   art(c,'ice',x+s*.3,y+5,20);
   if(e.freeze>0){
     box(c,x-s*.44,y-s*.82,s*.88,s*.9,11,'#75deff69','#c1ffff',2.5);
     line(c,[[x-s*.39,y-s*.55],[x-s*.17,y-s*.76]],'#efffff',4)
   }
 }
 if(e.daze>0){
   for(let j=0;j<3;j++){
     const a=visual*6+j*TAU/3;shapeStar(c,x+sin(a)*21,y-s-9+cos(a)*6,6.6,'#ffee6b','#9957ba',1.6);
   }
 }
 if(e.sauce>0)disc(c,x-s*.26,y+3,5.1,'#fc4a2c','#fff0ab',1.25);
 if(e.hp<e.max||e.boss||e===game.focus){
   const width=e.boss?90:e.mini?31:47;
   const f=e.hp/e.max,top=y-s-5<107?y+15:y-s-5;
   progressBar(c,x-width/2,top,width,e.boss?10:7,f,e.boss?'#ff4e51':f<.3?'#ff6050':f<.6?'#ffb732':'#91e44c');
   if(e.shield>0)box(c,x-width*.5,top-4,width*cap(e.shield/e.max*4,0,1),3,1,'#d9a6ff');
 }
}
function drawBaby(c,t){
 const {x,y}=game.goal;
 const w=sin(t*2.85);
 const jump=Math.max(0,baseFlash)*18;
 const h=134+1.5*w;
 if(game.lifeHit>0)glow(c,x,y-31,115,'#ff4e43');
 if(game.special>0){
   glow(c,x,y-46,128,'#fff7aaff');
   for(let i=0;i<7;i++){const a=i*TAU/7+t*4;shapeStar(c,x+cos(a)*70,y-48+sin(a)*47,10,'#ffffa4','#e2a33b',1.5)}
 }
 const tilt=game.lifeHit>0?sin(t*39)*.11:sin(t*1.7)*.023;
 art(c,'baby'+game.hero,x,y+1-jump-2*w,h,1,tilt);
 if(game.hp<MAXHP)progressBar(c,x-45,y+25,90,11,game.hp/MAXHP,game.hp<5?'#fa4240':'#fc6880');
 else if(!game.combat){
   const a=t*2;shapeStar(c,x+65,y-71+sin(a)*6,7+sin(a), '#fff9a9','#dd8427',1.4,4,.34);
   shapeStar(c,x-60,y-35+sin(a+1)*3,6,'#ffffd9','#d98c34',1.2,4,.34)
 }
}
function drawFocus(c){
 const e=game.focus;if(!e||e.hp<=0)return;
 const {x,y}=e,r=e.boss?54:39;
 c.save();c.translate(x,y-21);c.rotate(visual*1.55);
 for(let i=0;i<4;i++){
   c.rotate(PI/2);c.beginPath();c.arc(0,0,r,-.41,.41);c.strokeStyle='#fffad5';c.lineWidth=7;c.stroke();c.strokeStyle='#ff492a';c.lineWidth=4;c.stroke();
   line(c,[[r-8,0],[r+6,0]],'#ff4e26',4)
 }
 c.restore()
}
