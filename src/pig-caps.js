// Millinery in the three-quarter view of the painted cabbage pig. All brims
// follow the brow, leaving the two strokes and protruding snout exposed.
function pigCap(b,k){
 const kit=PIG_DRESS.get(k),c=kit.col,t=kit.trim;
 const gold='#f6be44',ivory='#fff1ce',red='#cb4236',leaf='#7ca34c',moss='#426238';
 const cap=(col,edge=ivory)=>{
   b.path('M-28 -5 Q-25 -25 -3 -25 Q24 -25 27 4 C10 -9 -11 -12 -28 -5Z',col,2.73);
   b.path('M-29 -5 C-20 -15 13 -11 26 2 L27 7 C10 -5 -15 -11 -29 -2Z',edge,2.12);
 };
 const sash=(col,edge)=>{
   b.path('M-27 -10 Q-3 -20 26 -4 L26 3 Q-4 -10 -28 -4Z',col,2.39);
   b.line('M-22 -9 Q-3 -15 21 -4',edge,1.34);
   b.dot(25,0,4.27,col,4.1,2);
 };
 const specs=()=>{
   b.line('M-19 -14 Q-10 -22 8 -12 L26 -6',PIG_INK,6.46);
   b.line('M-19 -14 Q-10 -22 8 -12 L26 -6','#ad7246',2.3);
   for(const [x,y] of [[-18,-14],[3,-13]]){
     b.dot(x,y,9.14,gold,7.51,2.18,.12);
     b.dot(x,y,6.66,'#83b5c7',5.16,1.67,.18);
     b.chain(x-3.4,y+1,x-1,y-1,x+1,y-3,ivory,1.78);
   }
 };
 const seeds=()=>{
   for(const [x,y] of [[-17,-13],[-10,-17],[-3,-12],[6,-15],[14,-10],[19,-4]])b.dot(x,y,1.06,ivory,1.99,0,.32);
 };
 const tuft=()=>{
   b.path('M-8 -11 Q-13 -22 -23 -19 Q-20 -25 -8 -24 Q0 -32 5 -28 L4 -23 Q16 -27 19 -22 Q13 -22 9 -18 Q1 -20 -8 -11Z',leaf,2.1);
   b.line('M-2 -21 L1 -29',moss,2.33);
 };
 const cat=(col,edge)=>{
   b.path('M-26 -7 L-23 -31 Q-21 -34 -10 -22 Q0 -25 10 -20 L24 -28 L24 0 Q-2 -12 -26 -7Z',col,2.55);
   b.path('M-20 -25 L-15 -20 -21 -17Z M19 -21 L20 -13 14 -17Z',edge,0);
   b.dot(-11,-15,1.8,PIG_INK);b.dot(3,-14,1.8,PIG_INK);
   b.line('M-7 -13 Q-4 -10 -3 -13 Q-1 -10 1 -12',PIG_INK,1.4);
 };
 const plait=(x,y,a)=>{
   b.local(x,y,a,()=>{
     b.path('M-3 -2 Q4 -14 11 -12 L10 -10 14 -9 12 -7 16 -5 Q9 0 0 2Z','#392524',1.85);
     b.dot(0,0,2.53,red,3.45,1.78);
   });
 };
 switch(k){
 case 9:
   cap('#d96b81','#ed99a1');
   for(let i=-2;i<=2;i++)b.chain(-2+i*7,-21,-7+i*8,-20,-9+i*8,-11+Math.abs(i)*1.33,'#9e4452',1.31);
   b.dot(-3,-26,7.04,'#e98d98',6.3,2.26);
   b.line('M-20 -7 L-17 -9 -14 -7 -11 -9 -8 -7 -5 -9 -2 -6 1 -8 4 -6','#fff1d3',1.42);
   break;
 case 10:case 20:
   cap(k===10?red:'#7e5137',k===10?gold:'#bb834b');
   if(k===10)b.path('M-25 -7 Q-43 -6 -34 -2 L-10 -6Z',gold,2.09);
   specs();
   if(k===20){
     b.path('M19 -6 Q30 -24 39 -24 L34 -15 39 -15 Q35 -5 22 -2Z',ivory,1.81);
     b.line('M23 -6 L33 -15','#ae7548',1.56);
     b.dot(22,2,6.36,'#764530',6.92,2.13);b.star(22,2,gold,.55);
   }
   break;
 case 11:
   cap(red,gold);
   b.mirror(()=>b.dot(20,-18,6.8,'#ed8042',6,2));
   for(const x of [-16,4]){
     b.dot(x,-16,10.3,ivory,10.36,2.39);b.dot(x-1.6,-16,5.96,PIG_INK,6.2);b.dot(x-3,-18,2.27,MILK);
     b.chain(x-9,-24,x-3,-29,x+6,-25,red,3.66);
   }
   b.dot(-6,-10,3.85,gold,4.2,1.9);b.star(-5,-27,gold,.61);
   break;
 case 12:
   sash('#438eb7','#bce7da');
   b.local(13,-20,.28,()=>{
     for(let i=0;i<4;i++)b.local(0,0,i*PI*.5,()=>b.path('M0 0 Q-11 -6 -6 -15 L2 -8Z',[red,gold,leaf,'#6aa3cd'][i],1.68));
     b.dot(0,0,2.8,ivory,3,1.67);
   });break;
 case 13:case 35:
   b.path('M21 -3 Q33 -14 39 -10 L36 -6 41 -3 26 0 Q38 2 37 9 L25 4Z',c,2.15);
   sash(k===13?red:'#5ba3a7',ivory);
   if(k===35)b.bow(19,0,'#7ec3be',.62,.29);
   break;
 case 14:
   b.path('M-29 -3 Q-22 -18 -12 -20 L-2 -30 14 -20 Q22 -14 28 4 Q1 -12 -29 -3Z','#50885d',2.59);
   b.line('M-20 -10 L7 -22 M-12 -20 L18 -9 M-15 -15 L3 -11','#afd47a',1.51);
   b.bow(1,-13,gold,.72,.14);break;
 case 15:
   cap('#464061','#363248');
   b.path('M-29 3 Q-28 17 -12 17 Q5 18 19 4 L27 1 25 -4 Q-2 -13 -26 -5Z','#423543',2.24);
   b.path('M-16 -17 L8 -15 7 -7 -17 -9Z','#98adbb',1.72);
   b.star(-5,-12,gold,.62);break;
 case 16:
   b.path('M-27 -6 L-21 -26 Q-3 -18 15 -23 L26 3 Q-3 -8 -27 -6Z','#34445f',2.39);
   b.line('M-24 -12 Q-9 -16 20 -8 M-3 -21 L-3 -12','#8ab2ca',1.9);
   b.dot(-4,-12,3.36,gold,3.46,1.69);break;
 case 17:
   b.path('M-30 -5 Q-23 -21 0 -28 Q20 -18 28 3 Q3 -9 -30 -5Z','#9e6237',2.53);
   b.line('M-22 -10 Q1 -15 23 -3','#ecc07a',3.19);
   b.line('M-8 -21 L-12 -16 M0 -23 L1 -18 M8 -18 L11 -13','#61371d',1.73);
   break;
 case 18:
   cap('#f2bd36','#f7cf54');
   b.line('M-18 -16 Q-9 -23 0 -21 M8 -19 L16 -13','#fff5ac',1.97);
   b.sweat(14,-10);break;
 case 19:
   b.line('M-14 -21 Q-16 -30 -23 -31 M5 -21 Q9 -32 16 -30',PIG_INK,2.82);
   b.dot(-24,-31,3.76,'#563420',3.74,1.92);b.dot(16,-31,3.79,'#563420',3.72,1.92);
   cap('#f3bf41','#533521');b.line('M-21 -17 Q0 -26 18 -12','#553421',4.76);
   b.rosette(17,-6,ivory,.69);break;
 case 21:
   b.path('M-11 -17 Q-24 -18 -20 -26 Q-17 -33 -11 -30 C-6 -41 6 -36 6 -31 Q19 -34 16 -22 L11 -14Z',ivory,2.22);
   b.line('M-10 -26 L-7 -20 M5 -27 L4 -21','#bf9369',1.88);cap('#98c452','#5e963c');
   b.line('M-12 -22 Q-18 -18 -19 -12 M-4 -23 Q-8 -17 -8 -12 M3 -22 L5 -12 M11 -19 L15 -8',moss,3.32);
   break;
 case 22:
   b.path('M-29 -4 Q-35 -18 -21 -18 Q-19 -29 -9 -24 C-3 -35 12 -31 13 -20 Q27 -23 27 -11 Q36 -5 27 4 Q19 8 15 0 Q0 2 -5 -6 Q-17 0 -20 -4Z','#656173',2.63);
   b.line('M-21 -12 Q-16 -22 -11 -15 M3 -13 Q9 -20 16 -11','#a6a0b4',2.51);
   b.path('M-4 -25 L7 -24 1 -19 9 -18 -5 -7 -2 -15 -8 -15Z',gold,1.56);break;
 case 23:
   for(const x of [-17,10]){
     b.dot(x,-19,9.57,leaf,9.63,2.45);b.dot(x,-19,6.5,ivory);b.dot(x-1,-20,3.52,PIG_INK);
   }
   b.path('M-34 -4 Q-9 -30 10 -15 Q27 -7 29 6 Q20 8 9 0 L-5 -3 Q-10 -10 -26 -5Z',leaf,2.44);
   b.line('M-20 -8 L-4 -15 9 -5 M-4 -15 L3 -5 M-4 -15 L18 -6','#cfde77',1.29);
   b.dot(16,-4,2.13,'#afdbb5',2.15,1);break;
 case 24:case 30:
   b.line('M-22 -8 Q-4 -26 23 -5',moss,5);
   for(const d of [-1,1]){
     if(k===30)plait(20*d,-14,d<0?PI+.61:.28);
     b.leaf(15*d,-12,leaf,.81,1.18*d);
     b.rosette(15*d,-12,t,.81);
   }
   if(k===24){
     b.rosette(-1,-17,ivory,.8);
     for(let i=0;i<4;i++)b.dot(19+i*1.58,-8+i*5.33,4.66-i*.44,c,5.43-i*.49,1.61,.5);
   }break;
 case 25:
   b.path('M-36 -3 C-36 -17 -16 -32 2 -31 Q28 -29 35 0 Q34 10 20 5 Q-1 -10 -25 -3 Q-32 0 -36 -3Z','#d64635',2.64);
   for(const [x,y] of [[-26,-11],[-9,-13],[2,-26],[12,-11],[24,-13]])b.dot(x,y,5.37,ivory,3.84,0,.14);
   b.line('M-33 -3 Q-2 -18 30 4',ivory,3.25);break;
 case 26:case 46:
   cap(k===26?'#dc4632':'#e85d70',k===26?'#e47745':'#be394d');
   if(k===46)seeds();else b.line('M-18 -14 Q-16 -19 -10 -20','#ffd295',2.66);
   tuft();break;
 case 27:case 31:case 32:case 33:case 34:
   if(k===34){plait(-18,-12,PI+.48);plait(14,-12,0);b.rosette(14,-14,ivory,.61)}
   if(k===27){b.bow(2,-16,red,.94);b.dot(2,-13,5.39,gold,5.13,1.68);b.line('M-2 -14 H6 M2 -13 V-9',PIG_INK,1.34)}
   if(k===31||k===32||k===33){
     if(k===32)for(let i=0;i<6;i++)b.dot(-12+4.76*i,-16+Math.abs(i-2.1),4.15,'#382728',4.63,.92);
     else b.path(k===31?'M-17 -11 Q-16 -19 -3 -17 Q8 -20 16 -10 L11 -12 15 -8 Q5 -10 -2 -14 Q-9 -10 -17 -11Z':'M-10 -13 Q-11 -24 -4 -16 Q1 -25 6 -16 L3 -16 7 -12Z','#382728',1.6);
   }break;
 case 28:cap('#53b3c5',ivory);specs();break;
 case 29:
   cap('#5488b7','#263b54');b.path('M-27 -6 L-39 -3 Q-40 1 -28 0 L-11 -5Z','#304e72',2.25);
   b.path('M-10 -19 L5 -18 4 -10 -11 -11Z',gold,1.64);b.line('M-9 -18 L-3 -14 4 -17',PIG_INK,1.15);break;
 case 45:
   b.path('M-13 -22 Q-19 -35 -10 -32 Q-6 -40 -3 -31 Q6 -37 5 -25Z',red,2.03);
   cap('#f8d451','#f1ae39');
   b.dot(-19,-17,1.68,PIG_INK);b.dot(1,-16,1.68,PIG_INK);b.dot(-10,-12,6.8,'#f19032',3.75,1.96);break;
 case 47:cat('#ec8a38',ivory);break;
 case 48:
   b.path('M8 -16 L13 -28 19 -17 28 -22 29 -9 34 -9 29 3Z',ivory,2.04);
   b.path('M-36 -9 Q-42 -15 -28 -17 L-17 -19 Q12 -36 27 -6 L30 6 Q8 -8 -16 -8 L-35 -6Z','#67b4cf',2.48);
   b.line('M-37 -12 L-32 -12',PIG_INK,2.48);b.dot(-12,-15,2.34,PIG_INK);
   b.path('M-31 -7 L-28 -2 -25 -8 M-16 -8 L-12 -3 -10 -9',ivory,1.48);break;
 case 49:
   b.path('M-33 -5 Q-24 -13 -18 -14 Q-2 -41 25 -24 Q15 -24 19 -9 Q35 -2 33 4 Q-1 -8 -34 -1Z','#575493',2.41);
   b.line('M-17 -13 Q-2 -17 20 -8',gold,2.64);b.star(23,-22,gold,.85);b.star(-1,-20,gold,.6);break;
 case 50:
   for(const x of [-16,9])b.local(x,-14,x*.032,()=>{
     b.dot(0,-9,6.31,'#fff3dd',13.73,2.26);b.dot(0,-9,2.47,'#efa299',9.4);
   });
   sash('#eb96a3',ivory);b.twig(0,-11,.54);break;
 case 51:
   b.path('M-34 -6 L-5 -26 Q0 -28 5 -25 L34 5 Q15 0 -2 -3 Q-20 -8 -34 -6Z','#edb75a',2.42);
   b.line('M-19 -11 L-5 -22 M-9 -10 L0 -21 10 -7 M1 -16 L2 -8','#af6a32',1.48);b.rosette(20,-6,ivory,.82);
   break;
 case 52:
   for(const x of [-20,15])b.dot(x,-19,8.57,'#342723',8.3,2.18);
   cap('#ffefcf','#533f39');
   b.dot(-14,-16,4.9,PIG_INK,4.08,0,-.76);b.dot(3,-15,4.94,PIG_INK,4.08,0,.76);
   b.dot(-6,-13,2.23,PIG_INK,1.55);break;
 case 53:
   b.path('M-20 -9 L-35 -11 -34 -17 -14 -14 M16 -12 L38 -12 37 -5 20 -6Z',red,2.15);
   cap(red,gold);b.dot(-3,-17,7.42,gold,7.4,2.1);b.path('M-5 -19 H-1 V-15 H-5Z',red,1.25);break;
 }
}
