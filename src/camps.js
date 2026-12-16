const DIG_TIME=.95;
function canBurrow(g,a,z){
 return a.r===z.route&&a.hp>0&&!a.boss&&a.type!==11&&!g.flying(a)&&!a.usedTunnel&&
   !a.bind&&!a.freeze&&!a.sleep&&!a.daze&&!a.charge&&!a.bite&&a.d>=z.d-12&&a.d<=z.d+17;
}
function stopDig(g,s){
 const e=g.foes.find(a=>a.id===s.runner);
 if(e)e.digging=0;
 s.runner=s.dig=0;
}
// Each target can be broken only once. Co-op always splits the reward.
Object.assign(Battle.prototype,{
   section(x,y){
     const zone=this.land?.byCell[gridKey(x,y)];
     if(!(zone>=0))return null;
     return this.sites.find(s=>s.object&&s.zone===zone)||null;
   },
   freeLand(s,owner){
     if(!this.sites.includes(s))return;
     this.clearFocus(s);if(s.runner)stopDig(this,s);
     this.sites=this.sites.filter(a=>a!==s);s.hp=0;this.harvestHeart(s);
     const reward=FEATURES[s.feature].bounty+(this.hasKeeper(10)&&isObstacle(s)?12:0);
     if(this.cart&&isCamp(s))this.collectCharge(2);
     this.gain(reward,s,-1,true);
     this.emit('clear',s.x,s.y,{owner,zone:s.zone,feature:s.feature});
   },
   tickLand(dt){
     for(const s of [...this.sites])if(s.object){
       s.hit=Math.max(0,s.hit-dt);s.flash=Math.max(0,s.flash-dt);
       if(!this.combat||!isCamp(s)||this.wave<s.opens)continue;
       s.pulse=Math.max(0,s.pulse-dt);if(s.pulse>0)continue;
       const def=FEATURES[s.feature],z=this.land.parcels[s.zone];
       if(this.cart&&s.feature===10&&this.m.paths[z.route].opens>this.cart.stop)continue;
       let active=false;
       if(s.feature===6){
         // Announce only an actual shortcut. The traveler stays vulnerable
         // while digging. Breaking the lodge or controlling it cancels the jump.
         if(s.runner){
           const e=this.foes.find(a=>a.id===s.runner);
           if(!e||!canBurrow(this,e,z)){
             stopDig(this,s);s.pulse=def.period;continue;
           }
           s.dig=Math.max(0,s.dig-dt);e.digging=s.dig;
           if(s.dig>0)continue;
           const x=e.x,y=e.y;stopDig(this,s);
           this.moveTo(e,z.exit);e.usedTunnel=true;active=true;
           this.emit('tunnel',x,y,{tx:e.x,ty:e.y});
         }else{
           const e=this.foes.find(a=>canBurrow(this,a,z));
           if(e){s.runner=e.id;s.dig=e.digging=DIG_TIME}
         }
       }else if(s.feature===10){
         if(this.pointer<this.plan.events.length&&this.time>1){
           const v=this.spawn(9,z.route,z.d,.54,true);active=true;v.pulse=.85;
           this.emit('hatch',v.x,v.y);
         }
       }else if(s.feature===13){
         for(const t of this.sites)if(!t.object&&!t.protect&&near(t,s,def.radius)){
           t.jam=Math.max(t.jam,this.hasKeeper(9)?.43:.86);active=true;
         }
       }else if(s.feature!==12){
         let shields=0;
         for(const e of this.foes)if(e.hp>0&&near(s,e,def.radius)&&e.mute<=0){
           if(s.feature===7){e.boost=2.5;active=true}
           if(s.feature===8&&e.hp<e.max){
             e.hp=Math.min(e.max,e.hp+.13*e.max);e.thorn=0;this.emit('heal',e.x,e.y);active=true;
           }
           if(s.feature===9&&shields<3){e.shield=Math.max(e.shield,.20*e.max);active=true;shields++}
           if(s.feature===11){e.hide=2;active=true}
         }
       }
       if(active){
         s.pulse=def.period;s.flash=.4;
         if(def.radius)this.emit('camp',s.x,s.y,{r:def.radius,feature:s.feature});
       }else if(s.feature!==6&&s.feature!==12)s.pulse=.22;
     }
   },
   revive(e){
     if(e.boss||e.mini||e.type===3)return;
     const s=this.sites.find(s=>s.object&&s.feature===12&&this.wave>=s.opens&&s.pulse<=0&&near(s,e,FEATURES[12].radius));
     if(!s)return;
     s.pulse=8;s.flash=.42;
     const ghost=this.spawn(e.type,e.r,Math.max(0,e.d-50),.33,true,e.w,e.skin);
     ghost.usedTunnel=e.usedTunnel;
     this.emit('spirit',ghost.x,ghost.y);
   }
});
