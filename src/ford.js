// Authoritative cooperative battle. Both seats are allies on the west bank.
// Mobile figures belong to a lane. Projectile and spell circles can cross it.
const FORD_FX={drop:0,shot:1,hit:2,snow:3,fire:4,heal:5,shield:6,bond:7,flag:8,break:9,down:10,arc:11,alarm:12,crown:13,boom:14,invite:15,dragon:16,block:17,crash:18,react:19,gust:20,photo:21,gift:22,rush:23,launch:24,blast:25,ram:26,charge:27,cancel:28,shell:29,freed:30,island:31,pull:32,device:33,fall:34,call:35,rank:36,spark:37,bounce:38,finish:39,raid:40};
function fordPlayer(i,offer){
 return {look:i,offer,deck:[],stars:GROW.start,ranks:FORD_CARDS.map(()=>1),ready:false,nectar:FORD.initial,played:0,damage:0,healed:0,links:0,ping:0,lock:0,emote:0,asked:0,load:0,shots:0,siege:0};
}
function fordTower(k,x,y,max){
 return {id:k+1,x,y,k,lane:(k-1)%2,hp:max,max,cd:0,hit:0,owner:k<3?-1:2,tower:true};
}
function fordZones(g,k,lane){
 const card=FORD_CARDS[k],y=lane?FORD.divider:97,h=lane?620-y:FORD.divider-y;
 if(card.spell)return [[30,y,1380,h]];
 const zones=[[154,y,FORD.edge-154,h]];
 const landing=!!card.speed&&g.isle.openLane===lane&&g.isle.openLeft>0;
 if(!g.towers[3+lane].hp||landing){
   // Keep forward landings completely clear of both halves of the island,
   // even on the map where its centre is farthest to the east.
   const from=card.speed&&lane?PULL.y+PULL.ry+1:y;
   const to=card.speed&&!lane?PULL.y-PULL.ry-1:y+h;
   zones.push([824,from,(landing?SLING.front:FORD.far)-824,to-from]);
   if(!card.post&&!g.towers[3+lane].hp)zones.push([FORD.edge,FORD.lanes[lane]-49,824-FORD.edge,98]);
 }
 return zones;
}
function fordEnvelope(g,k,pt){
 // Match the same integer coordinates sent by mouse, touch and the wire.
 pt={x:num(pt.x),y:num(pt.y)};
 const lane=fordLane(pt.y);
 const ok=Number.isFinite(pt.x)&&Number.isFinite(pt.y)&&(!!midPlan(g,k,pt)||fordZones(g,k,lane)
   .some(([x,y,w,h])=>pt.x>=x&&pt.x<=x+w&&pt.y>=y&&pt.y<=y+h));
 return {lane,ok};
}
// A drag preview and the authoritative cast use identical target rules.
function fordIntent(g,who,k,point){
 const p=g.players[who],card=fordStats(p,k),x=num(point.x),y=num(point.y);
 const {lane,ok}=fordEnvelope(g,k,{x,y});
 const plan={x,y,lane,via:midPlan(g,k,{x,y}),targets:[],error:'',link:g.bonds[lane].owner===1-who&&g.bonds[lane].left>0};
 if(!ok)plan.error=card.spell?'请把法术放在战场内':'沿亮起的草地出兵，拆掉猪哨塔就能过河';
 else if(card.spell){
   const allies=card.spell==='tea';
   plan.targets=g.units.concat(g.towers).filter(t=>t.hp>0&&(t.owner!==2)===allies&&
     near(t,plan,card.range+g.radius(t))&&(allies?t.hp<t.max||card.top&&!t.tower&&t.shield<48:card.spell==='fire'||!t.tower));
   if(siegeArmor(g)<2&&g.keep.hp&&near(g.keep,plan,card.range+42)&&
       (card.spell==='fire'||card.spell==='ice'&&g.volley))plan.targets.push(g.keep);
   if(!plan.targets.length)plan.error=allies?'圈内没有受伤的宝宝或堡垒':'对准菜猪再施放';
 }else if(g.units.filter(u=>u.owner===who&&u.hp>0&&!u.ram).length+(card.count||1)>18)plan.error='场上宝宝已满';
 else if(card.post&&g.towers.concat(g.units).some(t=>t.hp>0&&(t.tower||t.post)&&near(t,plan,67)))plan.error='和其他建筑留一点距离';
 if(p.nectar+1e-6<card.cost)plan.error='还差 '+Math.ceil(card.cost-p.nectar)+' 点甘露';
 return plan;
}
class FordBattle{
 constructor(seed,theme=0,fx=()=>{}){
   this.ford=true;this.duo=true;this.seed=seed;this.theme=theme;this.fx=fx;
   this.players=fordOffers(seed).map((offer,i)=>fordPlayer(i,offer));this.time=0;this.wave=0;
   this.play='pick';this.prep=FORD.ready;this.kills=0;this.serial=6;this.units=[];
   this.towers=[fordTower(0,105,382,FORD.egg)];
   for(let i=0;i<4;i++)this.towers.push(fordTower(i+1,i<2?308:1194,FORD.lanes[i%2],i<2?FORD.post:FORD.camp));
   this.bonds=[0,1].map(()=>({owner:-1,left:0,rally:0}));
   this.schedule=fordWaves(seed);this.queue=this.schedule.waves.flatMap(w=>w.rows);this.pointer=0;
   this.boss=0;this.anger=0;this.elapsed=0;startFestival(this);startSiege(this);startIsland(this);
 }
 get stage(){return FORD.themes[this.theme][1]}
 get name(){return FORD.themes[this.theme][0]}
 get finished(){return this.play==='win'||this.play==='loss'}
 get combat(){return this.play==='wave'}
 get rapid(){return this.time>=FORD.rapid}
 get hp(){return this.towers[0].hp}
 get chief(){return this.units.find(u=>u.id===this.boss)}
 get finalLane(){return this.schedule.waves[FORD.waves-1].lane}
 get left(){return Math.max(0,this.wave*FORD.interval-this.time)}
 show(k,o,extra={}){this.fx({kind:'ford',k,x:o.x,y:o.y,...extra})}
 act(who,c){
   const p=this.players[who];
   if(!p||this.finished)return '本局已结束';
   if(c.op==='look'){
     if(!Number.isInteger(c.k)||!HERO[c.k])return '装扮不可用';
     p.look=c.k;return '';
   }
   if(c.op==='draft'||c.op==='ready'){
     if(this.play!=='pick')return '已进入战场';
     if(c.op==='ready'&&c.undo){p.ready=false;return ''}
     if(p.ready)return '先取消准备再调整卡组';
     const lock=c.op==='ready';
     if(!(lock?validFordDeck:validFordDraft)(c.cards,p.offer))return '请从自己的 15 张候选牌中选 10 张不同的牌';
     p.deck=c.cards.slice();p.ready=lock;
     if(this.players.every(a=>a.ready))this.play='ready';
     return '';
   }
   if(['scenery','spicy','react','withdraw','light'].includes(c.op))return festivalAct(this,who,c);
   if(this.play==='pick')return '先选好卡组再准备';
   if(c.op==='cannon')return siegeFire(this,who,c);
   if(c.op==='upgrade'){
     if(!Number.isInteger(c.k))return '请选择本局的一张牌';
     if(c.rank!==undefined&&p.ranks[c.k]!==c.rank)return '星级已更新';
     return fordUpgrade(this,who,c.k);
   }
   if(c.op==='aimEgg'||c.op==='pull')return islandPull(this,who,c);
   if(c.op==='target')return siegeCall(this,who,c.k);
   if(c.op==='ping'){
     if(![0,1].includes(c.lane))return '请选择上桥或下桥';
     if(p.ping>0)return '稍等一下再呼叫';
     for(const u of this.units)if(u.owner===who&&u.path===2)u.lane=c.lane;
     p.ping=2.5;this.show(FORD_FX.flag,{x:721,y:FORD.lanes[c.lane]},{owner:who,lane:c.lane});return '';
   }
   if(c.op!=='deploy')return '请从手牌中选择';
   const slot=c.slot,k=c.k;
   if(!Number.isInteger(slot)||slot<0||slot>=FORD.hand||!Number.isInteger(k)||p.deck[slot]!==k||!FORD_CARDS[k])return '这张牌已经轮换';
   const card=fordStats(p,k);
   if(p.lock>0)return '稍等一下再出牌';
   if(p.nectar+1e-6<card.cost)return '甘露不足';
   if(!Number.isFinite(c.x)||!Number.isFinite(c.y))return '请选择战场内的位置';
   const {x,y,lane,via,targets,error}=fordIntent(this,who,k,c);
   if(error)return error;
   if(card.spell){
     const allies=card.spell==='tea',range=card.range;
     this.show(allies?FORD_FX.heal:card.spell==='ice'?FORD_FX.snow:card.spell==='wind'?FORD_FX.gust:FORD_FX.fire,{x,y},{owner:who,r:range});
     for(const t of targets){
       if(allies){
         this.mend(t,t.tower?75:card.power,who);
         if(card.top&&!t.tower)t.shield=Math.max(t.shield,48);
       }
       else{
         if(t.keep&&card.spell==='ice'){siegeInterrupt(this);continue}
         if(card.spell==='ice')t.ice=Math.max(t.ice,t.king?.82:card.top?4.6:3.2);
         if(card.spell==='wind'){
           t.x=Math.min(1384,t.x+(t.king?24:card.top?211:143));t.slow=Math.max(t.slow,card.top?3:1.7);
         }
         this.hurt(t,card.power*(t.tower&&!card.top?.5:1),who,true,true);
       }
     }
   }else{
     const count=card.count||1;
     this.show(FORD_FX.drop,via||{x,y},{owner:who,kid:k});
     for(let i=0;i<count;i++){
       const offset=(i-(count-1)/2)*43,dy=cap(y+offset,FORD.lanes[lane]-108,FORD.lanes[lane]+106);
       const a=this.actor(k,who,lane,(via?.x??x)-(i%2)*29,via?via.y+offset*.65:dy,card);
       if(!via&&card.speed&&x>=824&&this.isle.openLane===lane&&this.isle.openLeft>0)a.air=1;
       if(via)a.path=2;
       if(card.shield){
         for(const u of this.units)if(u.owner!==2&&u.hp>0&&near(u,a,150))u.shield=Math.max(u.shield,card.shield);
         this.show(FORD_FX.shield,a,{r:150});
       }
     }
   }
   p.nectar=Math.max(0,p.nectar-card.cost);
   const b=this.bonds[lane];
   if(b.left>0&&b.owner===1-who){
     b.owner=-1;b.left=0;b.rally=4.5;
     for(const s of this.players)s.links++;
     if(p.links===1)starGrant(this);
     this.show(FORD_FX.bond,{x:715,y:FORD.lanes[lane]},{lane});
     festivalLink(this,lane);
   }else if(b.rally<=0){b.owner=who;b.left=FORD.link}
   p.played++;p.lock=.27;
   p.deck=fordQueue(p.deck,slot);
   this.clean();return '';
 }
 actor(k,owner,lane,x,y,stats,track=null){
   const pig=owner===2,id=++this.serial;
   const max=num(stats.hp*(pig&&k!==8?1.10+.078*(this.wave-1):1)*(pig?(this.spicy?1.545:1.19):1));
   const post=!!stats.post;
   const u={id,k,owner,lane,x,y,max,hp:max,cd:0,hit:0,age:0,march:0,wind:0,ice:0,slow:0,shield:0,boost:0,
     dir:pig?-1:1,track:track??cap(num((y-FORD.lanes[lane])/39),-1,1),
     post,king:pig&&k===8,shots:0,turn:0,ability:1.3,walk:0,marks:[0,0],runup:0,delivered:0,path:0,ram:0,air:0};
   if(stats.top&&!pig){
     if(stats.id==='bee')u.shield=26;
     if(stats.rush)u.runup=150;
   }
   this.units.push(u);return u;
 }
 spawn(skin,lane,track,x=1380,small=false){
   const spec=FORD_PIGS[skin],y=FORD.lanes[lane]+(track-1)*38;
   const a=this.actor(skin,2,lane,x,y,spec,track-1);
   if(small){a.hp=a.max=42;a.mini=true}
   if(a.king){this.boss=a.id;this.show(FORD_FX.crown,a,{lane})}
   return a;
 }
 mend(t,power,who){
   const heal=Math.max(0,Math.min(t.max-t.hp,num(power)));
   if(t.hp<=0||!heal)return;
   t.hp+=heal;if(who===0||who===1)this.players[who].healed+=heal;
   this.show(FORD_FX.heal,t,{r:30});
 }
 hurt(t,amount,who,ignore=false,marked=false){
   if(t.hp<=0||(who===2)===(t.owner===2))return;
   let n=Math.max(1,num(amount*(marked&&t.marks?.[who]>0?1.32:1)));
   if(t.tower&&this.wave===FORD.waves)n=num(n*1.45);
   if(t.keep){
     const armor=siegeArmor(this);
     if(armor===2)return;
     if(armor===1)n=Math.max(1,num(n*SIEGE.oneGuard));
   }
   if(t.shield>0){
     const blocked=Math.min(t.shield,n);
     t.shield-=blocked;n-=blocked;
   }
   if(!ignore&&!t.tower&&t.owner===2&&FORD_PIGS[t.k].trait==='armor')n=num(n*.64);
   if(t.owner!==2&&!t.tower&&this.bonds[t.lane].rally>0)n=num(n*.8);
   n=Math.min(t.hp,n);t.hp-=n;t.hit=.17;
   if(who===0||who===1){
     this.players[who].damage+=n;
     if(t.keep)this.players[who].siege+=n;
   }
   if(!t.hp){
     if(t.owner===2&&!t.tower){
       this.kills++;
       if(this.kills%GROW.step===0)starGrant(this);
     }
     if(t.keep){this.show(FORD_FX.fall,t);return}
     if(t.tower&&t.owner===2)siegeBreach(this,t,who);
     this.show(t.tower?FORD_FX.break:FORD_FX.down,t,{owner:t.owner,lane:t.lane});
   }
 }
 clean(){
   let dead=false;
   for(const u of this.units)if(u.hp<=0){
     dead=true;
     if(u.king){
       for(const p of this.players)p.load=0;
       this.show(FORD_FX.freed,u);
     }
     if(u.owner===2&&u.k===3&&this.units.length<100){
       for(const d of [-1,1])this.spawn(0,u.lane,1+d,cap(u.x+d*18,128,1372),true);
     }
   }
   if(dead)this.units=this.units.filter(u=>u.hp>0);
   if(this.pin&&!siegeTarget(this,this.pin.k))this.pin=null;
   if(!this.hp||!this.keep.hp){this.pin=null;this.play=this.hp?'win':'loss';this.volley=this.mark=null;this.shells=[]}
 }
 radius(a){return a.keep?68:a.ram?30:a.tower?37:a.king?30:a.post?21:a.mini?12:15}
 fire(a,t,k=0){
   this.show(k===1?FORD_FX.arc:FORD_FX.shot,a,{tx:t.x,ty:t.y,owner:a.owner,kid:a.tower?-1:a.k,style:k});
 }
 // Damage is resolved at release. Combat cues only paint the short flight.
 hitUnit(a,t,stats){
   const pig=a.owner===2,skill=stats.trait,owner=a.owner;
   let dmg=stats.power;
   if(pig)dmg*=a.mini?.48:(this.spicy?1.20:1.05)+.055*(this.wave-1);
   if(a.king&&this.anger)dmg*=1.4;
   if(t.tower&&stats.siege)dmg*=stats.siege;
   if(stats.expose&&t.owner===2&&!t.tower){
     t.marks[1-owner]=2.6;this.show(FORD_FX.photo,t,{owner});
   }
   const rush=stats.rush&&a.runup>=(stats.top?95:150);
   if(rush){
     a.runup=0;dmg*=1.62;
     this.show(FORD_FX.rush,t,{owner});
   }
   if(stats.punch&&a.shots%3===0){
     dmg*=2;if(!t.tower&&!t.king)t.x=Math.min(1388,t.x+42);
   }
   if((skill==='charge'||skill==='dash')&&a.shots===1)dmg*=1.65;
   if((stats.slow||skill==='snare')&&!t.tower)t.slow=Math.max(t.slow,t.king?.52:1.46);
   if(!pig&&stats.top)dmg=starStrike(this,a,t,stats,dmg);
   if(stats.range>100||stats.arc)this.fire(a,t,stats.arc?1:0);
   else this.show(FORD_FX.hit,t,{owner});
   const splash=rush?83:stats.splash||(a.king?92:skill==='stomp'?80:0);
   if(splash){
     this.show(FORD_FX.boom,t,{r:splash,owner});
     for(const z of this.units)if(z!==t&&(z.owner===2)!==pig&&z.hp>0&&near(t,z,splash)){
       this.hurt(z,dmg*.74,owner,false,!pig);
       if(rush&&!z.king)z.x=Math.min(1384,z.x+38);
     }
     if(rush&&!t.king&&!t.tower)t.x=Math.min(1384,t.x+67);
   }
   if(stats.arc){
     let z=t;
     const others=this.units.filter(v=>v.owner===2&&v.hp>0&&v!==t);
     for(let i=0;i<(stats.top?4:2);i++){
       others.sort((u,v)=>dist2(z,u)-dist2(z,v));
       const next=others.shift();if(!next||!near(z,next,stats.top?156:121))break;
       this.fire(z,next,1);this.hurt(next,dmg*.74,owner,true,true);z=next;
     }
   }
   this.hurt(t,dmg,owner,!!stats.pierce,!pig);
 }
 attackTower(a){
   if(!a.hp)return;
   a.hit=Math.max(0,a.hit-STEP);a.cd=Math.max(0,a.cd-STEP);
   if(a.cd)return;
   const pig=a.owner===2;
   if(pig&&(this.frost>0||this.isle.openLane===a.lane&&this.isle.openLeft>0))return;
   let t,best=(a.k===0?233:pig?247:228)**2;
   for(const u of this.units){
     if(u.hp<=0||pig===(u.owner===2)||a.k>0&&u.lane!==a.lane)continue;
     const d=dist2(u,a);if(d<=best){best=d;t=u}
   }
   if(!t)return;
   a.cd=pig?.75:.95;this.fire(a,t);this.hurt(t,pig?90:a.k===0?34:25,a.owner);
 }
 pigSkill(u,skill){
   if(u.ability>0||!['medic','shield','drum','king'].includes(skill))return;
   const mates=this.units.filter(t=>t.hp>0&&t.owner===2&&t.lane===u.lane&&near(u,t,170));
   if(skill==='king'){
     if(u.hp<=u.max*.5&&!this.anger){
       this.anger=1;
       this.show(FORD_FX.alarm,u,{lane:u.lane});
       for(let j=0;j<2;j++)this.spawn(j?4:2,u.lane,2*j,Math.min(1380,u.x+69));
     }
     return;
   }
   u.ability=skill==='drum'?5.6:4;
   for(const a of mates){
     if(skill==='medic')this.mend(a,39,2);
     if(skill==='shield')a.shield=Math.max(a.shield,38);
     if(skill==='drum')a.boost=2.7;
   }
   if(skill!=='medic')this.show(FORD_FX.shield,u,{r:135,owner:2});
 }
 tickUnit(u){
   if(u.hp<=0||!this.hp)return;
   u.age+=STEP;const pig=u.owner===2,stats=pig?FORD_PIGS[u.k]:u.ram?FORD_CARDS[u.k]:fordStats(this.players[u.owner],u.k);
   const lane=u.lane,line=FORD.lanes[lane],dir=pig?-1:1;
   u.walk=0;
   for(const key of ['hit','wind','ice','slow','boost','ability'])u[key]=Math.max(0,u[key]-STEP);
   if(pig)for(let i=0;i<2;i++)u.marks[i]=Math.max(0,u.marks[i]-STEP);
   if(u.ice>0||u.age<.29)return;
   if(stats.top&&stats.shield)guardPulse(this,u);
   if(stats.gift&&!u.delivered&&u.x>=FORD.river){
     if(stats.top){
       const p=this.players[u.owner];p.nectar=Math.min(10,p.nectar+1);
       this.lights=Math.min(LANTERN.need,this.lights+1);
     }
     u.delivered=1;
     const recipient=this.players[1-u.owner];
     recipient.nectar=Math.min(10,recipient.nectar+1);
     for(const v of this.units)if(v.owner!==2&&v.hp>0&&near(u,v,153))v.shield=Math.max(v.shield,26);
     this.show(FORD_FX.gift,u,{owner:1-u.owner});
   }
   if(u.post&&u.age>=(stats.id==='forge'?28:24)){u.hp=0;this.show(FORD_FX.down,u);return}
   if(pig)this.pigSkill(u,stats.trait);
   const pace=(u.slow>0?.57:1)*Math.max(u.boost>0?1.26:1,!pig&&this.bonds[lane].rally>0?1.35:1);
   if(u.ram){ramStep(this,u,pace);return}
   const waypoint=u.path?islandGoal(this,u):null;
   u.cd=Math.max(0,u.cd-STEP*pace);
   // A flank column must clear its route before it can fire at a fort.
   const ward=this.towers[lane+1],post=this.towers[lane+3];
   const fort=pig?(ward.hp?ward:this.towers[0]):post.hp?post:this.keep;
   let target=!waypoint&&fort.hp?fort:null,score=target?Math.hypot(u.x-fort.x,u.y-fort.y)-(fort.keep?67:34):Infinity,patient=null;
   for(const v of this.units){
     if(v.hp<=0||v===u||v.lane!==lane&&!(v.path&&u.path))continue;
     const d2=dist2(v,u);
     if(pig===(v.owner===2)){
       if(stats.heal&&d2<stats.range**2&&v.hp<v.max&&(!patient||v.hp/v.max<patient.hp/patient.max))patient=v;
       continue;
     }
     const d=Math.sqrt(d2)-this.radius(v);
     if(d<score&&(!waypoint||d<stats.range||v.path&&d<116)&&((v.x-u.x)*dir>=-87||d<stats.range)){score=d;target=v}
   }
   if(patient&&!u.cd){
     u.wind=.38;u.dir=patient.x<u.x?-1:1;u.cd=stats.delay;this.mend(patient,stats.heal,u.owner);this.fire(u,patient,2);
     if(stats.top)secondAid(this,u,patient,stats);
     return;
   }
   if(target&&score<=stats.range){
     u.dir=target.x<u.x?-1:1;
     if(!u.cd){
       u.shots++;u.wind=.36;u.cd=stats.delay;
       this.hitUnit(u,target,stats);
     }
     return;
   }
   if(u.post)return;
   // Approach the bridge in three offset files. Once a guard falls its lane
   // turns toward the central egg instead of crossing the opposite stream.
   const close=target&&score<Math.max(stats.range+82,147);
   const turn=!waypoint&&target&&(pig&&fort.k===0&&u.x<310||fort.keep&&u.x>1070);
   if(waypoint?.hold&&!close)return;
   let tx=close||turn?target.x:waypoint?waypoint.x:pig?65:1350;
   let ty=close||turn?target.y:waypoint?waypoint.y:line+u.track*(Math.abs(u.x-720)<151?33:45);
   if(!target&&!waypoint&&u.x>=tx-3)return;
   const distance=Math.hypot(tx-u.x,ty-u.y);
   if(distance<.5)return;
   const tailwind=!pig&&this.theme===0&&this.isle.active>0?1.38:1;
   let step=Math.min(distance,stats.speed*pace*tailwind*STEP);
   if(u.king&&u.age>32)step*=1.6;
   const dx=(tx-u.x)*step/distance,dy=(ty-u.y)*step/distance;
   u.x+=dx;u.y+=dy;u.walk=1;u.march+=step;
   if(stats.rush)u.runup=Math.min(150,u.runup+step);
   if(Math.abs(dx)>.02)u.dir=Math.sign(dx);
   if(!u.path&&Math.abs(u.x-720)<100)u.y=cap(u.y,line-48,line+48);
 }
 separate(){
   const list=this.units;
   for(let i=0;i<list.length;i++){
     const a=list[i];if(a.hp<=0)continue;
     for(let j=i+1;j<list.length;j++){
       const b=list[j];if(a.lane!==b.lane&&!(a.path&&b.path)||b.hp<=0||a.post&&b.post)continue;
       const dx=a.x-b.x;if(Math.abs(dx)>84)continue;
       const dy=a.y-b.y,d=Math.hypot(dx,dy);
       const allies=(a.owner===2)===(b.owner===2);
       const space=a.king||b.king?78:a.mini||b.mini?41:a.path&&b.path?53:allies?66:59;
       if(d>=space)continue;
       const t=(space-d)*.173,nx=d?dx/d:1,ny=d?dy/d:0;
       // A stationary ram cannot be nudged forward, and an escort in front
       // must not put the brakes on the faster two-seat push.
       if(!a.post&&!a.ram){a.x+=nx*t;a.y+=ny*t}
       if(!b.post&&!b.ram){b.x-=nx*t;b.y-=ny*t}
     }
     const y=FORD.lanes[a.lane],radius=Math.abs(a.x-720)<101?49:109;
     a.x=cap(a.x,55,1385);
     a.y=a.path||a.owner===2&&a.x<310?cap(a.y,140,609):cap(a.y,y-radius,y+radius);
   }
 }
 step(){
   if(this.finished||this.play==='pick')return;
   if(this.pin&&(this.pin.left-=STEP)<=0)this.pin=null;
   for(const p of this.players){
     p.ping=Math.max(0,p.ping-STEP);p.lock=Math.max(0,p.lock-STEP);
     p.emote=Math.max(0,p.emote-STEP);p.asked=Math.max(0,p.asked-STEP);
     p.nectar=Math.min(10,p.nectar+STEP*(this.rapid?2:1)/FORD.regen);
   }
   for(const b of this.bonds){
     b.left=Math.max(0,b.left-STEP);b.rally=Math.max(0,b.rally-STEP);
     if(!b.left)b.owner=-1;
   }
   if(this.prep>0){
     this.prep=Math.max(0,this.prep-STEP);if(this.prep>0)return;
     this.play='wave';
   }
   this.elapsed++;this.time=this.elapsed*STEP;
   const before=this.wave;
   this.wave=Math.min(FORD.waves,1+Math.floor(this.time/FORD.interval));
   if(before!==this.wave&&this.wave===FORD.waves)this.show(FORD_FX.finish,this.keep);
   while(this.pointer<this.queue.length&&this.queue[this.pointer].time<=this.time){
     const q=this.queue[this.pointer++];
     if(q.skin===8&&this.boss)continue;
     const u=this.spawn(q.skin,q.lane,q.track);if(q.mid)u.path=1;
   }
   islandStep(this);if(this.finished)return;
   siegeStep(this);
   if(!this.hp||!this.keep.hp){this.clean();return}
   festivalStep(this);
   for(const t of this.towers)this.attackTower(t);
   const active=this.units.length;
   for(let i=0;i<active&&this.keep.hp;i++)this.tickUnit(this.units[i]);
   this.clean();this.separate();
 }
}
