// Static clearings are baked separately. The allocation grid is visible only
// while a card is being placed. Both layers use the authoritative footprints.
let pastureKey='',openCells=[],bakedProps=new Set();
const campInk=['#965230','#c15a3f','#b33c2e','#237e83','#4f6534','#89456d','#75456d','#8a4c2a','#517284'];
function openBeds(view){
 return plots(view.m).filter(p=>!view.placeError(p.x,p.y,me));
}
function bakePasture(){
 const m=game.m,focus=game.players.map(p=>p.focusId);
 const clean=s=>s.object&&isObstacle(s)&&s.hp===s.max&&s.id!==selected&&!focus.includes(s.id);
 const key=me+'/'+game.zone?.names[0]+'/'+game.cart?.road+'/'+game.cart?.locked+'/'+m.stage+'/'+game.seed+'/'+(game.cart?game.cart.stop:'classic')+'/'+game.sites.map(s=>s.object?(clean(s)?-s.id:s.id):s.id+'@'+gridKey(s.x,s.y)).join('.');
 if(pastureKey===key)return;
 pastureKey=key;
 const c=prepCanvas($('soil'),resolution);
 // Most parcels never change. Keep their filtered art off the moving
 // canvas until selected or damaged, even across fresh network objects.
 bakedProps=new Set();
 if(game.zone)drawZone(c);
 if(game.cart)waypoints(c,m);
 paintWaterPads(c);
 for(const s of game.sites)if(clean(s)){
   bakedProps.add(s.id);drawFeature(c,s);
 }
 if(game.cart)drawBridges(c);
 openCells=openBeds(game);
}
// The soil cache never contains interaction marks. Keep the 90 × 90 hit
// target even on bare grass. A tap on grass highlights only that one cell.
function drawPlotSelection(c,p){
 const {x,y}=p;
 c.save();c.translate(x,y);
 c.beginPath();c.roundRect(-38,-38,76,76,14);
 c.fillStyle='#ffed9994';c.fill();
 for(let j=0;j<4;j++){
   c.rotate(PI/2);
   c.beginPath();c.moveTo(-37,-17);c.lineTo(-37,-28);c.quadraticCurveTo(-37,-37,-28,-37);c.lineTo(-17,-37);
   c.strokeStyle='#275c3b';c.lineWidth=9;c.stroke();
   c.strokeStyle='#fff9d7';c.lineWidth=4.2;c.stroke();
 }
 c.restore();
}
function plantingCross(c,x,y){
 for(const [color,w,dy] of [['#145941',13.2,1.4],['#fffce6',9,0]]){
   line(c,[[x-12,y+dy],[x+12,y+dy]],color,w);
   line(c,[[x,y-12+dy],[x,y+12+dy]],color,w);
 }
}
function dragGrid(c){
 if(modal||game.finished)return;
 const planting=picked>=0,moving=aim==='move';
 if(!planting&&!moving){
   if(point&&!game.placeError(point.x,point.y,me))drawPlotSelection(c,point);
   return;
 }
 const left=X0-TILE/2,top=Y0-TILE/2,right=left+COLS*TILE,bottom=top+ROWS*TILE;
 c.save();
 c.beginPath();c.roundRect(left,top,right-left,bottom-top,12);c.clip();
 if(planting){
   c.fillStyle='#26382840';c.fillRect(left,top,right-left,bottom-top);
   c.beginPath();
   for(let col=0;col<=COLS;col++){
     const x=left+col*TILE;c.moveTo(x,top);c.lineTo(x,bottom);
   }
   for(let row=0;row<=ROWS;row++){
     const y=top+row*TILE;c.moveTo(left,y);c.lineTo(right,y);
   }
   c.lineWidth=4;c.strokeStyle='#412d2354';c.stroke();c.lineWidth=2;c.strokeStyle='#ffffe7bc';c.stroke();
 }
 // A move has a light wash only. Plus signs are reserved for planting.
 c.beginPath();
 for(const {x,y} of openCells)c.roundRect(x-38,y-38,76,76,13);
 c.fillStyle=planting?'#18885fdd':'#66d9c887';c.fill();
 c.lineWidth=planting?5.6:3.1;c.strokeStyle=planting?'#275739':'#1c796b';c.stroke();
 c.lineWidth=planting?2.8:1.3;c.strokeStyle=planting?'#fffbce':'#f6fff1c9';c.stroke();
 if(planting)for(const {x,y} of openCells)plantingCross(c,x,y);
 c.restore();
}
function tunnelLine(c,x,y,tx,ty,f=1){
 const mid=(x+tx)*.5,rise=Math.min(y,ty)-Math.min(74,Math.max(24,Math.abs(x-tx)*.3));
 c.save();
 c.setLineDash([6,8]);c.lineDashOffset=-visual*36;
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mid,rise,tx,ty);
 c.strokeStyle='#fff1c7';c.lineWidth=5.5;c.stroke();c.strokeStyle='#954335';c.lineWidth=2.9;c.stroke();c.restore();
 const t=f<1?f:(visual*.55)%1;
 const u=lerp(lerp(x,mid,t),lerp(mid,tx,t),t),v=lerp(lerp(y,rise,t),lerp(rise,ty,t),t);
 routeArrow(c,u,v,Math.atan2(lerp(rise-y,ty-rise,t),lerp(mid-x,tx-mid,t)),'#af3d2e',.94);
}
function drawPasture(c){
 bakePasture();
 for(const bridge of game.crossings)paintBridge(c,bridge);
 const target=game.getSite(selected);
 let area=target?.object?target:null;
 if(!area&&picked>=0&&gridAt(mouse.x,mouse.y)&&game.placeError(mouse.x,mouse.y,me)&&!groundError(game.m,mouse.x,mouse.y)){
   area=game.section(mouse.x,mouse.y);
 }
 if(area){
   const z=game.land.parcels[area.zone];
   if(picked>=0){
     c.save();c.beginPath();c.roundRect(z.x-z.cols*TILE/2+2,z.y-z.rows*TILE/2+2,z.cols*TILE-4,z.rows*TILE-4,8);
     c.fillStyle='#ef61352c';c.fill();c.strokeStyle='#a64d39';c.lineWidth=1.9;c.setLineDash([5,8]);c.stroke();c.restore();
   }
   const mine=game.shooters(me,area);
   if(target&&mine.length){
     for(const t of mine)oval(c,t.x,t.y,43,17,'#f5f5a438',me?'#cf5b2c':'#286249',2.5);
   }else if(target){
     const t=closestPoint(game.sites.filter(t=>!t.object&&t.owner===me),area);
     if(t)ring(c,t.x,t.y,game.radius(t),'#a04d37','#ff893b19');
     for(const p of openBeds(game))if(near(p,area,191))ring(c,p.x,p.y,39,'#426935','#ddff8155',2.5);
   }
   const def=FEATURES[area.feature];
   if(def.radius)ring(c,area.x,area.y,def.radius,'#aa4a3b','#f15b2817',2.6);
   if(area.feature===10){
     const pt=game.m.paths[z.route].at(z.d);
     line(c,[[area.x,area.y],[pt.x,pt.y]],'#a35a51',2.8);
     ring(c,pt.x,pt.y,21,'#7f3457','#f783813d');
   }
 }
 for(const s of game.sites)if(s.object&&s.feature===6&&tunnelVisible(s)){
   const z=game.land.parcels[s.zone],p=game.m.paths[z.route],a=p.at(z.d),b=p.at(z.exit);
   const inspect=target===s||routePin===z.route;
   if(inspect){
     c.save();c.setLineDash([4,7]);line(c,[[s.x,s.y],[a.x,a.y]],'#743e2d',2.8);c.restore();
   }
   tunnelLine(c,a.x,a.y,b.x,b.y,s.dig?1-s.dig/DIG_TIME:1);
   burrowDoor(c,a,false,inspect,s.dig);burrowDoor(c,b,true,inspect,s.dig);
 }
}
function tunnelVisible(s){
 const z=game.land.parcels[s.zone];
 return !aim&&picked<0&&!point&&(selected===s.id||routePin===z.route||s.dig>0);
}
function burrowDoor(c,p,exit,inspect,dig){
 const {x,y}=p,k=exit?'#14795b':'#b75524';
 c.save();c.translate(x,y);
 const h=prefs.reduce?0:Math.sin(visual*9)*2;
 shadow(c,0,8,32);
 oval(c,0,3,28,15,'#9d643b','#5f3b29',2.6);
 oval(c,0,1,27,14,'#f3c482','#64381e',2);
 oval(c,0,2,22,10,'#532c22','#7f421f',2);
 for(let j=0;j<6;j++){
   const a=j*.54-.05,dx=Math.cos(a)*27,dy=Math.sin(a)*13+3;
   oval(c,dx,dy,5+j%3,3+j%3,'#d39254','#70442b',1.7,a-.3);
   oval(c,dx-1,dy-1.5,2.4,1,'#ffe0a0');
 }
 if(dig&&!prefs.reduce)for(let j=0;j<6;j++){
   const f=(visual*1.65+j*.17)%1;
   oval(c,(j%2?-1:1)*(11+17*f),6-29*Math.sin(f*PI),3.5,2.6,'#d98739','#7e4728',1.3);
 }
 const dy=exit?-13-h:-5+h;
 localDraw(c,0,dy,1,()=>{
   const shape='M-10 0 L0 10 L10 0 M0 9 V-9';
   pathInk(c,shape,null,'#fff6dc',8);pathInk(c,shape,null,k,4.4);
 },exit?PI:0);
 if(inspect)inkText(c,exit?'出口':'入口',0,31,19,k,'#fffbea',4.2);
 c.restore();
}
function propKey(s){
 const z=game.land.parcels[s.zone],k=s.feature;
 if(z.cols===2&&z.rows===1)return 'longlogs'+[4,19,2,17,15,5].indexOf(k);
 if(z.rows===2&&z.cols===1)return 'tallpine'+(k===18&&game.m.biome===2?5:[18,22,14,20,15].indexOf(k));
 return 'f'+k;
}
function featureSize(s){
 const z=game.land.parcels[s.zone],sp=Art.sprites[propKey(s)];
 if(z.drawSize)return z.drawSize;
 const big=z.cols*z.rows>1;
 const border=isObstacle(s)?big?15:11:6;
 const w=z.cols*TILE-border,h=z.rows*TILE-border;
 // Wide and tall parcels get grouped props when the prop itself is square.
 return z.drawSize=Math.min(w/sp.w,h/sp.h,big?164:88);
}
function featureLift(s){return isCamp(s)?7:0}
function drawFeature(c,s){
 const {x,y,feature:i}=s,k=propKey(s);
 const camp=isCamp(s),active=camp&&game.wave>=s.opens;
 const chosen=selected===s.id||game.players.some(p=>p.focusId===s.id);
 const size=featureSize(s),sp=Art.sprites[k],cy=y-featureLift(s),z=game.land.parcels[s.zone];
 const hit=prefs.reduce?0:Math.max(s.hit,s.flash*.4);
 const width=z.cols*TILE-10;
 c.save();
 c.translate(x+sin(visual*71)*hit*13,cy-hit*10);
 if(chosen)oval(c,0,6,width*.49,14,'#fff5bb8f','#614329',2.6);
 if(camp)oval(c,0,26,37,13,active?'#fb846cbf':'#fff3c762',active?'#a4442d':'#815430',2.35);
 if(camp&&!active&&!chosen)c.globalAlpha=.88;
 if(isObstacle(s)&&!chosen)c.globalAlpha=.9;
 const prop=(dx,dy,scale,flip)=>{
   shadow(c,dx,dy+sp.h*scale*.412,sp.w*scale*.47);
   Art.paint(c,k,dx,dy,scale,flip,sin(visual*36)*hit*.37);
 };
 const dir=s.id%2||camp||!i?1:-1;
 prop(0,0,size,dir);
 c.restore();
 if(camp){
   const col=active?'#b44830':'#765234';
   c.beginPath();c.roundRect(x-38,y+13,76,30,11);c.fillStyle=col;c.fill();
   inkText(c,active?FEATURES[i].tag:s.opens+' 波',x,y+28,23,'#fff7d0');
 }
 if(s.hp<s.max||chosen)meter(c,x,Math.min(733,y+TILE*.5*z.rows-6+(camp?3:0)),Math.min(width,100),6,s.hp/s.max,camp?'#f0805b':'#ffce57');
}

// Keep a single stitched seam, not badges on 135 squares. Both clients
// see the same teal/amber halves. Placement ink is local to the hand.
function drawZone(c){
 const {cells,vertical}=game.zone;
 const count=vertical?ROWS:COLS,span=vertical?COLS:ROWS;
 const left=X0-TILE/2,top=Y0-TILE/2,split=[],colors=['#087c86','#cf6627'];
 const owner=(i,j)=>cells[vertical?i*COLS+j:j*COLS+i];
 c.save();c.translate(left,top);
 if(!vertical)c.transform(0,1,1,0,0,0);
 for(let i=0;i<count;i++){
   const start=owner(i,0);
   let j=0;while(j<span&&owner(i,j)===start)j++;
   split.push([j*TILE,i*TILE],[j*TILE,(i+1)*TILE]);
   for(const side of [0,1]){
     const x=side?j*TILE:0,w=side?(span-j)*TILE:j*TILE;
     const from=side?start^1:start;
     const col=colors[from];
     const g=c.createLinearGradient(j*TILE,0,j*TILE+(side?1:-1)*w,0);
     g.addColorStop(0,col+'27');g.addColorStop(.28,col+'10');g.addColorStop(1,col+'07');
     c.fillStyle=g;c.fillRect(x,i*TILE,w,TILE);
   }
 }
 c.setLineDash([9,10]);
 line(c,split,'#fffbdddf',6.2);
 line(c,split,'#705236c4',2.5);
 c.setLineDash([]);
 for(const index of [0,count-1]){
   const [x,y]=split[index*2];const u=y+(index?TILE-14:14);
   for(const side of [-1,1]){
     const col=colors[owner(index,side<0?0:span-1)];
     const arrow=[[x+side*14,u-6],[x+side*22,u],[x+side*14,u+6]];
     line(c,arrow,'#fffcdf',8);line(c,arrow,col,5);
   }
 }
 c.restore();
}
