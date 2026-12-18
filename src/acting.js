// One sign belongs to a whole group. Directional trails carry the gift from
// the visitor who triggered it to the real recipient(s) picked by the host.
function pigSignal(c,e,f){
 const {x,y,type,skin:k,points=[]}=e,b=new GardenInk(c);
 const u=prefs.reduce?.42:f,fade=1-u,grow=brake(u),pop=sin(PI*u);
 c.save();c.translate(x,y-17);
 if(type===5||k===37){
   const dir=e.dir||1;
   for(const d of [-1,1])b.part(d*grow*18,-14+22*d,dir*u*2,()=>{
     if(k===37)b.shape('M-1 -16 L-10 3 H-1 L-4 15 L11 -4 L2 -3 L6 -16Z','#ffe550',2.6,'#9c4920');
     else b.shape('M-4 -16 A18 18 0 1 0 11 13 Q-9 8 -4 -16Z',k===41?'#fcedac':'#a3fae2',2.6,k===41?'#7b4891':'#2e755e');
   },.56+.52*fade);
 }else if(type===3){
   for(let i=0;i<7;i++){
     const a=i*TAU/7;
     b.part(cos(a)*grow*42,sin(a)*grow*26-45*pop,a+u*4,()=>{
       if(k===39){
         b.ball(0,0,10,8,'#fff0ce',1.85);
         b.stroke('M-6 -2 L-4 -5 M-1 -2 L2 -5 M3 -2 L6 -4','#a36839',1.37);
       }else shotBody(b,TYPES.tomato,i,u);
     },fade*.76+.37);
   }
 }else if(k===38){
   for(let i=0;i<6;i++)b.part(37*grow*cos(i*TAU/6),31*grow*sin(i*TAU/6)-32*pop,i+u*4,()=>{
     b.shape('M-8 -4 L-2 -9 L9 -4 L3 6 L-8 1Z','#d49343',2);
     b.stroke('M-6 -3 L6 -3','#ffe79a',2);
   },fade+.29);
 }else if(type===8){
   const r=33+79*grow,royal=k===44?'#f9d7ff':'#ffe570';
   for(const sign of [-1,1]){
     sweepInk(c,0,-21,r,sign>0?-.86:PI-.86,1.72,9*fade,royal,'#fff6c1');
     for(let j=0;j<2;j++)b.star(sign*(43+j*24)*grow,-16-29*j-39*pop,.84*fade+.43,royal,u*2);
   }
   b.part(0,-65-36*grow,.08*sin(5*u),()=>{
     b.shape('M-17 9 L-23 -11 L-9 -3 L0 -17 L9 -3 L23 -11 L17 9Z','#ffcb3c',2.81);
     b.shape('M-17 6 H17 V12 H-17Z','#eb8532',2);
     b.star(0,1,1.14,k===44?'#d283ff':'#ff7944');
   },.7+.35*pop);
 }else{
   const isDrum=type===6,isStar=type===7;
   const hue=isDrum?'#ffcc37':isStar?'#cd94ff':'#87e2a0';
   const rim=isDrum?'#a54827':isStar?'#7950ae':'#36875d';
   if(isDrum){
     for(let j=0;j<2;j++){
       const r=20+118*brake(Math.max(0,u-j*.23));
       oval(c,0,15,r,.42*r,null,rim,5*fade);oval(c,0,14,r,.42*r,null,hue,3.2*fade);
     }
   }
   const n=prefs.reduce?0:Math.min(4,points.length);
   for(let i=0;i<n;i++){
     const [tx,ty]=points[i],dx=tx-x,dy=ty-y+17;
     const t=clamp01((u-i*.035)*1.68),py=v=>dy*v-34*4*v*(1-v);
     const a=Math.max(0,t-.23),px=t*dx,v=py(t);
     if(t<1)dashBrush(c,dx*a,py(a),px,v,dx*.018,4.1,hue,'#fffbe3');
     b.part(px,v-6*pop,.35*sin(u*6+i),()=>{
       if(isDrum){
         b.stroke('M-5 3 V-10 L6 -13 V-1',rim,4);b.ball(-8,4,5.5,3.8,hue,1.7);b.ball(3,0,5.5,3.8,hue,1.7);
       }else if(isStar)b.star(0,-2,1.31,hue,3*t);
       else if(k===40||k===36)b.bloom(0,0,1.37,'#ffdcdb');
       else Art.paint(c,'heart',0,0,19);
     },.72+.43*pop);
   }
 }
 c.restore();
}
function exitAct(c,e,t){
 const b=new GardenInk(c),look=CAST[e.skin??e.type],scale=e.mini?.54:e.royal?1.32:1;
 const f=clamp01(t*(e.charge?1.52:1)),fade=1-f;
 if(!fade)return;
 const radius=10+26*brake(f),spin=(e.dir||1)*f*3;
 c.save();c.translate(e.x,e.y-22);c.scale(scale,scale);c.globalAlpha*=Math.min(1,fade*2);
 for(let j=0;j<5;j++){
   const a=j*TAU/5+t*.3;
   b.ball(radius*cos(a)*.69,radius*.37*sin(a)-f*23,13*fade,11*fade,'#fff2d2',1.58,0,'#ab7645');
 }
 for(let j=0;j<3;j++){
   const a=j*TAU/3-.36;
   const x=radius*cos(a),y=radius*.46*sin(a)-30*sin(PI*f);
   if(look?.special)b.star(x,y,.46+.38*fade,j===1?'#ffd568':'#fff0b2',spin+a);
   else b.leaf(x,y,spin+a,.39+.14*fade,j===1?'#b7d953':'#8ac554');
 }
 c.restore();
}
// Behind the actor. Heel dust belongs to a previous road contact, never
// to an offset on the grass. A stride keeps its phase even over a turn.
function trailAct(c,q,x,contact,cy,h){
 const {e,kind,phase,side,depth,view,time}=q;
 if(q.quiet||q.still||e.digging||e.drop||e.bite||e.bind)return;
 const sprint=q.sped||e.boost>0,air=view.flying(e);
 if(e.dash||e.boost||q.bank>.06){
   const hue=e.skin===41?'#a981e8':e.skin===37?'#ff8b2c':q.bank?'#7ce6f2':'#ffcd63';
   const dx=x-side*h*.19,dy=cy-depth*h*.21;
   localDraw(c,dx,dy,1,()=>{
     for(let j=-1;j<=1;j++){
       const tick=frac(time*4.8+e.id*.43+j*.31);
       const a=19*tick,b=j*11;
       dashBrush(c,-a-19-31*tick,b,-a,b,3*j,4.65*(1-tick*.64),hue,'#fffbe4');
     }
   },e.angle||0);
 }
 if(e.charge||q.prep>.08){
   const p=e.charge?1-e.charge/(kind===10?.54:.28):q.prep;
   const r=19+14*(1-p);
   c.save();c.globalAlpha*=.34+.58*p;
   oval(c,x,contact-1,r,8,null,'#ae5323',3.6);
   oval(c,x,contact-2,r+1,8,null,'#ffe784',2);
   for(const d of [-1,1])gleam(c,x+d*r,contact-7-p*10,4+p*3,'#fff5a3',p*2);
   c.restore();return;
 }
 if(air||!q.drive||e.daze)return;
 const route=view.way?.paths?.[e.r];
 if(!route||!Number.isFinite(e.d))return;
 const heavy=e.boss||kind===2||kind===11||kind===10;
 const u=frac(phase*2+.18),life=heavy||sprint?.92:.70;
 if(u>life||e.d<18||(!sprint&&!heavy&&view.foes.length>17))return;
 const t=u/life,d=Math.max(0,e.d-h*(.13+u*.23));
 const pos=roadPose(route,d,e.flank);
 const scale=(heavy?1.31:sprint?1.06:.79)*(e.mini?.6:1);
 const r=(1-t*t)*scale;
 c.save();c.globalAlpha*=Math.min(1,5*t)*.81;
 c.translate(pos.x,pos.y+contact-e.y);
 if(e.skin===37&&e.boost)gleam(c,0,-4,8*r,'#fff084',time*10);
 else{
   oval(c,-q.dir*3,-1-7*t,5.7*r,3.6*r,'#fff3ce','#bc894f',.9);
   if(heavy||sprint)oval(c,-q.dir*11,-3-11*t,2.8*r,2.4*r,'#fff6d9','#cea05b',.8);
 }
 c.restore();
}
// A thin moving frost patch under a runner marks a slow. A hard freeze
// replaces it with a solid crystal, so the two statuses don't stack visually.
function frostFoot(c,x,y,r,q){
 const u=q.quiet?.52:frac(q.time*1.31+q.e.id*.73);
 c.save();c.translate(x,y);c.scale(r/30,r/30);
 c.globalAlpha*=.39+.61*clamp01(q.e.cold*4);
 pathInk(c,'M-29 -1 Q-25 -11 -8 -9 L9 -10 Q23 -9 30 -3 L29 3 Q22 11 -2 10 L-20 8 Q-30 6 -29 -1Z','#90def0b0','#29789e',1.73);
 pathInk(c,'M-28 0 L-16 4 L4 7 L17 6 L29 1 M-21 3 L-10 0 M7 8 L18 3','#d8fbffad','#efffff',1.85);
 gleam(c,-21+u*39,6,3+sin(PI*u)*4,'#fff',u*.65);
 c.restore();
}
// Crystal facets, a woven shell and a glossy shield have different outlines.
// The opaque portion of each status stays below the eyes.
function statusAct(c,q,x,contact,cy,h){
 const {e,quiet}=q;
 if(!e.freeze&&!e.shield&&!e.parasol&&!e.shell&&!e.bind&&!e.sleep&&!e.daze)return;
 const b=new GardenInk(c),z=h/109,t=quiet?0:visual;
 if(e.shield>0){
   const r=h*.452;
   oval(c,x,cy,r,r*1.09,'#bd94ff16','#674483',3.7);
   oval(c,x,cy,r-1,r*1.09-1,null,'#e9c4ff',2.7);
   c.save();c.translate(x,cy);c.scale(1,1.09);
   sweepInk(c,0,0,r-3.2,3.51,.89,5.1,'#fdf1ff','#fff');
   sweepInk(c,0,0,r-3.7,.29,.95,5.5,'#bc94ed','#fff3fb');
   c.restore();
   b.part(x+.76*r,cy+.62*r,.33,()=>{
     b.shape('M0 -10 Q5 -7 10 -7 V-1 Q10 7 0 12 Q-10 7 -10 -1 V-7 Q-5 -7 0 -10Z','#a982e2',2.33,'#573b79');
     gleam(c,0,-1,7,'#fff5c5',t*1.3);
   },z);
 }
 if(e.shell>0)b.part(x,contact,0,()=>{
   for(const d of [-1,1])b.part(0,0,0,()=>{
     b.shape('M-22 -2 Q-36 -13 -30 -51 Q-13 -39 29 -27 Q37 -13 24 -3 Q7 2 -22 -2Z','#84ae44',2.8,'#304d2d');
     b.stroke('M-28 -44 Q-8 -28 23 -13 M-20 -34 L-18 -27 M-6 -29 L8 -29','#d8e67e',1.87);
   },d,1);
   b.ribbon(-30,-14,0,-9,30,-14,'#ffd26b',4.1,1.94);b.bloom(1,-12,.85);
 },z);
 if(e.parasol>0){
   b.part(x,cy-h*.39,-.09,()=>{
     if(e.skin===53||e.type!==25){
       b.star(0,-2,1.47,'#ffda44',.16*sin(t*4));
       for(const d of [-1,1])sweepInk(c,0,27,34,d===1?-1.22:-2.92,1.01,5,'#ffc83d','#fffbc9');
     }else{
       b.shape('M-43 3 C-41 -15 -21 -23 0 -23 C24 -23 40 -11 43 3 Q33 -4 22 4 Q12 -2 0 5 Q-13 -1 -22 4 Q-33 -3 -43 3Z','#ef6343',2.96);
       b.stroke('M-22 2 Q-21 -14 -4 -22 M21 2 Q20 -15 4 -22','#b73e2b',1.73);
       b.ball(1,-12,6,5,'#fff3d8');b.ball(-29,-8,4.2,3.1,'#fff5df');b.ball(30,-7,4.2,3.1,'#fff5df');
     }
   },z);
 }
 if(e.bind>0){
   for(let j=0;j<2;j++)b.part(x,contact-5-j*9,j?.16:-.16,()=>{
     b.ball(0,0,25,5.7,null,6,0,'#365c31');
     b.ball(0,-1,25,5.7,null,2.8,0,'#b1d64e');
     b.leaf(j?21:-21,-1,j?.55:-1.4,.74,'#8bc643');
   },z);
 }
 if(e.freeze>0){
   const melt=quiet?1:softStep(clamp01(e.freeze/.33));
   b.part(x,contact-1,0,()=>{
     const shade='#2886ae';
     b.shape('M-32 -12 L-37 -49 L-20 -79 L15 -85 L33 -60 L38 -19 L22 -2 L-16 3Z','#84eaff38',1.86,'#edffff');
     b.stroke('M-35 -46 L-20 -75 L-6 -78 M33 -45 L36 -20','#f4ffff',3.1);
     for(const d of [-1,1]){
       b.part(23*d,-4,.33*d,()=>{
         b.shape('M-13 -3 L-11 -25 L-1 -43 L11 -24 L9 -2Z','#63cde2',2.37,shade);
         b.shape('M-11 -25 L-1 -43 L-1 -21 L-6 -6Z','#f0ffff',0);
         b.shape('M-2 -21 L11 -24 L9 -2 L2 -5Z','#3b9dcc',0);
         b.stroke('M-11 -25 L-1 -21 L11 -24 M-1 -21 L2 -5','#cefaff',1.55);
       },d,1);
     }
     b.shape('M-30 0 L-22 -16 L-9 -11 L3 -24 L20 -12 L31 0 L7 5Z','#a4eff9',2.33,shade);
     b.shape('M3 -23 L8 -7 L-9 -11Z M-22 -15 L-18 -3 L-28 -1Z','#fff',0);
     b.shape('M-9 -11 L8 -7 L7 4Z M20 -12 L28 0 L7 4Z','#51b2d8',0);
     gleam(c,-32,-34,6+sin(t*5+e.id)*2,'#fff',.21);
     if(!quiet&&e.freeze<.53)b.stroke('M-27 -42 L-12 -32 L-19 -22 L-4 -9 M-12 -32 L-9 -43','#faffff',2.4);
   },z*(.85+.15*melt),z*(.46+.54*melt));
 }
 if(e.daze>0||e.sleep>0){
   const sleep=e.sleep>0;
   for(let j=0;j<(sleep?2:3);j++){
     const a=t*6+j*TAU/3;
     if(sleep)inkText(c,'Z',x+h*(.24+.10*j),cy-h*(.21+.15*j)+sin(a)*2,15+j*6,'#fff4fc','#674274',3);
     else b.star(x+26*cos(a),cy-h*.41+7*sin(a),.84,'#ffe245',a);
   }
 }
}
