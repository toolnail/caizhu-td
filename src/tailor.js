// Clothes have a front panel, a separate back (moving fabric, packs or wings)
// and fastenings above the shoulders. Expressions stay in the head rig.
const WARDROBE=new Map();
for(const row of `
field pea corn carrot gourd potato auger garden veg
sail mint lemon water chime sonar duck
regal tomato chili beam chief cloak
trail cactus pineapple apple dandelion stamp pack kite
petals sun lotus rose osmanthus peach petal
chef melon kettle chef
ballet cherry grape strawberry fae jam
harvest pumpkin berry clover cap bur
patch onion garlic yarn icebox thread
surf banana hoop pool
night cotton clock willow
robe bamboo tea book hourglass reader magic
alpine pine fox
dragon flytrap dragon
medic aloe
wings canola bee
press camera palette
breeze fan frog
teddy honey bao
festival lantern top dice lucky bell lion
pilot plane rocket pilot pony
bath bubble
circuit magnet coil prism dish ufo orbit
sport glove marble leap score
band horn train
hearth forge
jewel genie wealth
slicker rain
cloud storm
bunny hare
wrap wrap
ninja mist
cafe milk
apron mop
`.trim().split('\n')){
 const [cut,...ids]=row.split(' ');
 for(const id of ids)WARDROBE.set(id,cut);
}
const GILT='#ffd15a',RUBY='#dc3939',FLOUR='#fff2d2',SKY_BLUE='#8bd1f6',MOSS='#4c975e';
function dressBack(b,q,cut,flap,action){
 const {col,trim,id}=q;
 if(cut==='wings'||id==='fae'||id==='dandelion'||id==='lotus'||id==='prism'){
   const bee=cut==='wings',purple=id==='fae'||id==='prism';
   const fill=purple?'#dfbcf7':bee?'#dcf2ff':'#fff6d6',vein=purple?'#ffe59f':bee?'#83b6db':'#f5ac84';
   b.mirror(()=>b.local(10,32,flap*(bee?.24:.13)-action*.34,()=>{
     b.path('M1 1 C10 -20 37 -24 31 -10 Q29 0 13 1 C33 5 24 18 13 12 Q5 8 1 1Z',fill,1.65);
     b.line('M3 0 Q21 -3 27 -13 M8 -2 Q13 -10 22 -12 M5 2 Q14 4 20 11 M17 -6 L23 -6',vein,1.38);
     b.dot(23,-11,1.56,MILK,1.13);
   },bee?.87:1));
 }
 if(cut==='dragon'||id==='fox'){
   b.local(11,38,.12*flap-.28*action,()=>{
     b.path('M-5 4 Q15 10 23 -12 Q16 -13 15 -9 Q16 -15 26 -23 Q34 -17 28 -6 Q20 11 0 8Z',col,1.84);
     if(id==='fox')b.path('M18 -14 L26 -23 Q34 -17 28 -6 L23 -10 19 -8 22 -12Z',FLOUR,1.34);
     else for(let i=0;i<3;i++)b.local(12+i*3,3-i*4,.56,()=>b.path('M-2 -1 L-5 -7 3 -4Z',trim,1.28));
   });
 }
 if(['regal','cloud','robe','jewel','ninja'].includes(cut)){
   const storm=cut==='cloud',magic=cut==='robe'||cut==='jewel';
   b.local(6,23,.089*flap-.34*action,()=>{
     b.path('M-10 -4 C5 -2 12 8 23 6 Q31 5 36 0 Q35 7 32 10 L38 14 C25 29 12 11 -5 21Z',storm?'#668bcf':col);
     b.line('M5 15 Q16 10 24 16 Q27 18 34 14',storm?FLOUR:magic?GILT:'#ffda65',1.77);
     if(magic)b.star(25,11,GILT,.55,.17);
     else if(storm)b.path('M16 13 Q16 8 20 9 Q23 3 26 9 Q32 8 30 12Z',FLOUR,.9);
     else b.line('M17 12 Q26 12 32 8 M23 11 L22 7 M27 10 L26 7','#ffd96d',1.45);
   });
 }
 if(['pilot','alpine','patch','sail','sport','festival'].includes(cut)||id==='bee'){
   const color=cut==='pilot'?RUBY:id==='pine'?'#d43d3b':id==='bee'?GILT:cut==='festival'?trim:col;
   const len=cut==='pilot'?1.18:cut==='patch'?.85:.77;
   b.local(8,24,.14*flap-.24*action,()=>{
     b.path('M0 -1 Q5 -1 14 -4 C27 -7 29 0 33 -5 L32 3 36 6 Q31 11 16 6 Q7 5 0 4Z',color,1.8);
     b.path('M1 0 Q16 1 19 8 L29 12 24 13 24 17 Q12 16 11 10 L1 6Z',color,1.7);
     b.line('M10 1 Q15 -3 20 0 T31 1 M15 7 L19 11','#fff5cf9c',1.37);
   },len);
 }
 if(['field','trail','press','medic','circuit','hearth','patch'].includes(cut)){
   const leather=cut==='circuit'?'#475080':cut==='medic'?'#ff7868':cut==='patch'?'#8c5687':cut==='field'?'#b56a3b':col;
   b.local(15,31,.053*flap+.08*action,()=>{
     b.path('M-8 -11 Q9 -15 11 -6 L11 10 Q11 13 7 13 H-4Z',leather,1.79);
     b.path('M-2 -9 L11 -9 12 -4 Q11 2 5 2 H-2Z',cut==='circuit'?trim:leather,1.63);
     if(cut==='medic')b.heart(6,-4,MILK,.47);
     else if(cut==='circuit'){
       b.line('M7 -9 V-19',SOOT,2.15);b.dot(7,-20,2.63,trim,2.63,1.24);
       b.line('M4 5 H8 M4 8 H8',trim,1.41);
     }else{b.dot(6,-2,1.72,GILT,1.61,1.04);b.line('M6 5 V10','#ffd9a6',1.57)}
   });
 }
 if(['petals','ballet','harvest','breeze','cloud','regal','jewel'].includes(cut)){
   b.mirror(()=>b.local(10,24,.08*flap,()=>{
     const rain=cut==='cloud',leaf=cut==='breeze'||cut==='petals',royal=cut==='regal'||cut==='jewel';
     const fill=rain?'#719ada':leaf?MOSS:royal?col:cut==='harvest'?'#ca9661':trim;
     b.path('M-3 -2 Q6 -3 12 6 Q18 14 24 16 Q18 22 12 19 Q8 23 1 16Z',fill,1.76);
     b.line('M6 12 Q9 20 13 16 Q17 19 20 16',rain||leaf?FLOUR:GILT,1.63);
     if(rain)b.line('M10 11 C8 8 15 7 14 10 Q17 7 17 12 M14 12 L18 12',FLOUR,1.35);
     else if(royal)b.line('M10 9 Q13 14 17 14 M12 12 L13 9 M14 14 L12 14',GILT,1.48);
     else b.dot(13,12,2.46,leaf?trim:col,2.4,1.15);
   }));
 }
}
// Stitch the clothes without covering the cheeks with a second jawline.
function dressFront(b,q,cut,level=0){
 const {col,trim,id}=q;
 const tunic=(fill=col,edge=trim)=>{
   b.path('M-12 19 Q0 25 13 19 Q18 31 17 42 Q0 49 -17 42 Q-17 26 -12 19Z',fill,1.72);
   b.line('M-14 40 Q0 45 14 40',edge,1.81);
 };
 const coat=(fill=col,edge=trim)=>{
   b.path('M-13 18 Q0 25 13 18 L22 42 Q4 49 -22 42Z',fill,1.93);
   b.line('M-18 40 Q0 45 18 40',edge,1.73);
   b.line('M-1 24 L-2 44',SOOT,1.37);
   for(let i=0;i<3;i++)b.dot(2,27+6.37*i,1.84,edge,1.84,1.07);
 };
 const pocket=(x,fill,thread=SOOT)=>b.local(x,37,-.08,()=>{
   b.path('M-4 -4 H4 V2 Q0 6 -4 2Z',fill,1.21,thread);
   b.line('M-2 -1 H2',thread,.96);
 });
 const tie=(fill=col,button=trim)=>{
   b.path('M-16 19 Q-2 24 14 19 Q21 23 14 26 Q-5 30 -16 25 Q-19 22 -16 19Z',fill,1.75);
   b.line('M-14 23 Q-3 27 10 24','#ffffff66',1.25);
   b.dot(-3,25,3.11,button,3.21,1.55);
 };
 const wings=(color,edge)=>{
   b.mirror(()=>{
     b.path('M1 24 L13 19 Q21 24 25 38 Q17 44 7 44 L1 27Z',color,1.81);
     b.line('M4 28 L10 41 Q17 41 22 37',edge,1.5);
   });
 };
 const jumpsuit=(blue=col,cord=trim)=>{
   b.path('M-13 20 L-7 19 -4 30 H5 L7 19 13 19 16 41 Q2 46 -16 41Z',blue,1.72);
   b.mirror(()=>b.dot(9,29,2.06,cord,1.87,1.28));
   b.line('M-14 39 Q0 43 14 39',cord,1.73);
   pocket(0,cord);
 };
 const wrap=(c1=col,c2=trim)=>{
   b.local(0,0,0,()=>{
     b.path('M-13 19 L10 18 Q19 27 19 41 Q0 48 -19 41Z',c1,1.78);
     b.line('M-10 22 L2 31 M12 21 L-8 38',c2,3.71);
     b.path('M-16 34 Q0 38 16 32 L17 38 Q1 44 -17 40Z',c2,1.27);
     b.dot(9,38,2.06,GILT,2.07,1.18);
   });
 };
 switch(cut){
 case 'field':case 'trail':case 'press':case 'hearth':
   jumpsuit(cut==='field'?(id==='pea'?'#579652':'#508bb7'):cut==='press'?'#494859':cut==='hearth'?'#8e5440':col,cut==='field'?col:trim);
   if(cut==='trail'||cut==='press'){
     b.line('M-11 21 L10 38',SOOT,4.9);b.line('M-11 21 L10 38','#996344',2.46);
     pocket(11,trim);
   }else tie(id==='corn'||id==='garden'||id==='auger'?RUBY:col,trim);
   break;
 case 'apron':case 'chef':
   coat(id==='mop'?col:'#fffaf0',id==='kettle'?col:'#eca341');
   b.mirror(()=>pocket(12,id==='chef'||id==='melon'?'#8fca56':trim));
   b.bow(-1,24,id==='kettle'?'#60b3a6':RUBY,.94,.13);
   break;
 case 'sail':case 'surf':case 'sport':
   tunic(cut==='surf'?col:cut==='sport'?col:'#3469a2',cut==='sport'?trim:MILK);
   b.path('M-16 19 L0 24 16 19 12 28 0 35 -13 28Z',cut==='sport'?trim:MILK,1.51);
   b.line('M-10 26 L0 32 10 26',cut==='sport'?col:'#41699b',1.87);
   if(cut==='sail')b.bow(0,29,id==='mint'?col:RUBY,.64);
   else {b.line('M-14 35 Q-1 39 14 35',SOOT,2.57);b.star(9,36,trim,.59)}
   break;
 case 'regal':case 'cloud':case 'jewel':
   wings(cut==='cloud'?'#92afe1':col,cut==='cloud'?FLOUR:GILT);
   tie(cut==='cloud'?'#7897cd':col,GILT);
   if(cut==='jewel')b.path('M-3 18 L2 24 -3 30 -8 24Z','#98e4f5',1.46);
   else b.star(-3,25,GILT,.83,.16);
   break;
 case 'petals':case 'ballet':
   b.mirror(()=>b.path('M-1 24 Q8 17 13 22 Q16 33 22 38 Q18 44 13 42 Q10 47 -1 42Z',col,1.61));
   b.mirror(()=>b.line('M4 30 Q6 40 12 38 Q16 40 18 37',trim,1.62));
   b.line('M-13 20 Q-2 28 14 21',MOSS,3.29);
   b.rosette(-1,25,id==='fae'?MILK:trim,.8,id==='fae'?GILT:col);
   break;
 case 'harvest':
   wings('#eac28d','#ac7049');
   b.mirror(()=>{
     b.line('M15 38 L13 30 M12 36 L10 34 M14 35 L18 31',MOSS,1.55);
     b.dot(12.6,29.6,2.33,id==='cap'?RUBY:col,2.33,.84);
     b.dot(18,31,1.65,RUBY,1.68,.91);
   });
   tie(id==='cap'?'#cc8749':col,GILT);break;
 case 'patch':case 'alpine':case 'pilot':case 'ninja':
   if(cut==='patch')tunic(col,FLOUR);
   else if(cut==='ninja')wrap(col,'#32324a');
   else wings(cut==='pilot'?'#955a3a':col,FLOUR);
   if(cut==='alpine')b.mirror(()=>b.dot(14,35,4.51,FLOUR,5.16,1.12));
   tie(cut==='pilot'||id==='pine'?RUBY:col,trim);
   if(cut==='patch'){
     b.line('M-11 30 L-6 34 0 30 6 34 11 30',FLOUR,2.29);
     b.path('M6 22 L13 24 16 40 8 41Z',col,1.4);
     b.line('M9 39 L10 44 M12 38 L13 43 M15 38 L16 43',trim,1.48);
   }else if(cut==='pilot')b.star(-4,25,GILT,.52);
   break;
 case 'night':
   b.path('M-16 21 Q0 20 18 21 Q26 29 22 43 Q3 48 -21 43 Q-25 29 -16 21Z',id==='clock'?SKY_BLUE:col,1.84);
   b.line('M-17 28 Q1 34 17 27',FLOUR,4.86);
   b.star(12,37,GILT,.67);b.star(-9,36,FLOUR,.49,.29);break;
 case 'robe':wrap(col,trim);b.bow(12,36,trim,.52,-.25);break;
 case 'dragon':case 'teddy':case 'bunny':
   tunic(col,trim);b.dot(-1,34,11.24,cut==='bunny'?MILK:FLOUR,10.22,1.42);
   if(id==='bao')b.leaf(6,38,trim,.81,.54);
   else b.line('M-2 29 V40 M-5 32 L-1 35 4 30',col,1.51);
   tie(col,GILT);
   if(cut==='bunny')b.bow(-2,24,'#e54757',.79,.12);
   break;
 case 'medic':
   coat('#f7fffa',col);b.line('M7 34 H14 M10.5 30 V37',RUBY,2.96);
   tie(col,MILK);break;
 case 'wings':
   if(id==='canola'){tunic(col,trim);b.line('M-14 35 Q0 40 14 35','#584331',4.33)}
   b.path('M5 20 L13 19 18 38 10 40Z','#ffbd2c',1.64);
   b.line('M11 39 L12 43 M14 38 L15 42 M17 37 L18 41','#754324',1.86);
   tie('#ffbf1e','#92501b');b.rosette(8,24,FLOUR,.56);break;
 case 'breeze':
   wings(col,'#cfee83');
   b.line('M-13 23 Q1 28 13 22 M-2 26 L-5 39 M3 26 L7 36','#476b28',2.41);
   b.dot(-5,39,2.8,'#d5ef74',2.76,1.51);b.dot(7,37,2.85,'#e9ed76',2.71,1.61);
   b.bow(0,26,col,.69);break;
 case 'festival':case 'band':
   tunic(cut==='band'?trim:col,GILT);
   if(cut==='band'){
     b.mirror(()=>{b.path('M6 22 L14 19 L21 25 L19 30 9 27Z',GILT,1.48);b.line('M14 25 V28 M17 26 V29','#966528',1.21)});
     b.line('M-7 28 L7 30 M-8 33 L7 35 M-8 38 L8 40',GILT,1.92);
   }else{
     b.line('M0 22 V42',GILT,2.07);b.mirror(()=>b.dot(13,38,2.15,trim,1.93,1.06));
     b.bow(-1,25,trim,.78);
   }break;
 case 'bath':tunic('#e7fbff',col);b.mirror(()=>b.dot(12,39,5,col,4.89,1.2));tie('#ccefff',trim);break;
 case 'circuit':
   tunic('#454661',trim);b.mirror(()=>{
     b.path('M-1 25 L12 19 20 25 13 33 9 42 1 38Z',col,1.62);
     b.line('M4 28 L10 31 11 37',trim,1.62);
   });b.path('M0 21 L6 26 0 33 -6 26Z',trim,1.39);break;
 case 'slicker':
   coat('#ffcb34','#dd8026');
   b.mirror(()=>{pocket(13,'#ffcd3d','#895019');b.line('M10 34 H16','#ffe475',1.31)});
   b.sweat(8,28);break;
 case 'wrap':
   b.path('M-14 20 Q-2 24 15 19 L19 40 Q10 47 -8 41 L-19 39Z',col,1.72);
   b.line('M-14 24 L14 38 M0 37 L13 22 M-14 34 L16 31',trim,2.24);b.bow(9,33,trim,.62,.12);break;
 case 'cafe':tunic('#363441',FLOUR);b.path('M-10 20 L9 20 0 34Z',MILK,1.53);b.bow(0,25,col,.7);break;
 default:throw Error('No outfit for '+id);
 }
 if(level>0){
   b.star(14,36,GILT,.53,.16);
   if(level===2)b.star(9,40,FLOUR,.42,-.23);
 }
}
