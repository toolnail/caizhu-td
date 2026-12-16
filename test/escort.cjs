'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {Battle,Room,EXPRESS,STAGES,TOWERS,CAST,PIGS,STEP,gridAt,gridKey,plots,dist2,newSite,
      viewFrame,validFrame,unpackFrame,groundError,isCamp}=require('./common.cjs');
const {convoy}=require('./caravan-sim.cjs');
const clone=a=>JSON.parse(JSON.stringify(a));
const play=(n=10,duo=true,seed=19,fx=()=>{})=>new Battle(n,1,0,fx,duo,seed,true);
const nearEq=(a,b,eps=.001)=>assert.ok(Math.abs(a-b)<eps,String(a)+' != '+b);
const ticks=(g,n)=>{for(let i=0;i<n&&!g.finished;i++)g.step()};
test('all 24 express layouts cover the 15 by 9 board, with three station sites and two chase directions',()=>{
 assert.equal(EXPRESS.length,STAGES.length);
 for(const m of EXPRESS){
   const msg=m.name;
   assert.equal(m.stops.length,5);
   assert.equal(m.paths[0].reverse,false);assert.equal(m.paths[1].reverse,true);
   for(const r of m.paths){
     assert.ok(r.join>180);
     // The samples on rounded corners are shorter than 12 px. Long
     // straight portions must stay horizontal or vertical across a plot.
     for(let i=1;i<r.pts.length;i++){
       const a=r.pts[i-1],b=r.pts[i];
       if(b.d-a.d>12)assert.ok(a.x===b.x||a.y===b.y,msg+' cuts diagonally across plots');
     }
     for(let i=0;i<=160;i++){
       const d=m.track.length*i/160;
       const loc=m.track.at(d);
       nearEq(dist2(loc,r.at(r.stopAt(d))),0);
       assert.ok(groundError(m,loc.x,loc.y));
     }
     for(let d=0;d<r.length;d+=11){
       const p=r.at(d),q=r.at(d+11);
       assert.ok(Number.isFinite(p.angle)&&Number.isFinite(p.x+p.y));
       assert.ok(dist2(p,q)<=121.001,msg);
       assert.ok(r.distance2(p.x,p.y)<.0001);
       assert.ok(gridAt(p.x,p.y));
     }
   }
   for(const duo of [true,false])for(let i=0;i<16;i++){
     const g=play(m.stage,duo,i*61779);
     const {pads,bridges,parcels}=g.land;
     assert.equal(bridges.length,3,msg);
     const cells=[...pads,...bridges].map(p=>gridKey(p.x,p.y)).concat(parcels.flatMap(z=>z.cells));
     assert.deepEqual(new Set(cells),new Set(plots(m).map(p=>p.index)),msg);
     assert.equal(cells.length,new Set(cells).size);
     assert.ok(pads.length>=6,msg);
     for(const b of bridges){
       assert.equal(g.placeError(b.x,b.y),'',msg);
       assert.equal(g.section(b.x,b.y),null);
       g.cart.stop=b.stop;assert.equal(g.placeError(b.x,b.y),'',msg);
     }
     for(const camp of parcels.filter(z=>z.feature===6))assert.ok(camp.exit<m.paths[camp.route].join,msg);
     for(const t of g.sites.slice(0,2))assert.ok(g.sites.some(s=>s.object&&g.canReach(t,s)),msg);
   }
 }
});
test('fresh plates, command ownership, spending and free reposition preserve upgrades and cooldown',()=>{
 const g=play(8),p=g.players[0],s=g.sites[0],mate=g.sites[1];
 const q=TOWERS[s.k],to=g.land.pads[2];
 assert.equal(g.canUpgrade(s,1),false);
 assert.equal(g.canUpgrade(mate,0),false);
 p.gold=q.cost[1]-1;assert.equal(g.canUpgrade(s,0),false);
 assert.ok(g.act(0,{op:'upgrade',id:s.id}));
 assert.equal(g.act(1,{op:'gift'}),'');assert.ok(g.canUpgrade(s,0));
 assert.equal(g.act(0,{op:'upgrade',id:s.id}),'');
 assert.equal(p.gold,49);s.cool=2.31;
 const trip={op:'move',id:s.id,x:to.x+15,y:to.y};
 assert.ok(g.act(1,trip));assert.ok(g.act(0,{...trip,x:mate.x,y:mate.y}));
 assert.equal(g.act(0,trip),'');assert.equal(s.x,to.x);assert.equal(s.l,1);
 assert.equal(p.moves,0);assert.equal(p.gold,49);assert.equal(s.cool,2.31);
 assert.ok(g.act(0,{...trip,...g.land.pads[4]}));
 p.gold=q.cost[2];assert.ok(g.canUpgrade(s,0));assert.equal(g.act(0,{op:'upgrade',id:s.id}),'');
 assert.equal(g.canUpgrade(s,0),false);
 assert.equal(g.act(0,{op:'sell',id:s.id}),'');
 assert.equal(p.gold,Math.floor(q.cost.reduce((x,y)=>x+y)*.75));
});
test('normal troops and camps provide charge, free summons do not, and only attacks clear terrain',()=>{
 const g=play(),s=g.sites[0],block=g.sites.find(isCamp);
 g.hit(block,1e7);assert.ok(block.hp);
 g.nextWave();
 g.hit(block,1e7,s);assert.equal(g.cart.fuel,2);
 g.hit(g.spawn(0,0,10,1,true),1e6,s);assert.equal(g.cart.fuel,2);
 g.hit(g.spawn(0,0),1e6,s);assert.equal(g.cart.fuel,3);
 g.hit(g.spawn(8,0),1e6,s);assert.equal(g.cart.fuel,8);
 for(const op of ['start','pause','speed','fill','drive','cart','arrive'])assert.ok(g.act(1,{op}));
 assert.equal(g.cart.stop,0);assert.equal(g.cart.d,0);
 g.collectCharge(g.cart.needs[1]-8);g.step();assert.ok(g.cart.moving);
 assert.ok(g.foes.some(e=>e.drop>0));
 const d=g.cart.d;ticks(g,8);assert.ok(g.cart.d>d);
});
test('a chaser and an ambusher always aim at the same moving egg, and both can stop it',()=>{
 for(const gate of [0,1]){
   const g=play();
   g.nextWave();g.cart.fuel=g.cart.needs[1];g.beginTrip();
   g.foes=[];g.sites=[];g.plan={time:99,events:[{time:99}]};
   ticks(g,18);
   const a=g.cart,d=a.d;
   const r=g.m.paths[gate],foe=g.spawn(0,gate,r.stopAt(d)-51,20);
   ticks(g,13);assert.ok(foe.bite>0);assert.equal(a.d,d);
   assert.equal(g.act(1,{op:'bell'}),'');
   assert.equal(g.players[1].saves,1);assert.equal(foe.bite,0);
   assert.ok(g.act(1,{op:'bell'}));
   ticks(g,9);assert.ok(a.d>d);assert.ok(foe.left>100);
   nearEq(foe.left,r.stopAt(a.d)-foe.d);
   const thief=g.spawn(2,gate,r.stopAt(a.d)-51,20);
   a.shield=1;ticks(g,55);
   assert.equal(thief.hp,0);assert.equal(a.shield,0);assert.equal(g.hp,11);
 }
});
test('each fork is a real road with the same endpoints. Both fit the path grid and lead raiders to the cart',()=>{
 for(const m of EXPRESS){
   const [fast,scenic]=m.ways;
   assert.ok(fast.track.length<scenic.track.length-80,m.name);
   assert.deepEqual(fast.track.first,scenic.track.first);assert.deepEqual(fast.goal,scenic.goal);
   for(const path of scenic.paths){
     for(let i=0;i<=72;i++){
       const d=scenic.track.length*i/72;
       nearEq(dist2(scenic.track.at(d),path.at(path.stopAt(d))),0);
       assert.ok(groundError(m,path.at(path.stopAt(d)).x,path.at(path.stopAt(d)).y));
     }
   }
   const g=play(m.stage),needs=g.cart.needs.slice(),a=g.spawn(1,1,75);
   const start=[a.x,a.y,a.d],land=g.land,initial=g.sites.slice();
   assert.equal(g.act(1,{op:'route',k:1}),'');
   assert.equal(g.way,scenic);assert.equal(g.land,land);assert.deepEqual(g.sites,initial);
   assert.deepEqual([a.x,a.y,a.d],start);
   nearEq(a.left,scenic.paths[1].length-a.d);
   for(let j=1;j<=3;j++)assert.ok(g.cart.needs[j]>needs[j]);
   assert.equal(g.cart.needs[4],needs[4]);
   const packet=unpackFrame(clone(viewFrame(g)));
   assert.equal(packet.way,scenic);assert.deepEqual(packet.cart.needs,g.cart.needs);
   g.moveTo(a,scenic.paths[1].join+1);
   assert.ok(g.act(0,{op:'route',k:0}));assert.equal(g.way,scenic);
 }
});
test('choosing the shield route grants a barrier at stops one and three. A moving cart never switches paths',()=>{
 for(const m of EXPRESS)for(const choice of [0,1]){
   const g=play(m.stage,false);
   assert.equal(g.act(0,{op:'route',k:choice}),'');
   const first=clone(g.snapshot()),copy=Battle.resume(first);
   assert.equal(copy.way,g.way);assert.deepEqual(clone(copy.snapshot()),first);
   g.nextWave();
   for(let i=1;i<4;i++){
     g.cart.shield=0;g.cart.fuel=g.cart.needs[i];g.tickCart(STEP);g.foes=[];
     assert.ok(g.act(0,{op:'route',k:1-choice}));
     for(let j=0;j<520&&g.cart.stop<i;j++)g.tickCart(STEP);
     assert.equal(g.cart.stop,i,m.name);assert.equal(g.cart.shield,choice*(i%2));
     nearEq(dist2(g.goal,g.way.stops[i]),0);
     assert.ok(g.crossings.every(b=>b.cd===0&&b.spark===4));
   }
 }
});
test('no remote projections or income copies. Two nearby defenders automatically repel the same raider once',()=>{
 for(const duo of [true,false]){
   const g=play(4,duo),[x,y]=[g.goal.x,g.goal.y];
   g.sites=g.sites.slice(0,2);
   const [a,b]=g.sites;
   assert.ok(g.act(0,{op:'rush',id:a.id,x,y}));assert.equal(g.wings,undefined);
   g.nextWave();a.x=x-88;a.y=y;b.x=x+300;b.y=y;
   const e=g.spawn(0,0,g.m.paths[0].join-66,10);
   g.guardRoad(STEP);assert.equal(g.cart.sweeps,0);
   b.x=x+88;const d=e.d;g.guardRoad(STEP);
   assert.ok(e.d<d);assert.equal(g.cart.sweeps,1);assert.equal(g.cart.ward,10);
   g.moveTo(e,d);g.guardRoad(1);assert.equal(e.d,d);
 }
});
test('single player persists the current station, bridge, budget and perk, never the moving frame',()=>{
 for(const m of EXPRESS){
   const g=play(m.stage,false);g.nextWave();g.cart.fuel=g.cart.needs[1];
   g.foes=[];g.pointer=g.plan.events.length;
   g.step();assert.equal(g.play,'wave');
   assert.throws(()=>Battle.resume(g.snapshot()));
   for(let j=0;j<560&&g.combat;j++){for(const e of g.foes)e.hp=0;g.step()}
   assert.equal(g.play,'ready');assert.equal(g.cart.stop,1);assert.equal(g.players[0].moves,2);
   const b=g.land.bridges[0],snap=clone(g.snapshot()),copy=Battle.resume(snap);
   assert.equal(copy.placeError(b.x,b.y),'');assert.deepEqual(copy.goal,g.goal);
   assert.deepEqual(clone(copy.snapshot()),snap);
   assert.throws(()=>Battle.resume({...snap,cart:{...snap.cart,d:9999}}));
 }
});
test('no early victory when waves end. Last stretch waits for the king, and death during it still counts',()=>{
 const g=play();g.wave=g.m.waves-1;g.nextWave();
 Object.assign(g.cart,{stop:3,d:g.m.track.length*.75,fuel:g.cart.needs[4]});
 g.goal=g.m.track.at(g.cart.d);
 g.step();assert.equal(g.cart.moving,false);
 const boss=g.spawn(8,1);g.hit(boss,1e7,g.sites[0]);g.step();assert.ok(g.cart.moving);
 g.hp=1;g.sites=[];g.spawn(0,1,g.m.paths[1].stopAt(g.cart.d)-51,30);
 ticks(g,62);assert.equal(g.play,'loss');
 const a=play(2,false);a.wave=a.m.waves-1;a.nextWave();a.pointer=a.plan.events.length;
 Object.assign(a.cart,{stop:3,d:a.m.track.length*.75});a.goal=a.m.track.at(a.cart.d);
 ticks(a,8);assert.ok(a.cart.moving);assert.equal(a.finished,false);
 for(let j=0;j<500&&!a.finished;j++){a.foes=[];a.step()}
 assert.equal(a.play,'win');assert.equal(a.cart.stop,4);
 nearEq(dist2(a.goal,a.m.goal),0);assert.equal(a.toEndless(),false);
 assert.equal(Battle.resume(clone(a.snapshot())).play,'win');
});
test('network frame has cart, driver stats, route choice and active terrain, rejects bad coordinates and masks',()=>{
 const r=new Room(()=>.51,true);r.enter(0);r.enter(1);
 const g=r.game;g.nextWave();
 assert.equal(g.act(0,{op:'route',k:1}),'');g.primeBanks();
 g.cart.fuel=g.cart.needs[1];g.beginTrip();
 const foe=g.spawn(0,0,12);g.launch(g.sites[0],foe,25,g.sites[0]);
 const packet=clone(r.frame());assert.ok(validFrame(packet));
 const v=unpackFrame(packet.state);
 assert.ok(v.cart.moving);assert.equal(v.cart.road,1);assert.equal(v.cart.sweeps,0);
 assert.equal(v.players[0].moves,1);assert.equal(v.crossings[0].spark,4);
 assert.equal(v.missiles.length,1);assert.equal(v.missiles[0].l,0);
 assert.ok(v.foes[0].drop);nearEq(v.foes[0].left,g.foes[0].left,.01);
 const bad=clone(packet.state);bad.shotLevels='7';assert.throws(()=>unpackFrame(bad));
 const odd=clone(packet.state);odd.trip.cart[4]=-15;assert.throws(()=>unpackFrame(odd));
 const broken=clone(packet.state);broken.trip.cart[0]=8;assert.throws(()=>unpackFrame(broken));
 const old=clone(packet.state);delete old.shotLevels;assert.equal(unpackFrame(old).missiles[0].l,0);
 const harmful=clone(packet);harmful.events.push({kind:'deploy',k:90,x:100,y:20});assert.equal(validFrame(harmful),false);
});
test('the visitor class is stronger than a pig in the same light role. Solo and duo can both finish by normal commands',()=>{
 for(const q of CAST)if(q.family){
   const base=PIGS[q.role];assert.ok(q.hp>base.hp);assert.ok(q.speed>base.speed);
 }
 for(const duo of [true,false]){
   let seen=new Set(),frame=null,last=0,i=0;
   const stats=convoy(4,duo,{seed:1572,skill:2,tactical:2,onTick:g=>{
     assert.ok(g.cart.d>=last);last=g.cart.d;seen.add(g.cart.stop);
     if(duo&&i++%42===0){
       frame=unpackFrame(clone(viewFrame(g)),frame);
       nearEq(frame.cart.d,g.cart.d,.01);assert.equal(frame.cart.stop,g.cart.stop);
     }
   }});
   assert.ok(stats.hp>0);assert.equal(seen.size,5);
 }
});

test('a shared choice survives reconnect. Old or duplicate route commands cannot take back a locked route',()=>{
 for(const who of [0,1]){
   const room=new Room(()=>.51,true);room.enter(0);room.enter(1);
   const g=room.game,cmd={op:'route',k:1,round:room.round,seq:1};
   assert.equal(room.command(who,cmd),'');
   assert.ok(room.command(who,cmd));room.leave(1-who);room.enter(1-who);
   const packet=clone(room.frame()),copy=unpackFrame(packet.state);
   assert.ok(validFrame(packet));assert.equal(copy.cart.road,1);assert.equal(copy.zone.vertical,g.zone.vertical);
   assert.equal(packet.events.filter(e=>e.kind==='route').length,1);
   g.nextWave();g.cart.fuel=g.cart.needs[1];g.tickCart(STEP);
   assert.ok(room.command(1-who,{...cmd,k:0}));assert.ok(g.cart.locked);
   assert.equal(unpackFrame(clone(room.frame().state),copy).cart.road,1);
 }
});
test('five small hauls, one dash and one reward for each of the three bridge stops',()=>{
 for(const m of EXPRESS){
   const g=play(m.stage,true,1572);
   g.nextWave();g.foes=[];
   const a=g.cart;
   for(let leg=0;leg<3;leg++){
     const from=a.needs[leg],required=a.needs[leg+1]-from;
     const next=g.land.bridges.find(p=>p.stop===leg+1);
     assert.equal(g.placeError(next.x,next.y),'',m.name);
     for(let part=1;part<=5;part++){
       const goal=from+Math.ceil(part*required/6);
       const old=a.d;
       g.collectCharge(goal-a.fuel);
       for(let i=0;i<130;i++)g.tickCart(STEP);
       assert.ok(a.d>old,m.name);assert.equal(a.stop,leg);
       nearEq(a.d,m.track.length*(leg+part*.105)/4);
       assert.equal(a.moving,false);
     }
     g.collectCharge(a.needs[leg+1]-a.fuel);g.tickCart(STEP);
     assert.equal(a.moving,true);assert.ok(g.foes.some(e=>e.drop>0));
     g.foes=[];
     for(let i=0;i<300;i++)g.tickCart(STEP);
     assert.equal(a.stop,leg+1);assert.equal(g.placeError(next.x,next.y),'');
     assert.deepEqual(g.players.map(p=>p.moves),[leg+2,leg+2]);
     nearEq(a.d,m.track.length*(leg+1)/4);
   }
   g.collectCharge(a.needs[4]-a.fuel);
   for(let i=0;i<600;i++)g.tickCart(STEP);
   assert.equal(a.stop,3);assert.equal(g.finished,false);assert.ok(!a.moving);
   nearEq(a.d,m.track.length*3.525/4);
 }
});
