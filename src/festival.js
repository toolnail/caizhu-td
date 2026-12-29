// Shared team resource, independent of the personal card queue. Gameplay
// time, not wall time, runs the invitation, the lanterns and the pumpkins.
const LANTERN={
 need:4,reply:5.5,flight:1.48,lead:2.45,roll:5.45,night:4,
 regular:[33,84,132],spicy:[30,56,83,109,132],
 calls:['收到啦','谢谢你','好耶！','稳住呀']
};
function startFestival(g){
 g.spicy=false;g.lights=0;g.duets=0;g.stops=0;g.resolved=0;
 g.invite=null;g.dragon=null;
}
// A crossing is threatened for almost eight seconds. The destination
// follows its ward until it falls, then the projectile heads to the egg.
function festivalPath(g){
 const i=g.resolved,at=(g.spicy?LANTERN.spicy:LANTERN.regular)[i];
 if(at==null||g.time<at||g.finished)return null;
 const last=at===132;
 const lane=last?g.finalLane:g.schedule.waves[Math.floor(at/FORD.interval)].lane^(g.seed>>>(i+3)&1);
 const left=at+LANTERN.lead+LANTERN.roll-g.time;
 const speed=(1398-109)/LANTERN.roll,x=1398-speed*Math.max(0,g.time-at-LANTERN.lead);
 const tower=g.towers[lane+1].hp?g.towers[lane+1]:g.towers[0];
 const y=lerp(FORD.lanes[lane],382,cap((310-x)/200,0,1));
 return {lane,x,y,tower,left:left-(tower.x-109)/speed,lead:at+LANTERN.lead-g.time};
}
function festivalStop(g,lane){
 const a=festivalPath(g);
 if(!a||a.lane!==lane)return false;
 g.resolved++;g.stops++;
 for(const p of g.players)p.nectar=Math.min(10,p.nectar+1);
 g.show(FORD_FX.block,a,{lane});return true;
}
function festivalLink(g,lane){
 g.lights=Math.min(LANTERN.need,g.lights+1);
 festivalStop(g,lane);
}
function festivalAct(g,who,c){
 const p=g.players[who];
 if(c.op==='scenery'||c.op==='spicy'){
   if(who!==0||p.ready||g.play!=='pick')return '房主可在准备前选择场景和难度';
   if(c.op==='spicy'){
     if(typeof c.on!=='boolean')return '请选择难度';
     if(g.spicy!==c.on)g.players[1].ready=false;
     g.spicy=c.on;
   }else{
     if(!Number.isInteger(c.k)||!FORD.themes[c.k])return '场景不可用';
     g.theme=c.k;
   }
   // The other player should never start a harder match without opting in.
   return '';
 }
 if(g.play==='pick')return '先选卡组再出发';
 if(c.op==='react'){
   if(p.emote>0)return '稍等一下再打招呼';
   if(!Number.isInteger(c.k)||!LANTERN.calls[c.k])return '请选择表情';
   p.emote=2.4;g.show(FORD_FX.react,g.towers[who+1],{owner:who,style:c.k});return '';
 }
 if(c.op==='withdraw'){
   if(g.invite?.owner!==who)return '没有发起合灯';
   g.invite=null;return '';
 }
 if(c.op!=='light')return '请先选择手牌';
 if(g.play!=='wave'||g.lights!==LANTERN.need||g.dragon)return '同路接力，攒满四盏灯';
 if(![0,1].includes(c.lane))return '请选择上桥或下桥';
 const lane=c.lane;
 if(!g.invite){
   if(p.asked>0)return '稍等一下再邀请';
   g.invite={owner:who,lane,left:LANTERN.reply};
   p.asked=1.1;
   g.show(FORD_FX.invite,{x:720,y:FORD.lanes[lane]},{owner:who,lane});return '';
 }
 if(g.invite.owner===who)return '等队友选路';
 // One lane -> one powerful dragon. Different choices -> two smaller
 // dragons. Each target can be struck once by this moving wave.
 const mask=(1<<lane)|(1<<g.invite.lane);
 g.invite=null;g.lights=0;g.duets++;
 g.dragon={mask,age:0};
 g.show(FORD_FX.dragon,{x:120,y:FORD.lanes[lane]},{style:mask});
 return '';
}
function dragonX(d){return 82+1392*cap(d.age/LANTERN.flight,0,1)}
function festivalStep(g){
 if(g.invite&&(g.invite.left-=STEP)<=0)g.invite=null;
 const d=g.dragon;
 if(d){
   d.age+=STEP;
   const front=dragonX(d),wide=d.mask===3;
   for(const u of g.units){
     if(u.hp<=0||!(d.mask&(1<<u.lane))||u.x>front+16||u.lit===g.duets)continue;
     u.lit=g.duets;
     if(u.owner!==2){
       u.shield=Math.max(u.shield,wide?14:26);
       continue;
     }
     const power=(wide?82:148)*(u.king?1.55:1);
     const oldHp=u.hp;
     g.hurt(u,power,0,true);
     const share=Math.floor((oldHp-u.hp)/2);
     g.players[0].damage-=share;g.players[1].damage+=share;
     if(u.hp>0){
       u.slow=Math.max(u.slow,wide?.75:1.4);
       if(!u.king)u.x=Math.min(1384,u.x+(wide?21:48));
     }
     g.show(FORD_FX.hit,u,{owner:0});
   }
   if(d.age>LANTERN.flight+.19)g.dragon=null;
 }
 const a=festivalPath(g);
 if(!a)return;
 if(g.bonds[a.lane].rally>0||d&&d.mask&(1<<a.lane)){
   festivalStop(g,a.lane);
 }else if(a.left<=0){
   g.resolved++;g.hurt(a.tower,g.spicy?226:146,2);
   g.show(FORD_FX.crash,a.tower,{lane:a.lane});
 }
}
// Three collectible seals for each panorama. No advantages are attached.
function festivalTrophies(g){
 return (g.play==='win'?1:0)|(g.stops>=2?2:0)|(g.duets>=2?4:0);
}
