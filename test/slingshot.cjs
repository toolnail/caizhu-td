'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {FordBattle,Room,STEP,FORD,FORD_CARDS,FORD_FX,SLING,PULL,SIEGE,ISLANDS,readyFord,fordEnvelope,fordZones,
  midPlan,islandBounds,slingChoice,slingTarget,slingPose,viewFrame,unpackFrame,validFrame}=require('./common.cjs');
function prepare(g){
 for(const i of [0,1])assert.equal(g.act(i,readyFord(g,i)),'');
 g.play='wave';g.prep=0;g.wave=1;g.queue=[];
 g.isle.side=0;g.isle.meter=1;
 return g;
}
const field=(theme=2)=>prepare(new FordBattle(21,theme));
function tick(g,seconds){
 for(let i=0;i<Math.round(seconds/STEP);i++)g.step();
}
function fire(g,lane,payload,who=0){
 assert.equal(g.act(who,slingChoice(g,who,lane)),'');
 assert.equal(g.act(1-who,slingChoice(g,1-who,payload)),'');
 return g.isle.flight;
}
test('the painted island and the two lanes agree at every boundary on all five maps',()=>{
 for(let theme=0;theme<ISLANDS.length;theme++){
   const g=field(theme),[x,y,w,h]=islandBounds(g);
   assert.equal(midPlan(g,0,{x:449,y:PULL.y}),null);
   assert.ok(fordEnvelope(g,0,{x:449,y:PULL.y}).ok);
   for(const pt of [{x,y},{x:x+w,y:y+h},{x:x+w/2,y:PULL.y}]){
     const q=midPlan(g,0,pt);assert.ok(q);
     assert.equal(q.lane,+(pt.y>=PULL.y));
     assert.equal(fordEnvelope(g,0,pt).lane,q.lane);
     assert.equal(midPlan(g,7,pt),null);assert.equal(midPlan(g,15,pt),null);
   }
   for(const pt of [{x:x-1,y},{x:x+w+1,y},{x,y:y-1},{x,y:y+h+1}])assert.equal(midPlan(g,0,pt),null);
   for(const lane of [0,1]){
     const world=field(theme);world.isle.openLane=lane;world.isle.openLeft=1;
     const [l,t,width,height]=fordZones(world,0,lane)[1];
     for(const pt of [{x:l,y:t},{x:l+width,y:t+height}]){
       assert.ok(fordEnvelope(world,0,pt).ok);assert.equal(midPlan(world,0,pt),null);
     }
   }
 }
});
test('simultaneous aim taps cannot spend twice. Stale releases, self confirmation and bad payloads fail',()=>{
 const g=field(),a=g.isle;
 assert.ok(g.act(0,{op:'aimEgg',lane:2}));assert.ok(g.act(1,{op:'pull',lane:0,payload:0}));
 assert.equal(g.act(1,{op:'aimEgg',lane:1}),'');assert.equal(slingChoice(g,1,0),null);
 for(const [who,c] of [[0,{op:'aimEgg',lane:0}],[0,{op:'pull',lane:0,payload:0}],[1,{op:'pull',lane:1,payload:0}],
    ...[undefined,2,-1,0.3,'0'].map(payload=>[0,{op:'pull',lane:1,payload}])]){
   assert.ok(g.act(who,c));assert.equal(a.uses,0);assert.equal(a.lead,1);assert.equal(a.aim,1);
 }
 tick(g,PULL.window+.1);assert.equal(a.aim,-1);
 assert.ok(g.act(0,{op:'pull',lane:1,payload:0}));assert.equal(a.cool,0);
 const f=fire(g,1,0,1);assert.equal(f.lane,1);assert.equal(f.payload,0);assert.equal(a.aim,-1);
 assert.deepEqual(g.players.map(p=>p.stars),[2,2]);assert.ok(g.act(0,{op:'aimEgg',lane:0}));
});
test('three parabolic jumps sweep one lane once, then silence that post and admit forward troops for 8s',()=>{
 const g=field(),a=g.isle,gate=g.towers[3],other=g.towers[4];
 const pig=g.spawn(11,0,1,911),otherPig=g.spawn(11,1,1,900);
 pig.ice=otherPig.ice=12;
 const start=pig.hp,f=fire(g,0,0);
 for(let i=0;i<3;i++){
   const tip=slingPose(g,f,(i+.5)*SLING.hop);
   assert.ok(tip.h>60);assert.equal(slingPose(g,f,i*SLING.hop).h,0);
 }
 assert.equal(slingTarget(g,0,0),gate);
 assert.equal(slingPose(g,f,3*SLING.hop).x,gate.x);
 const k=g.players[0].deck[0],point={x:985,y:FORD.lanes[0]};
 assert.ok(!fordEnvelope(g,k,point).ok);
 tick(g,SLING.hop+.04);assert.equal(start-pig.hp,167);assert.equal(otherPig.hp,otherPig.max);
 tick(g,SLING.hop);assert.equal(start-pig.hp,167);assert.equal(gate.hp,gate.max);
 tick(g,SLING.hop);assert.equal(a.flight,null);assert.equal(gate.max-gate.hp,SLING.camp);
 assert.equal(other.hp,other.max);assert.ok(a.openLeft>7.9);assert.equal(a.openLane,0);
 assert.ok(!fordEnvelope(g,9,point).ok);assert.ok(!fordEnvelope(g,k,{...point,y:FORD.lanes[1]}).ok);
 assert.equal(g.act(0,{op:'deploy',k,slot:0,...point}),'');
 const drop=g.units.find(u=>u.owner===0);assert.equal(drop.air,1);
 assert.equal(unpackFrame(viewFrame(g)).units.find(u=>u.id===drop.id).air,1);
 gate.cd=0;g.attackTower(gate);assert.equal(drop.hp,drop.max);
 g.units=[];tick(g,SLING.open+.1);assert.equal(a.openLane,-1);assert.equal(a.openLeft,0);
 assert.ok(!fordEnvelope(g,k,point).ok);
});
test('a freed route retargets the keep mid-flight, honors the remaining guard and credits both seats',()=>{
 const g=field(),keep=g.keep;fire(g,1,0);
 tick(g,1.13);g.hurt(g.towers[4],99999,1);g.units=[];
 g.volley={x:800,y:233,left:3};
 tick(g,1.4);assert.equal(g.interrupts,1);assert.ok(!g.volley);
 assert.equal(keep.max-keep.hp,Math.round(SLING.keep*SIEGE.oneGuard));
 assert.ok(Math.abs(g.players[0].siege-g.players[1].siege)<=1);
 assert.equal(unpackFrame(viewFrame(g)).keep.hp,keep.hp);
});
test('rescue heals a damaged egg and ward, never raises a broken one, accelerates the chosen lane only',()=>{
 for(const dead of [false,true]){
   const g=field(),ward=g.towers[2];g.hurt(ward,dead?9999:365,2);
   g.hurt(g.towers[0],400,2);
   const u=g.actor(2,0,1,410,518,FORD_CARDS[2]),v=g.actor(2,1,0,410,241,FORD_CARDS[2]);
   for(const unit of [u,v]){unit.hp=100;unit.ice=5}
   const foe=g.spawn(11,1,1,517);foe.ice=8;
   fire(g,1,1);tick(g,2.5);
   assert.equal(g.hp,FORD.egg-400+SLING.aid);
   assert.equal(ward.hp,dead?0:ward.max-365+SLING.aid);
   assert.equal(u.hp,250);assert.equal(u.shield,60);assert.ok(u.boost>7);
   assert.equal(v.hp,100);assert.equal(v.boost,0);assert.ok(foe.x>600);assert.ok(foe.hp<foe.max);
   assert.equal(g.isle.openLane,-1);assert.equal(g.towers[4].hp,FORD.camp);
 }
});
test('the pig raid is telegraphed, can be paused and cancelled by contesting, uses no extra pigs',()=>{
 const g=field(),a=g.isle,center=ISLANDS[2].x;
 const enemy=g.spawn(0,1,1,center);enemy.path=2;enemy.y=PULL.y;enemy.ice=99;
 tick(g,4.4);assert.equal(a.raid,1);assert.ok(a.warn>12);
 const at=a.warn,ally=g.actor(2,0,0,center-68,379,FORD_CARDS[2]);ally.ice=99;ally.path=2;
 tick(g,5);assert.equal(a.warn,at);assert.equal(g.units.length,2);
 enemy.hp=0;g.clean();tick(g,5);assert.equal(a.raid,-1);assert.equal(a.warn,0);assert.equal(a.side,0);
 tick(g,9);assert.equal(g.towers[2].hp,FORD.post);
 const h=field(),b=h.isle;Object.assign(b,{meter:-1,side:2,raid:1,warn:2});
 tick(h,2.3);assert.equal(b.flight.payload,2);assert.equal(unpackFrame(viewFrame(h)).isle.flight.payload,2);
 tick(h,2.5);assert.equal(h.towers[2].hp,FORD.post-SLING.bomb);assert.equal(h.towers[1].hp,FORD.post);
 assert.equal(h.hp,FORD.egg);assert.equal(h.units.length,0);assert.equal(b.uses,0);assert.ok(b.warn>29);
});
test('airborne snapshots freeze while either seat is missing and invalid state is rejected',()=>{
 const r=new Room(()=>.51,false,true);r.enter(0);r.enter(1);const g=prepare(r.game);
 fire(g,1,0);r.advance(.85);r.leave(0);
 const snap=viewFrame(g),copy=unpackFrame(snap);r.advance(30);assert.deepEqual(viewFrame(g),snap);
 assert.equal(copy.isle.flight.lane,1);assert.ok(copy.isle.flight.age>.7);
 const frame=r.frame();assert.equal(validFrame(frame),true);
 const e=frame.events.find(x=>x.k===FORD_FX.bounce);assert.ok(e);e.style=4;assert.equal(validFrame(frame),false);
 for(const [index,bad] of [[0,1],[1,2],[2,9],[3,2],[4,-1],[4,3],[5,-1],[5,2.5],[6,2],[7,5]]){
   const s=structuredClone(snap);s.sling[index]=bad;assert.throws(()=>unpackFrame(s,copy));
 }
 r.enter(0);r.advance(2.1);assert.equal(g.isle.openLane,1);
 r.leave(1);const left=g.isle.openLeft;r.advance(20);assert.equal(g.isle.openLeft,left);
});
test('the last wave increases damage to both factions’ buildings, never to field units',()=>{
 const g=field(),post=g.towers[1],tower=g.towers[3],u=g.spawn(11,0,1);
 g.wave=FORD.waves;g.hurt(post,100,2);g.hurt(tower,100,1);g.hurt(u,100,1);
 assert.equal(post.max-post.hp,145);assert.equal(tower.max-tower.hp,145);assert.equal(u.max-u.hp,100);
});
