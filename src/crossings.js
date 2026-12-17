// Two crossings are part of the road, not structures on the planting grid.
// Placement is deterministic and consumes none of the map's scenery RNG.
const CROSSINGS=[
 ['风车','逆风吹退来敌','推开一整群，打断冲刺','#157d74'],
 ['落樱','花雨破甲','卸甲并使敌人多受 18% 伤害','#bb4e70'],
 ['冰晶','瞬间冻结','冻住桥上的整队敌人','#3786ba'],
 ['眠菇','孢子催眠','睡着后挨的第一击造成 2.6 倍伤害','#85519a'],
 ['麦穗','收割金币','额外收获金币，双人共享','#ae671f'],
 ['水车','水浪冲盾','冲走护盾、加速和隐身','#17749c'],
 ['熔岩','喷发重击','岩浆爆发，重创整群敌人','#bd4327'],
 ['翠竹','竹篱缠足','生出竹篱，困住并封住敌人的技能','#508230'],
 ['星灯','引雷追击','闪电从桥头传到远处，最多连击 6 个','#7646ac']
].map(([name,short,tip,ink],kind)=>({name:name+'桥',kind,short,tip,ink,color:ink,
 tag:['击退','破甲','冰冻','催眠','收金','冲盾','群攻','封技','连锁'][kind]}));
const OTHER_CROSSING=[4,5,0,8,7,1,2,3,3,7,8,6,1,0,2,4,5,6,7,8,4,7,0,1];
const BANK=1.45*TILE,BRIDGE_CD=13,BRIDGE_FAST=10,BRIDGE_SPARK=4;
function crossingPlan(m){
 if(m.crossings)return m.crossings;
 const paths=m.paths,flags=paths.map(p=>p.first);
 const candidates=(route)=>{
   const lane=paths[route],length=lane.join||lane.length,list=[];
   const seen=new Set();
   for(let d=107;d<length-104;d+=6){
     const pos=lane.at(d),p=gridAt(pos.x,pos.y);
     if(!p||seen.has(p.index)||!near(pos,p,4)||near(p,m.goal,132)||
       flags.some(f=>near(p,f,111))||(m.track&&(m.track.distance2(p.x,p.y)<105**2||m.archived?.track.distance2(p.x,p.y)<105**2)))continue;
     const a=lane.at(d-40),b=lane.at(d+40);
     if(Math.min(Math.abs(a.x-b.x),Math.abs(a.y-b.y))>2)continue;
     seen.add(p.index);
     const plotsNear=plots(m).filter(q=>near(q,p,BANK));
     if(plotsNear.length<2)continue;
     const edges=plotsNear.filter(onVerge).length;
     const score=Math.min(2,edges)*21+plotsNear.length*4-64*Math.abs(d/length-(m.track?.58:.44));
     list.push({...p,route,d,vertical:Math.abs(b.y-a.y)>50,score});
   }
   return list;
 };
 const left=candidates(0),right=paths.length===1?left:candidates(1);
 let pair,best=-Infinity;
 for(const a of left)for(const b of right){
   const dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y);
   if(near(a,b,238))continue;
   const cross=a.vertical?dx:dy,along=a.vertical?dy:dx;
   // Prefer perpendicular crossings of a continuous river, away from the cart.
   const v=a.score+b.score+(a.vertical===b.vertical?80:0)+Math.min(350,cross)*.26-along*.075;
   if(v>best){best=v;pair=[a,b]}
 }
 if(!pair)throw Error('缺少合适的过桥点 '+m.name);
 return m.crossings=pair.map((p,i)=>({...p,kind:i?OTHER_CROSSING[m.stage]:m.biome}));
}
function newCrossings(m){
 return crossingPlan(m).map(p=>({...p,cd:0,spark:0,tier:0}));
}
function bridgeTowers(game,b){
 return game.sites.filter(t=>!t.object&&near(t,b,BANK));
}
function linkBanks(game){
 for(const b of game.crossings){
   const towers=bridgeTowers(game,b);
   b.tier=towers.length?(towers.some(t=>game.duo?t.owner!==towers[0].owner:t.k!==towers[0].k)?2:1):0;
 }
 // In a split garden the partners can light one bridge each.
 if(game.zone&&game.crossings.every(b=>b.tier)){
   const [a,b]=game.crossings.map(q=>bridgeTowers(game,q));
   if(a.some(t=>b.some(u=>u.owner!==t.owner)))for(const bridge of game.crossings)bridge.tier=2;
 }
}
function bridgeTier(b){return b.spark>0?2:b.tier}
function bridgeRadius(b){return bridgeTier(b)>1?154:120}
function onBridge(bridge,pt){return near(bridge,pt,61)}

function bankState(game){return game.crossings.map(b=>[b.cd,b.spark])}
function restoreBanks(game,rows){
 if(!Array.isArray(rows)||rows.length!==2||!rows.every(r=>Array.isArray(r)&&r.length===2&&
    r.every(Number.isFinite)&&r[0]>=0&&r[0]<=BRIDGE_CD&&r[1]>=0&&r[1]<=BRIDGE_SPARK))
   throw Error('桥头机关状态不匹配');
 for(const [i,b] of game.crossings.entries())[b.cd,b.spark]=rows[i];
}
Object.assign(Battle.prototype,{
 // A station refreshes both bridges, including one temporarily left unattended.
 primeBanks(){
   for(const b of this.crossings){
     b.cd=0;b.spark=BRIDGE_SPARK;
     this.emit('prime',b.x,b.y,{k:b.kind});
   }
 },
 tickBanks(dt){
   for(const b of this.crossings){
     b.spark=Math.max(0,b.spark-dt);
     b.cd=Math.max(0,b.cd-dt);
     const tier=bridgeTier(b);
     if(!tier||b.cd||!this.foes.some(e=>e.hp>0&&!e.drop&&near(e,b,70)))continue;
     const strong=tier===2,r=bridgeRadius(b),k=b.kind;
     const group=this.foes.filter(e=>e.hp>0&&!e.drop&&near(e,b,r));
     b.cd=strong?BRIDGE_FAST:BRIDGE_CD;b.spark=0;
     this.emit('crossing',b.x,b.y,{k,r,strong});
     const factor=strong?1.38:1,damage=(13+2.8*this.wave)*factor;
     if(k===8){
       let start=b;
       const chain=[],limit=strong?6:4;
       while(chain.length<limit){
         const e=closestPoint(this.foes.filter(e=>e.hp>0&&!e.drop&&!chain.includes(e)&&near(e,start,chain.length?178:r)),start);
         if(!e)break;
         chain.push(e);start=e;
       }
       this.emit('fork',b.x,b.y,{points:chain.map(e=>[e.x,e.y-22])});
       for(const [i,e] of chain.entries())this.hit(e,damage*(1.62-.12*i),null,true,true);
       continue;
     }
     if(k===4)this.gain((strong?7:4)+Math.min(4,group.length),b,-1,true);
     for(const e of group){
       if(e.hp<=0)continue;
       const duration=factor*(e.boss?.4:1);
       if(k===0)this.repel(e,78*factor);
       if(k===1){e.sauce=Math.max(e.sauce,3.3*factor);e.expose=Math.max(e.expose,3.3*factor)}
       if(k===2)e.freeze=Math.max(e.freeze,1.55*duration);
       if(k===3)e.sleep=Math.max(e.sleep,2.45*duration);
       if(k===5){e.shield=e.boost=e.hide=0;e.cold=Math.max(e.cold,1.9*duration);e.slow=Math.max(e.slow,.38)}
       if(k===7){e.bind=Math.max(e.bind,1.3*duration);e.mute=Math.max(e.mute,2.65*duration)}
       this.hit(e,damage*(k===6?3.35:k===4?.75:1),null,true,true);
     }
   }
 }
});
