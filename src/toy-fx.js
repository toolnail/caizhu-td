// Keep the action readable at phone size. Short trails inherit the shot's
// velocity; stationary effects describe the area the simulation actually tests.
function lightLine(c,x,y,tx,ty,tint,w=4){
 const p=[[x,y],[tx,ty]];
 if(!prefs.reduce)line(c,p,tint+'44',w*2.35);
 line(c,p,tint,w);line(c,p,'#fffde7',Math.max(1,w*.41));
}
function gadgetShot(c,a){
 const b=new ToyInk(c),p=a.value||0,t=prefs.reduce?0:a.age;
 const q=TOWERS[a.k],id=q.id,tone=q.color,s=1+(a.l||0)*.085;
 const length=Math.min(t*415,id==='rocket'?53:29);
 const stream=(c1,color2,w=6)=>{
   if(length>3)dashBrush(c,-length,0,-2,0,1,w,c1,color2);
 };
 const dot=(d,r,color)=>b.ball(d,0,r,color,1.43);
 b.at(a.x,a.y,a.angle,()=>{
   switch(id){
     case 'water':
       stream('#259fee','#dcffff',p?12:6);
       if(t>.025)dot(-length*.68,p?4:2.28,'sea');
       dot(0,p?10.9:7,p?'sea':'glass');break;
     case 'rocket':
       stream('#fa4d1c','#ffe741',15);
       if(length>5){
         dashBrush(c,-length*.69,3,-6,0,2.4,8.5,'#ffbb22','#ffffe4');
         for(const i of [1,2,3])b.oval(-length*(.55+.15*i),sin(t*42+i)*4,2+i,2+i,'#fff5dda8',0);
       }
       b.at(0,0,0,()=>missileModel(b),p?1.03:.82);break;
     case 'bubble':
       soapBall(b,0,0,13.7);
       if(length>4)soapBall(b,-length,3*sin(t*16),5);
       break;
     case 'marble':
       stream('#1accaa','#e0faff',8);
       b.at(0,0,t*13,()=>{dot(0,9,'metal');b.stroke('M-8 1 Q-3 -4 8 -3','#41b1d1',2.48)});
       break;
     case 'dice':
       stream('#f17896','#ffe2bd');
       b.at(0,0,t*10+.18,()=>pips(b,0,0,.69,p||1));
       break;
     case 'hoop':
       for(let i=0;i<2;i++){
         b.oval(-i*6,0,12+i,8+i,'#ffe8af18',4,t*15,i?'#416fda':'#f55148');
         b.oval(-i*6,0,12+i,8+i,'#0000',1.44,t*15,'#fff6b0');
       }
       break;
     case 'train':stream(tone,'#d5ffef');b.at(0,0,-a.angle,()=>Art.paint(c,'gear'+a.k,0,0,30));break;
     case 'hourglass':
       stream('#b47ae3','#ffde8a');
       b.at(0,0,t*9,()=>{b.cut('M-7 -10 H7 L-4 10 H5 L-7 -10Z','gold',-8,7,1.8);
         b.rect(-9,-11,18,4,2,'plum',1.56);b.rect(-9,7,18,4,2,'plum',1.56)});
       break;
     case 'orbit':
       stream('#7d65e8','#fff1ff',10);dot(0,9.1,'plum');
       b.oval(0,0,14,3.17,'#0000',2.38,-.5+t,'#ffdc36');break;
     case 'palette':
       for(let i=-1;i<=1;i++){
         const paint=['#477fff','#ff6182','#f9b929'][i+1];
         dashBrush(c,-length,i*8.73,1,0,6*i,4.62,paint,'#fff');
       }
       dot(0,8,'berry');break;
     case 'forge':
       stream('#ff7421','#ffe67c',12);
       b.at(0,0,t*10,()=>{dot(0,p?12:9,p?'orange':'wood');b.stroke('M-7 4 L-2 1 L-3 -5 L7 -5','#fff789',2.4)});
       break;
     case 'genie':
       stream(p?'#ffc31a':'#9c67da','#fff2af',p?11:6);b.star(0,0,p?14:10,p?'gold':'plum',t*7);
       if(p&&length>10)b.star(-length*.62,6,4.29,'white',t*9);break;
     case 'icebox':
       stream('#59cdff','#c8ffff',6);
       if(p)b.cut('M-10 0 L-3 -5 L13 0 L-3 5Z','glass',-5,4,1.67);
       else b.at(0,0,t*8,()=>{b.rect(-9,-9,18,18,4,'glass',1.71);b.stroke('M-6 1 V-5 H3','#fff',2.91)});
       break;
     case 'lucky':
       stream('#ffc322','#fff1af');
       b.at(0,0,t*8,()=>{dot(0,9,'gold');b.rect(-3,-3,6,6,1,'#ab5124',0)},.61+.38*Math.abs(cos(t*16)),1);break;
     default:dot(0,7,'gold');
   }
 },s);
}
function gadgetField(c,a,over){
 const {kind,x,y,radius:r}=a;
 const f=clamp01(a.age/a.life),fade=Math.min(1,(1-f)*9);
 c.save();c.globalAlpha*=fade;
 if(!over){
   if(kind==='dish'){
     for(const d of [0,PI*.5])localDraw(c,x,y,1,()=>{
       c.beginPath();c.roundRect(-r,-34,r*2,68,18);c.fillStyle='#77abff20';c.fill();
       c.strokeStyle='#4886d683';c.lineWidth=2.31;c.stroke();
     },d);
     const aim=10+32*(1-f);
     oval(c,x,y,aim,aim,null,'#4d6bce',3.32);
     oval(c,x,y,aim+3,aim+3,null,'#d2faff',1.94);
     for(let j=0;j<4;j++)localDraw(c,x,y,1,()=>line(c,[[aim-6,0],[aim+7,0]],'#4561b6',3.52),j*PI*.5);
   }
   if(kind==='hoop'){
     const scale=prefs.reduce?1:cap(.8+f*4,.8,1);
     oval(c,x,y,r*scale,r*scale,'#fe7e4b15','#ba5139',5.86);
     oval(c,x,y,r*scale,r*scale,null,'#ffe779',3.67);
     if(!prefs.reduce)for(let i=0;i<3;i++)sweepInk(c,x,y,r,TAU*i/3+f*5,.51,4.3,'#ff6349','#fff6cd');
   }
   if(kind==='hourglass'){
     oval(c,x,y,r,r*.62,'#c188dd27','#8856af',2.89);
     for(let i=0;i<8;i++)oval(c,x+r*cos(i*PI/4),y+r*.62*sin(i*PI/4),3,3,i/8<f?'#9653c7':'#fff7bf','#8052ae',1);
   }
   if(kind==='sonar'){
     const d=Math.max(2,r*f);
     oval(c,x,y,d,d,'#a4fff217','#12a6b2',3.9);
     oval(c,x,y,d+2,d+2,null,'#d9fffa',2.05);
     if(d>28&&!prefs.reduce)oval(c,x,y,d-21,d-21,null,'#16c5cfae',2.3);
   }
 }else if(kind==='train'&&!(a.d<0)){
   const b=new ToyInk(c),flip=cos(a.angle)<0?-1:1;
   b.at(x,y-11,a.angle,()=>{
     b.rect(-17,-10,34,21,5,'sea',1.83);
     b.rect(-18,-12,36,6,3,a.car%2?'gold':'red',1.64);
     for(const d of [-8,8])b.at(d,9,a.age*12,()=>{
       b.ball(0,0,6.44,'navy',1.17);b.stud(0,0,3.5);
     });
     if(!a.car){b.rect(5,-21,8,14,2,'navy',1.24);b.rect(3,-21,12,4,1,'red',1.23);b.rect(-13,-20,13,13,3,'glass',1.83)}
     else b.star(0,-1,5.63);
   },1,flip);
 }else if(kind==='orbit'){
   if(!prefs.reduce)dashBrush(c,x+sin(a.angle)*25,y-15-cos(a.angle)*25,x,y-15,4,8,'#886fec','#fff954');
   const b=new ToyInk(c);b.ball(x,y-15,9.7,'plum',1.71);b.oval(x,y-15,15,4,'#0000',2.52,-.39,'#ffe551');
 }else if(kind==='beam'){
   const width=prefs.reduce?4.3:6.2+2.5*cos(f*10*PI);
   lightLine(c,a.ox,a.oy,x,y,'#ff3c4b',width);gleam(c,x,y,width*2.2,'#ffeb81',a.age*6);
 }
 c.restore();
}
function statusTokens(c,e,x,y,h){
 if(!(e.windwall||e.petal||e.bubble||e.coinTag||e.ink||e.wet||e.scorch))return;
 const b=new ToyInk(c);
 if(e.bubble>0){
   const r=h*.50;
   oval(c,x,y,r,r,'#64dfff26','#3da6cf',3.7);
   oval(c,x,y,r-2,r-2,null,'#fffaf2',1.36);
   sweepInk(c,x,y,r-4,PI*1.12,.66,5.92,'#fffbe3');
   sweepInk(c,x,y,r-3,.45,.74,4.75,'#fe99ec','#ffe0f9');
 }else if(e.windwall>0||e.petal>0){
   const col=e.windwall?'#369dd0':'#ec7b90';
   for(const d of [.18,3.32])sweepInk(c,x,y,h*.43,d,1.24,5,col,'#fffcc1');
 }
 const u=x-h*.27,v=y+h*.20;
 if(e.coinTag>0){b.ball(u,v,8,'gold',1.62);b.rect(u-2.67,v-2.67,5.34,5.34,1,'#ad6238',0)}
 else if(e.ink>0){
   for(const [i,col] of ['berry','blue','gold'].entries())b.ball(u+i*6,v-5*(i%2),5.19,col,1.1);
 }else if(e.wet>0)b.at(u,v,0,()=>b.cut('M0 -10 Q-14 7 0 7 Q14 7 0 -10Z','glass',-10,7,1.46));
 if(e.scorch>0)b.at(x+h*.25,v,0,()=>b.stroke('M-4 -5 L4 5 M4 -5 L-4 5','#f4423c',3.47));
}
function gadgetStroke(c,e,f){
 const {x,y,tx,ty,value:v=0,k,l,r}=e,q=TOWERS[k],id=q.id;
 const target=e.kind==='hitfx',g=1-f,brisk=1-g*g,phase=prefs.reduce?.68:brisk;
 const z=TINTS[k],b=new ToyInk(c);
 if(target){
   if(['rocket','bubble','palette'].includes(id))return;
   const n=id==='icebox'?5:3;
   for(let i=0;i<n;i++){
     const a=e.dir+i*TAU/n+.24,d=7+17*phase;
     b.at(x+cos(a)*d,y+sin(a)*d,a,()=>{
       if(id==='lucky'||id==='genie'||id==='dice')b.star(0,0,5.5*g+.7,'gold',a);
       else if(id==='water'||id==='marble')b.ball(0,0,3.78*g+.35,id==='water'?'glass':'metal',.91);
       else dashBrush(c,-4,0,6,0,1,4.69*g,z,'#fff5ca');
     });
   }return;
 }
 const angle=Math.atan2(ty-y,tx-x),length=Math.hypot(tx-x,ty-y);
 if(r>0){
   if(id==='dish'){
     for(const th of [0,PI*.5])b.at(x,y,th,()=>{
       lightLine(c,-r,0,r,0,'#5599ff',12*g+3);
       if(!prefs.reduce)for(let j=0;j<5;j++){
         const px=(j-2)*r*.42;
         gleam(c,px,0,11*(.5+g),'#ffffff',th+f);
       }
     });
     gleam(c,x,y,37*g,'#fff9a8',.71);return;
   }
   if(id==='horn'){
     const half=(32+8*l)*PI/180;
     for(let j=0;j<3;j++){
       const ring=clamp01(phase*1.45-j*.21);
       sweepInk(c,x,y-7,r*ring,angle-half,half*2,(9-j)*g,'#ee8a21','#fff5ae');
     }return;
   }
   if(id==='rocket'||id==='forge'){
     const d=r*(.2+phase*.67);
     if(!prefs.reduce)sheen(c,x,y-9,d*1.42,'#ff7c1e',g*.93);
     for(let i=0;i<7;i++){
       const a=i*TAU/7+.3,tx=x+d*cos(a),ty=y+d*.8*sin(a)-8;
       dashBrush(c,x+cos(a)*d*.42,y+sin(a)*d*.35-8,tx,ty,.88,13*g,'#ff682f','#fffc7c');
       if(i%2===0)b.ball(tx,ty,4.23*g+.2,'gold',1.36);
     }
     oval(c,x,y-8,d,d*.84,null,'#ff9542',5.3*g);
     oval(c,x,y-8,d-2,d*.84-2,null,'#fff2b0',2.75*g);
     gleam(c,x,y-9,31*g,'#fff7a4',f-.44);return;
   }
   if(id==='hourglass'){
     for(let i=0;i<3;i++){
       const a=clamp01(phase*1.52-i*.23);
       const u=lerp(x,tx,a),v=lerp(y,ty,a)-10;
       b.at(u,v,angle,()=>b.stroke('M-9 -8 L0 0 L-9 8',i?'#b878df':'#7951d5',5.36));
     }return;
   }
   if(id==='hoop'){oval(c,x,y,8+24*g,6+13*g,null,'#f7553f',4.56);return}
   for(let i=0;i<(id==='water'?5:8);i++){
     const a=i*TAU/(id==='water'?5:8),d=r*(.29+phase*.62);
     const x1=x+cos(a)*d,y1=y+sin(a)*d*.88-9-11*sin(PI*f);
     if(id==='bubble')soapBall(b,x1,y1,2.5+g*6);
     else if(id==='palette')b.oval(x1,y1,4+g*10,3.76+g*2,['blue','berry','gold'][i%3],1.66,a);
     else b.ball(x1,y1,2.1+g*3.23,'glass',1.42);
   }
   return;
 }
 if(id==='coil'){
   const pts=[[x,y]],n=prefs.reduce?1:Math.ceil(length/19);
   for(let i=1;i<n;i++){
     const h=sin(i*24.47+Math.floor(f*5)*11)*10;
     pts.push([lerp(x,tx,i/n)-h*sin(angle),lerp(y,ty,i/n)+h*cos(angle)]);
   }
   pts.push([tx,ty]);line(c,pts,'#2364cbb0',6.97*g+2.9);line(c,pts,'#56efff',4.86*g+2.09);
   line(c,pts,'#fff',2.16);gleam(c,tx,ty,14*g,'#fffca8',.45);return;
 }
 if(id==='magnet'){
   for(const d of [-1,1]){
     const col=d===1?'#ec4661':'#2b84e3';
     dashBrush(c,x,y,tx,ty,d*(13+6*phase),7*g+1,col,'#fffbe3');
   }
   return;
 }
 if(id==='prism'||id==='dish'||id==='ufo'){
   const hue=id==='prism'?['#9661f8','#e33a85','#1fa8ec'][v]:v?'#e4b012':'#26c58f';
   if(id==='ufo'&&!v)for(const d of [-1,1]){
     dashBrush(c,x+cos(angle+PI/2)*15*d,y+sin(angle+PI/2)*15*d,tx,ty,1,7,'#29d3c4b2','#a8ffe7');
   }
   lightLine(c,x,y,tx,ty,hue,4+5*g);
   gleam(c,lerp(x,tx,phase),lerp(y,ty,phase),8.4,'#fffed9',angle+.76);
   gleam(c,tx,ty,15.2*g,'#fffff5',angle);return;
 }
 if(id==='glove'||id==='auger'){
   const fwd=clamp01(f*5),a=lerp(x,tx,fwd),h=lerp(y,ty,fwd);
   b.at(x,y,angle,()=>{
     const end=Math.min(158,length*fwd),coil=[[0,0]];
     for(let i=1;i<8;i++)coil.push([i*end/8,(i%2?1:-1)*4]);
     coil.push([end,0]);line(c,coil,'#3d5486',6.5);line(c,coil,'#d6f3ff',3.2);
   });
   b.at(a,h,angle-(v?.48*fwd:0),()=>{
     if(id==='glove'){
       b.rect(-16,-10,11,20,4,'blue');
       b.rect(-10,-14,24,28,10,'red');
       b.ball(-7,5,6.2,'red');b.light(1,-10,6,2,-.2);
     }else b.cut('M-13 -10 L11 0 L-13 10Z','metal',-10,10,2.04);
   },1+.18*v);
   if(v)sweepInk(c,tx,ty,33,angle-.9,1.57,13*g,'#ff9e32','#ffffb6');
   if(f>.14)gleam(c,tx,ty,18*g,'#ffe67a',f);return;
 }
 lightLine(c,x,y,tx,ty,z,5*g+1);
}
