// Baby outfits have two independent jobs. As a keeper a costume grants
// a team talent. As a visitor the very same costume has a counterable move.
// The room host alone applies either effect. Never infer a move from its art.
Object.assign(Battle.prototype,{
 hasKeeper(id){
   return this.duo?this.players?.some(p=>(p.keeper??p.look)===id):this.hero===id;
 },
 teamCoins(sum,pt){
   const amount=this.duo?sum/2:sum;
   for(const p of this.players)p.gold+=amount;
   this.emit('gold',pt.x,pt.y,{amount,owner:-1});
 },
 keeperShot(e){
   if(this.hasKeeper(18)&&!e.threaded){
     e.threaded=true;e.slow=Math.max(e.slow,.24);e.cold=Math.max(e.cold,.8);
   }
   if(this.hasKeeper(31)){
     e.pearls=(e.pearls||0)+1;
     if(e.pearls===4){e.pearls=0;e.expose=Math.max(e.expose,1.2)}
   }
 },
 keeperKill(e){
   if(this.hasKeeper(19))for(const t of this.sites){
     if(!t.object&&near(t,e,2*TILE))t.cool=Math.max(0,t.cool-.18);
   }
   if(this.hasKeeper(22)&&this.kills%6===0){
     const buddy=closestPoint(this.foes.filter(n=>n.hp>0&&near(n,e,220)),e);
     if(buddy)this.launch(e,buddy,25+6*this.wave,null);
   }
   if(this.hasKeeper(30)&&this.kills%10===0){
     for(const p of this.players)p.cd=p.cd.map(cd=>Math.max(0,cd-1.5));
   }
   if(this.hasKeeper(35)&&e.boss)this.teamCoins(60,e);
 },
 // Reconstruct the basket from real, harvested obstacles. This also works
 // after loading an older solo save without a separate quest counter.
 harvestHeart(s){
   if(!this.hasKeeper(33)||!isObstacle(s))return;
   const cleared=this.land.parcels.filter(z=>isObstacle({object:true,feature:z.feature})).length-
     this.sites.filter(isObstacle).length;
   if(cleared>0&&cleared%4===0)this.heart(s);
 },
 babyCue(e,target=e){
   if(e.cue>0)return;
   e.cue=1.18;
   this.emit('talent',e.x,e.y,{id:e.id,skin:e.skin,tx:target.x,ty:target.y});
 },
 babyHit(e,attacker,secondary){
   if(e.mute>0||e.sleep>0||e.freeze>0||e.daze>0)return;
   if(e.skin===31&&attacker&&!secondary){
     e.score=(e.score||0)+1;
     if(e.score===3){
       e.score=0;e.shield=Math.max(e.shield,e.max*.1);this.babyCue(e);
     }
   }else if(e.skin===47&&e.pulse<=0){
     e.pulse=3.8;e.hide=1.34;e.dash=.34;this.babyCue(e);
   }
 },
 feedBasket(e){
   if(e.skin!==34||e.mute>0)return;
   const friends=this.foes.filter(n=>n.hp>0&&n.hp<n.max&&near(e,n,158))
     .sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,2);
   for(const n of friends){
     if(mend(n,Math.min(.16*e.max,.12*n.max)))this.emit('heal',n.x,n.y);
   }
   if(friends.length)this.babyCue(e,friends[0]);
 },
 duckBubble(e){
   if(e.skin!==45||e.mute>0)return;
   const n=closestPoint(this.foes.filter(n=>n!==e&&n.hp>0&&near(n,e,169)),e);
   if(n)n.shield=Math.max(n.shield,Math.min(.14*e.max,.16*n.max));
   this.babyCue(e,n||e);
 },
 // A strawberry heals in three small bites. Do not let several sweets
 // stack on a single boss or revive a visitor who has already left.
 sweetTick(e,dt){
   if(!e.berries||e.hp<=0)return;
   e.berryWait-=dt;
   if(e.berryWait<=0){
     if(mend(e,e.berryPower))this.emit('heal',e.x,e.y);
     e.berryWait=.55;e.berries--;
   }
 },

 // A flight follows the road. Only the gift travels across a gap.
 flightGift(e){
   const kite=e.skin===12;
   const party=this.foes.filter(n=>n!==e&&n.hp>0&&near(n,e,196)&&
     (kite?n.r===e.r&&n.d<e.d:n.left<e.left));
   const n=closestPoint(party,e);
   if(n){
     if(kite)n.windwall=1.65;
     else{n.sauce=n.photo=n.thorn=0;n.expose=0}
   }
   this.babyCue(e,n||e);
 },
 deflect(e,friendly){
   // Only a real incoming projectile can be swept. Beams and ground
   // effects are unaffected, as are strikes aimed at scenery.
   const i=this.missiles.findIndex(p=>p.age>=0&&p.t&&!p.e.object&&p.e.hp>0&&
     (friendly?p.e!==e&&near(e,p.e,133):p.e===e));
   if(i<0){if(!friendly)this.babyCue(e);return false}
   const [bolt]=this.missiles.splice(i,1);
   this.babyCue(e,bolt);return true;
 },
 frogLanding(e){
   e.splashReady=false;
   if(e.mute||e.freeze||e.land)return;
   for(const t of this.sites){
     if(t.object||t.protect||!t.wind||!near(t,e,121))continue;
     t.wind=0;t.cool=Math.max(t.cool,this.hasKeeper(9)?.09:.18);
   }
   this.emit('drops',e.x,e.y,{r:86,k:TYPES.water});
 },
 // These moves replace the inherited role timer. Pig outfits and the
 // original parade still run their own dedicated rules in enemySkill().
 outfitMove(e,dt){
   if(e.pulse>0){e.pulse=Math.max(0,e.pulse-dt);if(e.pulse>0)return}
   const allies=r=>this.foes.filter(n=>n!==e&&n.hp>0&&near(n,e,r));
   const towers=r=>this.sites.filter(s=>!s.object&&!s.protect&&near(e,s,r));
   const weakest=(r,fn)=>allies(r).filter(fn).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
   switch(e.skin){
    case 27:{
     const n=closestPoint(allies(200).filter(n=>n.r===e.r&&n.d<e.d&&!n.boss&&!n.mute&&!n.dash&&!n.bite),e);
     if(!n){e.pulse=.35;return}
     n.dash=.36;n.pulse=Math.max(0,n.pulse-1);e.pulse=3.6;this.babyCue(e,n);return;
    }
    case 28:
     if(!e.summon&&e.hp<=.6*e.max){
       e.summon=true;e.shield=Math.max(e.shield,.14*e.max);
       if(!e.land)e.hop=.27;
       this.babyCue(e);
     }
     return;
    case 29:{
     if(e.summon||e.hp>.5*e.max)return;
     const n=allies(168).sort((a,b)=>a.left-b.left)[0];
     if(!n){e.pulse=.24;return}
     e.summon=true;n.boost=Math.max(n.boost,1.12);
     n.shield=Math.max(n.shield,Math.min(.14*e.max,.16*n.max));this.babyCue(e,n);return;
    }
    case 30:{
     const n=closestPoint(allies(162).filter(n=>n.bind||n.cold||n.sticky),e)||closestPoint(allies(162),e);
     if(!n){e.pulse=.32;return}
     if(!n.bind&&!n.cold&&!n.sticky)n.petal=2;
     n.bind=n.cold=n.sticky=n.slow=n.syrup=0;e.pulse=3.4;
     this.emit('petals',n.x,n.y,{r:54});this.babyCue(e,n);return;
    }
    case 32:
     if(!e.summon&&e.hp<=.7*e.max){
       e.summon=true;e.sauce=e.expose=0;if(mend(e,.15*e.max))this.emit('heal',e.x,e.y);
       this.babyCue(e);
     }
     return;
    case 33:
     if(!e.summon&&this.sites.some(t=>!t.object&&near(t,e,138))){
       e.summon=true;e.hide=1.14;e.boost=1.42;this.babyCue(e);
     }
     return;
    case 35:{
     const spot=this.way.paths[e.r].at(e.d+48);
     const f=closestPoint(this.fields.filter(f=>['mine','honey','hoop'].includes(f.kind)&&near(spot,f,96)),spot);
     if(!f){e.pulse=this.deflect(e,true)?4.1:.22;return}
     this.fields.splice(this.fields.indexOf(f),1);e.pulse=4.1;
     this.babyCue(e,f);return;
    }
    case 46:{
     const n=weakest(166,n=>n.hp<n.max&&!n.berries);
     if(!n){e.pulse=.32;return}
     n.berries=3;n.berryWait=0;n.berryPower=Math.min(.098*e.max,.10*n.max);
     e.pulse=3.2;this.babyCue(e,n);return;
    }
    case 48:{
     if(e.land>0)return;
     const targets=towers(149).sort((a,b)=>dist2(e,a)-dist2(e,b)).slice(0,2);
     if(!targets.length){e.pulse=.42;return}
     for(const s of targets)s.rime=Math.max(s.rime||0,this.hasKeeper(9)?.49:.98);
     e.pulse=3.54;this.babyCue(e,targets[0]);return;
    }
    case 49:{
     const targets=towers(159);
     if(!targets.length){e.pulse=.38;return}
     for(const s of targets)s.moon=Math.max(s.moon||0,this.hasKeeper(9)?1.1:2.2);
     e.pulse=4.52;this.babyCue(e);return;
    }
    case 50:
     if(e.land>0){e.rebound=false;return}
     e.hop=.29;
     if(e.rebound){e.pulse=2.54;e.rebound=false;e.mark=e.thorn=0}
     else{e.pulse=.46;e.rebound=true;this.babyCue(e)}
     return;
    case 51:{
     const cover=this.sites.some(s=>isObstacle(s)&&near(s,e,130));
     const shrub=this.sites.find(s=>isObstacle(s)&&s.hp>0&&s.hp<s.max&&near(s,e,130));
     if(shrub&&!e.patched){
       shrub.hp=Math.min(shrub.max,shrub.hp+.10*shrub.max);e.patched=true;this.babyCue(e,shrub);
     }else if(cover&&e.armor<.4)this.babyCue(e);
     e.armor=cover?.42:.18;e.pulse=.25;return;
    }
    case 52:
     if(!e.summon&&e.hp<=.6*e.max){
       e.summon=true;e.dash=.84;e.armor=.57;this.babyCue(e);
     }
     return;
    case 53:{
     const n=weakest(163,n=>!n.parasol);
     if(!n){e.pulse=.34;return}
     e.pulse=3.25;n.parasol=2.2;this.babyCue(e,n);return;
    }
   }
 }
});
