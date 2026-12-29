'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {FordBattle,FordPartner,FORD,FORD_CARDS,readyFord,FORD_FX,LANTERN,
  fordIntent,festivalPath,festivalTrophies,Room,viewFrame,unpackFrame,validFrame,STEP}=require('./common.cjs');
const light=lane=>({op:'light',lane});
const advance=(g,s)=>{for(let i=0;i<Math.round(s/STEP);i++)g.step()};
function field(spicy=false){
 const g=new FordBattle(82554,4);
 assert.equal(g.act(0,{op:'spicy',on:spicy}),'');
 assert.equal(g.act(0,readyFord(g,0,3)),'');assert.equal(g.act(1,readyFord(g,1)),'');
 g.prep=0;g.play='wave';g.wave=1;g.queue=[];
 return g;
}
const drop=(g,who,slot,lane=0,x=390)=>g.act(who,{op:'deploy',slot,k:g.players[who].deck[slot],x,y:FORD.lanes[lane]});
function allyUnit(g,k,who=0,lane=0,x=490){return g.actor(k,who,lane,x,FORD.lanes[lane],FORD_CARDS[k])}
function duet(g,a,b){
 g.lights=LANTERN.need;
 assert.equal(g.act(0,light(a)),'');assert.equal(g.act(1,light(b)),'');
}
test('the host can tour five bridges, and a change in difficulty requires consent again',()=>{
 const g=new FordBattle(34);
 assert.equal(FORD.themes.length,5);
 assert.ok(g.act(1,{op:'spicy',on:true}));assert.ok(g.act(1,{op:'scenery',k:4}));
 for(const k of [-1,5,.4,null,'2'])assert.ok(g.act(0,{op:'scenery',k}));
 assert.equal(g.act(1,readyFord(g,1,2)),'');
 for(let k=0;k<5;k++){
   assert.equal(g.act(0,{op:'scenery',k}),'');assert.equal(g.name,FORD.themes[k][0]);
 }
 assert.equal(g.players[1].ready,true);
 assert.ok(g.act(0,{op:'spicy',on:'on'}));assert.equal(g.act(0,{op:'spicy',on:true}),'');
 assert.equal(g.players[1].ready,false);assert.equal(g.spicy,true);
 g.act(0,readyFord(g,0,3));assert.ok(g.act(0,{op:'spicy',on:false}));
 g.act(1,readyFord(g,1));assert.ok(g.act(0,{op:'scenery',k:1}));
 assert.equal(g.name,'星灯夜市');assert.equal(g.play,'ready');
});
test('spicy has a stronger opposing army and more hazards, not sudden extra spawns',()=>{
 const a=field(),b=field(true);
 assert.equal(a.spawn(0,1,0).hp<b.spawn(0,1,0).hp,true);
 assert.equal(allyUnit(a,16).hp,allyUnit(b,16).hp);
 assert.deepEqual(a.schedule,b.schedule);
 assert.deepEqual(a.schedule.waves.map(w=>w.rows.length),[10,12,14,16,18,20]);
 assert.equal(LANTERN.regular.length,3);assert.equal(LANTERN.spicy.length,5);
});
test('two players must follow on the same lane within the link window to charge the shared lights',()=>{
 const g=field();
 assert.equal(drop(g,0,1),'');advance(g,.4);assert.equal(drop(g,0,2),'');
 assert.equal(g.lights,0);assert.equal(drop(g,1,1,1),'');assert.equal(g.lights,0);
 assert.equal(fordIntent(g,1,10,{x:451,y:245}).link,true);
 advance(g,.4);assert.equal(drop(g,1,0),'');assert.equal(g.lights,1);
 assert.equal(g.bonds[0].rally,4.5);assert.ok(g.act(1,light(0)));
 const h=field();drop(h,0,1);advance(h,FORD.link+.1);drop(h,1,0);assert.equal(h.lights,0);
});
test('only the other seat may complete a duet. Timeouts and withdrawals preserve four lights',()=>{
 const g=field();g.lights=4;
 for(const lane of ['1',2,NaN,null,-1])assert.ok(g.act(0,light(lane)));
 assert.equal(g.act(0,light(1)),'');assert.ok(g.act(0,light(0)));assert.ok(g.act(1,{op:'withdraw'}));
 assert.equal(g.act(0,{op:'withdraw'}),'');assert.ok(g.act(0,light(1)));assert.equal(g.lights,4);
 assert.equal(g.act(1,light(0)),'');advance(g,LANTERN.reply+.1);
 assert.equal(g.invite,null);assert.equal(g.lights,4);assert.equal(g.duets,0);
 assert.equal(g.act(1,light(1)),'');assert.equal(g.act(0,light(1)),'');
 assert.equal(g.lights,0);assert.equal(g.dragon.mask,2);assert.equal(g.duets,1);
 assert.ok(g.act(1,light(1)));
});
test('a concentrated dragon sweeps only the chosen lane, passes through armor and cannot double-hit',()=>{
 const g=field(),a=g.spawn(2,0,1,865),other=g.spawn(2,1,1,865),ally=allyUnit(g,1,1);
 for(const u of g.units)u.ice=4;
 duet(g,0,0);advance(g,.5);
 assert.equal(a.hp,a.max);assert.equal(ally.shield,26);assert.equal(ally.hp,ally.max);
 advance(g,1.3);assert.equal(a.hp,a.max-148);assert.equal(other.hp,other.max);
 assert.equal(g.dragon,null);assert.equal(g.players[0].damage,74);assert.equal(g.players[1].damage,74);
 assert.equal(g.towers[3].hp,g.towers[3].max);
});
test('split lights protect both teams and sweep both roads at reduced power',()=>{
 const g=field(),pigs=[g.spawn(11,0,1,866),g.spawn(11,1,1,866)];
 const allies=[allyUnit(g,16),allyUnit(g,17,1,1)];
 for(const u of g.units)u.ice=4;
 duet(g,1,0);assert.equal(g.dragon.mask,3);advance(g,1.9);
 for(const u of pigs)assert.equal(u.hp,u.max-82);
 for(const u of allies){assert.equal(u.shield,14);assert.equal(u.hp,u.max)}
});
test('pumpkin warning rewards a timely relay once and caps nectar',()=>{
 const g=field();advance(g,32.9);assert.equal(festivalPath(g),null);
 advance(g,.2);const a=festivalPath(g);assert.ok(a.lead>2);
 assert.equal(drop(g,0,1,a.lane),'');assert.equal(g.stops,0);
 assert.equal(drop(g,1,0,a.lane),'');assert.equal(g.stops,1);
 assert.deepEqual(g.players.map(p=>p.nectar),[8,7]);assert.equal(g.lights,1);
 assert.equal(festivalPath(g),null);advance(g,1);assert.equal(g.stops,1);
 const h=field();advance(h,33.1);const b=festivalPath(h);
 duet(h,0,1);advance(h,.1);assert.equal(h.stops,1);assert.equal(h.resolved,1);
 assert.ok(h.players.every(p=>p.nectar===10));assert.equal(b.tower.hp,b.tower.max);
});
test('unblocked rolls only hit the threatened ward or the egg when its ward is gone',()=>{
 for(const spicy of [false,true]){
   const g=field(spicy);advance(g,LANTERN[spicy?'spicy':'regular'][0]+.2);
   const {lane,tower}=festivalPath(g);if(spicy)tower.hp=0;
   advance(g,8);assert.equal(g.resolved,1);assert.equal(g.stops,0);
   assert.equal(g.hp,FORD.egg-(spicy?226:0));assert.equal(g.towers[2-lane].hp,FORD.post);
   assert.equal(tower.hp,spicy?0:FORD.post-146);
   advance(g,132.5-g.time);assert.equal(festivalPath(g).lane,g.finalLane);
 }
});
test('the new camera mark buffs the partner only and wears off',()=>{
 const g=field(),camera=allyUnit(g,17),pig=g.spawn(11,0,1,870);
 g.hitUnit(camera,pig,FORD_CARDS[17]);assert.deepEqual(pig.marks,[0,2.6]);
 const start=pig.hp;
 g.hurt(pig,100,0,false,true);assert.equal(pig.hp,start-100);
 g.hurt(pig,100,1,false,true);assert.equal(pig.hp,start-232);
 pig.ice=4;camera.ice=4;advance(g,2.7);
 assert.deepEqual(pig.marks,[0,0]);g.hurt(pig,50,1,false,true);assert.equal(pig.hp,start-282);
});
test('train earns the first impact by moving, splashes nearby pigs and spends its momentum',()=>{
 const g=field(),train=allyUnit(g,16,0,1,250);
 advance(g,2.1);assert.equal(train.runup,150);
 const a=g.spawn(11,1,1,520),b=g.spawn(11,1,2,530),ally=allyUnit(g,1,1,1,519);
 g.hitUnit(train,a,FORD_CARDS[16]);assert.equal(train.runup,0);
 assert.equal(a.x,587);assert.equal(b.x,568);assert.ok(a.hp<a.max-49&&b.hp<b.max);
 assert.equal(ally.max,ally.hp);const hp=b.hp;g.hitUnit(train,a,FORD_CARDS[16]);assert.equal(b.hp,hp);
});
test('fan preview matches the cast, skips empty space and towers, and the king resists knockback',()=>{
 const g=field(),p=g.players[0];
 assert.ok(drop(g,0,3,0,g.towers[3].x));assert.equal(p.nectar,7);
 const pig=g.spawn(0,0,1,990),king=g.spawn(8,0,0,985),ally=allyUnit(g,1,1,0,991);
 assert.deepEqual(fordIntent(g,0,18,{x:990,y:245}).targets,[pig,king]);
 assert.equal(drop(g,0,3,0,990),'');assert.equal(pig.x,1133);assert.equal(king.x,1009);
 assert.equal(pig.slow,1.7);assert.equal(p.nectar,5);assert.equal(ally.hp,ally.max);
});
test('lantern courier only delivers once and gives nothing extra to its owner',()=>{
 const g=field(),lamp=allyUnit(g,19,1,1,719),ally=allyUnit(g,1,0,1,705);
 lamp.age=1;g.tickUnit(lamp);assert.equal(lamp.delivered,0);
 g.tickUnit(lamp);assert.equal(lamp.delivered,1);assert.equal(ally.shield,26);
 g.tickUnit(lamp);assert.deepEqual(g.players.map(p=>p.nectar),[8,7]);
});
test('practice partner can answer and ask for help but cannot confirm its own invitation',()=>{
 const g=field(),bot=new FordPartner(1);g.lights=4;g.act(0,light(1));bot.lights(g);assert.ok(g.invite);
 advance(g,.85);bot.lights(g);assert.equal(g.dragon.mask,2);
 const h=field();h.lights=4;h.spawn(8,0,0);bot.lights(h);bot.lights(h);
 assert.equal(h.invite.owner,1);assert.equal(h.invite.lane,0);assert.equal(h.duets,0);
});
test('duet countdown freezes on disconnect, then the partner may reply after reconnecting',()=>{
 const room=new Room(()=>.24,false,true);room.enter(0);room.enter(1);
 for(let i=0;i<2;i++)room.command(i,{...readyFord(room.game,i),round:1,seq:1});
 room.advance(7.2);room.game.lights=4;
 assert.equal(room.command(0,{...light(0),round:1,seq:2}),'');
 room.advance(1.2);room.leave(1);const state=room.frame().state;
 room.advance(61);assert.deepEqual(viewFrame(room.game),state);
 room.enter(1);assert.deepEqual(viewFrame(room.game),state);
 const g=unpackFrame(state);assert.ok(g.invite.left>4&&g.invite.left<=4.4);
 assert.equal(room.command(1,{...light(1),round:1,seq:2}),'');
 assert.equal(unpackFrame(room.frame().state).dragon.mask,3);
});
test('the same limited emotes are available to each seat and malformed effects never reach a client',()=>{
 const r=new Room(()=>.8,false,true);r.enter(0);r.enter(1);
 const g=r.game;g.act(0,readyFord(g,0,3));g.act(1,readyFord(g,1,2));
 assert.ok(g.act(1,{op:'react',k:4}));
 for(let i=0;i<2;i++){
   assert.equal(g.act(i,{op:'react',k:2}), '');assert.ok(g.act(i,{op:'react',k:3}));
 }
 const f=r.frame();assert.ok(validFrame(f));assert.equal(f.events.length,2);
 for(const [k,extra] of [[FORD_FX.react,{style:99}],[FORD_FX.dragon,{style:4}],[FORD_FX.gift,{owner:2}],[FORD_FX.invite,{lane:4}]]){
   assert.ok(!validFrame({...f,events:[{...f.events[0],k,...extra}]}));
 }
 r.advance(2.5);assert.equal(g.act(1,{op:'react',k:0}),'');
});
test('snapshot validation rejects impossible lantern, courier and photo state',()=>{
 const g=field(true);const u=allyUnit(g,16);u.runup=92;g.lights=4;g.act(1,light(0));
 const state=viewFrame(g),old=unpackFrame(state);assert.equal(old.spicy,true);assert.equal(old.units[0].runup,92);
 for(const edit of [s=>s.fair.pop(),s=>s.fair[1]=5,s=>s.fair[3]=4,s=>s.fair[4]=8,
  s=>s.fair[5]=3,s=>s.fair[7]=NaN,s=>s.fair[8]=1,s=>s.fair[9]=3,s=>s.units[0][18]=151,
  s=>s.units[0][19]=-1,s=>s.units[0][22]=3,s=>s.players[0][0]=-1]){
   const copy=structuredClone(state);edit(copy);assert.throws(()=>unpackFrame(copy,old));
 }
});
test('the album distinguishes victory, two interceptions and two duets',()=>{
 const g=field();
 assert.equal(festivalTrophies(g),0);g.duets=1;g.stops=2;assert.equal(festivalTrophies(g),2);
 g.duets=2;assert.equal(festivalTrophies(g),6);g.play='win';assert.equal(festivalTrophies(g),7);
});
