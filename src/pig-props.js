// Some chores need two hands. An anchored hoof holds the handle, page or
// parcel against the belly even when a pig is gliding or winding up a skill.
function pigGesture(b,q,kit){
 const {skin:k,cast,prep}=q;
 const w=q.wind,breath=q.breath,act=cast-.48*prep;
 const gold='#f6ba3b',red='#ce4134',ivory='#fff2ce',green='#79a249';
 const rest=()=>b.hoof(16,19,28,27,16,34,true);
 const hat=()=>b.hoof(14,19,28,12,20,1-2*act,true);
 const tuck=()=>b.hoof(22,27,32,33,28,42,true);
 const across=()=>b.hoof(15,22,22,36,-1,39+1.5*breath,true);
 const grip=(x,y,tilt,prop,size=1)=>{
   b.hoof(-21,30,-31,40,x-9*size,y+3);
   b.local(x,y,tilt,prop,size);
   b.hoof(15,25,17,43,x+10*size,y+3,true);
 };
 const carry=(x,y,tilt=0,size=1)=>grip(x,y,tilt,()=>defenderTool(b,kit,k,true,'',0),size);
 switch(k){
 case 9:
   grip(-11,41-5*act,-.21+.24*w,()=>{
     b.line('M-6 6 C-7 12 7 6 9 15 Q13 21 19 17','#b3495c',2.27);
     b.dot(0,0,12.41,'#dc6688',11.84,2.39);
     b.line('M-10 -6 Q-3 -7 4 -11 M-12 0 Q3 -1 8 -8 M-10 5 Q0 4 11 -6 M-6 9 Q2 8 11 1','#f9c5ce',2.07);
     b.line('M-5 -10 Q3 -4 6 9','#922b4c',1.74);
   });break;
 case 11:
   b.hoof(-18,31,-32,36,-34,25-w*4,true);
   b.hoof(15,22,25,32,8,37-7*act,true);
   b.baton(9,37-7*act,-.36+.16*w,16,red);break;
 case 12:
   b.local(-30-act*3,32-w*3,.2+.19*w,()=>defenderTool(b,kit,k,true,'',0));
   b.hoof(-16,28,-22,41,-30-act*3,39-w*3);tuck();break;
 case 13:
   b.hoof(-19,30,-27,35,-34,31+6*w);
   b.hoof(12,20,22,30+6*w,32,18-14*act,true);
   b.star(-8,38,'#ffc947',1.18,.08);break;
 case 14:
   b.hoof(-17,35,-16,48,-4,46,true);
   b.hoof(15,30,14,44,-2,45.3-3*act,true);break;
 case 15:
   b.hoof(16,24,7,38,-4,24,true);
   b.hoof(-20,29,-19,39,-7,26,true);
   b.line('M-6 28 L-7 19',PIG_INK,5.85);b.line('M-6 27 L-7 19',PIG_PINK,2.01);break;
 case 16:
   grip(-14,39-3*act,-.08+.06*breath,()=>{
     b.path('M-18 -9 Q-10 -12 0 -7 Q7 -13 17 -9 L15 10 Q8 7 0 11 Q-7 7 -16 10Z','#36658a',2.25);
     b.path('M-17 -12 Q-8 -13 0 -8 Q8 -13 15 -12 L14 5 Q5 5 0 8 Q-8 5 -14 6Z',ivory,1.59);
     b.line('M0 -8 V8 M-12 -7 L-4 -5 M-11 -3 L-5 -1 M5 -6 L11 -8 M5 -2 L11 -4','#895737',1.37);
   });break;
 case 17:
   b.hoof(13,20,7,35,-14,32,true);
   b.hoof(-19,33,-17,44,0,38,true);break;
 case 18:
   b.local(-33,33,-.43+.13*w,()=>{
     b.line('M0 9 V-18',PIG_INK,4.45);b.line('M0 8 V-17','#d09b48',1.66);
     b.path('M-14 -18 Q-10 -34 0 -34 Q13 -31 15 -18 L9 -20 4 -17 -2 -20 -8 -17Z','#edbf52',2.14);
     b.line('M-6 -21 L0 -33 6 -21','#fff4b2',1.63);
   });
   b.hoof(-21,34,-30,42,-33,35);
   b.hoof(16,23,22,40,9,41,true);break;
 case 19:
   grip(-11,37-4*act,.15,()=>{
     b.path('M-9 -9 H9 Q19 12 1 12 Q-18 11 -9 -9Z','#c88137',2.31);
     b.path('M-10 -11 H11 V-7 Q6 1 4 -6 Q0 -4 -3 -6 Q-7 6 -10 -6Z',gold,1.57);
     b.rosette(0,3,ivory,.58);
   });break;
 case 20:
   b.hoof(14,17,23,9,14,-5+3*prep,true);b.hoof(-19,31,-12,46,3,38,true);break;
 case 21:
   grip(-12,40-4*act,-.12+.1*w,()=>{
     b.path('M-16 3 L-1 -11 15 4 Q2 17 -16 3Z',green,2.46);
     b.path('M-14 1 L-1 -11 13 2 Q2 10 -14 1Z','#ea533f',1.61);
     b.line('M-6 -1 L-5 -3 M1 -3 L2 -1 M5 -1 L6 1',PIG_INK,1.69);
   });break;
 case 22:
   b.local(-26,30,-.16-.14*act,()=>b.path('M-6 -10 H6 L0 -1 8 -1 -6 15 -3 4 -10 4Z',gold,1.91));
   b.hoof(-20,31,-28,40,-26,33);rest();break;
 case 23:
   b.hoof(13,22,4,14,6,10+1.5*breath,true);
   b.hoof(-16,33,-7,43,4,43,true);break;
 case 24:
   b.hoof(-18,32,-25,39,-32,26-w*5);
   b.hoof(15,23,26,38,34,28-6*act,true);
   b.rosette(-30,21-w*5,'#e9c3f9',.97);break;
 case 25:
   grip(-12,43-3*breath,0,()=>{
     b.dot(-7,-6,4.85,red,4.71,1.68);b.leaf(0,-1,green,.91,.46);b.dot(5,-5,5.6,gold,6.26,1.76);
     b.path('M-13 -4 H13 L10 9 H-10Z','#c48747',2.08);
     b.line('M-10 1 H11 M-6 -2 L-5 7 M3 -2 V7','#ffe597',1.69);
   });break;
 case 26:
   b.hoof(17,23,24,34,13,44,true);b.hoof(-18,35,-27,42,-38,36-6*act);break;
 case 27:
   b.local(-24,37-5*act,.26*w-.52*act,()=>defenderTool(b,kit,k,true,'',0),1.14);
   b.hoof(-16,23,-25,24,-24,29-5*act);rest();break;
 case 28:case 45:
   b.local(-4,38,0,()=>defenderTool(b,kit,k,true,'',0),1.6,1.4);
   b.hoof(17,21,22,34,15,39,true);b.hoof(-21,29,-27,33,-24,40);break;
 case 29:
   carry(-14,41-2*w,-.19,1.26);break;
 case 30:
   b.hoof(16,18,23,16,15,10+breath,true);
   b.hoof(-14,25,-19,24,-20,19,true);break;
 case 31:carry(-12,39-4*act,-.13,1.12);break;
 case 32:carry(-11,37-5*act-1.5*breath,-.17,1.08);break;
 case 33:
   b.hoof(18,21,26,17,23,9,true);
   b.hoof(-20,30,-23,39,-34,39+4*w);break;
 case 34:carry(-12,44+1.2*w,.04,1.19);break;
 case 35:
   b.local(-20-6*act,41,.55+.36*w-.43*act,()=>{
     b.line('M0 -23 V11',PIG_INK,5);b.line('M0 -23 V11','#c8834a',2.5);
     b.path('M-4 7 H4 L9 21 H-9Z',gold,1.83);
     b.line('M-3 10 L-5 19 M2 10 L4 19 M-5 13 H6','#a65825',1.33);
   });
   b.hoof(13,25,12,40,-16-6*act,38,true);b.hoof(-22,30,-28,35,-22-6*act,42);break;
 case 46:
   grip(-13,38-3*act,.16,()=>{
     b.path('M-2 12 Q-21 -5 -8 -9 Q15 -15 10 1 Q3 14 -2 12Z','#ec5657',2.32);
     b.twig(-1,-9,.69);b.dot(-6,-1,1.35,ivory);b.dot(1,6,1.24,ivory);b.dot(4,-2,1.41,ivory);
   });break;
 case 47:
   b.hoof(18,19,33,10,23,6-2*act,true);b.hoof(-20,29,-29,42,-20,45);break;
 case 48:
   b.hoof(-20,32,-27,39,-34,32-6*act);
   b.hoof(14,21,8,41,-12,37-7*act,true);
   b.star(-21,34-6*act,'#a2eeff',1.15,.23+.18*w);break;
 case 49:
   b.local(-26,31-8*act,-.5+.19*w-.37*act,()=>defenderTool(b,kit,k,true,'',0),1.46);
   b.hoof(-18,32,-24,42,-28,36-8*act);tuck();break;
 case 50:
   b.hoof(15,21,20,32,11,34,true);b.hoof(-18,27,-25,35,-17,36,true);
   b.local(-4,37,-.32,()=>{
     b.twig(0,-9,.72);b.path('M-6 -9 Q0 -13 7 -8 Q4 8 -1 13 Q-7 2 -6 -9Z','#e88435',2.15);
     b.line('M-5 -3 H-1 M2 3 H4','#ad4c26',1.36);
   });break;
 case 51:
   hat();b.local(-29,37,.15*w,()=>{
     b.line('M0 -12 V12',PIG_INK,5.4);b.line('M0 -12 V12','#b87d49',2.61);
     b.path('M-6 10 H6 V15 Q5 20 0 22 Q-6 18 -6 15Z','#91a6ab',1.91);
   });
   b.hoof(-21,29,-25,38,-29,36);break;
 case 52:
   b.local(-10,41,-.47+.23*w,()=>{
     b.line('M-15 2 L16 -4',PIG_INK,7.36);b.line('M-15 2 L16 -4',green,3.87);
     b.twig(14,-4,.81);
   });
   b.hoof(-20,30,-30,44,-15,44);across();break;
 case 53:carry(-12,40-7*act,0,1.26);break;
 }
}
