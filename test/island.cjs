'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {FordBattle,FordPartner,FORD,FORD_CARDS,readyFord,STEP,ISLANDS,midPlan,
 fordIntent,fordWaves,Room,viewFrame,unpackFrame,siegeBadge}=require('./common.cjs');
function field(k){
 const g=new FordBattle(12,k);
 for(const i of [0,1])assert.equal(g.act(i,readyFord(g,i)),'');
 g.play='wave';g.prep=0;g.wave=1;g.queue=[];return g;
}
const advance=(g,s)=>{for(let i=0;i<Math.round(s/STEP);i++)g.step()};
const pull=(g,i)=>g.act(i,g.isle.lead===-1?{op:'aimEgg',lane:0}:{op:'pull',lane:0,payload:0});
function mid(g,seat,lane=0){
 const p=g.players[seat],target={x:ISLANDS[g.theme].x,y:lane?412:344};
 const q=fordIntent(g,seat,p.deck[0],target);assert.equal(q.error,'');
 const op={op:'deploy',slot:0,k:p.deck[0],...target};assert.equal(g.act(seat,op),'');
 const u=g.units.at(-1);assert.equal(u.path,2);assert.equal(u.x,q.via.x);
 return u;
}
test('each theme has a real approach and two exits; drops on the island spawn on dry land',()=>{
 const paths=new Set();
 for(const [k,map] of ISLANDS.entries()){
   paths.add([...map.west,...map.east].join('/'));
   for(const lane of [0,1]){
     const g=field(k),v=mid(g,0,lane);
     assert.equal(v.x,map.x-118);assert.ok(v.x<map.x);
     assert.equal(midPlan(g,9,{x:map.x,y:350}),null);
     assert.equal(midPlan(g,8,{x:map.x,y:412}),null);
     advance(g,9);assert.equal(g.isle.side,0);assert.ok(v.x>map.x);
     const prior=v.x;
     advance(g,5);assert.equal(v.path,0);assert.equal(v.lane,lane);assert.ok(v.x>prior);
     assert.ok(Math.abs(v.y-FORD.lanes[lane])<100);
   }
 }
 assert.equal(paths.size,ISLANDS.length);
});
test('a bridge call reroutes only my own column and only before leaving the island',()=>{
 const g=field(4),a=mid(g,0),b=mid(g,1);
 assert.equal(g.act(1,{op:'ping',lane:1}),'');
 assert.equal(a.lane,0);assert.equal(b.lane,1);
 advance(g,8.7);assert.equal(g.isle.side,0);assert.notEqual(b.path,2);
 assert.equal(g.act(1,{op:'ping',lane:0}),'');assert.equal(b.lane,1);
 advance(g,4);assert.ok(b.y>a.y+95);
});
test('contest freezes capture. An enemy below the island can travel the branch and steal it',()=>{
 const g=field(4),u=mid(g,0);u.x=720;u.y=379;u.ice=19;
 const e=g.spawn(11,1,0,721);e.path=2;e.y=372;e.ice=19;
 advance(g,2);assert.equal(g.isle.meter,0);assert.equal(g.isle.has,3);assert.ok(pull(g,1));
 e.hp=0;g.clean();advance(g,2.2);assert.equal(g.isle.side,0);assert.equal(pull(g,0),'');
 const b=g.spawn(1,0,1,724);b.y=371;b.path=2;b.ice=19;
 advance(g,.2);assert.ok(pull(g,1));u.hp=0;g.clean();advance(g,4.8);
 assert.equal(g.isle.side,2);assert.equal(g.isle.lead,-1);assert.ok(pull(g,0));
 b.ice=0;advance(g,.43);assert.equal(b.path,3);assert.equal(b.shield,34);
 const h=field(1),v=h.spawn(0,1,1);v.path=1;advance(h,16);
 assert.equal(h.isle.side,2);assert.ok(v.x<ISLANDS[1].x);
});
test('aim and release need different seats; expiry, partial capture and cooling cannot duplicate rewards',()=>{
 const g=field(2);assert.ok(pull(g,0));g.isle.side=0;g.isle.meter=1;
 assert.equal(pull(g,0),'');assert.ok(pull(g,0));advance(g,6.12);
 assert.equal(g.isle.lead,-1);assert.equal(g.isle.uses,0);g.players[0].nectar=1;
 assert.equal(pull(g,1),'');assert.equal(pull(g,0),'');
 assert.equal(g.players[0].nectar,4);assert.equal(g.players[1].nectar,10);
 assert.ok(pull(g,1));assert.equal(g.isle.uses,1);advance(g,25.1);
 assert.equal(pull(g,0),'');assert.equal(pull(g,1),'');assert.equal(g.isle.uses,2);
});
test('all five mechanisms have distinct effects with no allied damage',()=>{
 for(const [k] of ISLANDS.entries()){
   const g=field(k);g.isle.side=0;g.isle.meter=1;
   const pig=g.spawn(11,0,1,840),u=g.actor(2,0,1,436,514,FORD_CARDS[2]);
   g.hurt(u,280,2);g.hurt(g.towers[0],219,2);const hp=u.hp;
   const post=g.towers[3];assert.equal(pull(g,0),'');assert.equal(pull(g,1),'');
   assert.equal(g.isle.uses,1);assert.ok(u.hp>=hp);
   switch(k){
   case 0:assert.equal(pig.x,1034);assert.equal(g.isle.active,7);assert.ok(pig.slow>0);break;
   case 1:assert.equal(g.hp,FORD.egg-54);assert.equal(u.hp,hp+137);assert.equal(u.shield,55);break;
   case 2:assert.equal(pig.slow,6);assert.equal(g.players[1].nectar,10);break;
   case 3:assert.equal(g.frost,5);assert.ok(pig.ice>4);break;
   case 4:assert.equal(post.hp,post.max-217);assert.equal(pig.hp,pig.max-103);break;
   }
   assert.equal(unpackFrame(viewFrame(g)).isle.uses,1);
 }
});
test('scouts come out of the existing schedule and never replace a king',()=>{
 for(let i=0;i<90;i++){
   const {waves}=fordWaves(17*i+43);
   assert.deepEqual(waves.map(w=>w.rows.filter(q=>q.mid).length),[1,1,2,2,3,3]);
   assert.equal(waves.flatMap(w=>w.rows).filter(q=>q.mid&&q.skin===8).length,0);
 }
});
test('disconnect freezes the aim and its timer. Practice can answer via the same public command',()=>{
 const r=new Room(()=>.47,false,true);r.enter(0);r.enter(1);const g=r.game;
 for(const i of [0,1])assert.equal(g.act(i,readyFord(g,i)),'');
 r.advance(7);g.isle.side=0;g.isle.meter=1;assert.equal(pull(g,0),'');r.advance(1);
 r.leave(1);const before=viewFrame(g);r.advance(34);
 assert.deepEqual(viewFrame(g),before);
 assert.ok(r.command(0,{op:'pull',seq:1,round:1}));r.enter(1);
 const copy=unpackFrame(before);assert.equal(copy.isle.lead,0);
 const bot=new FordPartner(1);const c=bot.tactic(copy);assert.equal(c.op,'pull');
 assert.equal(r.command(1,{...c,seq:1,round:1}),'');assert.equal(g.isle.uses,1);
 for(const edit of [s=>s.isle.pop(),s=>s.isle[0]=3,s=>s.isle[1]=-1.12,s=>s.isle[2]=2,
    s=>s.isle[3]=7,s=>s.isle[4]=500,s=>s.isle[5]=1.3,s=>s.isle[6]=11,s=>s.isle[7]=4]){
   const v=structuredClone(before);edit(v);assert.throws(()=>unpackFrame(v,copy));
 }
});
test('each optional co-op stamp requires both victory and its own objective',()=>{
 for(const [k] of ISLANDS.entries()){
   const g=field(k);g.towers[1].hp=0;g.play='win';assert.equal(siegeBadge(g),0);
   g.rams=1;g.towers[1].hp=45;g.salvos=3;g.interrupts=1;g.isle.uses=2;
   assert.equal(siegeBadge(g),8);g.play='loss';assert.equal(siegeBadge(g),0);
 }
});
