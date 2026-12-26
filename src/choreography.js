// These are presentation beats, never timers in the battle. The same arm
// rig renders a still portrait, the wardrobe, aiming, recoil and celebration.
const ROUTINE=new Map();
for(const row of `
snug cotton clock willow
cup tea kettle honey milk
study reader book
chow melon chef dragon
float canola dandelion lotus prism bee fae kite ufo
stride carrot bamboo glove chili plane rocket fan train auger pilot pony pack leap cloak
dance cherry grape rose peach osmanthus lantern lucky palette jam petal lion
brace pea cactus gourd pine flytrap berry aloe water coil horn beam dish sonar mist storm
kneel potato forge icebox bubble camera thread yarn wrap bao
bow sun tomato pumpkin strawberry dice genie wealth bur
`.trim().split('\n')){
 const [beat,...ids]=row.split(' ');
 for(const id of ids)ROUTINE.set(id,beat);
}
function babyStance(b,q,m){
 const {beat,load,kick,nod,wave,bounce,still}=m;
 const id=q.id;
 const sit=beat==='cup'||beat==='study'||beat==='snug'||beat==='chow';
 const curled=beat==='snug',fly=beat==='float',lift=beat==='dance'||fly;
 const run=beat==='stride'||bounce>.24;
 const act=kick-load*.43;
 const seat=sit?4.4:beat==='kneel'?3.2:0;
 const skip=lift?1.34+(still?0:1.61*nod):0;
 const turn=curled?.255+.042*wave:beat==='study'?-.065:beat==='cup'?.112:beat==='stride'?-.071:beat==='dance'?.089*wave:0;
 const rise=act*1.53+16*bounce+skip;
 const lean=still?turn:turn+wave*.028+load*.092-kick*.15+(m.jam?.24:0);
 const hy=seat+load*2.54-kick*.71+.82*wave;
 const hx=lean*7+load*1.53-kick*2.2+(lift?1.82*wave:0);
 return {sit,curled,fly,lift,run,act,seat,rise,lean,hy,hx};
}
function babyBody(b,q,m){
 const {sit,curled,lift,run,beat,kick,wave,nod}=m;
 if(m.stride!=null){
   b.path('M-12 18Q-18 27 -15 38Q-11 46 0 44Q13 45 15 38Q18 28 12 18',MILK,2.02);
 }else if(sit){
   if(curled){
     b.local(12,10,.28,()=>{
       b.path('M-17 -26 Q13 -30 30 -14 Q39 -13 34 0 Q39 13 34 27 Q36 34 24 31 L-8 24Z','#a9c8fc',1.7);
       b.line('M26 -11 Q33 1 29 15 M29 18 L27 22','#7192dc',1.33);
     });
   }
   if(beat==='study'){
     b.path('M-22 39 H21 V45 H-22Z','#c48958',1.78);
     b.path('M-19 45 H-13 L-15 49 H-21Z M14 45 H20 L21 49 H16Z','#946047',1.56);
   }else b.dot(0,43,26,curled?'#84a4e5':q.trim,5.41,1.66);
   b.path('M-14 18 Q-23 40 -13 43 Q5 47 16 43 Q24 39 11 18',MILK,2.04);
 }else if(lift){
   b.path('M-12 17 Q-17 29 -13 41 Q-8 46 -5 49 C-4 51 1 51 0 47 L-2 44 Q6 46 13 41 Q18 29 12 18',MILK,2.01);
 }else if(beat==='kneel'){
   b.path('M-13 18 Q-20 30 -15 41 Q-25 47 -13 48 Q0 50 14 47 Q21 46 19 42 L14 36 Q18 30 11 17',MILK,2);
 }else if(run){
   b.path(SOFT_RUN,MILK,2.01);
 }else if(beat==='brace'){
   b.path('M-12 17 Q-17 27 -14 39 Q-20 40 -21 46 Q-20 50 -12 48 L-7 44 Q2 46 8 44 L16 49 Q23 49 20 44 L15 38 Q17 26 11 17',MILK,2.06);
 }else b.path(SOFT_BODY,MILK,2.01);
}
function littleFeet(b,q,m){
 const {sit,curled,lift,run,beat,kick,load,wave,nod}=m;
 if(m.stride!=null){
   for(const d of [-1,1]){
     const s=d*sin(m.stride),lift=Math.max(0,d*cos(m.stride));
     b.local(d*7+6*s,40-3.8*lift,-.42*s,()=>{
       b.path('M-5 -1L-6 3Q-12 5 -8 9Q-2 11 3 8Q6 5 5 -1',MILK,1.86);
     });
   }
 }else if(sit){
   // Two short legs crossing in front of the robe, with one kicking heel.
   b.local(-2,43,-.11+.08*wave,()=>b.path('M-1 -2 Q-7 0 -12 -2 Q-21 -4 -19 1 Q-20 4 -14 5 Q-5 6 3 3',MILK,1.86));
   b.local(4,43,-.06+.15*nod-.19*kick,()=>b.path('M-1 -3 Q-10 0 -10 4 Q-11 10 -5 7 Q0 2 5 3',MILK,1.86));
 }else if(lift){
   b.local(10,41,-.21-.32*nod-.38*kick,()=>{
     b.path('M0 -1 Q10 -2 11 -6 C13 -10 18 -8 17 -4 Q15 4 2 4',MILK,1.72);
   });
 }else if(run){
   b.local(12,40,-.21-.23*wave-.43*kick,()=>{
     b.path('M-1 -1 Q5 -2 10 -5 Q14 -7 14 -2 Q14 3 3 5',MILK,1.77);
   });
 }
}
function openPages(b,q,m){
 const turn=clamp01(m.flip+m.kick*.6);
 b.path('M-18 -8 Q-8 -12 0 -6 Q8 -12 18 -8 L16 9 Q7 7 0 11 Q-6 8 -16 9Z',q.col,1.95);
 b.mirror(()=>{
   b.path('M0 -7 Q8 -13 16 -10 L14 5 Q5 5 0 8Z','#fff2d1',1.4);
   b.line('M4 -5 L11 -7 M4 -2 L11 -4 M4 1 L9 0','#b58056',1.22);
 });
 if(turn>.02){
   b.local(0,0,-.075*turn,()=>b.path('M0 -7 Q6 -16 13 -14 L12 1 Q6 4 0 8Z',MILK,1.04),cos(turn*PI),1);
 }
 if(q.id==='book')b.star(0,-9-4*turn,GILT,.62+.3*m.kick,m.wave*.3);
}
function teaBreak(b,q,m){
 const {sip,act,lead,k}=m;
 const pour=q.id==='kettle',tea=q.id==='tea';
 const x=-14+7*sip,y=32-13*sip;
 if(pour||tea){
   b.arm(10,27,20,37,18,31+act);
   b.local(17,29+act,.05*act+.46*sip,()=>Art.paint(b.c,'gear'+k,0,0,22));
   if(pour&&sip<.24)b.chain(8,26,5,24,-6,30,'#85d9f1',1.69);
   b.local(x,y,.17*sip,()=>{
     b.dot(-6,-1,4.37,FLOUR,3.52,1.44);
     b.path('M-7 -5 H7 Q6 6 0 6 Q-7 6 -7 -5Z',MILK,1.67);
     b.dot(0,-4.7,7,tea?'#8cbb55':'#d79259',1.78,1.1);
     b.line('M-4 0 Q-1 3 4 0','#609ac6',1.41);
     if(sip<.5)b.line('M-2 -8 Q-5 -10 -2 -12','#ad9e82',1.29);
   });
   b.arm(-14,27,-20,36,x-5,y+1,MILK,4.79,1.63);
 }else{
   const px=q.id==='milk'?-5-sip:-7,py=q.id==='milk'?37-6*sip:32-8*sip;
   b.local(px,py,-.21*sip,()=>defenderTool(b,q,k,lead,'',0),1.12);
   b.arm(-13,28,-20,34,px-7,py+1.12,MILK,5.03,1.67);
   b.arm(11,27,17,37,px+7,py+1.41,MILK,5.13,1.66);
 }
}
function littleDrummer(b,q,m){
 const {kick,drum}=m;
 b.dot(0,47,16.45,'#ae3536',3.49,1.89);
 b.path('M-16 33 Q-19 41 -15 47 Q0 50 15 47 Q19 41 16 33Z','#dd4039',1.86);
 b.dot(0,33,16.12,'#f9ca81',4.52,1.93);
 b.line('M-14 39 Q2 43 14 39 M-14 45 Q2 48 14 45','#ffcf52',1.38);
 b.pair(d=>{
   const v=d*drum;
   b.arm(14*d,25,21*d,30,18*d,24+3*v,MILK,4.91,1.64);
   b.local(18*d,23+3*v,(-.31-v*.84-.2*kick)*d,()=>{
     b.line('M0 1 L-12 4',SOOT,3.8);b.line('M0 1 L-12 4','#b9874c',1.71);b.dot(-13,4,2.34,RUBY,2.25,1.15);
   });
 });
}
function babyHands(b,q,m){
 const {beat,act,lead,load,kick,k,upwards,pose:a,still,wave,breeze,pushed,level,clock,hy,sip,flip,drum,stretch}=m;
 const id=q.id;
 if(beat==='cup'){teaBreak(b,q,m);return}
 if(beat==='study'){
   const y=32-4*flip-3*kick;
   b.local(0,y,.042*wave,()=>openPages(b,q,m));
   b.pair(d=>b.arm(14*d,27,21*d,36,14*d,y+2,MILK,4.66,1.65));
   return;
 }
 if(id==='lion'){littleDrummer(b,q,m);return}
 if(beat==='snug'){
   const rise=31-3*stretch;
   b.local(-5,rise,.31,()=>Art.paint(b.c,'gear'+k,0,0,24));
   b.arm(-12,25,-21,32,-12,rise+3,MILK,5.44,1.75);
   b.arm(13,26,19,34,3,rise+4,MILK,5.41,1.76);
   b.path('M-20 35 Q-1 38 19 32 Q24 36 21 42 Q-2 48 -22 42Z',id==='clock'?SKY_BLUE:q.col,1.75);
   b.star(12,39,GILT,.53);b.line('M-17 39 L-14 40 M-10 40 L-7 41',FLOUR,1.4);return;
 }
 if(['cloak','petal','fox','hare','fae','leap','rain'].includes(id)){
   const lift=stretch*10+kick*7;
   if(id==='petal'){
     b.pair(d=>b.arm(13*d,25,18*d,34,5*d,35-lift*.38,MILK,5.38,1.7));
     b.heart(0,33-lift*.44,CORAL,.68+stretch*.27);
   }else if(id==='rain'){
     b.arm(-12,24,-22,22,-22,14-lift*.61);
     b.local(-22,15-lift*.61,.28*wave,()=>{
       b.path('M-6 4 Q-4 1 -5 -2 C-5 -9 4 -9 5 -2 L6 4Z',GILT,1.68);
       b.dot(0,5.28,1.82,'#ae6528',1.78,1.27);
     });
     b.arm(14,24,24,28,14,34+wave);
   }else if(id==='fox'||id==='hare'){
     b.arm(-13,22,-13,31,-7,32);
     b.arm(12,26,19,24,15,13-3*stretch,MILK,5.48);
   }else{
     b.arm(-11,24,-22,27,-26,16-lift);
     b.arm(11,24,21,28,25,22-.5*lift+3.8*wave);
   }
   return;
 }
 const aim=a==='aim'||a==='punch',toss=a==='toss',eat=a==='eat',raised=a==='wave',snap=a==='snap';
 const hold=a==='hug'||eat||snap;
 const big=id==='pool'||id==='duck';
 const ready=load*.67+stretch*.33;
 let X=aim?-18:toss?-17:raised?-16:snap?-5:0,Y=aim?30:toss?27:eat?26:snap?30:33;
 X-=aim?(a==='punch'?14:6)*act:toss?7*act:1.87*act;
 Y+=.77*wave+(aim||toss?4.24:1.44)*upwards;
 Y-=eat?5*sip:toss?9*ready+4*kick:snap?11*ready:1.67*kick;
 if(beat==='chow'){X=-3+2*sip;Y=31-8*sip}
 else if(beat==='dance'){X-=2.78*wave;Y-=2.14*stretch}
 else if(beat==='bow'&&hold){X-=2;Y-=4*stretch+2*kick}
 else if(beat==='kneel'&&!snap)Y+=1.52;
 else if(big)Y=34;
 if(id==='plane'||id==='pilot'){X-=stretch*6;Y-=7*stretch+3.2*kick}
 if(id==='glove')Y-=3+7*load;
 if(id==='fan'||id==='horn'||id==='bubble')Y-=4*ready;
 // Keep high arcs below the eyes. The effect and projectile still aim
 // along the exact firing axis solved by the combat engine.
 Y=Math.max(19,Y);
 const angle=id==='fan'||id==='top'||id==='yarn'?clock*3+4*kick:
   id==='honey'||id==='kettle'?-.61*kick:
   aim?(-Math.asin(upwards)*.69+.14*(1-load)):toss?.32*act:.063*wave;
 const size=1+.04*level+.043*load;
 if(!hold){
   b.arm(-12,25,-19,31,X,Y+1.73);
   if(a==='punch'){
     b.arm(13,27,20,32,15,22-4*act);b.dot(16,23-4*act,6.1,q.col,6.48,1.72);
   }else if(raised){
     if(['magic','storm','chief'].includes(id))b.arm(12,25,25,31,24,18-7*stretch-8*kick);
     else b.arm(12,26,21,25,16,34+2.36*wave);
   }else if(toss){
     if(beat==='dance'||beat==='float')b.arm(12,24,25,31,23,16+3*wave-6*kick);
     else if(beat==='stride'||beat==='brace')b.arm(13,26,19,37,27+2*kick,27+2*wave);
     else b.arm(12,26,19,28,18,20+3.22*wave-7*stretch);
   }
 }
 b.local(X,Y,lead?-.22*kick+.09*wave:0,()=>defenderTool(b,q,k,lead,pushed,angle),size);
 if(hold){
   b.pair(d=>{
     const dx=big?15.92:id==='dragon'?10.4:10.7;
     b.arm(d*14,26+.36*hy,d*19,34,X+d*dx,Y+(eat?.64:1.63),MILK,5.1,1.75);
   });
 }else if(aim&&a!=='punch'){
   b.arm(11,27,15,38+3*load,X+9,Y+3.1,MILK,5.3,1.76);
   b.dot(11,27,2.73,MILK);
 }else{
   b.arm(X+3,Y+8,X+5,Y+8,X+5,Y+4,MILK,4.82,1.68);
 }
 if(snap&&kick>.12)b.star(X-9,Y-7,'#ffec77',kick*.89,.38);
}
function babyBeats(q,clock,phase,still){
 const beat=ROUTINE.get(q.id)||'stand';
 const time=clock+phase,cycle=frac(time/4.7);
 const pulse=(start,length)=>still?0:sin(PI*clamp01((cycle-start)/length));
 return {beat,wave:still?0:sin(clock*3.26+phase),breeze:still?0:sin(clock*3.62+phase),nod:still?0:sin(time*4.21),
   sip:pulse(.09,.52),flip:pulse(.29,.26),stretch:pulse(.14,.38),drum:still?-.38:sin(time*10.7)};
}
