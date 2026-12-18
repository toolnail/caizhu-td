
// The crown of a hat sits on the forehead. Hood openings leave the smile,
// the outer cheeks and the whole eye line visible even in a 32px hand icon.
function costumeHat(b,q,wind=0){
 const {hat:h,col,trim}=q,w=MILK,y=SUNNY,g='#79c954',dark='#40516a';
 const ball=(x,Y,r,c=col)=>{b.dot(x,Y,r,c,r,1.7);b.dot(x-r*.28,Y-r*.43,r*.28,'#ffffffb0',r*.15,0,-.44)};
 const capTop=(color=col)=>b.path('M-31 -8 Q-28 -32 0 -32 Q27 -32 32 -8 Q0 -20 -31 -8Z',color);
 const band=(color=trim)=>b.path('M-32 -12 Q-4 -23 31 -12 L32 -8 Q0 -17 -32 -7Z',color,1.74);
 const visor=(color=col)=>b.path('M-29 -13 Q-46 -7 -38 -5 Q-26 -11 6 -14 Q-11 -20 -29 -13Z',color,1.68);
 const crown=(color=col)=>b.path('M-20 -19 L-24 -35 L-11 -29 L-1 -42 L9 -29 L23 -34 L19 -19 Q0 -24 -20 -19Z',color);
 const hood=(color=col)=>{
   b.path('M-16 23.4 C-34 23 -45 14 -35 -7 Q-29 -34 0 -35 Q28 -34 36 -8 Q49 21 15 24 Q11 23 13 20 C30.5 17 35 10 30 0 C25 -12 12 -15 0 -15 Q-22 -15 -28 -3 Q-40 14 -14 20Z',color,1.92);
   b.line('M-31 -9 Q-27 -22 -14 -28','#ffffff86',1.58);
 };
 const ears=(color=col,round=true)=>b.mirror(()=>{
   if(round){b.dot(24,-24,9.8,color,10.2,2);b.dot(24,-24,5.3,trim,5.2,1.31)}
   else {b.path('M12 -27 Q26 -47 29 -33 L30 -13Z',color);b.path('M19 -24 L26 -32 L27 -18Z',trim,1)}
 });
 const animal=(eye=SOOT)=>{
   b.pair(d=>b.dot(d*10,-23.1,1.83,eye));
   b.dot(0,-21,2.54,eye,1.73);b.line('M-4 -19 Q-2 -17 0 -20 Q2 -17 4 -19',eye,1.18);
 };
 const blades=(x,Y,s=1)=>b.local(x,Y,wind*.33,()=>{
   b.leaf(-1,0,'#4ba465',.99,-1);b.leaf(0,0,g,1.16,.02);b.leaf(0,0,'#51b970',.91,.95);
 },s);
 const stripes=(n,color)=>{for(let j=-n;j<=n;j++)b.chain(j*4,-29,j*9,-25,j*9,-15,color,1.6)};
 const spark=(x,Y)=>b.local(x,Y,0,()=>b.path('M0 -8 L6 0 0 8 -6 0Z','#92e9ff',1.58));
 const wave=(x,Y,color=trim)=>b.local(x,Y,0,()=>b.line('M-20 0 Q-15 -8 -10 -1 T0 -1 T10 -1 T20 -1',color,2));
 const ties=(c=col)=>b.local(26,-12,wind*.12,()=>{b.path('M0 0 Q6 -11 18 -9 L15 -4 Q7 -4 1 2 Q13 -4 18 4 L14 8 Q9 3 0 4Z',c,1.61);ball(0,0,3.7,c)});
 const coin=(x,Y,s=1)=>b.local(x,Y,0,()=>{ball(0,0,7.8,y);b.path('M-3 -3 H3 V3 H-3Z','#ec843c',1.25)},s);
 const redCross=(x,Y,s=1)=>b.local(x,Y,0,()=>b.path('M-2 -6 H2 V-2 H6 V2 H2 V6 H-2 V2 H-6 V-2 H-2Z','#ec464c',.68,'#b1323a'),s);
 function goggles(){
   b.line('M-26 -17 Q0 -27 26 -17',SOOT,5);
   b.mirror(()=>{b.dot(11,-20,9,'#594536',7.55,1.95,.14);b.dot(11,-20,6.55,'#86e6fb',5.21,1.22,.13);b.line('M7 -19 L10 -23 M11 -18 L14 -22',w,1.45)});
 }
 function tomato(){
   capTop();b.local(0,-31,.05,()=>b.path('M0 -2 Q-2 -9 2 -9 L4 -2 Q14 -6 17 -1 L8 1 L12 7 L1 4 L-7 8 L-6 3 L-18 1 Q-12 -4 0 -2Z',g,1.66));
   b.dot(-18,-21,4.2,'#fff9c6',1.86,0,-.65);
 }
 switch(h){
 case 'bare':break;
 case 'pod':
   hood();b.twig(1,-34,.72);
   b.pair(d=>ball(12*d,-23.5,5.4,trim));ball(0,-24.9,5.6,trim);break;
 case 'mint':
   b.local(15,-24,wind*.12,()=>{b.leaf(0,1,col,1.13,-.55);b.leaf(1,4,'#4dc8a0',1.17,1.17);b.dot(1,1,5,'#ccf9ff',5,1.51);b.line('M1 -2 V4 M-2 0 L4 3 M-2 3 L4 0','#4fa9d0',1.4)});break;
 case 'tomato':tomato();break;
 case 'corn':
   capTop();b.path('M-19 -18 Q-11 -36 14 -37 Q24 -31 13 -16Z',col);
   b.line('M-10 -20 L6 -35 M-3 -16 L14 -32 M6 -16 L17 -27 M-12 -25 L7 -17 M-4 -31 L14 -22 M6 -35 L18 -30','#ce732b',1.4);
   b.path('M-32 -8 Q-24 -21 -32 -26 Q-24 -29 -3 -15 Q13 -28 32 -26 Q23 -19 31 -8 Q5 -18 -32 -8Z',trim);
   break;
 case 'prickles':
   capTop();b.pair(d=>{b.arm(d*21,-19,d*35,-16,d*33,-28,col,5.7);b.line(d>0?'M16 -22 L20 -25 M26 -15 L30 -17':'M-16 -22 L-20 -25 M-26 -15 L-30 -17')});
   b.line('M-3 -16 L-6 -22 M2 -16 L6 -24','#356849');b.rosette(-1,-32,'#ff7390',.96);break;
 case 'sunflower':
   for(let i=-4;i<=4;i++)b.local(0,1,i*.367,()=>b.dot(0,-32,6.1,i%2?col:'#ffb52e',9.3,1.76));
   b.path('M-29 -10 Q-23 -33 0 -33 Q19 -33 29 -10 Q0 -20 -29 -10Z',trim,1.68);
   b.line('M-12 -22 L-3 -29 M-2 -19 L9 -29 M-9 -28 L0 -19 M0 -30 L11 -21','#a95823',1.35);break;
 case 'rind':
   hood();b.mirror(()=>{b.path('M7 -34 Q20 -27 16 -17 L11 -16 Q12 -28 4 -34Z','#378859',0);b.path('M23 -26 Q31 -17 31 -5 L25 -10 Q27 -20 19 -29Z','#378859',0)});
   b.line('M-25 -9 Q0 -25 25 -9','#ffb0a1',2.7);b.line('M0 -34 C-4 -38 5 -44 6 -39 Q6 -36 3 -37','#356339',2.13);break;
 case 'pepper':
   b.path('M-25 -16 C-13 -45 4 -17 29 -37 Q32 -21 11 -16 Q1 -18 -25 -16Z',col);
   b.line('M-6 -24 Q9 -19 21 -28','#ffb66a',2.24);b.leaf(-17,-21,'#59ae56',.98,-.71);
   b.path('M-22 -24 L-11 -28 L-11 -22 L-6 -21 L-21 -17Z',g,1.47);break;
 case 'pair':
   b.line('M-6 -26 Q0 -42 4 -36 Q12 -32 9 -25','#54783c',2.5);
   ball(-7,-25,7);ball(9,-24,7.6);b.leaf(2,-36,g,.77,1.96);break;
 case 'gourd':
   b.path('M-29 -10 Q-37 -27 -15 -30 Q-5 -38 10 -32 Q32 -30 30 -12 Q1 -19 -29 -10Z',col);
   b.mirror(()=>{b.line('M5 -31 Q14 -26 10 -15 M15 -30 Q25 -25 22 -13','#a04c1a',1.55);b.dot(14,-24,1.55,'#ffe79a',3.73,0,-.4)});
   b.path('M-30 -12 Q0 -23 30 -12 L31 -7 Q0 -16 -30 -7Z','#ffc34b',1.62);
   b.path('M-3 -31 L-4 -39 L3 -40 L4 -31Z','#8d9953',1.51);b.leaf(1,-31,g,.82,1.05);break;
 case 'grapes':
   b.leaf(-3,-29,trim,1.33,-1.54);b.leaf(5,-30,g,1.41,1.44);
   for(const [x,Y] of [[-10,-30],[1,-33],[11,-28],[-5,-22],[6,-21]])ball(x,Y,6.62);break;
 case 'spikes':
   capTop();b.line('M-21 -14 L0 -30 L20 -14 M-22 -22 L-10 -15 L9 -29 M-10 -29 L8 -15 L21 -22','#ba7938',1.36);
   blades(0,-29,.79);break;
 case 'vine':case 'willow':
   b.path('M-31 -11 Q0 -30 30 -11 Q-5 -21 -31 -8Z',col,1.6);
   for(let i=0;i<5;i++)b.leaf(-22+11*i,-14-5*sin(i*.79),i%2?g:col,h==='vine'?.55:.8,-1.06);
   if(h==='vine'){
     b.line('M28 -11 C44 -5 26 -1 32 -9 C37 -15 44 -1 33 6','#508536',1.91);b.rosette(20,-17,trim,.65);
   }else b.mirror(()=>{b.leaf(28,-13,g,1.22,2.93);b.leaf(32,-8,col,.77,2.61)});
   break;
 case 'bulb':case 'clove':
   capTop();b.mirror(()=>{b.path('M0 -39 Q-5 -34 -15 -30 Q-21 -24 -14 -15 Q-8 -16 0 -15Z',col,1.67)});
   b.path('M-10 -16 Q-14 -26 0 -37 Q12 -26 10 -16 Q0 -18 -10 -16Z',trim,1.45);
   if(h==='bulb')b.twig(0,-36,.55);break;
 case 'peel':
   b.path('M-29 -14 Q-31 -22 -14 -23 Q-6 -24 -1 -35 L-2 -39 L5 -39 Q3 -22 18 -23 Q31 -24 30 -14 Q18 -20 6 -17 L0 -9 L-6 -18 Q-20 -22 -29 -14Z',col);
   b.line('M-1 -28 Q0 -22 0 -16 M-22 -20 L-18 -21 M12 -20 L20 -20','#ca801c',1.65);
   b.line('M-1 -39 H4',SOOT,2.62);break;
 case 'night':
   b.path('M-27 -15 Q-17 -34 6 -34 Q27 -35 33 -14 L22 -18 L21 -13Z',col);
   b.path('M-30 -11 Q-23 -24 22 -17 L27 -10 Q-8 -17 -30 -6Z',trim);
   b.star(1,-24,y,.79);b.dot(34,-11,6.6,w,6.6,1.84);break;
 case 'lotus':
   for(let d=-2;d<=2;d++)b.local(0,-13,.54*d,()=>b.path('M0 0 Q-14 -7 0 -24 Q14 -7 0 0Z',d%2?'#ff7f96':col,1.59));
   b.mirror(()=>b.leaf(3,-14,trim,1.65,1.78));b.dot(0,-15,6.6,y,4.3,1.37);break;
 case 'rabbit':
   b.mirror(()=>b.local(13,-22,.38+wind*.08,()=>{
     b.dot(0,-9,6.86,MILK,14.26,1.96);b.dot(0,-10,3.3,'#ffb7b7',9);
   }));band(col);b.twig(0,-18,.65);break;
 case 'samurai':case 'straw':
   b.path('M-38 -11 L-4 -36 Q-2 -38 3 -36 L38 -11 Q30 -6 0 -12 Q-30 -9 -38 -11Z',col);
   b.line('M-30 -14 Q0 -18 30 -14 M-8 -29 L-18 -16 M0 -33 V-16 M8 -29 L18 -16','#714627a3',1.53);
   if(h==='straw')b.rosette(23,-16,trim,.85);else b.line('M-11 -22 L0 -17 L12 -22','#ffdc70',2.71);break;
 case 'apple':
   b.path('M-25 -16 Q-27 -38 -6 -33 L0 -31 Q21 -41 26 -16 Q0 -22 -25 -16Z',col);
   b.line('M-2 -28 L3 -40','#533828',3.38);b.leaf(3,-34,g,.94,1.17);b.dot(-15,-26,5,'#fff2cf',2.02,0,-.51);break;
 case 'leafhat':
   b.path('M-28 -16 Q-14 -43 25 -29 Q5 -11 -28 -16Z',col);
   b.line('M-24 -17 L18 -27 M-9 -22 L-8 -29 M2 -25 L8 -22','#48814b',1.35);
   b.rosette(-20,-19,w,.76);break;
 case 'fir':
   b.path('M-26 -13 L-17 -21 L-22 -21 L-9 -29 L-13 -29 L0 -39 L16 -29 L10 -29 L24 -21 L17 -21 L29 -12 Q0 -18 -26 -13Z',col);
   b.line('M-17 -20 L-9 -18 L0 -22 L9 -18 L17 -20','#95df84',1.97);b.star(0,-36,trim,.85);break;
 case 'dino':
   b.path('M14 -25 L21 -35 L26 -23 L36 -27 L35 -14 L42 -16 L37 -6Z',w,1.81);
   hood();b.path('M-26 -17 L-31 -9 L-35 -15 M-15 -19 L-18 -11 L-22 -16 M8 -18 L13 -10 L15 -18',w,1.4);
   b.path('M13 -18 Q-2 -13 -39 -14 Q-47 -14 -44 -22 Q-44 -26 -22 -26 Q-14 -34 2 -32',col,1.9);
   b.dot(-39,-20,1.45,SOOT);b.dot(-33,-21,1.49,SOOT);b.dot(-8,-25,2.4,SOOT);break;
 case 'rose':
   b.leaf(19,-19,trim,.89,1.37);b.leaf(14,-22,g,.98,-.27);
   b.local(15,-23,.22,()=>{b.path('M-10 6 Q-20 -3 -9 -7 Q-9 -15 1 -11 Q13 -13 11 -2 Q17 4 6 10 Q-6 14 -10 6Z',col);b.line('M-9 -6 Q-3 -12 5 -5 Q9 4 -2 5 C-10 4 -8 -6 -3 -4 Q0 -2 3 -3 M-10 6 Q2 12 11 -2','#822a3c',1.46)});
   break;
 case 'fluff':
   b.line('M12 -21 L19 -31','#538345',1.97);b.rosette(15,-28,trim,1.42,col,9);b.rosette(15,-28,w,.83,col,7);break;
 case 'fruit':
   hood();b.path('M0 -39 L4 -33 L13 -34 L7 -28 L10 -21 L0 -25 L-9 -21 L-6 -28 L-12 -34 L-4 -33Z','#55499d',1.17);b.leaf(6,-33,trim,.89,1.28);break;
 case 'berry':
   hood();b.path('M-22 -29 L-10 -34 L-10 -39 L-3 -36 L0 -43 L6 -36 L17 -37 L14 -33 L22 -28 L8 -29 L2 -24 L-4 -29Z',g,1.75);
   for(let d=-3;d<=3;d++)b.dot(d*8,-20+(d%2)*3+Math.abs(d)*.6,1.47,trim,2.1,0,.14*d);break;
 case 'slice':
   b.path('M-25 -17 Q-3 -45 24 -20 Q6 -15 -25 -17Z',col);
   b.line('M-16 -21 Q1 -35 16 -22 M-11 -19 L-4 -26 M0 -19 V-27 M10 -20 L6 -27','#fff5c3',2);
   b.leaf(-18,-18,trim,.89,-1.06);break;
 case 'miner':
   capTop();band('#e8ad68');ball(0,-22,9,dark);ball(0,-22,6.2,trim);
   b.line('M-22 -23 L-19 -25 M15 -26 L18 -24','#633229',2.14);break;
 case 'blossom':case 'flowers':
   for(const d of [-1,1]){b.leaf(d*22,-17,g,.73,d*1.32);b.rosette(d*21,-19,col,.99,trim);if(h==='flowers')b.rosette(d*11,-25,trim,.73,col)}
   if(h==='flowers')b.rosette(0,-28,col,.81);
   break;
 case 'nurse':
   b.path('M-22 -17 L-25 -29 Q0 -39 24 -29 L22 -17 Q0 -21 -22 -17Z',w);
   b.line('M-20 -21 Q0 -25 20 -21',col,2.4);redCross(0,-26,1.11);
   b.leaf(19,-21,col,.9,.85);break;
 case 'luck':
   b.line('M7 -21 Q16 -20 18 -25','#3c853e',2.65);
   b.rosette(16,-25,col,1.33,trim,4);b.star(-18,-20,y,.82,.12);break;
 case 'peach':
   b.path('M-22 -17 Q-26 -31 -11 -32 L-3 -38 Q0 -36 9 -33 Q25 -30 22 -17 Q0 -21 -22 -17Z',col);
   b.line('M-3 -37 Q8 -27 3 -22','#e65268',1.76);b.mirror(()=>b.leaf(8,-17,trim,1.2,1.22));break;
 case 'hive':
   b.mirror(()=>{b.line('M10 -25 Q8 -35 19 -37',SOOT,2.41);ball(20,-37,3.58,y)});
   capTop();b.line('M-24 -23 Q0 -31 24 -23 M-28 -15 Q0 -22 28 -15',SOOT,3.51);b.rosette(23,-16,w,.78);break;
 default:return toyHat(b,q,{capTop,band,visor,crown,hood,animal,ears,stripes,spark,goggles,coin,redCross,ties,wave,tomato,ball,wind});
 }
}
