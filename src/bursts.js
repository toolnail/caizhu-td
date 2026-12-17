// Two compositing passes. Footprints, clocks and spill radii go behind
// walkers. Only a few moving accents, flying kernels and glints go above.
// These events are cosmetic, driven by the room clock and measured endpoints.
Object.assign(PAINT_TIMES,{
 hitfx:.32,arc:.59,needles:.32,splash:.51,rind:.58,frost:.62,haze:.58,acid:.53,
 spear:.46,root:.38,thread:.74,lens:.42,echo:.68,mine:.53,upgrade:.57,
 vine:.62,seeds:.68,stars:.51,drops:.48,gust:.54,berry:.54,time:.71,meteor:.54
});
const lampTint=['#ff922e','#ffe65f','#7bd5ff'];
const brake=v=>1-(1-clamp01(v))**3;
const sparkle=(t,offset=.32)=>clamp01(1-Math.abs(t-offset)/(offset+.05));
const strength=t=>clamp01(1-Math.max(0,t-.42)/.58);
function rays(c,n,r,t,a,col,width=5){
 for(let j=0;j<n;j++){
   const u=j*TAU/n+a,d=r*(.71+.31*sin(j*17+.8)),z=cos(u),v=sin(u);
   const start=d*(.08+t*.75),end=d*(.33+.68*t);
   dashBrush(c,z*end,v*end,z*start,v*start,0,width*(1.01-t),col,'#fff5c0');
 }
}
function pool(c,r,t,degrees,base,edge){
 const n=22,spin=degrees,sz=r*(.17+.83*brake(t*1.31));
 const point=(j,d)=>{const a=spin+j*TAU/n;return [sz*d*cos(a),sz*d*sin(a)*.68]};
 c.beginPath();c.moveTo(...point(0,.64));
 for(let i=1;i<=n;i+=2)c.quadraticCurveTo(...point(i,1.19+sin(i*11.7)*.37),...point(i+1,.64));
 c.closePath();c.fillStyle=base;c.fill();c.strokeStyle=edge;c.lineWidth=1.75;c.stroke();
 for(let j=0;j<5;j++){
   const [x,y]=point(3*j,.37+.16*sin(33*j));
   oval(c,x,y,sz*.069,sz*.022,'#ffefd8c4','',0,j*.65);
 }
}
// The far crescent grows behind the walkers, the near crescent at their feet.
// The two layers share the same radius and phase, including in the card trial.
function mintCrescent(c,b,r,f,front){
 for(let i=front?0:4;i<(front?4:8);i++){
   const u=i*PI/4+.31,t=clamp01((f-i%2*.12)*1.32);
   const d=r*(.29+brake(t)*.59),x=d*cos(u),y=d*sin(u)*.68;
   const h=Math.max(0,Math.min(1,t*5,3*(1-t)))*(i%2?24:front?31:40);
   if(h>.2)b.part(x,y,cos(u)*.41,()=>{
     const p=[[0,0],[-6,-h*.63],[1,-h],[7,-h*.52],[4,1],[0,0]];
     c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();
     c.fillStyle=i%2?'#71dbefbd':'#86f1ffcb';c.fill();c.lineWidth=1.7;c.strokeStyle='#2c83a1';c.stroke();
     b.line([[-3,-h*.54],[1,-h*.89],[2,-3]],'#eefffe',2.4);
   });
   if(!front&&i%2===0)fleck(c,8,x*1.19,y-18-25*f,11+14*sqrtArc(f),u+f*2);
   else gleam(c,x*1.1,y-16*f,11*sqrtArc(f),'#fffaff',i+.63*f);
 }
}
function underPaint(c,events=effects){
 if(prefs.reduce)return;
 for(const e of events){
   const {x,y,kind,r=36,k,age,duration,dir=0}=e;
   if(kind==='blizzard'){frostGround(c,age/duration);continue}
   if(kind==='meteor'){starGround(c,e,age/duration);continue}
   if(!['splash','frost','rind','mine','acid','haze','berry','time','lens','echo','drops','vine','root','cleanse','upgrade','hitfx'].includes(kind))continue;
   const t=clamp01(age/duration),a=brake(t*1.41),rr=Math.max(3,r*a);
   const b=new GardenInk(c),key=TOWERS[k]?.id;
   if(kind==='hitfx'&&!['apple','rose','lotus','gourd','berry','sun','potato'].includes(key))continue;
   c.save();c.translate(x,y);c.globalAlpha*=strength(t);
   if(kind==='splash'&&k===TYPES.tomato||kind==='berry'||kind==='acid'||kind==='drops'){
     const [bg,line]=kind==='berry'?['#7b4bba73','#513485b5']:kind==='acid'?['#eede346a','#cda432c2']:kind==='drops'?['#ffc03860','#c9782d92']:['#f446246f','#cc401dda'];
     pool(c,r,t,x*.3,bg,line);
   }else if(kind==='frost'){
     oval(c,0,1,rr,rr*.73,'#70d9f98f','#357d9c78',2.7);
     oval(c,0,0,rr*.91,rr*.64,'#e0ffff58','#f3fffb',2);
     for(let j=0;j<6;j++){
       b.part(0,0,j*PI/3+.06,()=>{
         b.line([[0,0],[rr*.81,0]],'#f6ffff',2);
         for(const d of [-1,1])b.line([[rr*.38,0],[rr*.62,d*rr*.16]],'#e2ffff',1.67);
       });
     }
     mintCrescent(c,b,r,t,false);
   }else if(kind==='splash'&&k===TYPES.cherry){
     const col=e.after?'#ff9134':'#e83f70';
     oval(c,0,0,rr,rr*.77,col+'42',col+'ba',2.7);
     for(let j=0;j<5;j++){
       const ang=j*TAU/5-.36;
       oval(c,rr*.52*cos(ang),rr*.39*sin(ang),rr*.39,rr*.19,'#ffd6de84','#fff4da',1.3,ang);
     }
   }else if(kind==='time'){
     const R=r*(.64+.36*brake(t*4));
     oval(c,0,0,R,R,'#fff3ab5b','#b36932',3.7);
     oval(c,0,0,R-5,R-5,'#ffcc4028','#fff8cf',2.54);
     for(let j=0;j<24;j++){
       const u=j*PI/12;
       b.part(R*cos(u),R*sin(u),u,()=>b.line([[-6,0],[-(j%6?j%2?10:15:22),0]],j%6?'#a36b37':'#b54026',j%6?1.8:4));
     }
   }else if(kind==='lens'){
     const wide=e.angle||.75,h=r*(.63+.37*brake(t*3.4));
     c.translate(0,-14);c.rotate(dir);
     const g=c.createLinearGradient(0,0,h,0);
     g.addColorStop(0,'#fffacf24');g.addColorStop(.7,'#fffac18a');g.addColorStop(1,'#fff9c9dd');
     c.beginPath();c.moveTo(0,0);c.arc(0,0,h,-wide,wide);c.closePath();
     c.fillStyle=g;c.fill();c.strokeStyle='#c1893b';c.lineWidth=1.7;c.stroke();
     for(let j=-2;j<=2;j++){
       const z=j*.34;
       dashBrush(c,0,0,h*cos(z),h*sin(z),0,7,'#fffff598','#fffbe0');
     }
   }else if(kind==='haze'||kind==='vine'||kind==='echo'||kind==='cleanse'){
     const tone=kind==='vine'?'#609638':kind==='echo'?'#31a2cb':kind==='haze'?k===TYPES.onion?'#ac46b5':'#9871d9':'#4eb786';
     oval(c,0,0,rr,rr*.75,tone+'31',tone+'96',1.92);
     for(let j=0;j<3;j++)sweepInk(c,0,0,rr*.8,j*TAU/3+2.2*t,1.48,5,tone+'9b','#fff7db');
   }else if(['rind','mine','root'].includes(kind)||key==='apple'||key==='potato'){
     const col=kind==='rind'?'#71b94e':kind==='mine'?'#e89d1b':'#bf7135';
     if(kind==='hitfx')c.translate(0,17);
     oval(c,0,0,rr,rr*.64,col+'25',col+'b3',2.42);
     oval(c,0,0,rr*.93,rr*.56,'','#fff9c5',1.74);
     if(kind!=='rind')for(let j=0;j<6;j++)b.part(0,0,j*TAU/6-.11,()=>{
       b.line([[0,0],[.33*rr,6],[.52*rr,-2],[.67*rr,1],[.89*rr,-2]],'#9c582ea9',2.39);
     });
   }else if(kind==='upgrade'){
     sheen(c,0,0,83,'#ffe253',strength(t));
     oval(c,0,0,52*a,52*a,'#fffbd12b','#ffe78f',3.4);
   }else{
     const d=27*a,tone=TINTS[k];
     c.translate(0,15);
     for(let j=0;j<5;j++)oval(c,d*.66*cos(j*TAU/5),d*.48*sin(j*TAU/5),d*.49,d*.2,tone+'65','#fff3c4be',1.2,j*TAU/5);
   }
   c.restore();
 }
}
function drawCornChain(c,e,f){
 let x=0,y=0;
 const hop=.61/e.points.length;
 for(const [i,p] of e.points.entries()){
   const u=p[0]-e.x,v=p[1]-e.y,h=Math.min(39,11+.17*Math.hypot(u-x,v-y));
   const t=(f-.61*i/e.points.length)/hop;
   if(t>0){
     const z=Math.min(1,t),start=clamp01(t-1.03);
     const xt=l=>lerp(x,u,l),yt=l=>lerp(y,v,l)-4*h*l*(1-l);
     if(z>start){
       // Draw only the travelled part of the parabola up to the kernel.
       const mx=lerp(xt(start),xt(z),.5),my=(yt(start)+yt(z))*.5-2*h*(z-start)**2;
       for(const [color,w] of [['#aa5518',5.2],['#ffdc44',3.8],['#fff7ba',1.87]]){
         c.beginPath();c.moveTo(xt(start),yt(start));c.quadraticCurveTo(mx,my,xt(z),yt(z));c.lineWidth=w;c.strokeStyle=color;c.stroke();
       }
     }
     if(t<=1){
       sheen(c,xt(z),yt(z),16,'#ffbf17');fleck(c,2,xt(z),yt(z),20,4*z+i);
     }else{
       const dt=(f-(i+1)*hop)/.34;
       if(dt<1){
         c.save();c.translate(u,v);c.globalAlpha*=strength(dt);
         sheen(c,0,0,28,'#ffbf27',1-dt);rays(c,6,30,brake(dt),i,'#ee7b22',5.1);
         fleck(c,2,0,-19*sin(PI*dt),27+9*sqrtArc(dt),dt*2.9+i);
         for(let s of [-1,1])fleck(c,2,s*22*dt,6-16*sin(PI*dt),12,dt*7*s);
         c.restore();
       }
     }
   }
   x=u;y=v;
 }
}
function sqrtArc(t){return Math.sqrt(Math.max(0,sin(t*PI)))}

function flyingBits(c,n,d,t,spin,paint){
 for(let j=0;j<n;j++){
   const a=spin+j*TAU/n,g=frac((j+1)*.618+spin);
   const p=clamp01((t-g*.1)*1.17),dist=d*(.54+g*.54)*brake(p*.88);
   const lift=4*p*(1-p)*(14+34*frac(j*.693+.362));
   const x=dist*cos(a),y=dist*sin(a)*.74-lift;
   paint(x,y,a,j,p,g);
 }
}
function impactInk(c,e,f){
 const k=e.k,kind=e.kind,r=e.r||34,col=TINTS[k]||'#ffa32e',id=TOWERS[k]?.id;
 const dir=e.dir||0,b=new GardenInk(c),ease=brake(f),alpha=1-f,pop=sin(PI*f);
 const light=sparkle(f,.17),fade=strength(f);
 const z=1+.12*cap(e.l||0,0,2);
 const a=(e.x*7+e.y*3)%6.2832;
 const show=(n,x,y,size,turn=0)=>fleck(c,n,x,y,size,turn);
 const blast=(tone,lift=-15)=>{sheen(c,0,lift,51,tone,light);gleam(c,0,lift,33*light,'#fffdce',a)};
 if(kind==='arc'){
   drawCornChain(c,e,f);return true;
 }
 if(kind==='frost'){
   blast('#4edfff',2);
   mintCrescent(c,b,r,f,true);
   return true;
 }
 if(kind==='splash'&&id==='tomato'){
   blast('#ff7934',-20);
   flyingBits(c,12,r,f,a,(x,y,u,j,t,g)=>{
     if(j%3===0){
       b.part(x,y,u+6*t,()=>{
         b.shape('M-12 0 Q-4 -15 9 -9 L14 0 Q-2 -1 -8 7Z','#f24a24',2,'#93351b');
         b.stroke('M-6 -2 Q0 -8 7 -7','#ffb231',2.2);
         b.ball(1,-4,1.9,1.13,'#ffed94');
       },.58+.53*g);
     }else{
       if(t<.54)dashBrush(c,x*.31,y*.26-12,x,y,-7,6.9,'#f94325b8','#ffba4a');
       b.ball(x,y,6.6-2*t,4.6-1.61*t,'#fa4d21',1.43,u+2*t,'#b0381b');
       b.ball(x-1,y-2,2,1.33,'#ffed8e');
     }
   });
   return true;
 }
 if(kind==='needles'){
   if(id==='pine'){
     flyingBits(c,7,r,f,a,(x,y,rot,j,v)=>show(j%2?9:11,x,y-15,24*(1-.55*v),rot+f*2));
   }else{
     c.translate(0,-9);
     // Recoil comes from both gloves. The eight points are short flashes,
     // leaving the actual targeted thorns free to follow their moving targets.
     for(let j=0;j<8;j++){
       b.part(0,0,j*PI/4,()=>{
         const d=34+ease*29;
         dashBrush(c,d+15,0,29,0,0,7.5*alpha,'#ac3526','#ffdd46');
         if(j%2===0)show(3,d,0,14+8*pop);
         else gleam(c,d,0,9*pop,'#fffbc7',.12);
       });
     }
   }return true;
 }
 if(kind==='splash'&&id==='cherry'){
   const power=e.after?1.14:.93,tone=e.after?'#ffb229':'#fe4c72';
   blast(tone);c.translate(0,-12);rays(c,11,r*power,ease,a,tone,8);
   for(let i=0;i<5;i++){
     sweepInk(c,0,0,r*ease*.85,TAU*i/5+f*1.35,.92,5.6,tone,'#fff7d8');
   }
   flyingBits(c,8,r*power,f,a,(x,y,u,j,t)=>{
     if(j%2===0)show(7,x,y,22-5*f,u+f*4.1);
     else show(e.after?12:6,x,y,(15+5*pop)*power,u+f*3);
   });
   return true;
 }
 if(kind==='rind'){
   blast('#fe6379');
   flyingBits(c,10,r,f,a,(x,y,u,j,t,g)=>{
     if(j%2===0){
       show(4,x,y,25+8*g,u+f*5);
       if(t<.6)gleam(c,x+10,y-5,7*pop,'#fff7bb',t);
     }else{
       for(let i=0;i<3;i++)oval(c,x+i*9,y+sin(i*33)*10,4.1,2,'#46231c','#fff1b4',.81,u+f*5);
     }
   });
   return true;
 }
 if(kind==='spear'){
   const dx=e.tx-e.x,dy=e.ty-e.y,len=Math.min(380,Math.hypot(dx,dy));
   const reach=len*brake(f*3.85)*(1-.9*softStep(clamp01((f-.66)/.34))),width=8.7*fade+1;
   c.rotate(Math.atan2(dy,dx));
   dashBrush(c,reach+9,0,0,0,0,20*fade,'#d1f66492','#fffdd9');
   b.line([[0,0],[reach,0]],'#265631',width+3);b.line([[0,-.6],[reach,-.6]],'#8ac43e',width);
   b.line([[0,-width*.23],[reach,-width*.23]],'#edffad',1.96*fade+.58);
   for(let j=1;j*34<reach;j++){
     const x=j*34,s=j%2?1:-1;
     b.line([[x,-width*.62],[x,width*.62]],'#415724',4.1);b.line([[x,-width*.56],[x,width*.56]],'#efd063',2.05);
     const leaf=clamp01((reach-x)/23)*fade;
     show(9,x+7,s*(7+10*f),25*leaf,s*(.35+.63*leaf)+f*.75);gleam(c,x-4,-s*8,5*leaf,'#fffadd',a);
   }
   b.part(reach,0,0,()=>b.shape('M-7 -9 L18 0 L-7 9 L1 0Z','#ebf557',2.52,'#355432'),fade+.23);
   return true;
 }
 if(kind==='vine'||kind==='root'){
   if(kind==='root'){
     for(let j=-1;j<2;j++){
       b.part(j*12,-10-j%2*5,j*.41,()=>{
         const h=(.42+.58*pop)*(j===0?40:30);
         b.line([[0,3],[0,-h]],'#95521c',9.1);b.line([[0,3],[0,-h]],'#ff9316',6.75);
         for(let z=0;z<h-4;z+=8)b.line([[-5,-z],[5,-z-5]],'#fcde75',2.27);
         gleam(c,0,-h,9*pop);
       });
     }
     flyingBits(c,6,38,f,0,(x,y,u)=>b.ball(x,y,4.6,3.1,'#ce9151',1.35,u+6*f));
   }else{
     for(const s of [-1,1]){
       c.save();c.scale(s,1);
       const h=57*brake(f*2.4);
       b.ribbon(-37,3,31,-4,11,-h,'#6caf3f',5.25,1.47);
       b.curve(-37,1,26,-4,10,-h,'#e8ff89',1.81);
       b.curve(11,-h,25,-h-11,25,-h+5,'#33652b',3.2);
       show(9,23,-h*.66,24,-.48-.27*pop);
       show(9,-18,1,23,-2.19);if(s<0)b.bloom(14,-h,.94,'#ffcf42');
       c.restore();
     }
   }return true;
 }
 if(kind==='thread'){
   const dx=e.tx-e.x,dy=e.ty-e.y;
   for(const d of [-1,1]){
     const mid=29*d*cos(f*5);
     b.curve(0,0,dx*.5,dy*.5+mid,dx,dy,d<0?'#cb3770':'#f8a7d7',4.36);
     b.curve(0,0,dx*.5,dy*.5+mid,dx,dy,'#fff5dd',1.29);
     for(let i=0;i<3;i++){
       const t=frac(i/3+f*.82*d);
       gleam(c,dx*t,dy*t+2*mid*t*(1-t),6,'#fffac0',a+f*2);
     }
   }
   for(let j=0;j<2;j++)show(13,dx*j,dy*j,25+12*pop,.29*sin(f*6+j));
   return true;
 }

 if(kind==='lens'){
   const wide=e.angle||.76,h=r*(.54+.46*brake(f*3));
   c.translate(0,-13);c.rotate(dir);
   c.beginPath();c.arc(0,0,h,-wide,wide);c.strokeStyle='#fff9da';c.lineWidth=5*fade;c.stroke();
   for(const d of [-1,1]){
     b.line([[14,0],[h*cos(wide),d*h*sin(wide)]],'#fff9c7',2.16);
     b.part(h*.65,0,0,()=>{
       const x=33+d*dir,y=29*brake(f*6);
       for(let j of [-1,1]){
         const points=[[x*j,d*(y-11)],[x*j,d*y],[(x-12)*j,d*y]];
         b.line(points,'#3a454f',5.3);b.line(points,'#fffbed',2.75);
       }
     });
   }
   sheen(c,16,0,43,'#ffdd65',1-f);gleam(c,12,0,34*alpha,'#fffdec',.18);
   for(let i=-1;i<=1;i++)show(12,h*.84*cos(i*.54),h*.84*sin(i*.54),24*pop,.12);
   return true;
 }
 if(kind==='time'){
   const reach=brake(f*5),u=-PI*.5+brake(f*2)*PI*1.52;
   b.line([[0,-r*.54*reach],[0,0],[r*.84*reach*cos(u),r*.84*reach*sin(u)]],'#773b26',6.71);
   b.line([[0,-r*.54*reach],[0,0],[r*.84*reach*cos(u),r*.84*reach*sin(u)]],'#ffd356',3.49);
   b.ball(0,0,7.55,7.55,'#ffd362',2.7);
   for(let j=0;j<4;j++){
     const a=j*PI/2;
     if(j%2===0)show(12,r*reach*cos(a),r*reach*sin(a),20,.37*f);
     sweepInk(c,0,0,r*reach,a+.24,.9,3.72,'#db712e','#fffac3');
   }
   return true;
 }
 if(kind==='gust'){
   c.translate(0,-18);c.rotate(dir);
   for(let j=-1;j<=1;j++){
     const d=(.13+.84*f-.064*Math.abs(j))*r,dy=j*(19+52*f);
     const h=13*pop+7;
     b.part(d,dy,j*.2,()=>{
       for(const [pen,w] of [['#308480b5',7.3],['#b4ebdb',4.27],['#fffef3',2.23]]){
         c.beginPath();c.moveTo(-45*pop,0);c.bezierCurveTo(-20,0,19,7,16,-h*.56);
         c.bezierCurveTo(13,-h*1.5,-9,-h*.93,1,-h*.47);
         c.strokeStyle=pen;c.lineWidth=w;c.stroke();
       }
       show(9,1+21*sin(f*8+j),12+7*sin(f*6),22,f*10+j);
     });
   }
   return true;
 }
 if(kind==='echo'){
   for(let j=0;j<3;j++){
     const t=clamp01(1.35*f-j*.21),d=r*brake(t);
     if(t>0&&t<1)for(let i=0;i<4;i++)sweepInk(c,0,0,d,PI*.5*i+f+.21*j,1.23,5.4*(1-t),j===1?'#f8d65b':'#387fac','#fffbd5');
   }
   flyingBits(c,6,r,f,.09,(x,y,u,j,t)=>show(j%3===2?12:16,x,y,19+6*pop,.2*sin(u+t*6)));
   return true;
 }
 if(kind==='mine'||kind==='berry'||kind==='acid'||kind==='drops'||kind==='haze'||kind==='seeds'){
   const tone=col;
   blast(tone);const lift=18*pop;
   if(kind==='mine')rays(c,12,r,ease,a,tone,8.6);
   if(kind==='haze'){
     for(let j=0;j<3;j++){
       const s=r*.63*ease+8;
       sweepInk(c,0,-j*9*pop,s,.58*j+f*4,1.87,7.8,k===TYPES.garlic?'#bf88cc':'#a951bb','#fff0ff');
     }
   }
   flyingBits(c,kind==='seeds'?10:7,r,f,a,(x,y,u,j,t,g)=>{
     const d=13+12*g;
     if(kind==='seeds')show(15,x+14*f,y-lift,d,u*.36+t*.8);

     else if(kind==='mine'){
       b.part(x,y,u+5*t,()=>b.shape('M-7 1 L0 -12 L7 1 L0 7Z','#ffc341',2,'#9b4219'),.63+g*.54);
       gleam(c,x+3,y-5,6.2*pop);
     }else if(kind==='berry')show(14,x,y,d*.91,u+t*6);
     else if(kind==='drops')show(10,x,y,d,u-.61);
     else if(kind==='haze'&&k===TYPES.garlic){
       const turn=u+PI-f*1.52;
       b.part(x,y-lift,turn,()=>b.shape('M-12 -4 Q-5 6 6 2 L2 -4 L13 -1 L8 9 L7 5 Q-8 11 -12 -4Z','#fff9d6',1.65,'#73486f'),.78);
     }else{
       const ink=kind==='acid'?'#ffe41cb1':'#edc4f3b2',diam=d*(.16+.34*pop);
       b.ball(x,y-lift,diam,diam,ink,1.6,0,kind==='acid'?'#b89320':'#8c5598');
       b.ball(x-.33*diam,y-lift-.44*diam,diam*.34,diam*.17,'#fffef9',0,-.46);
     }
   });
   return true;
 }
 if(kind==='upgrade'||kind==='cleanse'){
   const n=kind==='upgrade'?6:9,rad=kind==='upgrade'?44:r;
   for(let j=0;j<n;j++){
     const u=j*TAU/n+f*1.56,x=rad*cos(u),y=rad*.64*sin(u);
     if(kind==='upgrade'){
       dashBrush(c,x,y,x,y-54*ease,6,6*alpha,'#f7ba32','#fffbc1');
       show(12,x,y-52*ease,11+14*pop,f+.68);
     }else{
       b.line([[x-7,y-21*ease],[x+7,y-21*ease]],'#22845a',5);
       b.line([[x,y-7-21*ease],[x,y+7-21*ease]],'#22845a',5);
       gleam(c,x+3,y-27*ease,5.6);
     }
   }return true;
 }
 if(kind==='hitfx'){
   if(!id)return false;
   // Contact accents for single-target attacks. A distinct larger area pass
   // already handles the rest. Keep these marks below face height.
   const u=2.1*pop,combo=(e.shots||0)%3;
   if(['mint','tomato','melon','cherry','onion','garlic','carrot','lotus','gourd','chime','honey','flytrap','dandelion'].includes(id)){
     gleam(c,0,0,12*alpha,'#fff9d5',dir+.48);return true;
   }
   sheen(c,0,0,23*z,col,.81*alpha);
   if(id==='pea'||id==='clover'||id==='tea'||id==='willow'||id==='pine'){
     const n=id==='tea'?4:id==='pine'?6:3;
     c.rotate(dir);
     for(let i=0;i<n;i++){
       const a0=(i-(n-1)/2)*.83;
       const x=(12+16*ease)*cos(a0),y=(12+16*ease)*sin(a0);
       if(id==='tea'||id==='pine')dashBrush(c,x*1.38,y*1.38,0,0,5,5.5*alpha,id==='pine'?'#835729':'#338955','#fffae3');
       if(id==='pea'){
         if(i!==1)b.ball(x*.77,y*.8,3.13*z,2.83*z,'#bee934',1.26);
         else show(9,x,y,17*alpha+3,a0+5*f);
       }else if(id==='willow'||id==='tea')show(9,x,y,17*alpha+5,a0+2.8*f);
       else if(id==='clover')b.ball(x*.6,y*.63,5*alpha,4*alpha,'#9cd92c',1.36,a0);
     }
   }else if(id==='cactus'){
     c.rotate(dir);rays(c,6,33*z,ease,.2,'#ff7049',5);
     show(3,7*ease,0,22*z*fade,-.12);
   }else if(id==='cotton'){
     for(let j=0;j<3;j++)show(11,(j-1)*16*ease,-10-19*f+sin(j*45+5*f)*8,23+8*alpha,j+f);
   }else if(id==='rose'||id==='strawberry'||id==='canola'||id==='osmanthus'||id==='peach'){
     const pink=id==='rose'||id==='strawberry';
     if(id==='rose'){
       for(let i=0;i<2;i++)sweepInk(c,0,0,9+ease*15,2.8*i+f*4,2,4.4,'#ba215d','#ffd7c9');
     }
     for(let j=0;j<5;j++){
       const v=j*TAU/5+1.3*f,d=7+ease*17*z,x=cos(v)*d,y=sin(v)*d-7*f;
       if(pink)show(7,x,y,13*fade+4,v+f*3);
       else if(id==='peach')Art.paint(c,'heart',x,y-10*f,10*fade+3,1,v*.23);
       else b.bloom(x,y,.45*fade+.15,id==='canola'?'#fff560':'#ffad35');
     }
   }else if(id==='apple'||id==='potato'||id==='pumpkin'||id==='top'){
     for(let j=0;j<3;j++)sweepInk(c,0,0,22*ease,j*TAU/3+f*3,1.19,4.5,col,'#fffabc');
     if(id==='apple')for(let j=-1;j<=1;j++)show(12,18*j,-15-15*pop+6*j*j,13+.27*u,f);
     else flyingBits(c,4,27,f,a,(x,y,dir)=>b.ball(x,y,4,3,col,1.4,dir));
   }else if(id==='grape'||id==='berry'||id==='book'){
     const tone=id==='book'?lampTint[(combo+2)%3]:col;
     for(let j=0;j<3;j++)sweepInk(c,0,0,8+ease*17,j*TAU/3+a+3*f,1.83,4.25,tone,'#fffbd2');
     if(id!=='book')show(14,0,-11*f,16*fade,f*3);
   }else if(id==='chili'||id==='sun'||id==='lantern'){
     rays(c,id==='sun'?9:5,29*z,ease,dir,col,4.3);
     if(id==='chili')show(5,0,-21*ease,23*fade,-PI*.5);
     else show(12,0,-7*f,23*fade,f);
   }else{
     for(let j=0;j<4;j++){
       const ang=dir+j*PI*.5+.38;
       const d=8+ease*19;
       flourish(c,k,cos(ang)*d,sin(ang)*d-5*f,(7+1.51*u)*z*fade,ang+2*f,j);
     }
   }
   gleam(c,0,0,13*alpha*z,'#fffce7',dir+.2);return true;
 }
 return false;
}
