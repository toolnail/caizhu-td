// Practice partner. It sees the same resources and obeys the same hand,
// placement and cost checks as a person, including the shared bridge calls.
class FordPartner{
 constructor(seat=1){this.seat=seat;this.call=-1;this.until=0;this.wait=0}
 signal(lane,g){this.call=lane;this.until=g.time+5}
 decide(g){
   const who=this.seat,p=g.players[who];
   if(g.finished||g.play==='pick'||p.lock>0||p.nectar<2)return null;
   const roll=festivalPath(g);
   const allies=g.units.filter(u=>u.owner!==2),pigs=g.units.filter(u=>u.owner===2);
   const pressure=[0,1].map(l=>{
     const ward=g.towers[l+1],camp=g.towers[l+3],b=g.bonds[l];
     let danger=(l===who?28:0)+(!ward.hp?78:0)+(camp.hp?30:0);
     if(g.isle.openLane===l&&g.isle.openLeft>0)danger+=310;
     if(allies.some(v=>v.ram&&v.lane===l&&!ramEscort(g,v)))danger+=330;
     if(this.call===l&&this.until>g.time)danger+=365;
     if(roll?.lane===l&&(!b.left||b.owner!==who))danger+=620;
     if(b.left>0&&b.owner!==who)danger+=115;
     for(const u of pigs)if(u.lane===l)danger+=(1.5-u.x/1350)*u.hp+u.king*800;
     for(const u of allies)if(u.lane===l&&!u.ram)danger-=u.hp*.63+(!u.post?45:3);
     return danger;
   });
   const lane=+(pressure[1]>pressure[0]);
   const threat=pigs.filter(t=>t.lane===lane).sort((a,b)=>a.x-b.x);
   const friends=allies.filter(u=>u.lane===lane);
   const front=friends.some(u=>!u.post&&u.hp>=160&&u.x>325);
   const drop=g.isle.openLane===lane&&g.isle.openLeft>0;
   const right=drop?SLING.front:g.towers[3+lane].hp?FORD.edge:FORD.far;
   const y=FORD.lanes[lane],x=threat[0]?.x??1410;
   if(p.nectar<4&&!drop&&!roll&&!threat.some(u=>u.x<620)&&!g.bonds[lane].left&&g.prep<1)return null;
   let best=0,order=null;
   for(let slot=0;slot<4;slot++){
     const k=p.deck[slot],card=fordStats(p,k);
     if(card.cost>p.nectar+.000001)continue;
     let score=34,cx=cap(x-150,204,right-16),cy=y+(slot%3-1)*36;
     if(card.spell){
       const targets=card.spell==='tea'?[...friends,g.towers[lane+1],g.towers[0]].filter(t=>t.hp>0&&t.hp<t.max):threat;
       let effect=0;
       for(const t of targets){
         let value=0;
         for(const v of targets)if(near(t,v,card.range+11)){
           if(card.spell==='tea')value+=Math.min(v.max-v.hp,v.tower?75:card.power);
           else if(card.spell==='ice')value+=v.ice?0:v.king?100:76;
           else value+=Math.min(v.hp,card.power);
         }
         if(value>effect){effect=value;cx=num(t.x);cy=num(t.y)}
       }
       score=effect/3-28;
       if(card.spell==='ice'&&!friends.length&&x>480)score=0;
       if(card.spell==='wind')score=x<495||threat.length>2?Math.min(78,threat.length*17+23):0;
       if(score<18)continue;
     }else if(card.post){
       if(friends.some(t=>t.post)||x>900)continue;
       cx=445;cy=y;score=41;
     }else if(card.heal){
       if(!friends.length)continue;
       score=front&&!friends.some(u=>u.k===k)?64:26;cx-=70;
     }else if(card.range<=90){
       score=front?34:card.hp>=300?70:40;
       cx=cap(x-56,190,right-12);
     }else{
       score=front?58:39;
       if(card.splash&&threat.length>=3)score+=24;
       if(card.pierce&&threat.some(v=>[2,8,11,14].includes(v.k)))score+=16;
     }
     if(!card.spell&&cx>FORD.edge&&cx<824)cx=cx<720?FORD.edge:824;
     if(card.speed&&drop&&x>805)cx=cap(cx,849,SLING.front);
     score+=(card.level-1)*7;
     if(score>best){best=score;order={op:'deploy',slot,k,x:cap(cx,166,1395),y:cap(cy,139,613)}}
   }
   if(order&&FORD_CARDS[order.k].speed&&(this.islandOrder>g.time||x>583&&g.isle.side!==0&&
       !allies.some(v=>v.path===2&&(v.owner===who||!g.isle.has))&&
       !allies.some(v=>v.ram&&v.lane===lane&&!ramEscort(g,v))&&
       (who===1||g.isle.side===2||g.isle.has===2))){
     this.islandOrder=0;
     order.x=ISLANDS[g.theme].x;order.y=PULL.y+(lane?33:-33);
   }
   return order;
 }
 // Returns the same tap that a human would make, including aiming at the
 // partner's last mark. It cannot fire through a sealed gate or pull twice.
 tactic(g){
   const who=this.seat,p=g.players[who],a=g.isle;
   if(!g.combat)return null;
   const pin=g.pin;
   if(pin&&pin.owner!==who&&!pin.ack&&pin.left<4.76){
     const t=siegeTarget(g,pin.k);
     if(t&&[0,1].includes(t.lane))this.signal(t.lane,g);
     if(pin.k===6)this.islandOrder=g.time+5;
     return {op:'target',k:pin.k};
   }
   if(a.side===0&&!a.cool&&!(a.has&2)&&a.lead!==who){
     if(a.lead>=0&&a.left<PULL.window-.82){
       const help=g.units.some(u=>u.owner===2&&u.hp&&u.lane===a.aim&&u.x<470)&&
         (g.hp<g.towers[0].max*.75||g.towers[1+a.aim].hp<290);
       return slingChoice(g,who,+help);
     }
     if(a.lead<0&&g.time>=(this.nextPull||0)&&(who===0||g.time>5)){
       this.nextPull=g.time+10;
       const urgent=g.units.find(u=>u.owner===2&&u.hp&&u.x<400);
       const lane=urgent?.lane??(g.towers[3].hp===g.towers[4].hp?who:+(g.towers[4].hp<g.towers[3].hp));
       return slingChoice(g,who,lane);
     }
   }
   if(!this.skipStudy&&p.stars>=GROW.cost[1]&&g.time>=(this.studyAt||0)){
     const options=p.deck.filter(k=>upgradeCost(p,k)>0);
     const weight=k=>{
       const c=fordStats(p,k);
       return (c.level-1)*46+(c.speed?16:0)+(c.hp>300?18:0)+
         g.units.filter(v=>v.owner===who&&v.k===k&&!v.ram).length*13+
         (p.deck.indexOf(k)<FORD.hand?14:0)+(c.siege?9:0);
     };
     const k=options.sort((a,b)=>weight(b)-weight(a))[0];
     if(k!=null&&upgradeCost(p,k)<=p.stars){
       this.studyAt=g.time+1.8;
       return {op:'upgrade',k};
     }
   }
   if(p.load||g.time<3.5)return null;
   const cannon=t=>({op:'cannon',x:num(t.x),y:num(t.y)});
   if(g.mark&&g.mark.owner!==who){
     if(g.mark.left>SIEGE.reply-.93)return null;
     if(!siegeAim(g,who,g.mark).error)return cannon(g.mark);
   }
   if(g.volley&&g.volley.left<SIEGE.charge-.7)return cannon(g.keep);
   const enemy=g.units.filter(t=>t.owner===2&&t.hp&&t.x<575).sort((a,b)=>a.x-b.x)[0];
   if(enemy&&(enemy.x<360||enemy.king))return cannon(enemy);
   if(g.time<(who?6.6:4.2))return null;
   if(pin&&pin.owner!==who&&[3,4,5].includes(pin.k)){
     const t=siegeTarget(g,pin.k);if(t&&!siegeAim(g,who,t).error)return cannon(t);
   }
   const posts=g.towers.slice(3).filter(t=>t.hp);
   const building=posts.sort((a,b)=>a.hp-b.hp)[0];
   const target=building&&g.keep.hp>=600?building:g.keep;
   return cannon(target);
 }
 lights(g){
   if(g.lights!==LANTERN.need||g.play!=='wave'||g.dragon)return;
   if(g.invite){
     if(g.invite.owner!==this.seat&&g.invite.left<LANTERN.reply-.75)
       g.act(this.seat,{op:'light',lane:g.invite.lane});
     return;
   }
   if(g.time<(this.nextLight||0))return;
   const weights=[0,0];
   for(const u of g.units)if(u.owner===2)weights[u.lane]+=u.king?6:u.x<460?2.2:u.x<890?1.15:.63;
   const roll=festivalPath(g);
   if(roll&&roll.left<4)weights[roll.lane]+=3;
   if(Math.max(...weights)>4.5){
     g.act(this.seat,{op:'light',lane:+(weights[1]>weights[0])});
     this.nextLight=g.time+17;
   }
 }
 step(g){
   this.lights(g);
   this.check=(this.check||0)-STEP;
   if(this.check<=0){
     this.check=.35;
     const tactic=this.tactic(g);if(tactic)g.act(this.seat,tactic);
   }
   if(this.wait>0){this.wait-=STEP;return}
   const cmd=this.decide(g);
   if(!cmd){this.wait=.38;return}
   const err=g.act(this.seat,cmd);
   this.wait=err?.5:1.6;
 }
}
