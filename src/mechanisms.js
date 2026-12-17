// All joints are in the planter's local space. A rear linkage can cross the
// stem, but only the moving lip, seed or spark is allowed in front of a face.
function workPose(s,aim,load,recoil,spin){
 const {grip,radius}=TECHNIQUE[s.k],u=cos(aim),v=sin(aim),arm=s.shots>0||load>0;
 const kick=Math.max(0,recoil),loop=spin*3+s.id,flap=sin(loop);
 let pull=3.6,pop=5.4,bow=.10,stretch=.037,raise=0;
 switch(grip){
   case 'sling':pull=6.5;pop=-4.4;bow=.26;raise=4.6;stretch=.083;break;
   case 'pod':pop=7.8;pull=3.4;stretch=.071;break;
   case 'flare':case 'snap':pull=5.2;pop=-7.3;bow=.17;stretch=.10;break;
   case 'cloud':case 'bud':raise=-4.1;pull=1.4;stretch=-.08;break;
   case 'spark':pull=1.1;pop=2.7;raise=4.8;bow=.055;stretch=.08;break;
   case 'frost':case 'sun':raise=-2.1;pop=3.7;bow=.08;break;
   case 'fan':pull=2;pop=1.3;stretch=.14;raise=1.7;break;
   case 'whip':case 'curve':pull=5;pop=-3;bow=.235;break;
   case 'shoot':pull=4;pop=-6;bow=.08;stretch=.077;break;
   case 'pour':raise=-1.4;bow=-.25;break;
   case 'pendulum':bow=.24;pull=5.2;break;
   case 'wheel':bow=0;pop=1.4;break;
   case 'paper':bow=.16;pull=5.3;raise=-1;break;
 }
 const effort=arm?u*2.45:1.43*flap,thrust=pull*load+pop*recoil;
 const dx=effort-u*thrust,dy=-9.7+flap*1.25+v*(1.8-thrust*.81)+load*raise;
 const flex=load*stretch-kick*.046;
 return {grip,radius,aim,u,v,load,recoil,spin,kick,dx,dy,bow,flex};
}
function rearRig(b,s,r){
 const {grip,radius,aim,u,v,load,kick,spin,dx,dy}=r;
 const tint=TINTS[s.k],power=Math.max(load,kick);
 if(power<.025||s.jam)return;
 const c=b.c;
 if(grip==='sling'){
   // A pair of forked leaf stalks flexes from the hinge under the fruit.
   for(const d of [-1,1]){
     const along=radius-1-6*(1-load)-kick*4;
     const wide=(8+7*kick+4*(1-load))*d;
     const x=along*u-wide*v,y=along*v+wide*u-7;
     const ax=d*21,ay=11,hx=x*.61+ax*.8-8*v*d,hy=(ay+y)/2+10*d*u;
     b.ribbon(ax,ay,hx,hy,x,y,'#71a93e',4.9,2.25);
     b.curve(ax-1,ay-1,hx-1,hy-1,x-1,y-1,'#d4ee74',1.26);
     b.ball(x,y,4.2,4.2,'#fdba37',2);
   }
 }else if(['fan','spark','frost','sun','cloud','bud'].includes(grip)){
   const n=grip==='spark'?4:grip==='fan'?8:6;
   for(let i=0;i<n;i++){
     const a=i*TAU/n+(grip==='fan'?.53*load:0)-.35;
     const d=24+(grip==='fan'?10:8)*power;
     const x=dx+cos(a)*d,y=dy+sin(a)*d;
     if(grip==='spark'){
       b.ball(x,y,5.3*power,7.5*power,'#ffd13b',2.18,a-1.57);
       gleam(c,x,y,4.3*power,'#fffdda',a);
     }else if(grip==='fan'){
       if(s.k===TYPES.cactus)b.part(x,y,a,()=>b.shape('M-9 -4 L9 0 L-9 4Z','#f5de62',1.75),power);
       else b.ball(x,y,4.7*power,4.7*power,tint,1.8);
     }else if(grip==='frost'){
       b.part(x,y,a,()=>b.shape('M-8 0 L-2 -4 L9 0 L-2 4Z',s.k===TYPES.mint?'#bafaff':'#fff4d9',1.56,tint),power);
     }else if(grip==='cloud'){
       b.ball(x,y,6.1*load,5.5*load,'#fffdf2d7',1.6,0,'#bb9c82');
     }else b.ball(x,y,7.6*power,3.7*power,grip==='sun'?'#ffe461':tint,1.48,a);
   }
 }else if(grip==='shoot'){
   b.part(0,-7,aim,()=>{
     const len=23+load*12+kick*14;
     b.ribbon(10,0,23,0,len,0,'#74ac37',9,2.38);
     b.line([[16,-2],[len,-2]],'#e4f89d',1.8);
     for(const sign of [-1,1])b.leaf(20,4*sign,sign>0?1.92:.26,.56+.34*power,'#6ea948');
   });
 }else if(grip==='whip'||grip==='curve'||grip==='pod'){
   b.part(0,-7,aim,()=>{
     const l=radius-4.5-2*kick;
     const d=grip==='pod'?9:15+7*load;
     for(const sign of [-1,1]){
       const y=d*sign;
       b.ribbon(5,y*.63,l*.68,y,l,3*sign,grip==='curve'?'#db993a':'#689e37',4.5,2.2);
       if(grip==='whip')b.leaf(l-14,y*.82,sign>0?1.88:.6,.69);
     }
   });
 }else if(grip==='pour'||grip==='paper'||grip==='pendulum'){
   b.part(0,-7,aim,()=>{
     b.ribbon(5,0,20,9*load,radius,0,'#e19c49',4.5,1.9);
     if(grip==='pendulum')b.ball(radius-4,0,6,6,'#ffdd56',2);
   });
 }else if(grip==='wheel'||grip==='flare'){
   for(let i=0;i<3;i++)sweepInk(c,dx,dy,29+power*4,spin*9+i*TAU/3,1.35,6.2*power,tint,'#fff5ae');
 }
}
function forwardRig(b,s,r){
 const {grip,radius,aim,load,kick,spin}=r,c=b.c;
 const power=Math.max(load,kick);
 if(power<.03||s.jam>0)return;
 const id=TOWERS[s.k].id,tint=TINTS[s.k];
 b.part(0,-7,aim,()=>{
   const x=radius-(1-load)*2;
   if(grip==='shoot'){
     const length=10*power,start=23+4*power;
     b.part(start,0,0,()=>{
       b.line([[0,0],[length,0]],'#324821',12.6);
       b.line([[0,0],[length,0]],'#80b43f',9.2);
       b.line([[0,-2],[length,-2]],'#e8ffab',1.71);
       b.ball(0,0,2.54,6.1,'#f9cd5f',1.97);
       b.ball(length,0,3.16,5.9,'#e9f479',1.92);
       b.ball(length+.5,0,2,4.1,'#37612c');
     });
   }else if(grip==='pod'){
     b.part(radius-4-kick*4,0,0,()=>{
       b.shape('M-7 -6 Q0 -9 4 -7 L4 7 Q-1 8 -7 6 Q-4 0 -7 -6Z','#98ce3c',2);
       b.ball(2.7,0,4.3,8.4,'#d9ef70',2.1);
       b.ball(3.2,0,3,5.49,'#4e772b',1.4);
       b.stroke('M-4 -4 L0 -5','#f9ff97',1.6);
     },.75+.25*power);
   }else if(grip==='sling'){
     const basket=radius-4.1+4*kick;
     b.part(basket,0,0,()=>{
       b.shape('M3 -11 Q-11 -7 -5 5 Q-3 10 3 11 Q-2 2 3 -11Z','#b4d647',1.98);
       b.stroke('M-4 3 Q-6 -3 -1 -7','#faffb2',1.66);
     },.76+.24*power);
   }else if(grip==='spark'){
     for(const d of [-1,1])b.part(x-3,9*d,.5*d,()=>b.shape('M-6 -2 L1 -3 L-1 0 L6 1 L-4 4 L-1 1Z','#fff06c',1.4,'#bd6c1a'),power);
   }else if(grip==='frost'||grip==='sun'||grip==='bud'){
     const hue=grip==='sun'?'#ffce3b':grip==='frost'?'#d5fff6':'#feefb7';
     for(const d of [-1,1])b.ball(x-3,d*(6+4*kick),6.2*power,2.7*power,hue,1.41,.65*d);
   }else if(grip==='flare'){
     for(const d of [-1,1])dashBrush(c,x+9,7*d,x-9,2*d,4*d,6*power,'#ff6e26','#fffb98');
   }else if(grip==='cloud'||grip==='pour'){
     for(const d of [-1,1])b.ball(x-3,d*7,3.5*power,3.5*power,tint,1.45,0,'#fff6df');
   }
   if(load<.04)return;
   // Carry the same seed that is released into the simulation. The last
   // loaded pose and the first frame of flight share the same pivot.
   const size=.38+.64*load+.07*s.l;
   if(['camera','fan','bamboo','flytrap','corn'].includes(id)){
     gleam(c,x,0,11*load,'#fff7a7',spin*3);
     gleam(c,x,0,8*load,'#fffefb',spin*3+.69);
   }else b.part(x,0,0,()=>shotBody(b,s.k,s.shots+1,0),size);
 });
}
