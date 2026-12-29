// Paint the paper terrain once per size change. The two road crossings,
// fort foundations and vertical stream all use the simulation's coordinates.
function fordCanvas(id){
 const surface=$(id);
 const moving=id==='fordWorld';
 const raster=moving&&fordEconomy?cap(resolution*.82,.86,1.28):resolution;
 surface.width=num((W+2*outer)*raster);surface.height=num(H*raster);
 const c=surface.getContext('2d');c.scale(raster,raster);c.translate(outer,0);
 if(moving)c.poseScale=raster;
 c.lineCap=c.lineJoin='round';c.imageSmoothingQuality='high';return c;
}
function fordBox(c,x,y,w,h,r,col,stroke='',weight=2){
 const d=Math.min(r,w*.5,h*.5);
 c.beginPath();c.moveTo(x+d,y);c.arcTo(x+w,y,x+w,y+h,d);c.arcTo(x+w,y+h,x,y+h,d);
 c.arcTo(x,y+h,x,y,d);c.arcTo(x,y,x+w,y,d);c.closePath();
 if(col){c.fillStyle=col;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()}
}
// Map art is embedded for offline APKs. Only decode the chosen landscape,
// and draw it once. The play area never stretches on ultra-wide devices.
const fairURLs=[];
function fairURL(k){
 if(!fairURLs[k]){
   const raw=atob(FAIR_ART[k]),data=new Uint8Array(raw.length);
   for(let i=0;i<data.length;i++)data[i]=raw.charCodeAt(i);
   fairURLs[k]=URL.createObjectURL(new Blob([data],{type:'image/webp'}));
   FAIR_ART[k]=null;
 }
 return fairURLs[k];
}
let fordPainting=null,fordPaintKey=-1;
function fordGround(g){
 const c=fordCanvas('fordLand'),k=g.theme;
 fordCanvas('fordWorld');
 $('ford').dataset.scene=k;
 if(k!==fordPaintKey){
   fordPaintKey=k;fordPainting=new Image();
   fordPainting.src=fairURL(k);
 }
 const img=fordPainting;
 const paint=()=>{
   if(img!==fordPainting)return;
   const w=img.naturalWidth,h=img.naturalHeight;
   // The two painted crossings correspond to (720,245) and (720,514).
   // Crop on a small screen and expand the far edge scenery on a wide one.
   const belt=208,wings=outer+100;
   const sx=w*belt/1656;
   c.drawImage(img,sx,0,w-2*sx,h,100,0,W-200,H);
   c.drawImage(img,0,0,sx+.45,h,-outer,0,wings+.5,H);
   c.drawImage(img,w-sx-.45,0,sx+.45,h,W-100-.5,0,wings+.5,H);
   const shade=c.createLinearGradient(0,0,0,H);
   shade.addColorStop(0,'#14213b62');shade.addColorStop(.22,'#14213b00');
   shade.addColorStop(.67,'#331e2000');shade.addColorStop(.86,'#331e207a');
   c.fillStyle=shade;c.fillRect(-outer,0,W+2*outer,H);
   siegeRoads(c,g);
   for(const y of FORD.lanes){
     for(const dx of [-1,1])for(let n=0;n<2;n++){
       const x=720+dx*(188+n*17);
       routeArrow(c,x,y+4,dx>0?PI:0,dx>0?'#ac502851':'#29806361',.82);
     }
   }
 };
 if(img.complete&&img.naturalWidth)paint();
 else{
   c.fillStyle='#224856';c.fillRect(-outer,0,W+2*outer,H);
   img.onload=paint;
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
     if(fordEconomy)Art.paint(c,'b'+g.players[t.lane].look,0,-93+sin(time*2+t.k)*1.6,94,-1);
     else localDraw(c,0,-95,.88,()=>{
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
