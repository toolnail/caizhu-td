// The host simulates the delivery track, station rewards and defensive pulse.
const BELL_CD=12,ESCORT_RANGE=185,GUARD_CD=10;
// Five small hauls, then a protected dash into the next stop. Awarding
// distance in sections keeps the wheels moving without jitter per hit.
function haulDistance(track,a){
 if(a.stop>=CHECKPOINTS)return track.length;
 const base=a.needs[a.stop],cost=a.needs[a.stop+1]-base;
 const steps=cap(Math.floor((a.fuel-base)*6/cost),0,5);
 return track.length*(a.stop+.105*steps)/CHECKPOINTS;
}
function driver(){return {bell:0,saves:0}}
function newCart(stage,duo,seed,archived=false){
 return {stop:0,d:0,fuel:0,needs:milestones(stage,duo,seed,archived),moving:false,rolling:false,shield:0,
   guard:false,halt:false,sweeps:0,ward:0};
}
function lampDistance(e){return e.boss?64:e.mini?39:51}
function escorts(g){return g.sites.filter(t=>!t.object&&near(t,g.goal,ESCORT_RANGE))}
function escortPair(g,towers){
 if(!towers.length)return false;
 if(g.zone&&g.crossings.every(b=>b.tier===2))return true;
 return towers.some(t=>g.duo?t.owner!==towers[0].owner:t.k!==towers[0].k);
}
Object.assign(Battle.prototype,{
 guardRoad(dt){
   const a=this.cart;
   a.ward=Math.max(0,a.ward-dt);
   if(a.ward||!this.foes.some(e=>e.hp>0&&!e.drop&&near(e,this.goal,135)))return;
   const towers=escorts(this);
   if(!escortPair(this,towers))return;
   a.sweeps++;a.ward=GUARD_CD;
   this.emit('sweep',this.goal.x,this.goal.y,{r:ESCORT_RANGE});
   for(const e of this.foes.slice())if(e.hp>0&&!e.drop&&near(e,this.goal,ESCORT_RANGE)){
     this.repel(e,95);
     this.hit(e,24+this.wave*3.7,null,true,true);
   }
 },
 nextDistance(e){
   const r=this.way.paths[e.r];return (this.cart?r.stopAt(this.cart.d):r.length)-e.d;
 },
 collectCharge(n){
   const cart=this.cart;
   if(!cart||!this.combat||!n)return;
   cart.fuel=Math.min(cart.needs[CHECKPOINTS],cart.fuel+n);
 },
 resolveGuard(e){
   if(this.cart&&e.boss&&e.w===this.m.waves)this.cart.guard=true;
 },
 beginTrip(){
   const a=this.cart;
   if(a.moving||a.stop>=CHECKPOINTS||a.fuel<a.needs[a.stop+1]||
       (a.stop===CHECKPOINTS-1&&!a.guard))return;
   a.moving=true;
   this.roadParty();
   this.emit('depart',this.goal.x,this.goal.y,{stop:a.stop+1});
 },
 // A visible parachute precedes every intercept. These reinforcements
 // never count toward the route or replace regular spawns.
 roadParty(){
   const i=this.cart.stop,count=this.duo?3+(i>=2?1:0):2+(i>1?1:0)+(this.m.grade>1&&i>0?1:0);
   const set=[[0,28,1],[2,18,10,36],[13,6,20,38,22],[11,26,2,23,40]][i];
   for(let j=0;j<count;j++){
     const pick=set[j%set.length];
     const skin=this.duo&&CAST[pick].special?this.visitors[(j+i)%2]:pick;
     const type=CAST[skin].role,side=(j+1)%2;
     const index=availableRoad(this.m,(j>=2&&this.way.paths.length>side+2?2:0)+side,i);
     const path=this.way.paths[index],stop=path.stopAt(this.cart.d);
     const preferred=stop-(side?460:412)-Math.floor(j/2)*126;
     const air=this.reinforce(type,index,preferred,.85+.065*i,false,this.wave,skin);
     air.drop=1.3+(this.duo?.52:.25)*j;air.raider=true;
   }
 },
 park(){
   const a=this.cart;
   a.stop++;a.moving=a.rolling=false;a.halt=false;
   this.emit('arrive',this.goal.x,this.goal.y,{stop:a.stop});
   if(a.stop>=CHECKPOINTS){
     this.play='win';this.emit('end',this.goal.x,this.goal.y,{win:true});return;
   }
   if(a.stop===1||a.stop===3){
     a.shield=1;this.emit('guard',this.goal.x,this.goal.y,{gain:true});
   }
   this.primeBanks();
   for(const bed of this.land.bridges)if(bed.stop===a.stop)this.emit('deck',bed.x,bed.y);
 },
 tickCart(dt){
   const a=this.cart;
   this.guardRoad(dt);
   for(const p of this.players){
     p.bell=Math.max(0,p.bell-dt);
   }
   // Block only on actual contact. Freezing a thief buys time, but does
   // not let the egg phase through them and leave them behind.
   a.halt=this.foes.some(e=>e.hp>0&&e.left<=lampDistance(e)+.01);
   this.beginTrip();
   const track=this.way.track,span=track.length/CHECKPOINTS;
   const start=span*a.stop,end=a.moving?span*(a.stop+1):haulDistance(track,a);
   a.rolling=end>a.d+.00001;
   if(a.halt||!a.rolling)return;
   const f=cap((a.d-start)/span,0,1);
   const speed=a.moving?(.65+.54*Math.sin(Math.PI*f))*span/(a.stop===3?9.6:8.3):
     Math.min(.115*span,6+(end-a.d)*1.6);
   let delta=Math.min(end-a.d,speed*dt);
   for(const e of this.foes)if(e.hp>0&&this.way.paths[e.r].reverse)delta=Math.min(delta,Math.max(0,e.left-lampDistance(e)));
   a.d+=delta;this.goal=track.at(a.d);
   for(const e of this.foes)if(e.hp>0)e.left=this.nextDistance(e);
   if(a.d>=end-.00001){
     a.d=end;a.rolling=false;
     if(a.moving)this.park();
   }
 },
 nibble(e,dt){
   if(e.left>lampDistance(e)+.01||e.daze>0){e.bite=0;return false}
   if(!e.bite)this.emit('danger',e.x,e.y,{id:e.id});
   e.bite+=dt/(e.boss?2.25:e.mini?1.45:1.78);
   if(e.bite>=1)this.loseLife(e);
   return true;
 },
 loseLife(e){
   e.hp=0;let hurt=PIGS[e.type].hurt;
   if(this.hasKeeper(27))hurt=Math.min(hurt,2);
   this.resolveGuard(e);
   if(this.cart?.shield){
     this.cart.shield=0;hurt--;this.emit('guard',this.goal.x,this.goal.y);
   }
   if(hurt&&this.hasKeeper(8)&&!this.prevented){this.prevented=true;hurt--;this.emit('heart',e.x,e.y)}
   this.hp=Math.max(0,this.hp-hurt);if(hurt){this.lostHeart=true;this.lifeHit=.64}
   this.clearFocus(e);this.emit('leak',e.x,e.y,{hurt});
   if(!this.hp){this.play='loss';this.emit('end',0,0,{win:false})}
 },
 repel(e,back){
   // Preserve the actual route, including a transition back onto a feeder.
   e.bite=e.dash=e.glide=e.hop=e.charge=0;
   const old=e.d;e.freeze=Math.max(e.freeze,e.boss?.23:.52);
   this.moveTo(e,old-back*(e.boss?.36:e.type===11?.53:1));
   if(e.thorn>0)this.hit(e,(old-e.d)*e.cut,e.briar,true,true);
 },
 ringBell(owner){
   const p=this.players[owner];
   if(!this.combat)return '等抢蛋队靠近再摇铃';
   if(p.bell>0)return '铃铛还需 '+Math.ceil(p.bell)+' 秒';
   const nearby=this.foes.filter(e=>e.hp>0&&e.left<173);
   if(!nearby.length)return '快被咬时，点蛋车摇铃击退';
   p.bell=BELL_CD;p.saves+=nearby.filter(e=>e.bite>0).length;
   this.emit('bell',this.goal.x,this.goal.y,{owner,r:172});
   for(const e of nearby)this.repel(e,155);
   return '';
 },
});
