// Draw above the watercolor, in board space. The same age and lane mask
// that resolve a hit determine where the front of the dragon is painted.
function fordWaterX(y){return 719+19*sin(y/50)+9*sin(y/107)}
function fairGlow(c,x,y,r,core,edge){
 const glow=c.createRadialGradient(x,y,0,x,y,r);
 glow.addColorStop(0,core);glow.addColorStop(1,edge);
 c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
}
function fairSpark(c,x,y,r,tone='#fff4ae'){
 c.save();c.translate(x,y);c.scale(r,r);
 pathInk(c,'M0 -1 Q.1 -.13 .71 0 Q.11 .09 0 1 Q-.09 .1 -.71 0 Q-.08 -.11 0 -1',tone);c.restore();
}
function fairBreeze(c,g,t){
 if(prefs.reduce)return;
 for(let j=0;j<15;j++){
   const y=76+(t*26+43*j)%569;
   if(FORD.lanes.some(z=>Math.abs(y-z)<79))continue;
   const x=fordWaterX(y)+29*sin(j*81)+2*sin(t+j);
   c.globalAlpha=.53+.33*sin(j+t*4);
   oval(c,x,y,6+2*sin(t*3+j),1.7,'#e3fbff');
   if(j%4===2)fairSpark(c,x-11,y-3,6);
 }
 c.globalAlpha=1;
 const night=g.theme===LANTERN.night;
 const b=new GardenInk(c);
 for(let i=0;i<(night?28:g.theme===3?30:15);i++){
   const w=W+220;
   const phase=i*.52+t*1.3,x=(119*i+t*23)%w-110+13*sin(phase*.46);
   const y=night?121+(419*i)%454+22*sin(phase*.84):63+(193*i+t*29)%590;
   if(FORD.lanes.some(z=>Math.abs(y-z)<60)&&i%4)continue;
   if(night){
     const pulse=.54+.46*sin(2*phase);
     c.globalAlpha=pulse;
     oval(c,x,y,9,9,'#ffbc2740');
     oval(c,x,y,3.1,3.1,'#fff6a0');
     if(i%4===0)fairSpark(c,x,y,pulse*14);
     c.globalAlpha=1;
   }else if(g.theme===1){
     oval(c,x,y,6.8,2+2*Math.abs(sin(phase)),'#ffbcce','#df8298',.86,sin(phase)*1.4);
   }else if(g.theme===2){
     if(i%2===1)b.leaf(x,y,phase*.74,.52,i%3?'#ef9239':'#d95e28');
   }else if(g.theme===3)oval(c,x,y,2+i%3,2+i%3,'#fffefaee','#99c8e690',.7);
   else if(i%4===0){
     const s=.38+.48*Math.abs(cos(phase*5));
     for(const dir of [-1,1])oval(c,x+dir*5*s,y,6*s,8,'#fff19b','#b07434',1.2,.36*dir);
     oval(c,x,y+2,1.45,5.5,PEN);
   }else oval(c,x,y,6,2.9,'#f4cd63cd','',0,sin(phase)*1.4);
 }
 if(night){
   for(const x of [607,830])for(const y of [175,306,447,579])
     fairGlow(c,x,y,29+2*cos(3*t+x),'#ffe57980','#ffb33100');
 }
}
function fairDragonFace(c,time,blue){
 const b=new GardenInk(c);
 const red=blue?'#218fab':'#e64626',bright=blue?'#59ddcb':'#ff8642';
 const silk=blue?'#17678a':'#9f3121',gold='#ffd34e';
 const sway=sin(time*12);
 // Streamers and horns grow out of the crown.
 for(const [n,w] of [[-1,7],[1,6]]){
   b.ribbon(-29,n*7,-68,19*n+8*sway,-93,n*16-7*sway,n===-1?red:gold,w);
   b.ribbon(n*20,-29,n*21-6,-44,n*24-10,-58,gold,8);
   b.ribbon(n*22-6,-45,n*20+3,-41,n*20+5,-51,gold,5.9);
 }
 b.shape('M-40 -23L-64 -32Q-60 -9 -46 -4L-62 7Q-53 21 -36 18L-45 29Q-15 40 -3 29L-1 -15Z',red,4);
 b.shape('M-43 -13Q-49 -18 -51 -20L-36 -14 M-45 7L-55 9L-31 5',gold,0);
 b.ball(-5,1,43,35,red,4);
 b.shape('M-33 -21Q-43 -48 -61 -41Q-56 -20 -33 -21',bright,3.5);
 b.shape('M-22 9Q3 4 43 12Q28 49 3 39Q-18 31 -22 9Z',silk,4);
 b.shape('M7 33Q13 21 27 28Q18 40 7 33Z','#ff8a78',1.6);
 b.shape('M-5 13L0 25L8 13L22 15L28 24L34 14Z',PAPER,2.5);
 b.shape('M-34 -16Q-26 -39 -8 -33Q0 -48 11 -33Q24 -39 32 -25Q5 -11 -34 -16Z',gold,3.9);
 b.star(-2,-31,1.3,'#f45946',.04);
 for(const side of [-1,1]){
   const dx=side*18+3;
   b.ball(dx,-9,15.5,16,CREAM,3.8);
   b.ball(dx+4,-8,8.6,10.5,'#321e1b');
   b.ball(dx+6,-12,3.25,3.65,PAPER);
   b.curve(dx-13,-23,dx-1,-35+side*3,dx+11,-23,CREAM,6);
 }
 b.ball(-28,7,8,4,'#ff9b84');
 b.ball(21,6,24,12,gold,3.6);
 b.ball(15,6,2.6,3.8,PEN);b.ball(31,6,2.6,3.8,PEN);
 b.curve(8,2,13,-1,19,0,'#fff5ae',2.6);
 b.ribbon(8,10,-6,16,-19,3,CREAM,5,1.45);
 b.ribbon(-19,3,-38,22+sway*8,-55,6+sway*6,CREAM,4.5,1.2);
 b.ribbon(36,10,57,17+sway*6,56,-2+sway*6,CREAM,4.3,1.3);
 b.shape('M-4 33Q8 44 22 35L17 49L9 44L2 54L-7 41Z',gold,3.3);
}
function fairDragon(c,d,extra){
 const age=d.age+extra,front=dragonX({age}),dual=d.mask===3;
 const t=prefs.reduce?0:age;
 const ink=new GardenInk(c),lift=cap(age/.13,0,1)*cap((LANTERN.flight+.19-age)/.18,0,1);
 const size=dual?.82:1.13;
 c.save();c.globalAlpha=lift;
 for(const lane of [0,1]){
   if(!(d.mask&(1<<lane)))continue;
   const base=FORD.lanes[lane],blue=lane===1&&dual;
   const shade=blue?'#117baf':'#cb3619',pearl=blue?'#74f2f5':'#ffdd65';
   const y=offset=>base-30+19*sin((t*11-offset*.025)+lane*.6);
   const x=prefs.reduce?675:front;
   if(prefs.reduce){
     line(c,[[182,base+16],[1353,base+16]],pearl,5);
     localDraw(c,x,y(0),.8,()=>fairDragonFace(c,0,blue));
     continue;
   }
   const ribbon=[];
   for(let j=0;j<=20;j++){
     const dist=16*j*size;
     ribbon.push([x-dist,y(dist)+7]);
   }
   line(c,ribbon,blue?'#6fdbea33':'#ff882a40',73*size);
   line(c,ribbon,pearl+'bd',13*size);
   const end=ribbon[ribbon.length-1];
   localDraw(c,end[0],end[1]-7,size,()=>{
     ink.shape('M13 5Q-11 21 -55 11L-38 0L-66 -15L-36 -13L-48 -33Q-10 -33 13 5Z',shade,4);
     ink.shape('M9 3L-31 -18L-18 -3L-33 3Z',pearl,2);
   },.27*sin(t*11));
   for(let i=10;i>0;i--){
     const dist=i*29*size,xx=x-dist,yy=y(dist);
     const z=size*(1-.037*i);
     if(xx<-outer-55||xx>W+outer+50)continue;
     localDraw(c,xx,yy,z,()=>{
       ink.shape('M-20 -15L-22 -36L6 -21Z',shade,3);
       ink.ball(0,0,26,27,pearl,3.6);
       ink.ball(0,-3,24,21,i%2?shade:blue?'#3ec7c1':'#ff9040',2.2);
       ink.curve(-9,-20,-21,-2,-6,15,pearl,2.8);
       ink.curve(8,-20,2,-6,12,14,pearl,3.5);
       if(i%3===1)ink.star(0,-4,1.18,CREAM);
       if(i%3===0){
         ink.line([[-2,23],[-5,34],[1,41]],shade,4);
         ink.ball(-5,32,5,6,pearl,2);
       }
     },.26*cos(t*11-dist*.025));
     if(i%2)fairSpark(c,xx+13,yy-39-12*cos(i+t*9),12,CREAM);
   }
   fairGlow(c,x,y(0),99,'#fffed993','#ffd24800');
   localDraw(c,x,y(0),size,()=>fairDragonFace(c,t,blue),.1*cos(t*11)-.09);
   for(let i=0;i<18;i++){
     const j=(t*2+i*.275)%1;
     ink.star(x-j*460-26,base+(i%2?1:-1)*(27+sin(i*51)*28+42*j),(1-j)*1.15+.04,i%2?pearl:CREAM,i+t*8);
   }
 }
 c.restore();
}
function fairPumpkin(c,a,time){
 const lead=a.lead>0;
 const x=a.x-15,y=a.y+5;
 const b=new GardenInk(c);
 const hop=prefs.reduce?0:9*Math.abs(sin(time*11));
 shadow(c,x,y+32,47);
 localDraw(c,x,y-hop-12,lead?.92:1,()=>{
   const rot=prefs.reduce||lead?-.16:-time*5.6;
   b.part(0,0,rot,()=>{
     b.shape('M-4 -33Q-6 -51 7 -56L15 -51Q4 -44 7 -33Z','#8bab43',4);
     b.leaf(1,-41,1.21,1.45);
     for(const sign of [-1,1])b.ball(sign*23,0,23,35,'#eb5d24',4,sign*.23);
     b.ball(0,0,28,39,'#ff9830',3.7);
     b.curve(-12,-30,-26,-10,-20,6,'#ffe286',5);
     b.ball(0,4,21,14,'#ffb490',3.5);
     for(const dx of [-8,8])b.ball(dx,3,3.4,4.8,PEN);
   });
   for(let j=0;j<3;j++)b.line([[51+10*j,11-16*j],[79+3*j,11-16*j]],'#ffcc57',4);
   if(lead)inkText(c,'!',0,-71,47,'#fffced','#9d2b22',8);
 },lead?.06*sin(time*7):0);
}
function fairSweep(c,g,t,a){
 if(a){
   const y=FORD.lanes[a.lane];
   const pulse=.48+.25*sin(t*8);
   c.save();c.globalAlpha=pulse;
   fordBox(c,a.tower.x,y-46,Math.max(5,a.x-a.tower.x),92,25,'#e73f292e');
   c.setLineDash([27,16]);c.lineDashOffset=t*68;
   for(const off of [-1,1])line(c,[[Math.max(250,a.tower.x),y+47*off],[a.x,y+47*off]],'#ec5a32',5);
   c.setLineDash([]);
   for(let x=a.tower.x+95;x<a.x-50;x+=122)routeArrow(c,x,y,PI,'#ec3c21',1.4);
   c.restore();
 }
 for(const [lane,bond] of g.bonds.entries()){
   const place=bond.rally>0,link=bond.left>0&&bond.owner!==me;
   if(!link&&!place)continue;
   const y=FORD.lanes[lane],c1=place?'#26e2c88a':'#ffe22e9a';
   for(const side of [-1,1]){
     const h=y+side*54;
     line(c,[[610,h],[828,h]],c1,10);
     for(let j=0;j<5;j++)fairSpark(c,616+(j*43+t*70)%211,h,7+4*sin(t*5+j),'#ffffc6');
   }
 }
}
function fairMissile(c,e,x,y,angle,phase){
 const k=e.kid,enemy=e.owner===2;
 const id=enemy?'pig':FORD_CARDS[k]?.id;
 const b=new GardenInk(c);
 localDraw(c,x,y,1,()=>{
   switch(id){
   case 'lantern':
     b.ball(0,0,10,12,'#ed5231',2.7);b.ball(0,0,5,10,'#ffcb4b');b.star(0,0,.75,CREAM);
     b.line([[-18,0],[-10,0]],'#ff7338',4);break;
   case 'camera':fairSpark(c,0,0,18,'#fff7ad');break;
   case 'pea':
     b.ball(0,0,11,10,'#92d846',2.7);b.ball(-3,-4,4,2.8,'#ebffb3');break;
   case 'carrot':
     b.shape('M-10 -8Q2 -10 25 0Q-1 9 -10 8Q-18 3 -10 -8Z','#ff8e2f',2.8);
     b.line([[-5,-6],[-4,0]],'#b33919',2);
     for(const a of [-1,-1.85,-2.4])b.leaf(-10,0,a,.62);break;
   case 'plane':
     b.shape('M-23 -14L27 0L-20 14L-10 2Z','#f7ffff',3);
     b.shape('M-20 14L-10 2L22 0L-7 7Z','#87daf1',2);break;
   case 'melon':
     b.part(0,0,phase*7,()=>{
       b.shape('M-19 6L-3 -15L18 6Q0 22 -19 6Z','#87bc40',3);
       b.shape('M-16 3L-3 -15L15 3Q0 14 -16 3Z','#ff5c60',2);
       for(const x of [-6,-1,5])b.ball(x,x===-1?-6:1,1.6,2.3,PEN);
     });break;
   case 'water':
     b.ball(1,0,14,14,'#60c8efa0',2.8,0,'#245187');
     b.ball(4,-5,4,3,'#fff');
     b.ball(-13,-8,5,5,'#beeeff',1,0,'#fff');break;
   case 'aloe':
     b.shape('M-5 -14H5V-5H14V5H5V14H-5V5H-14V-5H-5Z','#8ef999',2.5,'#1b7959');break;
   case 'forge':
     b.shape('M-23 -11L-11 -6L-12 -15Q11 -10 13 1Q7 14 -19 14L-13 7L-29 6L-18 1Z','#ff6932',2.6);
     b.ball(2,0,10,8,'#ffdb58');b.ball(4,-1,6,4,CREAM);break;
   case 'chime':b.star(0,0,1.63,'#ffe057',phase*8);break;
   case 'pig':
     if(k===7){b.star(0,0,1.69,'#cc84ef',phase*6);break}
     if(k===9){b.ball(0,0,13,13,'#f486aa',2.8);b.curve(-11,-1,-6,-10,11,-4,CREAM,2.3);b.curve(-8,8,-5,1,12,3,CREAM,2.3);break}
     if(k===6){b.ball(0,0,11,11,'#fabe46',2.4);b.ball(0,0,5.3,5.3,'#ec613a');break}
     b.ball(0,0,10,10,'#ff8656',2.6);b.ball(-1,-4,4.6,3.4,'#fffae2');break;
   default:b.star(0,0,1.39,'#ffe372',phase*6);
   }
 },angle);
}
function fairReaction(c,e,t){
 const x=cap(e.x+147,128,W-130),y=e.y-75-16*t;
 const k=e.style;
 c.save();
 c.globalAlpha=cap((1-t)*6,0,1);
 localDraw(c,x,y,prefs.reduce?1:Math.min(1,t*11)+sin(t*10)*.025,()=>{
   fordBox(c,-100,-41,200,82,31,'#fff5d4','#553323',3.4);
   pathInk(c,'M-88 22Q-106 38 -111 38Q-97 42 -69 36Z','#fff5d4','#553323',3);
   Art.paint(c,'b'+[9,15,10,4][k],-54,-8,86,1,.12*sin(t*9));
   inkText(c,LANTERN.calls[k],34,0,28,FORD_TEAM[e.owner]===FORD_TEAM[0]?'#0f6868':'#a13d23');
 });
 c.restore();
}
function fairFestivalBurst(c,e,t){
 const f=FORD_FX,block=e.k===f.block;
 if(e.k===f.react){fairReaction(c,e,t);return}
 if(e.k>=f.gust){fairSpecialInk(c,e,t);return}
 if(e.k===f.invite||e.k===f.dragon)return;
 const ink=new GardenInk(c);
 const y=e.y-45,x=cap(e.x,134,1302);
 c.save();c.globalAlpha=Math.min(1,3*(1-t));
 if(!prefs.reduce)for(let j=0;j<13;j++){
   const z=j*TAU/13,d=36+t*84;
   ink.star(e.x+d*cos(z),e.y-15+d*sin(z)-t*55,1.95*(1-t),j%2?'#ff8635':'#fff297',z+t*6);
 }
 const lift=prefs.reduce?0:19*t;
 fordBox(c,x-131,y-32-lift,262,55,25,block?'#116852':'#ad3522','#fff7c8',3);
 inkText(c,block?'拦住啦！甘露 +1':'滚瓜撞塔！',x,y-4-lift,28,'#fff5c6');
 c.restore();
}
function fairChime(c,e,t){
 const ink=new GardenInk(c),x=e.x,y=e.y-14;
 // A short firework blossoms at both bridge posts on a link.
 for(const side of [-1,1]){
   const dx=x+side*103,dy=y-20-t*52;
   for(let j=0;j<8;j++){
     const a=j*TAU/8+.38;
     const r=35*Math.sqrt(t);
     ink.star(dx+cos(a)*r,dy+sin(a)*r,.9*(1-t)+.17,j%2?'#ffdb65':'#fff8d6',a+t);
   }
 }
}

function fairSpecialInk(c,e,t){
 const f=FORD_FX,b=new GardenInk(c),x=e.x,y=e.y;
 const fade=Math.min(1,(1-t)*2.6);
 c.save();c.globalAlpha=fade;
 if(e.k===f.photo){
   localDraw(c,x,y-14,1.26-.45*t,()=>{
     for(let i=0;i<4;i++)b.part(0,0,i*PI*.5,()=>b.line([[-31,-18],[-31,-31],[-18,-31]],'#ffe177',4));
     if(t<.48)fairSpark(c,25,-35,26*sin(PI*t/.48));
   });
 }else if(e.k===f.gust){
   for(let i=0;i<5;i++){
     const dx=x-110+t*220+16*sin(i*57);
     localDraw(c,dx,y+(i-2)*39,1,()=>{
       b.stroke('M-120 0H1C42 0 35 -39 11 -37C-4 -36 -4 -20 6 -20','#3d9997',10);
       b.stroke('M-120 0H1C42 0 35 -39 11 -37C-4 -36 -4 -20 6 -20','#e1fffa',5);
       b.stroke('M-78 9H-20','#ffffff',4);
       b.leaf(-31,2,t*10+i,.77);
     });
   }
 }else if(e.k===f.gift){
   oval(c,x,y,122*t,45*t,'','#ffc541',5);
   for(let i=0;i<8;i++)b.star(x+96*t*sin(i*TAU/8),y+48*t*cos(i*TAU/8)-85*t,1.28-t,'#fff4b7',i+t);
   const h=y-64-t*42;
   fordBox(c,x-87,h-23,174,46,20,'#13607d','#fff3cc',3);
   inkText(c,(e.owner+1)+'P 甘露 +1',x,h,25,'#fff3ca');
 }else if(e.k===f.rush){
   localDraw(c,x,y,1,()=>{
     for(let i=0;i<8;i++){
       const a=(i-4)*.31;
       b.line([[cos(a)*40,sin(a)*35],[cos(a)*95*t,sin(a)*85*t]],i%2?'#ff994d':'#fff2bf',6*(1-t)+2);
     }
     b.star(0,-9,4.4*(1-t),'#ffb33d',t*.5);
   });
 }
 c.restore();
}
function fairMarker(c,u,x,y,time){
 if(!u.marks[0]&&!u.marks[1])return;
 const stroke=u.marks[me]?'#94283b':'#1c5976',col=u.marks[me]?'#ffceb9':'#cbf8ff';
 localDraw(c,x+30,y-4+1.55*sin(time*8),1,()=>{
   fordBox(c,-15,-10,30,23,5,col,stroke,2.5);
   fordBox(c,-7,-14,14,5,2,stroke);
   oval(c,0,1,7,7,stroke);
   oval(c,2,-1,3,3,'#fff8d8');
 });
}
