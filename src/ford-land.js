// Paint the paper terrain once per size change. The two road crossings,
// fort foundations and vertical stream all use the simulation's coordinates.
function fordCanvas(id){
 const surface=$(id);
 surface.width=num((W+2*outer)*resolution);surface.height=num(H*resolution);
 const c=surface.getContext('2d');c.scale(resolution,resolution);c.translate(outer,0);
 c.lineCap=c.lineJoin='round';c.imageSmoothingQuality='high';return c;
}
function fordBox(c,x,y,w,h,r,col,stroke='',weight=2){
 const d=Math.min(r,w*.5,h*.5);
 c.beginPath();c.moveTo(x+d,y);c.arcTo(x+w,y,x+w,y+h,d);c.arcTo(x+w,y+h,x,y+h,d);
 c.arcTo(x,y+h,x,y,d);c.arcTo(x,y,x+w,y,d);c.closePath();
 if(col){c.fillStyle=col;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()}
}
function fordWaterX(y){return 719+19*sin(y/50)+9*sin(y/107)}
function fordStream(c,r){
 const bend=(color,w,off=0)=>{
   c.beginPath();
   for(let y=-86;y<946;y+=6)c.lineTo(fordWaterX(y)+off,y);
   c.lineWidth=w;c.strokeStyle=color;c.stroke();
 };
 bend('#566d48',157);bend('#9aac6e',152);bend('#ddbc7a',142);
 bend('#f9db97',138);bend('#488b85',130);bend('#68c0bf',122);
 bend('#7bd5cf',105);bend('#68c6c6',72);bend('#6acac7',37);
 for(let j=0;j<124;j++){
   const y=63+r()*610,x=fordWaterX(y),s=(r()>.5?1:-1);
   if(j%5===0){
     const rx=r()*8+4;
     oval(c,x+66*s,y,rx,rx*.66,'#dbd49c','#716945',1.6);
     oval(c,x+64*s,y-3,rx*.77,rx*.39,'#fff1c9');
   }else oval(c,x+(r()-.5)*115,y,2+r()*10,.85+r(),'#dcfff898');
 }
 for(const [x,y,scale] of [[748,110,.65],[691,340,.81],[687,369,.6],[762,407,.9],[680,590,.68],[725,614,.84]]){
   localDraw(c,x,y,scale,()=>{
     pathInk(c,'M2 0L15 -8C42 7 6 21 -16 9Q-34 -2 -19 -12Q-1 -19 10 -10Z','#7ab854','#407363',2);
     pathInk(c,'M-17 -6Q-10 -12 2 -11',null,'#def189',2.3);
     if(scale>.8){
       for(const a of [-.93,-.48,0,.48,.93])oval(c,9*sin(a),-2-9*cos(a),5.1,11,'#ffced0','#a55055',1.2,a);
       oval(c,0,0,5,3,'#ffda68','#9b7433',1.3);
     }
   });
 }
}
function fordBridge(c,x,y,rand){
 const wood='#6f4124',rim='#6c4e30';
 localDraw(c,x,y,1,()=>{
   fordBox(c,-114,-53,228,137,15,'#265f514a');
   fordBox(c,-114,-65,228,132,13,'#a26535',rim,3.3);
   for(let i=0;i<9;i++){
     const dx=-108+i*24,h=119+rand()*5;
     fordBox(c,dx,-h*.5+1,24,h+1,3,'#a26843',wood,2.1);
     fordBox(c,dx,-h*.5-2,24,h-4,4,['#f5c787','#ebb875','#f2bf7a'][i%3],wood,1.9);
     line(c,[[dx+4,-53],[dx+4,50]],'#ffda99',2.3);
     for(let j=0;j<4;j++){
       const u=dx+6+rand()*13,v=(rand()-.5)*83;
       line(c,[[u,v],[u+1,v+rand()*16]],'#99552555',1.2);
     }
     if(i%3===1)oval(c,dx+12,(rand()-.5)*60,3,6,'','#bf824e9e',1.6);
   }
   for(const s of [-1,1]){
     const ty=63*s;
     for(let j=-1;j<=0;j++)localDraw(c,j*107,ty-15,1,()=>{
       pathInk(c,'M0 0 Q50 20 107 0',null,wood,8);
       pathInk(c,'M0 -1 Q50 19 107 -1',null,'#efc782',3.9);
     });
     for(let i=-1;i<=1;i++){
       const dx=i*107;
       fordBox(c,dx-9,ty-18,18,29,6,'#ae7042',wood,2.8);
       line(c,[[dx-4,ty-11],[dx-4,ty+4]],'#e6a669',2.8);
       oval(c,dx,ty-17,11,6.7,'#ffe095',wood,2.3);oval(c,dx,ty-17,5.2,3,'','#b56934',1.6);
       if(i!==0)fordBox(c,dx-10,ty-9,20,6,3,i<0?'#5bccc7':'#fb8565',rim,1.4);
     }
   }
 });
}
function fordGround(g){
 const c=fordCanvas('fordLand');
 fordCanvas('fordWorld');
 const rand=rngSeed(g.seed^0x930ad),palette=LAND[STAGES[g.stage].biome];
 meadow(c,null,rand,palette);
 // Clipped sod patches break up the wash without implying a placement grid.
 for(let j=0;j<8;j++)for(let i=-3;i<20;i++){
   const x=72+i*87,y=66+j*84;
   if((j+i)%2===0)fordBox(c,x,y,86,83,5,'#fffed719');
   if(rand()>.32)tuft(c,x+rand()*84,y+rand()*83,.43+rand()*.41,palette[5]+'85');
   else oval(c,x+rand()*80,y+rand()*80,6,2.4,'#fff3bf94');
 }
 for(const lane of [0,1]){
   const y=FORD.lanes[lane],s=lane?-1:1;
   const d='M109 382 Q142 '+(y+8*s)+' 298 '+(y+9)+' C433 '+(y+13)+' 498 '+(y-7)+' 633 '+y+
    ' L845 '+y+' C966 '+(y+6)+' 1077 '+(y+15)+' 1188 '+(y+6)+' Q1300 '+y+' '+(1540+outer)+' '+y;
   const p=new Path2D(d);
   for(const [width,col,dy] of [[117,'#47603b32',6],[109,palette[3],0],[104,'#ffedba',0],[94,palette[2],0]]){
     c.save();c.translate(0,dy);c.lineWidth=width;c.strokeStyle=col;c.stroke(p);c.restore();
   }
   for(let i=0;i<112;i++){
     const x=233+rand()*(1200+outer),z=y+(rand()-.42)*78;
     if(i%4)oval(c,x,z,2+rand()*4,1+rand()*2,'#97502025');
     else fordBox(c,x,z,14+rand()*15,6+rand()*6,5,'#fff4c995','#c48b4937',1.1);
   }
   for(const x of [434,539,915,1027,1330])for(let j=0;j<2;j++)routeArrow(c,x+j*18,y+5,x<700?0:PI,x<700?'#68977481':'#cf6e518a',.92);
 }
 fordStream(c,rand);
 for(const y of FORD.lanes)fordBridge(c,720,y,rand);
 const forest=[14,20,15,18][g.theme],shrubs=[16,24,25,21][g.theme];
 const props=[
  [25,168,180,forest],[119,162,87,shrubs],[428,148,97,forest],[575,146,78,shrubs],[560,126,99,forest],
  [880,157,112,forest],[819,149,55,shrubs],[1017,129,79,shrubs],[1394,147,134,forest],[1327,165,70,shrubs],
  [412,410,102,forest],[361,413,61,shrubs],[570,411,57,23],[600,392,74,shrubs],
  [914,411,107,forest],[974,418,70,shrubs],[1112,402,68,shrubs],[1281,427,119,forest],[1355,427,88,shrubs],
  [5,613,202,forest],[81,618,104,shrubs],[220,658,108,forest],[453,660,81,shrubs],[575,658,106,forest],
  [846,660,118,forest],[902,652,71,shrubs],[1105,663,92,shrubs],[1337,662,107,shrubs],[1411,651,140,forest]
 ];
 for(let x=48;x<outer+84;x+=97){
   for(const a of [-x,W+x]){
     for(const y of [186,415,649])props.push([a,y-17+rand()*32,115+rand()*60,rand()>.28?forest:shrubs]);
   }
 }
 for(const [x,y,h,k] of props.sort((a,b)=>a[1]-b[1])){
   shadow(c,x,y-8,h*.28);Art.paint(c,'f'+k,x,y-h*.48,h,rand()>.5?-1:1);
 }
 for(let j=0;j<97;j++){
   const x=rand()*(W+2*outer)-outer;if(Math.abs(x-720)<120)continue;
   const y=[154,344,419,604][j%4]+rand()*18;
   if(j%4===2||j%4===1)tuft(c,x,y,.64,palette[5]+'c6');
   if(rand()>.6)daisy(c,x,y,.47+rand()*.4,palette[4]);
 }
 // Fences and miniature pennants mark each team's bank.
 for(let i=0;i<2;i++){
   const x=i?1178:270,y=391;
   for(let j=0;j<2;j++){
     fordBox(c,x-56,y-17+j*13,115,8,4,'#e7b46a','#84522b',2);
   }
   for(const dx of [-49,0,49])fordBox(c,x+dx-6,y-27,12,35,5,'#ffe19b','#84522b',2.3);
 }
}
function fordBanner(c,x,y,pig,time){
 const dir=pig?-1:1;
 c.save();c.translate(x,y);c.scale(dir,1);
 const col=pig?'#e35341':'#218f99';
 line(c,[[0,1],[0,-74]],'#523726',7.7);line(c,[[0,0],[0,-74]],'#ffd077',3.7);
 oval(c,0,-76,5,5,'#ffe679',PEN,2);
 localDraw(c,1,-69,1,()=>{
   c.transform(1,.04*sin(time*4+x),0,1,0,0);
   pathInk(c,'M0 0Q14 -6 26 -1Q39 4 52 -2L42 13L51 30Q38 33 26 29Q10 24 0 30Z',col,PEN,2.4);
   pathInk(c,'M4 3Q16 -2 26 3Q34 6 44 3',null,'#ffedb4',1.6);
   if(pig){
     oval(c,21,14,12,8,'#ffb79c',PEN,1.8);for(const dx of [-4,4])oval(c,21+dx,14,1.8,2.7,PEN);
   }else new GardenInk(c).star(20,14,1.32,'#ffda50');
 });
 c.restore();
}
function fordPedestal(c,pig,main){
 const s=main?1.23:1;
 localDraw(c,0,0,s,()=>{
   const color=pig?'#d4583c':'#278f9e',light=pig?'#ff9b57':'#70d7d6';
   oval(c,0,6,68,20,'#45332646');
   fordBox(c,-58,-10,116,21,10,'#b47b46','#563922',3);
   fordBox(c,-60,-17,120,21,12,'#f5c577','#523b27',3.3);
   pathInk(c,'M-51 -10L-44 -57H44L51 -10Q0 6 -51 -10Z','#fff0bb','#4d3525',3.3);
   pathInk(c,'M-51 -10L-44 -57H-23L-29 -6Z M51 -10L44 -57H29L30 -6Z','#ebb473');
   pathInk(c,'M-47 -27H-12 M13 -27H46 M-37 -38V-28 M32 -27V-16 M-20 -27V-13',null,'#ae7143',2.2);
   fordBox(c,-58,-57,116,20,7,color,'#443021',3);
   fordBox(c,-59,-65,118,17,7,light,'#443021',3.2);
   for(const x of [-46,46])fordBox(c,x-10,-75,20,24,5,light,PEN,2.6);
   pathInk(c,'M-19 -47L0 -42L19 -47L17 -22Q15 -13 0 -7Q-15 -13 -17 -22Z',color,PEN,3);
   pathInk(c,'M-15 -42L0 -38L15 -42L13 -22Q11 -16 0 -11Q-12 -16 -13 -22Z',null,'#ffe08a',1.7);
   if(!pig)new GardenInk(c).star(0,-26,1.46,'#ffdc49');
   else{
     oval(c,0,-26,10.6,7.5,'#ffc1ad',PEN,2);
     for(const x of [-3.7,3.7])oval(c,x,-26,1.64,2.7,PEN);
   }
 });
}
function fordTowerInk(c,t,g,time){
 const pig=t.owner===2,main=t.k===0;
 const x=t.x+(prefs.reduce?0:t.hit*21*sin(57*time)),base=t.y+(main?58:35);
 localDraw(c,x,base,1,()=>{
   if(!t.hp){
     oval(c,0,1,61,16,'#71442342');
     for(const [dx,y,a] of [[-32,0,.12],[23,-2,-.15],[4,-8,.09],[-8,5,.01]])localDraw(c,dx,y,1,()=>{
       fordBox(c,-18,-14,42,18,5,'#e6ae70','#744a2d',2.8);
       fordBox(c,-17,-13,39,8,4,'#ffe2a4');
     },a);
     if(pig)fordBanner(c,-10,-4,false,time);
     return;
   }
   fordBanner(c,pig?45:main?-53:-45,main?-45:-37,pig,time);
   fordPedestal(c,pig,main);
   if(main){
     Art.paint(c,'egg0',0,-114+sin(time*2)*1.4,130);
     localDraw(c,4,-162,.9,()=>{
       pathInk(c,'M-27 11L-34 -16L-14 -6L0 -24L14 -6L34 -16L27 11Z','#ffcc37',PEN,3.3);
       fordBox(c,-29,6,58,10,5,'#ffee80',PEN,2.3);oval(c,0,-2,6,8,'#ff7261',PEN,2);
       for(const [dx,dy] of [[-34,-15],[34,-15],[0,-24]])oval(c,dx,dy,4,4,'#fff097',PEN,2);
     },.055);
   }else if(pig){
     Art.paint(c,'e'+(t.lane?2:6)+'_0',0,-101+sin(time*3)*1.2,110);
   }else{
     localDraw(c,0,-95,.88,()=>{
       c.scale(-1,1);dressedBaby(c,g.players[t.lane].look,{lead:true,clock:time,phase:t.k,still:prefs.reduce,small:true});
     });
   }
   if(!main){
     fordBox(c,-48,-62,96,12,6,pig?'#ffb365':'#7de1d5',PEN,2.5);
     for(const dx of [-32,0,32])oval(c,dx,-56,2.5,2.5,'#fff5b9',PEN,1.2);
   }
   if(!main||t.hp<t.max)fordHealth(c,0,main?26:24,main?135:109,t.hp/t.max,pig?'#fa6b4b':'#37c6be',true);
 });
}
