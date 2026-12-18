// Tools, toys and the extra wardrobe patterns. All closures draw into the
// current head coordinate system, including the mounted and airborne pigs.
function toyHat(b,q,parts){
 const {hat:h,col,trim}=q,{capTop,band,visor,crown,hood,animal,ears,stripes,spark,goggles,coin,redCross,ties,wave,tomato,ball,wind}=parts;
 const w=MILK,y=SUNNY,g='#80bf52',fire='#f75941',sky='#6ad7fb',dark='#344667';
 const knit=()=>{capTop();stripes(2,'#772f532f');band(trim);b.dot(0,-34,6.8,col,6.6,1.84)};
 switch(h){
 case 'towel':
   b.path('M-22 -19 L-14 -32 Q-1 -36 18 -30 L27 -15 Q12 -21 -22 -19Z',w);b.line('M-12 -28 Q-2 -31 16 -27',col,2.69);
   b.dot(-16,-23,6.91,w,7,1.8);b.line('M-20 -21 C-20 -30 -8 -24 -16 -21',col,1.68);break;
 case 'beret':case 'painter':
   b.local(0,-27,h==='beret'?.25:-.19,()=>{
     b.path('M-22 6 Q-31 -6 -3 -8 L-3 -12 Q-1 -15 2 -12 V-9 Q27 -9 23 6Z',col);
     b.path('M-23 4 Q-1 1 23 4 L21 8 Q0 5 -22 9Z',h==='beret'?SOOT:trim,1.35);
     if(h==='painter'){b.dot(15,-3,2.7,sky);b.dot(9,-1,1.9,w)}
   });break;
 case 'vane':
   b.line('M13 -18 L22 -30',SOOT,2.7);
   b.local(20,-26,wind*.36,()=>{
     for(let j=0;j<4;j++)b.local(0,0,j*Math.PI/2,()=>b.path('M0 0 L-4 -12 Q8 -10 0 0Z',[col,y,fire,trim][j],1.32));
     ball(0,0,2.52,y);
   });break;
 case 'pillow':
   b.mirror(()=>b.local(19,-24,.58,()=>{
     b.path('M-9 1 A9 8 0 0 1 9 1Z',col);b.line('M0 1 V6 M0 -7 V-10',SOOT,2.37);
     b.line('M-5 -3 L-2 -5',trim,1.56);
   }));break;
 case 'bear':case 'panda':
   ears(h==='panda'?SOOT:col);hood(h==='panda'?w:col);
   if(h==='panda')b.mirror(()=>{b.dot(11,-23,5.42,SOOT,4.18,0,-.49);b.dot(11,-23,1.32,w)});
   else b.dot(0,-21,7,'#ffe8b1',4.92);
   animal();break;
 case 'festival':
   b.pair(d=>{ball(23*d,-23,7.86,col);b.line(d>0?'M26 -18 V-10':'M-26 -18 V-10',y,2.56);ball(26*d,-9,2.38,y)});
   b.bow(0,-28,col,.77);b.star(0,-28,trim,.55);break;
 case 'aviator':
   capTop();b.mirror(()=>b.path('M24 -19 Q36 -13 34 4 Q33 10 27 5Z',col,1.88));goggles();break;
 case 'tape':case 'fighter':
   ties();b.path('M-31 -10 Q0 -25 31 -10 L32 -5 Q1 -15 -32 -5Z',col);
   if(h==='tape')b.line('M-29 -9 Q-3 -19 28 -9',trim,1.84);
   else{b.dot(0,-14,5.5,w,5.5,1.51);b.star(0,-14,fire,.47)}
   break;
 case 'goldfish':
   b.local(-6,-27,wind*.12,()=>{
     b.path('M14 -1 Q19 -11 29 -8 Q28 -1 23 0 Q27 3 27 10 Q18 9 14 2Z',col);
     b.dot(0,0,15,col,9.4,1.84,-.05);b.dot(-7,-2,2,SOOT);
     b.path('M2 -1 Q13 -3 9 4 Q3 6 2 -1Z',trim,1.41);
     b.line('M-15 1 Q-12 3 -11 1');
   });break;
 case 'post':case 'driver':
   b.path('M-25 -13 L-31 -24 Q-28 -31 0 -34 Q31 -30 30 -25 L24 -12Z',col);
   band(h==='driver'?dark:col);visor(dark);
   if(h==='post'){b.path('M-10 -27 H10 V-17 H-10Z',trim,1.57);b.line('M-10 -27 L0 -21 L10 -27',SOOT,1.34)}
   else{b.line('M-16 -24 L-8 -21 M15 -24 L7 -21',trim,2.57);b.star(0,-21,trim,.93)}
   break;
 case 'wizard':case 'moon':
   b.path('M-23 -21 Q-6 -51 11 -41 L22 -33 L11 -34 L21 -18Z',col);
   b.path('M-35 -13 Q0 -32 35 -13 Q39 -7 23 -10 Q0 -16 -24 -10 Q-42 -8 -35 -13Z',col);
   b.line('M-16 -21 Q-1 -27 18 -21',trim,2.66);
   b.star(21,-32,trim,.72);
   if(h==='moon')b.path('M-1 -34 Q-8 -21 6 -21 Q4 -15 -6 -20 Q-14 -28 -1 -34Z',trim,1.22);
   else b.star(-6,-27,trim,.91,.15);break;
 case 'knit':
   knit();b.line('M-14 -15 L-8 -11 L-1 -16 L6 -11 L13 -15','#bc4564',1.39);break;
 case 'sailor':
   b.path('M-24 -17 Q-32 -30 -14 -34 Q4 -39 20 -31 Q29 -28 24 -17Z',w);
   b.path('M-25 -23 Q0 -18 26 -22 L24 -14 Q-1 -12 -24 -15Z',col);
   b.line('M0 -25 V-15 M-6 -20 Q0 -11 6 -20 M-3 -22 H3',w,1.64);b.dot(0,-26,2.2,y,2.24,1.12);break;
 case 'rocket':
   b.path('M-19 -20 Q-17 -31 1 -44 Q19 -31 19 -20 L28 -13 L0 -17 L-28 -13Z',w);
   b.path('M-14 -30 L1 -44 L14 -30Z',col,1.7);
   b.mirror(()=>b.path('M16 -25 Q28 -22 30 -11 L17 -15Z',col,1.65));ball(0,-24,5.15,sky);break;
 case 'suds':
   for(const [x,Y,r] of [[-24,-15,7],[-13,-23,10.8],[0,-26,11.34],[13,-22,10.5],[25,-14,7],[-6,-16,6.4],[8,-16,6]])b.dot(x,Y,r,w,r,2.05,0,'#8fcafa');
   b.path('M-28 -16 Q-21 -29 -14 -24 Q1 -35 19 -24 L26 -15 Q15 -18 8 -15 L-6 -15 Q-18 -17 -28 -16Z',w,0);
   b.dot(-23,-33,4.2,'#bdefff',4.18,1.32,0,'#8fcafa');b.dot(-24,-34,1.28,w);
   b.dot(28,-26,2.45,trim);break;
 case 'magnet':
   b.local(0,-21,0,()=>{
     b.path('M-17 -11 L-8 -11 L-8 -4 A8 8 0 0 0 8 -4 L8 -11 L17 -11 L17 -4 A17 17 0 0 1 -17 -4Z',col);
     b.path('M0 4 A8 8 0 0 0 8 -4 L8 -11 L17 -11 L17 -4 A17 17 0 0 1 0 13Z',trim,1.59);
     b.mirror(()=>b.path('M8 -15 H17 V-9 H8Z','#dbe9ee',1.5));
   });break;
 case 'tiara':
   crown();spark(0,-29);b.pair(d=>ball(13*d,-26,3.35,trim));break;
 case 'bolt':
   b.mirror(()=>{b.path('M21 -22 L34 -32 L34 -23 L41 -23 L27 -12Z',trim,1.78);b.dot(28,-12,5.4,col,5.4,1.7)});
   band(col);b.path('M-4 -31 H7 L0 -22 H7 L-5 -9 L-2 -19 H-9Z',trim,1.55);break;
 case 'cap':case 'jockey':
   capTop();b.line('M0 -31 Q-8 -23 -5 -15 M2 -31 Q16 -23 17 -13',SOOT,1.15);visor(trim);
   ball(0,-32,3.43,trim);if(h==='jockey')goggles();else b.star(2,-23,w,.96,.1);break;
 case 'band':
   b.path('M-23 -17 L-22 -33 Q0 -39 22 -33 L23 -17Z',trim);
   b.path('M-23 -18 Q0 -22 23 -18 L23 -13 Q0 -16 -23 -13Z',col,1.56);
   b.star(0,-24,y,.85);b.line('M-16 -27 L-10 -23 M16 -27 L10 -23',w,1.51);
   b.leaf(19,-31,col,.89,.55);break;
 case 'chick':
   hood();b.path('M-6 -33 C-12 -43 -4 -45 -3 -39 Q0 -48 3 -39 Q11 -44 7 -34Z',trim);
   b.pair(d=>b.dot(d*11,-23,1.97,SOOT));b.dot(0,-19,6,'#ff9939',3.59,1.77);break;
 case 'ranger':
   capTop();b.path('M-29 -19 L-36 -31 L-10 -22 L0 -34 L10 -22 L35 -31 L27 -14 Q3 -25 -29 -13Z',trim);
   b.path('M-7 -20 L0 -29 L7 -20 L0 -11Z',fire,1.76);b.dot(0,-21,2.63,sky,2.63,1.05);break;
 case 'phones':
   b.line('M-34 0 C-28 -47 29 -47 34 0',SOOT,6.28);b.line('M-34 0 C-28 -47 29 -47 34 0',col,2.61);
   b.mirror(()=>{b.dot(33,-3,6.7,dark,11,1.88,-.19);b.dot(35,-3,4.61,col,8.52,1.53,-.16);b.line('M34 -6 L36 -1',trim,1.86)});
   break;
 case 'alien':
   hood();b.mirror(()=>{b.line('M11 -29 L18 -38',SOOT,2.84);ball(18,-38,4.5,trim)});
   for(let i=-1;i<=1;i++){b.dot(i*10,-23,4.43,w,4.84,1.6);b.dot(i*10,-23,1.92,SOOT)}
   break;
 case 'planet':
   b.dot(0,-27,14,col,12,1.85);b.line('M-14 -28 Q3 -35 11 -31','#c59bf1',3.8);
   b.path('M-13 -26 C-46 -19 -20 -9 20 -27 Q37 -35 13 -32 Q30 -31 -10 -23 Q-23 -21 -13 -26Z',trim,1.42);
   b.star(24,-17,trim,.76);break;
 case 'seal':case 'swim':
   hood();if(h==='swim'){goggles();break}
   b.pair(d=>b.dot(d*12,-23,1.74,SOOT));
   b.dot(0,-21,7.43,w,4.44,1.61);b.dot(0,-23,2.36,SOOT,1.47);
   b.mirror(()=>b.line('M5 -21 L10 -22 M5 -20 L10 -19',SOOT,1.08));break;
 case 'pot':
   b.mirror(()=>b.path('M23 -21 H34 L36 -17 H24Z',SOOT,1.47));
   b.path('M-24 -15 L-23 -28 Q-20 -37 -4 -37 Q20 -38 23 -28 L26 -16 Q1 -21 -24 -15Z','#94979e');
   b.line('M-24 -15 Q-2 -20 26 -16','#55535a',3.24);b.line('M-14 -32 L-6 -34','#d0d1d6',2.79);break;
 case 'genie':
   b.path('M-28 -13 C-39 -31 -11 -40 0 -32 Q15 -42 25 -30 Q35 -23 29 -10 Q-2 -23 -28 -13Z',col);
   b.line('M-22 -29 Q-15 -23 -4 -21 M9 -31 Q19 -15 28 -16',trim,2.65);
   spark(0,-22);b.leaf(1,-28,trim,.96,.66);break;
 case 'hardhat':
   capTop();b.line('M0 -31 Q-3 -25 -2 -16 M18 -26 Q22 -21 23 -15','#b08028',1.8);
   b.path('M-31 -13 Q0 -23 32 -12 Q38 -7 31 -7 Q4 -16 -33 -7 Q-43 -8 -31 -13Z',col);
   b.line('M-21 -21 Q-17 -26 -10 -28','#fff390',2.51);break;
 case 'snow':
   knit();b.mirror(()=>b.dot(30,-6,6.36,w,7.45,1.61));
   b.local(0,-23,0,()=>{for(let i=0;i<3;i++)b.local(0,0,i*Math.PI/3,()=>b.line('M0 -6 V6 M-2 -5 L0 -3 L2 -5 M-2 5 L0 3 L2 5',w,1.56))});break;
 case 'kitty':case 'fox':
   ears(h==='fox'?col:w,false);hood(h==='fox'?col:w);
   animal();b.mirror(()=>b.line('M17 -21 L21 -22 M17 -19 L22 -19',SOOT,1.2));
   if(h==='kitty')b.bow(21,-18,col,.64,.37);break;
 case 'slicker':
   hood();visor(col);b.dot(17,-24,6.41,w,6.4,1.64);b.line('M17 -27 V-21 M14 -24 H20',trim,1.86);break;
 case 'chef':
   b.path('M-20 -16 L-20 -22 C-34 -26 -22 -39 -13 -34 Q-1 -47 10 -35 Q21 -40 26 -31 Q29 -26 20 -21 V-15Z',w);
   b.line('M-18 -21 H18 M-7 -29 L-6 -22 M7 -29 L6 -22','#8f7565',1.48);band(col);break;
 case 'cloud':
   b.path('M-22 -13 C-39 -16 -33 -32 -21 -29 Q-16 -39 -6 -34 Q7 -42 14 -31 Q27 -35 28 -24 C42 -14 28 -11 20 -14Z',col);
   b.path('M-3 -29 H8 L1 -21 L8 -21 L-6 -8 L-2 -18 H-9Z',trim,1.5);break;
 case 'frog':
   hood();b.mirror(()=>{b.dot(15,-30,9.33,col,9.6,1.95);b.dot(15,-30,6.3,w,6.7,1.38);b.dot(14,-30,3.13,SOOT)});
   b.line('M-5 -21 Q0 -17 5 -21',SOOT,1.72);break;
 case 'shroom':
   b.path('M-35 -12 C-28 -44 24 -48 35 -11 Q22 -6 3 -12 Q-22 -7 -35 -12Z',col);
   for(const [x,Y] of [[-22,-19],[-9,-30],[3,-20],[15,-28],[26,-16]])b.dot(x,Y,4.54,w,3.7,0,.02*x);break;
 case 'lion':
   b.mirror(()=>{ball(27,-25,7,y);ball(12,-26,11,w);ball(12,-26,6.84,SOOT);b.line('M4 -36 Q13 -39 23 -34',col,3.56)});
   b.path('M-31 -14 Q-15 -22 -4 -18 Q0 -23 5 -18 Q15 -23 32 -14 L26 -8 Q0 -15 -26 -8Z',col,1.75);
   ball(0,-17,5.43,y);break;
 case 'bamboo':
   b.path('M-27 -12 Q-3 -43 6 -35 Q16 -26 27 -12Z',col);
   b.line('M-17 -20 L10 -17 M-8 -25 L16 -22 M-2 -31 L8 -29','#377253',1.42);b.bow(-6,-19,trim,.64);break;
 case 'ninja':
   ties();hood();b.path('M-17 -26 L16 -26 L16 -17 L-17 -17Z','#a6c0d5',1.45);b.star(0,-21,trim,.7);break;
 case 'scholar':
   b.path('M-27 -15 L-21 -28 L-17 -37 Q0 -28 17 -37 L21 -28 L27 -15Z',col);
   b.line('M0 -32 V-19 M-24 -18 Q0 -25 24 -18',trim,2.13);coin(0,-20,.6);break;
 case 'nut':
   b.path('M-30 -13 Q-26 -28 0 -40 Q25 -28 31 -13 Q3 -18 -30 -13Z',col);
   b.path('M-27 -21 Q0 -10 27 -21 L31 -14 Q5 -9 -31 -14Z',trim);
   b.line('M-6 -32 L-11 -25 M4 -34 L9 -25 M-1 -26 V-31','#703518',1.53);break;
 case 'bandana':
   b.path('M-33 -7 C-22 -39 20 -41 33 -7 Q23 -20 0 -21 Q-24 -21 -33 -7Z',col);
   b.line('M-30 -12 Q-6 -43 30 -12',trim,1.78);b.bow(26,-8,col,.63,.23);break;
 case 'fortune':
   b.mirror(()=>b.path('M22 -27 L37 -30 L36 -22 L20 -20Z',col));
   b.path('M-23 -15 L-21 -31 L-12 -32 Q0 -46 12 -32 L21 -31 L23 -15Z',col);band(trim);coin(0,-27,.96);break;
 default:throw Error('Missing costume pattern '+h);
 }
}
