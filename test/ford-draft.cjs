'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {FORD,FORD_CARDS,FORD_PLANS,FordBattle,Room,fordOffers,fordFill,fordQueue,
 validFordDraft,validFordDeck,viewFrame,unpackFrame,rngSeed}=require('./common.cjs');

function combinations(values,size,check,choice=[],i=0){
 if(choice.length===size){check(choice.slice());return}
 for(;i<=values.length-size+choice.length;i++){
   choice.push(values[i]);combinations(values,size,check,choice,i+1);choice.pop();
 }
}
const chosen=cards=>({op:'ready',cards});
const draft=cards=>({op:'draft',cards});
const frame=(g,old)=>unpackFrame(JSON.parse(JSON.stringify(viewFrame(g))),old);

test('draft: two distinct reproducible 15-card offers per seed, no repeats within a seat',()=>{
 const roll=rngSeed(712340),freq=[Array(20).fill(0),Array(20).fill(0)];
 for(let n=0;n<4096;n++){
   const seed=Math.floor(roll()*2**32),offers=fordOffers(seed);
   assert.deepEqual(offers,fordOffers(seed));
   assert.ok(offers[0].some(k=>!offers[1].includes(k)));
   for(const [seat,pool] of offers.entries()){
     assert.equal(pool.length,15);assert.equal(new Set(pool).size,15);
     for(const k of pool){assert.ok(FORD_CARDS[k]);freq[seat][k]++}
   }
 }
 // Each of the 20 cards should turn up about 75% of the time on either seat.
 for(const count of freq.flat())assert.ok(count>2850&&count<3300);
});

test('draft: all 15,504 possible deals support four fills with two affordable mobile starters',()=>{
 let deals=0;
 combinations(FORD_CARDS.map(c=>c.k),15,offer=>{
   deals++;
   for(const i of FORD_PLANS.keys()){
     const d=fordFill(offer,i);
     assert.ok(validFordDeck(d,offer));
     const cost=d.slice(0,4).map(k=>FORD_CARDS[k]).filter(q=>q.speed).map(q=>q.cost).sort((a,b)=>a-b);
     assert.ok(cost[0]+cost[1]<=FORD.initial);
     const manual=offer.slice(-3).reverse(),filled=fordFill(offer,i,manual);
     assert.deepEqual(filled.slice(0,manual.length),manual);
     assert.ok(validFordDeck(filled,offer));
   }
 });
 assert.equal(deals,15504);
});

test('draft: all 3,003 ten-card subsets are playable in any order, including all four spells first',()=>{
 const g=new FordBattle(12),p=g.players[0],order=[7,8,13,18];
 let count=0;
 combinations(p.offer,10,d=>{
   count++;
   assert.equal(g.act(0,chosen(d.reverse())),'');
   assert.deepEqual(p.deck,d);
   assert.equal(g.act(0,{op:'ready',undo:true}),'');
 });
 assert.equal(count,3003);
 const custom=fordFill(p.offer,1,order);
 assert.deepEqual(custom.slice(0,4),order);
 assert.equal(g.act(0,chosen(custom)),'');
 assert.deepEqual(p.deck,custom);
 assert.deepEqual(fordFill(p.offer,3,custom),custom);
});

test('draft: per-seat authority rejects malformed and borrowed cards without touching previous choices',()=>{
 const g=new FordBattle(3311),p=g.players[0],own=p.offer.slice(0,10);
 const foreign=g.players[1].offer.find(k=>!p.offer.includes(k)),partial=own.slice(0,4);
 assert.equal(g.act(0,draft(partial)),'');partial.reverse();
 const before=viewFrame(g);
 assert.deepEqual(p.deck,own.slice(0,4));
 for(const v of [undefined,{},NaN,'',null,Array(1),p.offer.slice(0,11),
   ...[foreign,own[1],99,-1,1.2,'1',false,null,NaN].map(k=>[k,...own.slice(1)])]){
   assert.ok(g.act(0,draft(v)));assert.ok(g.act(0,chosen(v)));assert.deepEqual(viewFrame(g),before);
 }
 for(let n=0;n<10;n++){
   const few=own.slice(0,n);
   assert.ok(validFordDraft(few,p.offer));assert.ok(!validFordDeck(few,p.offer));
   assert.ok(g.act(0,chosen(few)));assert.deepEqual(viewFrame(g),before);
 }
 assert.equal(g.act(0,chosen(own)),'');own.reverse();
 const locked=viewFrame(g);
 assert.ok(g.act(0,chosen(own)));assert.ok(g.act(0,draft([])));
 assert.deepEqual(viewFrame(g),locked);
 assert.equal(g.act(0,{op:'ready',undo:true}),'');
 assert.equal(g.act(0,draft([])),'');assert.deepEqual(p.deck,[]);
});

test('draft: room rejoin, difficulty and scene changes keep both deals, only rematch redeals',()=>{
 const r=new Room(()=>.473,false,true);r.enter(0);r.enter(1);
 const seq=[0,0],send=(who,c,round=r.round)=>r.command(who,{...c,seq:++seq[who],round});
 const offers=r.game.players.map(p=>p.offer.slice()),picks=offers.map(o=>o.slice(2,12));
 for(let n=1;n<=10;n++){
   for(let i=0;i<2;i++)assert.equal(send(i,draft(picks[i].slice(0,n))),'');
   r.leave(n%2);r.advance(10);r.enter(n%2);
   const view=frame(r.game);assert.equal(view.play,'pick');
   for(const [i,p] of view.players.entries()){
     assert.deepEqual(p.offer,offers[i]);assert.deepEqual(p.deck,picks[i].slice(0,n));
   }
 }
 assert.equal(send(1,chosen(picks[1])),'');
 assert.equal(send(0,{op:'scenery',k:4}),'');
 assert.equal(send(0,{op:'spicy',on:true}),'');
 const view=frame(r.game);
 assert.equal(view.players[1].ready,false);
 for(const [i,p] of view.players.entries()){
   assert.deepEqual(p.offer,offers[i]);assert.deepEqual(p.deck,picks[i]);
   assert.equal(send(i,chosen(picks[i])),'');
 }
 for(let i=0;i<2;i++){
   assert.ok(send(i,draft([])));assert.ok(send(i,{op:'ready',undo:true}));
 }
 assert.equal(frame(r.game,view).play,'ready');
 r.advance(230);assert.equal(r.game.play,'loss');
 for(let i=0;i<2;i++)assert.equal(send(i,{op:'again'}),'');
 assert.equal(r.round,2);
 for(const [i,p] of frame(r.game).players.entries()){
   assert.notDeepEqual(p.offer,offers[i]);assert.deepEqual(p.deck,[]);assert.equal(p.ready,false);
   assert.ok(send(i,chosen(picks[i]),1));
 }
});

test('draft: the online player can keep choosing during a reconnect but cannot start alone',()=>{
 const r=new Room(()=>.52,false,true);r.enter(0);r.enter(1);
 for(const i of [0,1]){
   const other=1-i,offer=r.game.players[i].offer,partial=offer.slice(1,6);
   r.leave(other);
   assert.ok(r.command(other,{...draft([]),round:1,seq:1}));
   assert.equal(r.command(i,{...draft(partial),round:1,seq:1}),'');
   assert.ok(r.command(i,{...chosen(offer.slice(0,10)),round:1,seq:2}));
   r.advance(50);r.enter(other);
   const g=unpackFrame(r.frame().state);
   assert.equal(g.play,'pick');assert.deepEqual(g.players[i].deck,partial);
   assert.deepEqual(g.players[i].offer,offer);assert.equal(g.players[i].ready,false);
 }
});

test('draft: after 600 deployments each, hands, next card and reserves remain the original ten',()=>{
 const g=new FordBattle(251),decks=g.players.map(p=>p.offer.filter(k=>FORD_CARDS[k].speed).slice(0,10));
 for(const i of [0,1])assert.equal(g.act(i,chosen(decks[i])),'');
 let old=frame(g);const random=rngSeed(919);
 const seen=[new Set(),new Set()];
 for(let n=0;n<600;n++){
   for(const [i,p] of g.players.entries()){
     p.lock=0;p.nectar=10;g.units=[];
     const slot=Math.floor(random()*4),k=p.deck[slot],x=414,y=i?520:237;
     const before=p.deck.slice(),extra=p.offer.find(k=>!decks[i].includes(k));
     assert.ok(g.act(i,{op:'deploy',slot,k:extra,x,y}));assert.deepEqual(p.deck,before);
     assert.equal(g.act(i,{op:'deploy',slot,k,x,y}),'');seen[i].add(k);
     assert.equal(p.deck[slot],before[4]);assert.equal(p.deck.at(-1),k);
     assert.deepEqual(p.deck.slice(4,-1),before.slice(5));
     assert.deepEqual(new Set(p.deck),new Set(decks[i]));
   }
   old=frame(g,n%23?old:null);
   for(const [i,p] of old.players.entries())assert.deepEqual(p.deck,g.players[i].deck);
 }
 for(const i of [0,1])assert.deepEqual(seen[i],new Set(decks[i]));
 let d=decks[0];for(let n=0;n<=FORD.deck-FORD.hand;n++)d=fordQueue(d,2);
 assert.deepEqual(d,decks[0]);
});

test('draft: snapshots reject holes, false starts and injecting a spare after the battle began',()=>{
 const g=new FordBattle(3311),[a,b]=g.players;
 g.act(0,draft(a.offer.slice(0,3)));
 const corrupt=f=>{const v=viewFrame(g);f(v);return v};
 for(const edit of [v=>v.players[0].pop(),v=>v.players[0].push(0),v=>v.players[0].splice(-10,1,-1),
    v=>v.players[0].splice(-1,1,a.offer[4]),v=>v.players[0].splice(-11,1,1),v=>v.play='ready']){
   assert.throws(()=>unpackFrame(corrupt(edit)));
 }
 g.act(0,chosen(a.offer.slice(0,10)));g.act(1,chosen(b.offer.slice(0,10)));
 const old=frame(g);
 for(const k of [-1,a.offer[1],b.offer.find(k=>!a.offer.includes(k)),a.offer[11]]){
   const s=corrupt(v=>v.players[0].splice(-10,1,k));assert.throws(()=>unpackFrame(s,old));
 }
});
