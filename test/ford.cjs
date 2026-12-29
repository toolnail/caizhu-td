'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {FordBattle,FordPartner,FORD,FORD_CARDS,readyFord,FORD_PLANS,fordFill,FORD_PIGS,fordEnvelope,fordQueue,
  fordWaves,validFordDeck,CAST,TOWERS,HERO,Room,unpackFrame,validFrame,viewFrame,STEP}=require('./common.cjs');
// Seed 12 offers both spell test combinations and a guard/pea opening.
function match(first=[],second=[]){
 const g=new FordBattle(12);
 assert.equal(g.act(0,readyFord(g,0,0,first)),'');
 assert.equal(g.act(1,readyFord(g,1,1,second)),'');return g;
}
function drop(g,seat,slot,x=440,y=245){
 return g.act(seat,{op:'deploy',k:g.players[seat].deck[slot],slot,x,y});
}
function steps(g,n){for(let i=0;i<n;i++)g.step()}
test('two allied seats opt in independently and cannot exchange decks after the start',()=>{
 const g=new FordBattle(97),a=readyFord(g,0);
 assert.equal(g.act(0,a),'');steps(g,470);assert.equal(g.play,'pick');assert.equal(g.time,0);
 assert.ok(drop(g,0,0));assert.equal(g.act(0,{op:'ready',undo:true}),'');
 assert.equal(g.act(1,readyFord(g,1,2)),'');assert.equal(g.play,'pick');
 assert.equal(g.act(0,a),'');assert.equal(g.play,'ready');assert.ok(g.act(1,readyFord(g,1,0)));
 assert.ok(g.act(0,{op:'cast',k:1}));assert.ok(g.act(1,{op:'sell',id:1}));
 assert.deepEqual(g.players[1].deck,readyFord(g,1,2).cards);
});
test('every card is illustrated, preset and custom deck limits and fixed-slot cycling',()=>{
 for(const c of FORD_CARDS)assert.ok((c.lead?HERO:TOWERS)[c.skin]);
 assert.equal(FORD_CARDS.length,20);
 const {offer}=new FordBattle(12).players[0];
 for(const i of FORD_PLANS.keys())assert.ok(validFordDeck(fordFill(offer,i),offer));
 const deck=fordFill(offer,0);
 for(const bad of [null,deck.slice(0,8),deck.concat(5),...[deck[2],20,'7'].map(k=>[k,...deck.slice(1)])])
   assert.equal(validFordDeck(bad,offer),false);
 let next=deck;
 for(let i=0;i<7;i++){
   next=fordQueue(next,2);
   assert.deepEqual([next[0],next[1],next[3]],[deck[0],deck[1],deck[3]]);
   assert.ok(validFordDeck(next,offer));
 }
 assert.deepEqual(next,deck);
});
test('each hand and nectar supply is independent, never charges twice or on invalid coordinates',()=>{
 const g=match(),p=g.players[0],other=g.players[1];
 for(const [x,y] of [[Infinity,215],[NaN,215],[320,'230'],[-1,215],[820,215],[310,41],[180,625]]){
   assert.ok(drop(g,0,1,x,y));
 }
 assert.equal(p.nectar,7);assert.equal(p.played,0);
 assert.equal(drop(g,0,1),'');assert.equal(g.units.length,2);assert.equal(p.nectar,5);
 assert.equal(other.nectar,7);assert.deepEqual(other.deck,readyFord(g,1).cards);
 assert.ok(g.act(0,{op:'deploy',slot:1,k:1,x:210,y:515}));
 assert.ok(drop(g,0,0));steps(g,12);p.nectar=1.99;assert.ok(drop(g,0,0));
 assert.equal(p.played,1);assert.ok(g.units.every(a=>a.owner===0));
});
test('nectar regeneration reaches 10 and doubles at wave five',()=>{
 const a=match(),b=match();
 a.prep=b.prep=0;a.play=b.play='wave';b.time=FORD.rapid;b.elapsed=Math.round(b.time/STEP);b.pointer=b.queue.length;
 a.players[0].nectar=b.players[0].nectar=0;steps(a,55);steps(b,55);
 assert.ok(Math.abs(b.players[0].nectar-2*a.players[0].nectar)<1e-6);steps(a,720);assert.equal(a.players[0].nectar,10);
});
test('both players can deploy on either road and only a different player can complete a link',()=>{
 const g=match();
 assert.equal(drop(g,0,1),'');steps(g,13);assert.equal(drop(g,0,0),'');
 assert.equal(g.bonds[0].rally,0);assert.equal(drop(g,1,1,350,531),'');assert.equal(g.bonds[0].rally,0);
 steps(g,14);assert.equal(drop(g,1,0),'');assert.equal(g.bonds[0].rally,4.5);
 assert.equal(g.bonds[1].rally,0);assert.deepEqual(g.players.map(p=>p.links),[1,1]);
 steps(g,150);assert.equal(g.bonds[0].rally,0);
 const late=match();drop(late,0,0);steps(late,112);drop(late,1,1);assert.equal(late.bonds[0].rally,0);
});
test('forward foothold belongs to both seats, does not unlock the other road, no buildings in water',()=>{
 const g=match();
 assert.ok(drop(g,0,1,872,214));g.hurt(g.towers[3],9999,0);
 assert.deepEqual(g.players.map(p=>p.nectar),[9,9]);
 assert.ok(drop(g,0,1,900,510));assert.ok(drop(g,0,1,704,310));
 assert.equal(drop(g,0,1,891,210),'');assert.equal(drop(g,1,0,730,231),'');
 assert.equal(fordEnvelope(g,9,{x:704,y:245}).ok,false);assert.equal(fordEnvelope(g,9,{x:890,y:245}).ok,true);
 assert.equal(fordEnvelope(g,8,{x:701,y:344}).ok,true);assert.equal(g.units[2].lane,0);
});
test('no friendly fire from direct damage, fire, splash or frost. Tea heals teammates and buildings',()=>{
 const g=match([],[8,7,13]),p=g.players[1];
 drop(g,0,1,339,245);
 const u=g.units[0],w=g.towers[1],pork=g.spawn(2,0,1,339);
 g.hurt(u,1000,1);g.hurt(w,5000,0);assert.equal(u.hp,u.max);assert.equal(w.hp,w.max);
 g.hurt(u,33,2);g.hurt(w,100,2);
 assert.equal(drop(g,1,0,337,245),'');assert.equal(u.hp,u.max-33);assert.ok(pork.hp<pork.max);
 steps(g,10);assert.equal(drop(g,1,1,337,245),'');assert.ok(pork.ice>0);assert.equal(u.ice,0);
 steps(g,10);p.nectar=2;assert.equal(drop(g,1,2,337,245),'');
 assert.equal(u.hp,u.max);assert.equal(w.hp,w.max-25);assert.equal(p.healed,108);
});
test('spells without a valid target do not consume cards, and the group and outpost cards behave differently',()=>{
 const g=match([7,8,13,12,9]),p=g.players[0];
 for(const s of [0,1,2])assert.ok(drop(g,0,s));
 assert.equal(p.nectar,7);assert.equal(drop(g,0,3),'');assert.equal(g.units.length,3);
 steps(g,12);assert.ok(drop(g,0,3,308,245));assert.equal(drop(g,0,3,412,245),'');
 const post=g.units.at(-1),scout=g.units[0];steps(g,203);
 assert.ok(scout.x>post.x);assert.equal(post.x,412);assert.equal(post.y,245);
 post.age=24;g.step();assert.ok(!g.units.includes(post));
});
test('waves grow two at a time with only pig costumes, a stable specialist roster and one final king',()=>{
 for(let s=0;s<120;s++){
   const raid=fordWaves(s*910903),chief=[];
   assert.ok([3,4].includes(raid.visitors.length));assert.equal(new Set(raid.visitors).size,raid.visitors.length);
   assert.deepEqual(raid.waves.map(w=>w.rows.length),[10,12,14,16,18,20]);
   let last=-1;
   for(const [i,wave] of raid.waves.entries())for(const q of wave.rows){
     assert.ok(q.time>last);last=q.time;
     assert.ok(CAST[q.skin].name.endsWith('猪')||q.skin===8);assert.ok(FORD_PIGS[q.skin]);
     if(q.skin>8)assert.ok(raid.visitors.includes(q.skin));
     if(q.skin===8)chief.push([i,q.lane]);
   }
   assert.deepEqual(chief,[[5,raid.waves[5].lane]]);
 }
});
test('boss summons escorts once. Defeating him does not end the siege',()=>{
 const g=match(),boss=g.spawn(8,0,1,1152);
 g.hurt(boss,Math.ceil(boss.max/2),0);boss.ability=0;g.pigSkill(boss,'king');g.pigSkill(boss,'king');assert.equal(g.units.length,3);
 g.hurt(boss,9000,1);g.clean();assert.equal(g.finished,false);assert.ok(g.hp>0);
 const lost=match();steps(lost,5400);assert.equal(lost.play,'loss');assert.equal(lost.hp,0);
});
test('an offline room freezes, reconnect preserves hand and health, two votes restart with a new theme',()=>{
 const r=new Room(()=>.276,false,true);r.enter(0);r.enter(1);
 for(let i=0;i<2;i++)assert.equal(r.command(i,{...readyFord(r.game,i),round:1,seq:1}),'');
 const c={op:'deploy',k:2,slot:0,x:371,y:520,round:1,seq:2};
 assert.equal(r.command(0,c),'');assert.ok(r.command(0,c));
 r.advance(9);r.leave(1);const before=viewFrame(r.game);r.advance(42);
 assert.deepEqual(before,viewFrame(r.game));assert.ok(r.command(0,{...c,seq:3}));
 r.enter(1);assert.deepEqual(before,viewFrame(r.game));r.advance(200);assert.ok(r.game.finished);
 const theme=r.game.theme;
 for(let i=0;i<2;i++)assert.equal(r.command(i,{op:'again',seq:5,round:1}),'');
 assert.equal(r.round,2);assert.equal(r.game.play,'pick');assert.notEqual(r.game.theme,theme);
 assert.ok(r.command(0,{...readyFord(r.game,0),round:1,seq:6}));
});
test('room frames reject invalid cards, IDs, effects, impossible banks and non-numeric coordinates',()=>{
 const r=new Room(()=>.732,false,true);r.enter(0);r.enter(1);const g=r.game;
 g.act(0,readyFord(g,0));g.act(1,readyFord(g,1));drop(g,0,1);r.advance(8);
 const f=r.frame();assert.ok(validFrame(f));const old=unpackFrame(f.state);
 assert.equal(old.name,g.name);assert.equal(old.wave,g.wave);assert.equal(old.units.length,g.units.length);
 for(const edit of [s=>s.players[0][1]=11,s=>s.players[0][10]=99,s=>s.towers[0][0]=-1,s=>s.bonds[1][0]=18,
   s=>s.units[1][0]=s.units[0][0],s=>s.units[0][3]=4,s=>s.units[0][4]=NaN,s=>s.theme=44]){
   const copy=structuredClone(f.state);edit(copy);assert.throws(()=>unpackFrame(copy,old));
 }
 assert.ok(!validFrame({...f,events:[{kind:'ford',x:931,y:450,k:91}]}));
});
test('a coordinated pair can win using ordinary commands, with all events and frames decoded on both seats',()=>{
 const r=new Room(()=>.437,false,true);r.enter(0);r.enter(1);
 const bots=[new FordPartner(0),new FordPartner(1)];
 for(let i=0;i<2;i++)r.command(i,{...readyFord(r.game,i),seq:1,round:1});
 let copy;
 for(let t=0;t<7100&&!r.game.finished;t++){
   for(const bot of bots)bot.step(r.game);
   r.advance(STEP);
   if(t%5===0||r.game.finished){
     const f=JSON.parse(JSON.stringify(r.frame()));assert.ok(validFrame(f));copy=unpackFrame(f.state,copy);
     assert.equal(r.game.kills,copy.kills);assert.equal(r.game.hp,copy.hp);
   }
 }
 assert.equal(copy.play,'win');assert.equal(copy.keep.hp,0);assert.ok(copy.players.every(p=>p.played>5&&p.links>1));
});
