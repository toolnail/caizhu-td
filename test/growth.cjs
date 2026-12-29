'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {FordBattle,Room,FORD,FORD_CARDS,FORD_FX,GROW,TALENTS,readyFord,fordStats,fordIntent,upgradeCost,
  viewFrame,unpackFrame,validFrame}=require('./common.cjs');
function field(k){
 let g;
 for(let seed=1;seed<200;seed++){
   g=new FordBattle(seed,2);if(g.players.every(p=>p.offer.includes(k)))break;
 }
 for(const i of [0,1])assert.equal(g.act(i,readyFord(g,i,i,[k])), '');
 g.prep=0;g.queue=[];g.play='wave';g.wave=1;
 return g;
}
function earn(g,n=1){
 for(let i=0;i<n*GROW.step;i++){
   const u=g.spawn(1,0,1);g.hurt(u,99999,0);g.hurt(u,99999,0);
 }
 g.clean();
}
function rank(g,k,goal=3){
 earn(g,goal===3?4:1);
 while(g.players[0].ranks[k]<goal)assert.equal(g.act(0,{op:'upgrade',k}),'');
 return fordStats(g.players[0],k);
}
function drop(g,k,x=490,y=245,i=0){
 assert.equal(g.act(i,{op:'deploy',slot:0,k,x,y}),'');
 return g.units.find(u=>u.owner===i&&u.k===k);
}
test('every card can grow twice, original deck, player and base definitions remain independent',()=>{
 const base=structuredClone(FORD_CARDS);
 assert.equal(TALENTS.length,FORD_CARDS.length);
 assert.equal(new Set(TALENTS.map(v=>v[0])).size,20);
 for(const c of FORD_CARDS){
   const g=field(c.k),[p,q]=g.players,deck=p.deck.slice();
   assert.equal(upgradeCost(p,c.k),2);
   assert.ok(g.act(0,{op:'upgrade',k:c.k}));
   earn(g,4);
   for(const level of [1,2]){
     assert.equal(g.act(0,{op:'upgrade',k:c.k,rank:level}),'');
     assert.ok(g.act(0,{op:'upgrade',k:c.k,rank:level}));
     const stats=fordStats(p,c.k);
     assert.ok(stats.power>c.power);assert.equal(stats.level,level+1);
     assert.equal(stats.top,level===2);
     if(!c.spell){assert.ok(stats.hp>c.hp);assert.ok(stats.delay<c.delay)}
     assert.equal(upgradeCost(p,c.k),level===1?3:0);
     assert.deepEqual(unpackFrame(viewFrame(g)).players[0].ranks,p.ranks);
   }
   assert.ok(g.act(0,{op:'upgrade',k:c.k}));
   assert.deepEqual(p.deck,deck);assert.equal(p.stars,0);assert.equal(q.stars,5);
   assert.equal(q.ranks[c.k],1);assert.equal(p.nectar,FORD.initial);
 }
 assert.deepEqual(FORD_CARDS,base);
});
test('one first link and each five different kills feed both balances; invalid upgrades cannot spend',()=>{
 const g=field(0),p=g.players[0],s=g.players[1];
 drop(g,0);drop(g,0,412,247,1);assert.equal(p.stars,2);assert.equal(s.stars,2);
 earn(g,2);assert.equal(p.stars,4);assert.equal(s.stars,4);assert.equal(g.kills,10);
 for(const k of [undefined,'0',true,NaN,-1,1.1,20,p.offer.find(k=>!p.deck.includes(k))]){
   const snap=viewFrame(g);assert.ok(g.act(0,{op:'upgrade',k}));assert.deepEqual(viewFrame(g),snap);
 }
 assert.equal(g.act(0,{op:'upgrade',k:0}),'');assert.equal(s.stars,4);assert.equal(p.stars,2);
 g.play='loss';assert.ok(g.act(1,{op:'upgrade',k:0}));
 const h=new FordBattle(9);assert.ok(h.act(0,{op:'upgrade',k:h.players[0].offer[0]}));
});
test('promotion preserves existing wounds, reduces attack time, skips partners and shared rams',()=>{
 const g=field(16),u=drop(g,16),v=drop(g,16,432,510,1),oldMax=u.max;
 const ram=g.actor(16,0,0,780,245,{hp:560});ram.ram=1;
 g.hurt(u,83,2);u.cd=.75;const missing=u.max-u.hp;
 const top=rank(g,16);
 assert.ok(u.max>oldMax);assert.equal(u.max,top.hp);assert.ok(u.cd<.75);
 assert.equal(u.max-u.hp,missing);assert.equal(v.max,oldMax);
 assert.equal(ram.hp,560);assert.equal(ram.runup,0);assert.equal(u.runup,150);
 const z=g.spawn(2,0,1,522);u.runup=95;g.hitUnit(u,z,top);assert.equal(u.runup,0);
});
test('top marching teams, protection and healing affect the intended units',()=>{
 for(const k of [1,12]){
   const g=field(k);rank(g,k);drop(g,k);assert.equal(g.units.length,3);
   if(k===12)assert.ok(g.units.every(u=>u.shield===26));
   const h=field(k);drop(h,k);rank(h,k);
   assert.equal(h.units.length,FORD_CARDS[k].count);
   if(k===12)assert.ok(h.units.every(u=>u.shield===26));
 }
 const g=field(2),u=drop(g,2),v=g.actor(5,1,0,509,245,FORD_CARDS[5]);
 rank(g,2);u.age=2;u.shield=0;g.tickUnit(u);assert.equal(u.shield,44);assert.equal(v.shield,44);
 v.shield=0;g.tickUnit(u);assert.equal(v.shield,0);
 const h=field(4),c=rank(h,4),doc=drop(h,4);
 const patients=[0,1,2].map(i=>h.actor(2,1,+(i===2),522,245,FORD_CARDS[2]));
 for(const a of patients)a.hp=101;
 doc.age=2;h.tickUnit(doc);assert.equal(patients[0].hp,101+c.heal);
 assert.equal(patients[1].hp,101+Math.round(c.heal*.7));assert.equal(patients[2].hp,101);
});
test('all four spells unlock their advertised radii, wall damage, shields or stronger wind',()=>{
 const g=field(7),target=g.spawn(2,0,1,660);
 assert.equal(fordIntent(g,0,7,{x:505,y:245}).targets.length,0);
 const mint=rank(g,7);assert.equal(mint.range,FORD_CARDS[7].range+32);
 drop(g,7,505);assert.equal(target.ice,4.6);
 const h=field(8),rocket=rank(h,8),wall=h.towers[3];drop(h,8,1194);
 assert.equal(wall.hp,wall.max-rocket.power);
 const q=field(13),friend=q.actor(2,1,0,514,245,FORD_CARDS[2]);rank(q,13);
 drop(q,13);assert.equal(friend.shield,48);assert.equal(friend.hp,friend.max);
 const s=field(18),pig=s.spawn(2,0,1,512);rank(s,18);drop(s,18);
 assert.ok(pig.x>700);assert.equal(pig.slow,3);
});
test('each offensive talent has a distinct real effect on its target or neighbours',()=>{
 for(const k of [0,3,6,9,10,11,14,15,17]){
   const g=field(k),c=rank(g,k),u=drop(g,k);
   const herd=Array.from({length:6},(_,i)=>g.spawn(2,0,1,532+i*(k===6?138:25)));
   const [a,b]=herd;
   u.shots=k===9?4:3;g.hitUnit(u,a,c);
   switch(c.id){
   case 'glove':assert.equal(b.ice,1.1);break;
   case 'melon':assert.equal(b.slow,2);break;
   case 'book':assert.equal(herd.filter(t=>t.hp<t.max).length,5);break;
   case 'chime':assert.equal(a.ice,1.5);break;
   case 'bamboo':assert.ok(b.x>590);break;
   case 'carrot':assert.ok(b.hp<b.max);assert.equal(herd[2].hp,herd[2].max);break;
   case 'water':assert.equal(b.ice,1.1);break;
   case 'forge':assert.equal(c.splash,124);assert.ok(b.x>570);break;
   case 'camera':assert.equal(b.marks[1],2.6);assert.equal(b.marks[0],0);break;
   }
 }
});
test('the dive is once per plane and the first crossing gives both seats nectar plus one light',()=>{
 const g=field(5),stats=rank(g,5),plane=drop(g,5);
 g.towers[3].hp=g.towers[4].hp=0;g.volley={x:510,y:215,left:1};
 g.hitUnit(plane,g.keep,stats);assert.equal(g.interrupts,1);
 assert.equal(g.keep.max-g.keep.hp,120+stats.power*2);
 const prior=g.keep.hp;g.hitUnit(plane,g.keep,stats);assert.equal(prior-g.keep.hp,stats.power*2);
 const h=field(19);rank(h,19);const u=drop(h,19);u.x=728;u.age=1;
 const before=h.players.map(p=>p.nectar);h.tickUnit(u);h.tickUnit(u);
 assert.deepEqual(h.players.map(p=>p.nectar),before.map(n=>n+1));assert.equal(h.lights,1);
});
test('wire rejects forged budgets, invalid or off-deck levels and duplicate commands. Rematch resets both',()=>{
 const r=new Room(()=>.432,false,true);r.enter(0);r.enter(1);const g=r.game;
 for(const i of [0,1])g.act(i,readyFord(g,i));
 earn(g);const k=g.players[0].deck[0],cmd={op:'upgrade',k,round:1,seq:1};
 assert.equal(r.command(0,cmd),'');assert.ok(r.command(0,cmd));
 const snap=viewFrame(g),p=unpackFrame(snap);
 assert.equal(p.players[0].ranks[k],2);assert.equal(p.players[1].ranks[k],1);
 const frame=r.frame();assert.ok(validFrame(frame));
 const event=frame.events.find(e=>e.k===FORD_FX.rank);assert.equal(event.kid,k);
 event.kid=20;assert.equal(validFrame(frame),false);
 for(const bad of [s=>s.growth.pop(),s=>s.growth[0].pop(),s=>s.growth[0][0]++,s=>s.growth[1][0]=-1,
   s=>s.growth[0][k+1]=4,s=>s.growth[0][k+1]=1.3,s=>{
     const j=g.players[0].offer.find(k=>!g.players[0].deck.includes(k));
     s.growth[0][k+1]=1;s.growth[0][j+1]=2;
   }]){
   const s=structuredClone(snap);bad(s);assert.throws(()=>unpackFrame(s,p));
 }
 r.createGame();
 for(const a of r.game.players){assert.equal(a.stars,GROW.start);assert.ok(a.ranks.every(v=>v===1))}
});
