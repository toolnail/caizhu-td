// Every second costume has its own combat decision. The host chooses
// recipients once and sends their positions with the existing aura event.
Object.assign(Battle.prototype,{
 pigCue(e,targets=[]){
   e.cue=1.18;
   this.emit('aura',e.x,e.y,{type:e.type,skin:e.skin,id:e.id,dir:e.face,
     points:targets.slice(0,5).map(a=>[num(a.x),num(a.y-19)])});
 },
 partingGift(e){
   if(e.skin===36){
     if(e.mini||e.mute)return;
     const friend=this.foes.filter(n=>n!==e&&n.hp>0&&n.hp<n.max&&near(n,e,141))
       .sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
     if(!friend)return;
     friend.hp=Math.min(friend.max,friend.hp+Math.min(.08*friend.max,.12*e.max));
     this.pigCue(e,[friend]);return;
   }
   const bun=e.skin===39;
   for(const d of [-65,-6]){
     const child=this.spawn(0,e.r,Math.max(0,e.d+d),.285,true,e.w,bun?36:0);
     if(bun&&!e.mute)child.hop=d===-6?.48:.35;
   }
   this.pigCue(e);
 },
 pigMove(e){
   const k=e.skin;
   if(k===37){
     const bend=this.way.paths[e.r].at(e.d+46);
     if(Math.cos(bend.angle-e.angle)<.86){
       e.boost=Math.max(.54,e.boost);e.pulse=2.6;this.pigCue(e);
     }
     return;
   }
   if(e.type===5){
     e.dash=k===41?.49:.57;e.pulse=3.55;
     if(k===41)e.hide=Math.max(e.hide,.42);
     this.pigCue(e);return;
   }
   if(e.type!==4&&e.type!==6&&e.type!==7)return;
   e.pulse=e.type===6?1.8:e.type===4?3:4.2;
   const friends=this.foes.filter(n=>n!==e&&n.hp>0&&near(n,e,156));
   if(!friends.length)return;
   if(k===40||k===43)friends.sort((a,b)=>a.hp/a.max-b.hp/b.max);
   const targets=[];
   let early=0;
   for(const n of friends){
     if(e.type===4){
       if(n.hp===n.max)continue;
       if(k===40)n.sauce=n.expose=0;
       n.hp=Math.min(n.max,n.hp+(k===40?Math.min(n.max*.23,e.max*.31):Math.min(n.max*.14,e.max*.21)));
       this.emit('heal',n.x,n.y);targets.push(n);
       if(k===40)break;
     }else if(e.type===6){
       if(n.mute)continue;
       n.boost=Math.max(n.boost,k===42?1.38:2.1);targets.push(n);
       if(k===42&&early<2&&n.pulse>0&&[4,5,7,9,10,11,12,13,15,19,20,21,22,23,25].includes(n.type)){
         n.pulse=Math.max(0,n.pulse-.5);early++;
       }
     }else{
       const shield=k===43?(friends.length===1?.32:.23):.20;
       n.shield=Math.max(n.shield,Math.min(shield*n.max,(shield-.02)*e.max));
       targets.push(n);
       if(k===43&&targets.length===2)break;
     }
   }
   if(targets.length)this.pigCue(e,targets);
 }
});
