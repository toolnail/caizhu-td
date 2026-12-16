// Tabletop inventions. Instant actions, arcing throws and persistent effects
// all run on the same fixed time step as the botanical towers.
Object.assign(Battle.prototype,{
 relay(t,e){
   let best=t;
   for(const a of this.sites)if(a!==t&&!a.object&&!a.jam&&near(t,a,this.radius(t))&&dist2(a,e)<dist2(best,e))best=a;
   return best;
 },
 useTool(t,list,power){
   const e=list[0],l=t.l,k=t.k,id=TOWERS[k].id,origin=outlet(t);
   const fan=(angle,r)=>{
     const dx=e.x-t.x,dy=e.y-t.y;
     return this.foes.filter(a=>a.hp>0&&near(a,t,r)&&
       (a===e||((a.x-t.x)*dx+(a.y-t.y)*dy)>=Math.cos(angle)*Math.sqrt(dist2(a,t)*dist2(e,t))));
   };
   if(id==='camera'){
     const r=this.radius(t),angle=.73+.09*l;
     this.emit('lens',t.x,t.y,{k,r,angle,dir:Math.atan2(e.y-t.y,e.x-t.x)});
     for(const a of fan(angle,r)){
       a.hide=0;this.hit(a,power,t);a.photo=1.8+.32*l;
     }
     return true;
   }
   if(id==='fan'&&t.shots%3===0){
     this.emit('gust',t.x,t.y,{k,r:this.radius(t),dir:Math.atan2(e.y-t.y,e.x-t.x)});
     for(const a of fan(.55,this.radius(t))){
       const airborne=this.flying(a);
       if(!a.boss&&(airborne||a.dash>0)){
         a.dash=a.glide=0;this.moveTo(a,a.d-58-l*15);
       }
       this.hit(a,power*(airborne?1.8:1.15),t);
     }
     return true;
   }
   if(id==='clock'&&t.shots%3===0){
     const r=119+l*13;
     this.emit('time',t.x,t.y,{k,r});
     for(const a of this.foes)if(a.hp>0&&near(t,a,r)){
       a.freeze=Math.max(a.freeze,(.64+l*.14)*(a.boss?.35:1));
     }
     for(const other of this.sites)if(!other.object&&other.k!==k&&near(t,other,r)){
       other.cool=Math.max(0,other.cool-.30-l*.09);
     }
   }
   if(id==='lantern'){
     const point=this.relay(t,e);
     if(point!==t){
       this.emit('relay',origin.x,origin.y,{k,tx:point.x,ty:point.y-12});
       this.launch(point,e,power,t,.09);return true;
     }
   }
   if(id==='book'){
     const page=(t.shots-1)%3;
     if(page===1){
       this.launch(t,e,power*.78,t);
       this.launch(t,list[1]||e,power*.78,t,.092);
     }else this.launch(t,e,power,t);
     return true;
   }
   return false;
 },
 toolImpact(p){
   const {t,e,k,l,power}=p,id=TOWERS[k].id;
   switch(id){
     case 'kettle':
       this.field('kettle',e.x,e.y,1.46,55+l*8,power*.26,t);
       this.hit(e,power*.76,t);
       break;
     case 'honey':
       this.field('honey',e.x,e.y,2.64,66+l*9,power,t);
       this.emit('drops',e.x,e.y,{k,r:52});this.hit(e,power,t);break;
     case 'plane':{
       const bend=Math.atan2(e.y-t.y,e.x-t.x)+Math.PI/2;
       this.field('plane',e.x,e.y,.58,30+l*5,power*.96,t,{
         x0:e.x,y0:e.y,dx:Math.cos(bend)*35,dy:Math.sin(bend)*35,seen:new Set([e.id])});
       this.hit(e,power*1.16,t);break;
     }
     case 'top':
       this.field('top',e.x,e.y,1.31+.15*l,44,power*.67,t,{vx:0,vy:0});
       this.hit(e,power*.73,t);break;
     case 'chime':
       this.field('chime',e.x,e.y,.56,93+l*8,power*.7,t,{e});
       this.hit(e,power,t);break;
     case 'stamp':
       if(!e.boss&&e.type!==11&&!e.posted){
         e.mail=45;e.postBack=174+48*l;this.emit('post',e.x,e.y,{k});
       }
       this.hit(e,power*(e.boss?1.47:1),t);break;
     case 'book':{
       const page=(p.shots-1)%3;
       this.emit('stars',e.x,e.y,{k,page});
       this.hit(e,page===2?power*(1+1.8*(1-e.hp/e.max)):power,t,page===0);break;
     }
     case 'yarn':
       this.field('yarn',e.x,e.y,2.63,52+l*8,power*.71,t,{seen:new Set([e.id]),angle:e.angle+Math.PI/2});
       this.hit(e,power,t);break;
     default:this.hit(e,power,t);
   }
 },
 toolField(a,dt,done){
   const {kind,t,power,radius:r}=a;
   const crowd=(ground=false)=>this.foes.filter(e=>e.hp>0&&near(e,a,r)&&(!ground||!this.flying(e)));
   if(kind==='kettle'&&a.pulse<=0){
     a.pulse+=.37;
     for(const e of crowd())this.hit(e,power*(e.shield>0?2.6:1),t);
   }
   if(kind==='honey'&&a.pulse<=0){
     a.pulse+=.21;
     for(const e of crowd(true)){
       e.sticky=.41;e.syrup=Math.min(.49+.065*t.l,e.syrup+.105);
     }
   }
   if(kind==='plane'){
     const u=cap(a.age/a.life,0,1),lift=Math.sin(Math.PI*u);
     a.x=lerp(a.x0,t.x,u)+a.dx*lift;a.y=lerp(a.y0,t.y,u)+a.dy*lift;
     a.angle=Math.atan2(t.y-a.y0+a.dy*Math.PI*Math.cos(Math.PI*u),t.x-a.x0+a.dx*Math.PI*Math.cos(Math.PI*u));
     for(const e of crowd())if(!a.seen.has(e.id)){a.seen.add(e.id);this.hit(e,power,t)}
   }
   if(kind==='top'){
     const target=closestPoint(this.foes.filter(e=>e.hp>0&&!this.flying(e)&&near(a,e,129)),a);
     const d=target?Math.max(28,Math.sqrt(dist2(target,a))):1;
     a.vx=lerp(a.vx,target?(target.x-a.x)*153/d:0,dt*10);
     a.vy=lerp(a.vy,target?(target.y-a.y)*153/d:0,dt*10);
     a.x+=a.vx*dt;a.y+=a.vy*dt;
     if(a.pulse<=0){
       a.pulse+=.34;
       for(const e of crowd(true))this.hit(e,power,t);
     }
   }
   if(kind==='chime'){
     if(a.e.hp>0){a.x=a.e.x;a.y=a.e.y}
     if(done){
       const others=crowd();
       this.emit('echo',a.x,a.y,{r,k:t.k});
       for(const e of others)this.hit(e,power*(1+Math.min(5,others.length-1)*.185),t);
     }
   }
   if(kind==='yarn'){
     for(const e of crowd(true)){
       if(a.seen.has(e.id)||Math.abs((e.x-a.x)*Math.sin(a.angle)-(e.y-a.y)*Math.cos(a.angle))>17)continue;
       a.seen.add(e.id);e.bind=Math.max(e.bind,e.boss?.13:.53+t.l*.08);
       this.hit(e,power,t);this.emit('yarn',e.x,e.y,{k:t.k});
       if(a.seen.size>=5+t.l)return true;
     }
   }
   return done;
 }
});
