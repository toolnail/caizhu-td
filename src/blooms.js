// A painted trace on the ground shows the duration and reach of the skill.
// Moving props use the server's coordinates, including turns on the way back.
function fieldUnder(c,a){
 const {x,y,kind,age,life,radius:r,angle=0}=a;
 if(!['honey','kettle','yarn','plane','top','chime'].includes(kind))return;
 const b=new GardenInk(c),v=age/life;
 const swell=Math.min(1,.58+age*3);
 c.save();c.globalAlpha*=Math.min(1,(life-age)*9);
 if(kind==='plane'||kind==='top'){
   shadow(c,x,y,kind==='plane'?12:16);
 }else if(kind==='honey'){
   b.part(x,y,0,()=>{
     // An uneven translucent edge keeps the path legible through the syrup.
     const d='M-47 -4 C-56 -19 -30 -27 -13 -25 C-2 -37 33 -32 34 -18 C57 -16 54 8 38 11 C37 27 13 33 -6 24 C-28 36 -56 24 -43 9 Q-58 4 -47 -4Z';
     b.shape(d,'#ffbf3447',1.45,'#bc6f2d9f');
     b.stroke('M-40 -11 Q-38 -17 -25 -19 M17 21 Q31 20 34 12 M35 -13 L40 -10','#fff4b1',2.5);
     for(let j=0;j<5;j++){
       const z=(age*.59+j*.63)%1;
       b.ball(32*cos(j*3.8),20*sin(j*3.8)-z*3,2+z*1.6,1.5+z,'#ffe78d',1.2,0,'#b96718');
     }
   },r/51*swell,r/39*swell);
 }else if(kind==='kettle'){
   oval(c,x,y,r*swell,r*.66*swell,'#d4fbff4a','#6badb890',1.7);
   for(let j=-1;j<=1;j++){
     const t=(age*1.27+.39*(j+1))%1;
     b.part(x+r*j*.57+6*sin(t*7),y+5-22*t,sin(t*7)*.16,()=>{
       c.globalAlpha*=sin(t*PI);
       const d='M-3 4 C-14 -6 8 -10 1 -19 S-3 -30 1 -32';
       b.stroke(d,'#648b988c',6);b.stroke(d,'#fffdf0',3.25);
     },.86+.24*t);
   }
 }else if(kind==='yarn'){
   b.part(x,y,angle,()=>{
     const n=r*Math.min(1,.12+age*6),dip=7+sin(age*7)*3;
     b.curve(-n,1,0,dip,n,1,'#69313d',5.4);b.curve(-n,1,0,dip,n,1,'#f792a4',3);
     for(const s of [-1,1])b.part(s*n,0,-s*age*.75,()=>shotBody(b,TYPES.yarn,0,age),.88);
     for(let j=-2;j<=2;j++)b.ball(j*n*.32,1+dip*(1-(j*.32)**2)*.5,2,1.67,'#fff0cb',1.1);
   });
 }else if(kind==='chime'){
   const d=r*(1-.72*v);
   oval(c,x,y,d,d*.59,'#8fdad61f','#408976ad',1.9);
   for(let j=0;j<3;j++){
     const a=j*TAU/3+v*.88;
     b.part(x+d*cos(a),y+d*sin(a)*.59-7,-.3+.58*sin(a),()=>shotBody(b,TYPES.chime,0,age),.79);
   }
 }
 c.restore();
}
// These two have returned to the air above the feet.
function fieldOver(c,a){
 if(GEAR_FIELDS.includes(a.kind)){gadgetField(c,a,true);return}
 if(a.kind==='meteor'){fallingStar(c,a);return}
 if(a.kind!=='plane'&&a.kind!=='top')return;
 const {x,y,age,life,angle=0}=a,b=new GardenInk(c),v=age/life;
 c.save();
 c.globalAlpha*=Math.min(1,(life-age)*12);
 if(a.kind==='plane'){
   b.part(x,y-17-29*sin(PI*v),angle,()=>{
     if(!prefs.reduce)b.stroke('M-17 -4 L-33 -7 M-12 3 L-24 4','#fffce0',2.34);
     shotBody(b,TYPES.plane,0,age);
   },1.04);
 }else{
   b.part(x,y-12,sin(age*21)*.22,()=>{
     b.shape('M-11 -6 Q0 -13 11 -6 Q12 1 0 13 Q-13 0 -11 -6Z','#f45944',2.1);
     b.stroke('M-10 -3 Q0 0 10 -3','#ffef82',3.1);b.stroke('M-7 2 Q0 5 7 2','#60a2d7',3.5);
     b.ball(0,-9,2.6,4,'#f8c54d',1.8);
     b.ball(7.7*sin(age*33),-2,1.83,2.4,CREAM);
     if(!prefs.reduce){
       const sweep=age*14;
       for(let j=0;j<2;j++){
         c.beginPath();c.ellipse(0,0,22,6,.05,sweep+j*PI,sweep+j*PI+2.02);
         c.strokeStyle='#fff7cb';c.lineWidth=2.09;c.stroke();
       }
     }
   });
 }
 c.restore();
}

// Most impacts live for less than a third of a second. The footprint of a
// timed skill, e.g. sticky honey, remains visible after the impact has faded.
const PAINT_TIMES={
 gadget:.29,hitfx:.225,lens:.31,gust:.42,time:.61,drops:.35,relay:.28,echo:.49,stars:.37,post:.55,
 return:.46,lightning:.34,petals:.64,arc:.39,spear:.33,needles:.25,skid:.35,yarn:.39,
 popcap:.34,snack:.41,frost:.43,rind:.46,vine:.46,root:.27,bite:.29,lucky:.58,thread:.49,
 dry:.34,haze:.45,seeds:.44,acid:.39,berry:.37,splash:.32,mine:.4,stomp:.41
};
function inkImpact(c,e,f){
 const {kind,x,y,k,r=33,dir=0,tx,ty,age}=e;
 const q=TOWERS[k],z=new GardenInk(c),col=q?.color||'#fff4b3',fade=1-f;
 const burst=(n,size,fn)=>{
   for(let j=0;j<n;j++){
     const a=j*TAU/n+dir-.31;
     const d=size*(.33+.67*f)*(.78+.23*sin(j*43+1));
     fn(d*cos(a),d*sin(a),a,j);
   }
 };
 c.save();c.translate(x,y);
 if(!prefs.reduce&&impactInk(c,e,f)){c.restore();return}
 if(kind==='hitfx'){
   const leaf=['pea','willow','aloe','clover','gourd','tea','apple','pine','peach'].includes(q?.id);
   const flower=['canola','sun','rose','osmanthus','lotus','strawberry'].includes(q?.id);
   if(f<.54)z.ball(0,0,4.4*fade,4.4*fade,CREAM);
   burst(3,21,(u,v,a,j)=>{
     const s=.57+fade*.7;
     if(leaf&&j===1)z.leaf(u,v,a+f,.39*s,col);
     else if(flower&&j===1)z.bloom(u,v,.54*s,col);
     else if(j===2&&(k>=36||q?.id==='star'))z.star(u,v,.5*s,col,f);
     else z.ball(u,v,3.65*s,1.86*s,j===0?CREAM:col,1.31,a);
   });
 }else if(kind==='lens'){
   const reach=r*Math.min(1,.64+f*3),width=e.angle||.76;
   z.part(0,-14,dir,()=>{
     c.beginPath();c.moveTo(0,0);c.arc(0,0,reach,-width,width);c.closePath();
     c.fillStyle='#fffce670';c.fill();c.lineWidth=2.12;c.strokeStyle='#fff9ce';c.stroke();
     for(let j=-1;j<=1;j++)z.star(reach*.84*cos(j*.54),reach*.84*sin(j*.54),.85+fade*.47,'#fff4b0',f);
     z.star(18,0,1.98*fade,'#fff4bc');
   });
 }else if(kind==='gust'){
   z.part(0,-18,dir,()=>{
     for(let j=-1;j<=1;j++){
       const u=r*(.22+f*.76-.09*Math.abs(j));
       z.part(u,j*(13+f*36),j*.24,()=>shotBody(z,TYPES.fan,0,age),2.3);
       z.leaf(u+11,j*45+sin(j*4+f*6)*13,j+f*4,.69,'#bfe991');
     }
   });
 }else if(kind==='time'){
   const a=r*(.49+.51*Math.min(1,f*2.4));
   ring(c,0,0,a,'#b75a4b','#fff8b721',2.1,[]);
   for(let j=0;j<12;j++){
     const u=j*PI/6;
     z.part(a*cos(u),a*sin(u),u,()=>z.line([[-4,0],[-(j%3?10:16),0]],j%3?'#976445':'#b84232',j%3?2:4.45));
   }
   const hand=-PI*.5+Math.min(1,f*2)*PI*.5;
   z.line([[0,-a*.37],[0,0],[a*.67*cos(hand),a*.67*sin(hand)]],'#9d513cc2',3.8);
   z.ball(0,0,5,5,'#ffe367',2.1);
 }else if(kind==='relay'||kind==='return'||kind==='snack'){
   const a=tx-x,d=ty-y,u=Math.min(1,f*(kind==='relay'?2.75:1.43)),h=kind==='relay'?15:46;
   c.save();c.setLineDash([4,6]);z.curve(0,0,a*.5,d*.5-2*h,a,d,'#754126',3.6);
   z.curve(0,0,a*.5,d*.5-2*h,a,d,'#ffcf66',1.98);c.restore();
   z.part(a*u,d*u-4*h*u*(1-u),-.24+.48*sin(f*PI),()=>{
     if(kind==='snack')Art.paint(c,'gear7',0,0,24);
     else if(kind==='return')envelope(z);
     else z.star(0,0,1.08,'#ffa937',age*4);
   },1.1);
 }else if(kind==='post'){
   z.part(13,-41-f*11,-.19,()=>{
     c.save();c.setLineDash([3.8,2.3]);z.ball(0,0,15,15,'#fff1d1',2.85,0,'#ae382c');c.restore();
     envelope(z);
   },f<.23?1.5-f*2.1:1);
 }else if(kind==='echo'){
   for(let j=0;j<2;j++)ring(c,0,0,r*(.11+f*.89)*(1-j*.32),j?'#fff9d8':'#429d9a',null,3-1.46*f,[]);
   burst(5,r,(u,v,a)=>z.part(u,v,.22*sin(a+f*4),()=>shotBody(z,TYPES.chime,1,age),1.18));
 }else if(kind==='yarn'){
   for(let j=0;j<3;j++)z.ball(0,5+j*6,22-j*2,6,'',4.22,-.23+j*.23,'#e85e89');
   z.part(-20,5,2*f,()=>shotBody(z,TYPES.yarn,0,age),1.05);
 }else if(kind==='stars'||kind==='lucky'){
   const color=['#ffaac0','#ffec4c','#a1dfef'][e.page||0];
   burst(kind==='stars'?5:4,36,(u,v,a,j)=>{
     if(kind==='lucky')z.leaf(u,v-19,a,.53,'#70bd43');
     else z.star(u,v-17-7*f,j%2?.68:1,color,f*4+a);
   });
   if(kind==='lucky')z.star(0,-29,1.33,'#ffcd3e',f);
 }else if(kind==='lightning'){
   const d=tx-x,h=ty-y;
   for(let j=0;j<2;j++){
     const p=[[0,-25],[d*.25+6,h*.32-21],[d*.4-11,h*.46],[d*.68+12,h*.61-24],[d,h-12]];
     z.line(p,j?'#fff48c':'#533965',j?4:7);
   }
   z.star(d,h-12,1.22,'#ffe966');
 }else if(kind==='petals'||kind==='popcap'||kind==='dry'){
   const p=kind==='petals';
   burst(p?9:5,r,(u,v,a,j)=>{
     if(p&&j%3===0)z.bloom(u,v-23,.9,'#f8cef1');
     else if(kind==='dry')z.part(u,v-14,a+PI/2,()=>shotBody(z,TYPES.kettle,1,age),.73);
     else z.ball(u,v-22,6.55,3.63,p?'#d6b4ff':'#ffb184',1.31,a+f*3);
   });
 }else if(kind==='spear'){
   const a=tx-x,h=ty-y,d=Math.min(1800,Math.hypot(a,h))*Math.min(1,.45+f*3.2);
   z.part(0,0,Math.atan2(h,a),()=>{
     z.line([[0,0],[d,0]],PEN,8);z.line([[0,-.5],[d,-.5]],'#9bca4a',5.41);
     for(let j=21;j<d;j+=33){
       z.line([[j,-4],[j,4]],'#42633a',2.83);
       if(j%2)z.leaf(j,0,j%3?.71:1.95,.65);
     }
     z.part(d,0,0,()=>z.shape('M-10 -6 Q-3 -5 11 0 L-10 6Z','#dbeb77',1.86));
   });
 }else if(kind==='arc'){
   let u=0,v=0;
   for(const [i,p] of e.points.entries()){
     const X=p[0]-x,Y=p[1]-y,H=Math.min(34,Math.hypot(X-u,Y-v)*.34);
     const t=Math.min(1,Math.max(0,f*3.6-i*.3));
     if(t){
       z.curve(u,v,(u+X)/2,(v+Y)/2-H*2,X,Y,'#935e2c',3.91);
       z.curve(u,v,(u+X)/2,(v+Y)/2-H*2,X,Y,'#ffec7c',2.38);
       z.part(lerp(u,X,t),lerp(v,Y,t)-4*H*t*(1-t),f*5,()=>shotBody(z,TYPES.corn,1,age),1.07);
     }
     u=X;v=Y;
   }
 }else if(kind==='skid'||kind==='thread'){
   const d=tx-x,h=ty-y;
   if(kind==='skid'){
     for(let j=-1;j<=1;j+=2)z.curve(0,j*6,d*.4,h*.7+j*8,d,h+j*6,'#ab7a42',2);
     z.part(d*.65,h*.67,f*.6,()=>shotBody(z,TYPES.banana,1,age),1.41);
   }else{
     z.curve(0,0,d*.5,h*.5+31,d,h,'#b9436e',4.32);
     z.curve(0,0,d*.5,h*.5+31,d,h,'#ffd5df',2.21);
     for(let j=0;j<=1;j++)z.bloom(j*d,j*h,.9,'#ffa4b6');
   }
 }else if(kind==='needles'){
   // The actual thorn projectiles are already in flight. Accentuate recoil.
   burst(8,44,(u,v,a)=>z.line([[u*.7,v*.7-15],[u,v-15]],'#ffec9c',2.55));
 }else if(kind==='frost'||kind==='haze'||kind==='acid'){
   const ice=kind==='frost',a=r*(.43+f*.57);
   oval(c,0,0,a,a*.7,ice?'#aff2ff36':kind==='acid'?'#fbee804a':'#ddb4e833',col,1.7);
   burst(6,r,(u,v,a,j)=>{
     if(ice&&j%2)Art.paint(c,'ice',u,v,19,1,a+f);
     else if(ice)z.leaf(u,v,a,.58,'#88e2cb');
     else z.ball(u,v-26*f,j%2?7:12,j%2?6:10,kind==='acid'?'#fff27a9e':'#e9bdff98',1.4,0,col);
   });
 }else if(kind==='vine'||kind==='root'){
   for(const s of [-1,1]){
     const u=r*.61*s,h=38*Math.min(1,f*3);
     z.ribbon(u,11,-u*.22,8,0,-h,col,3.8,1.32);
     z.leaf(u*.51,-3,-s*.91,.67);
     z.leaf(0,-h,-s*.84,.54);
   }
 }else if(kind==='bite'){
   const h=12+Math.abs(1-2*f)*18;
   for(const s of [-1,1])z.part(0,-19+h*s,0,()=>{
     z.shape('M-22 0 Q0 24 22 0 Q0 8 -22 0Z','#80ae4d',2.6);
     z.shape('M-17 0 L-12 -8 L-9 1 L-4 -6 L1 2 L6 -6 L10 1 L16 -9 L19 0 Q0 9 -17 0Z',CREAM,1.49);
   },1,s);
 }else if(kind==='stomp'){
   for(const s of [-1,1]){
     const d=r*f*s;
     z.line([[0,0],[.37*d,6],[.51*d,-13],[.6*d,-4],[.86*d,-9],[d,3]],'#94633b',3.1);
   }
   oval(c,0,2,r*f+7,r*f*.42+2,null,'#bc834d',2.62);
 }else{
   const splash=kind==='drops'||kind==='splash'||kind==='berry';
   if(splash||kind==='mine')oval(c,0,0,r*(.34+f*.66),r*(.27+f*.51),col+'35',col+'99',1.5);
   burst(r>78?7:5,r,(u,v,a,j)=>{
     const lift=19*sin(PI*f);
     if(kind==='rind'||kind==='mine'||kind==='seeds'||kind==='drops')
       z.part(u,v-lift,a+f*4,()=>shotBody(z,k,1,age),kind==='seeds'?.59:.83);
     else if(j%2)z.ball(u,v-lift,5.75,3.06,col,1.56,a);
     else z.ball(u,v-lift,3.44,2.11,CREAM,1.3,a);
   });
 }
 c.restore();
}
