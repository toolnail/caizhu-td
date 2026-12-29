'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {FordBattle,FordPartner,FORD,FORD_CARDS,FORD_DECKS,FORD_FX,STEP,SIEGE,
 siegeAim,siegeArmor,ramEscort,Room,viewFrame,unpackFrame,validFrame}=require('./common.cjs');
const ready=i=>({op:'ready',cards:FORD_DECKS[i].cards});
function field(seed=321){
 const g=new FordBattle(seed,3);for(const i of [0,1])g.act(i,ready(i));
 g.play='wave';g.prep=0;g.wave=1;g.queue=[];
 return g;
}
function tick(g,s){for(let i=0;i<Math.round(s/STEP);i++)g.step()}
function fire(t){return {op:'cannon',x:t.x,y:t.y}}
function breach(g,l=0){g.hurt(g.towers[l+3],9999,l)}
function ally(g,owner=0,x=740,lane=0,k=2){return g.actor(k,owner,lane,x,FORD.lanes[lane],FORD_CARDS[k])}
test('two locks, optional one-lane assault, full breach and egg loss are authoritative',()=>{
 const g=field(),k=g.keep;
 assert.equal(siegeArmor(g),2);g.hurt(k,99999,1);assert.equal(k.hp,SIEGE.hp);
 assert.ok(g.act(0,fire(k)));assert.equal(g.players[0].load,0);
 breach(g);assert.equal(siegeArmor(g),1);
 g.hurt(k,100,0);assert.equal(k.hp,k.max-Math.round(100*SIEGE.oneGuard));
 breach(g,1);assert.equal(siegeArmor(g),0);const hp=k.hp;
 g.hurt(k,511,2);assert.equal(k.hp,hp);
 g.spawn(8,0,1);g.hurt(k,99999,1);g.clean();
 assert.equal(g.play,'win');assert.ok(g.chief.hp);assert.equal(g.players[0].siege+g.players[1].siege,k.max);
 assert.ok(g.act(0,fire(g.chief)));
 const a=field();breach(a);a.hurt(a.keep,99999,0);a.clean();assert.equal(a.play,'win');
 const b=field();b.hurt(b.towers[0],99999,2);b.clean();assert.equal(b.play,'loss');
});
test('cannon uses a validated point, travel time, private cooldown and one team mark',()=>{
 const g=field(),t=g.towers[3],q=g.players[0],before=viewFrame(g);
 for(const [x,y] of [[Infinity,240],[NaN,235],['1210',200],[500,600],[104,382],[9999,514],[1210,90],[1194,621]])
   assert.ok(g.act(0,{op:'cannon',x,y}));
 assert.deepEqual(viewFrame(g),before);
 assert.equal(g.act(0,{...fire(t),x:t.x+51,y:t.y-82,value:1e9,pair:true}), '');
 assert.equal(q.nectar,7);assert.equal(q.load,SIEGE.load);assert.equal(g.shells[0].pair,false);
 assert.ok(g.act(0,fire(t)));tick(g,.4);assert.equal(t.hp,t.max);
 assert.equal(siegeAim(g,1,fire(t)).pair,true);
 assert.equal(g.act(1,fire(t)),'');assert.equal(g.salvos,1);assert.equal(g.mark,null);
 assert.equal(g.shells.length,2);
 tick(g,.47);assert.equal(t.hp,t.max-161);tick(g,.5);assert.equal(t.hp,t.max-449);
 assert.deepEqual(g.players.map(p=>p.shots),[1,1]);assert.ok(g.act(0,fire(t)));
 tick(g,SIEGE.load);assert.equal(g.act(0,fire(t)),'');
});
test('two distant shots and late shots cannot form a salvo; a mark is not friendly fire',()=>{
 for(const s of [0,5]){
   const g=field(),a=g.towers[3],b=s?a:g.towers[4],friend=ally(g,1,1194);
   friend.ice=12;for(const t of g.towers)t.cd=33;
   const pig=g.spawn(11,0,1,1181);pig.ice=12;
   g.act(0,fire(a));tick(g,s);g.act(1,fire(b));tick(g,1);
   assert.equal(g.salvos,0);assert.equal(friend.hp,friend.max);
   assert.ok(pig.hp<pig.max);assert.equal(g.mark.owner,1);
 }
});
test('mobile allies turn to the keep instead of disappearing after the outpost falls',()=>{
 const g=field();breach(g);g.units=[];g.frost=5;
 const a=ally(g,1,1120,0,5);tick(g,2);
 assert.ok(a.x>1120&&a.y>245);assert.ok(g.keep.hp<g.keep.max);
 assert.equal(g.players[1].siege,g.keep.max-g.keep.hp);
 const b=field();breach(b,0);const u=ally(b,1,1150,1,5);b.frost=5;tick(b,.6);
 assert.ok(u.hp>0);assert.equal(b.keep.hp,b.keep.max);assert.ok(b.towers[4].hp<b.towers[4].max);
});
test('an escort is required, two seats speed up the cart, teamwork credits both',()=>{
 const g=field();breach(g);const cart=g.units.find(u=>u.ram);
 tick(g,1);assert.equal(cart.x,780);assert.equal(ramEscort(g,cart),0);
 const a=ally(g,0,676);a.ice=20;
 tick(g,.6);assert.equal(ramEscort(g,cart),1);const first=cart.x-780;
 const b=ally(g,1,879);b.ice=20;
 tick(g,.6);assert.equal(ramEscort(g,cart),3);assert.ok(cart.x-780-first>first*1.3);
 for(const u of [a,b])u.x=1117;
 g.frost=10;tick(g,6);assert.equal(g.rams,1);assert.ok(!g.units.includes(cart));assert.ok(g.frost>0);
 assert.equal(g.keep.max-g.keep.hp,Math.round(SIEGE.ram*SIEGE.oneGuard));
 assert.ok(g.players.every(p=>p.siege>0));assert.ok(unpackFrame(viewFrame(g)));
});
test('a ram can be lost to pigs and a forward post cannot escort by itself',()=>{
 const g=field();breach(g);const cart=g.units[0];ally(g,0,856,0,9);
 assert.equal(ramEscort(g,cart),0);g.hurt(cart,4000,2);g.clean();tick(g,1);
 assert.equal(g.rams,0);assert.ok(!g.units.includes(cart));assert.equal(g.keep.hp,g.keep.max);
});
test('the mortar locks a place, can be interrupted with a cannon or ice and never hits pigs',()=>{
 for(const method of ['ice','cannon','none']){
   const g=field();breach(g);g.units=[];g.fuse=.08;const target=ally(g,0,751);target.ice=15;
   const foe=g.spawn(0,0,1,786);foe.ice=15;
   tick(g,.15);assert.ok(g.volley);const b=g.volley;
   assert.ok(Math.abs(b.x-751)<9);assert.equal(b.y,245);
   if(method==='ice'){
     assert.equal(g.act(0,{op:'deploy',slot:3,k:7,x:g.keep.x,y:g.keep.y}),'');
     assert.equal(g.volley,null);assert.equal(g.keep.hp,g.keep.max);
   }else if(method==='cannon')assert.equal(g.act(1,fire(g.keep)),'');
   tick(g,5);assert.equal(g.volley,null);assert.equal(foe.hp,foe.max);
   assert.equal(g.interrupts,method==='none'?0:1);
   assert.equal(target.hp===target.max,method!=='none');
 }
});
test('early counterattack replaces the scheduled king, death reloads both players without ending the match',()=>{
 const g=field();breach(g);breach(g,1);g.units=[];g.hurt(g.keep,2250,1);tick(g,.1);
 const boss=g.chief;assert.ok(boss&&boss.king);assert.equal(boss.lane,g.finalLane);
 g.queue=[{time:.2,lane:1-g.finalLane,skin:8,track:1}];tick(g,.3);
 assert.equal(g.boss,boss.id);assert.equal(g.units.filter(v=>v.king).length,1);
 g.players[0].load=15;g.players[1].load=5;g.hurt(boss,9000,1);g.clean();
 assert.deepEqual(g.players.map(p=>p.load),[0,0]);assert.equal(g.play,'wave');assert.equal(g.chief,undefined);
});
test('post-wave-six reinforcements are bounded. Progress never depends on killing a second king',()=>{
 const g=field();g.elapsed=156*30-1;g.time=g.elapsed*STEP;g.resolved=3;
 tick(g,.1);assert.equal(g.wave,6);assert.equal(g.units.length,2);assert.ok(!g.boss);
 for(let i=0;i<10;i++)g.spawn(0,i%2,i%3,1030);
 for(const u of g.units)u.ice=20;
 tick(g,6);assert.equal(g.units.length,12);
});
test('snapshot and visual event validation includes every new timed action',()=>{
 const r=new Room(()=>.23,false,true);r.enter(0);r.enter(1);
 for(const i of [0,1])r.command(i,{...ready(i),round:1,seq:1});
 r.advance(7);const g=r.game;breach(g);g.fuse=0;g.act(0,fire(g.keep));r.advance(.11);
 const v=r.frame();assert.ok(validFrame(v));const old=unpackFrame(v.state);
 assert.ok(old.volley&&old.mark&&old.shells.length&&old.units.some(u=>u.ram));
 r.leave(1);r.advance(35);assert.deepEqual(viewFrame(g),v.state);r.enter(1);
 assert.ok(r.command(1,{op:'cannon',x:0,y:0,round:1,seq:2}));
 assert.equal(r.command(1,{...fire(g.keep),round:1,seq:3}),'');
 assert.ok(r.command(1,{...fire(g.keep),round:1,seq:3}));
 r.advance(.9);assert.equal(unpackFrame(r.frame().state,old).interrupts,1);
 for(const corrupt of [s=>s.siege[0]=-1,s=>s.siege[5]=8,s=>s.siege[3]=3,s=>s.mark[2]=8,
    s=>s.mark[1]=23,s=>s.shells[0][4]=7,s=>s.shells[0][5]=2,s=>s.shells[0][0]=NaN,
    s=>s.players[1][10]=99,s=>s.volley[0]=0,s=>s.volley[2]=19,s=>s.siege[0]--,s=>s.units[0][21]=33]){
   const bad=structuredClone(v.state);corrupt(bad);assert.throws(()=>unpackFrame(bad,old));
 }
 for(const [k,extra] of [[FORD_FX.launch,{style:4}],[FORD_FX.blast,{style:0,value:-1}],
    [FORD_FX.ram,{value:'x'}],[FORD_FX.pull,{owner:2}],[FORD_FX.device,{style:83}]]){
   assert.equal(validFrame({...v,events:[{kind:'ford',k,x:220,y:160,owner:0,...extra}]}),false);
 }
});
test('all five layouts can be cleared by allied commands; check snapshots, win and rematch',()=>{
 for(let theme=0;theme<FORD.themes.length;theme++){
   let cleared=false;
   for(let attempt=0;attempt<5&&!cleared;attempt++){
     const r=new Room(()=>.237+attempt*.1,false,true);r.enter(0);r.enter(1);
     const g=r.game;g.act(0,{op:'scenery',k:theme});const bots=[new FordPartner(0),new FordPartner(1)];
     for(const i of [0,1])g.act(i,ready(i));
     let view;
     for(let i=0;i<8600&&!g.finished;i++){
       for(const b of bots)b.step(g);r.advance(STEP);
       if(i%11===0||g.finished){
         const f=JSON.parse(JSON.stringify(r.frame()));assert.ok(validFrame(f));
         view=unpackFrame(f.state,view);assert.equal(view.keep.hp,g.keep.hp);
         assert.equal(view.isle.uses,g.isle.uses);assert.equal(view.rams,g.rams);
       }
     }
     if(view.play==='win'){
       assert.equal(view.keep.hp,0);assert.ok(view.salvos&&view.isle.uses);
       for(const i of [0,1])assert.equal(r.command(i,{op:'again',round:1,seq:1}),'');
       assert.equal(r.game.keep.hp,SIEGE.hp);assert.equal(r.game.mark,null);assert.equal(r.game.isle.side,-1);
       assert.ok(r.game.players.every(p=>!p.load&&!p.shots&&!p.siege));cleared=true;
     }
   }
   assert.ok(cleared,'theme '+theme);
 }
});
test('landmark call and response follow their moving cart, expire and cannot inject labels',()=>{
 const g=field();breach(g,1);const mark=(who,k)=>g.act(who,{op:'target',k});
 for(const k of [4,7,10,-1,'0',null,NaN,Infinity,4.1])assert.ok(mark(1,k));
 assert.equal(mark(0,8),'');assert.ok(mark(0,2));
 const f=viewFrame(g);assert.equal(unpackFrame(f).pin.owner,0);
 for(const edit of [s=>s.pin[0]=17,s=>s.pin[0]=7,s=>s.pin[1]=2,s=>s.pin[2]=-1,s=>s.pin[3]=9]){
   const bad=structuredClone(f);edit(bad);assert.throws(()=>unpackFrame(bad));
 }
 const b=new FordPartner(1);tick(g,.93);
 const cmd=b.tactic(g);assert.deepEqual(cmd,{op:'target',k:8});g.act(1,cmd);
 assert.equal(b.call,1);assert.equal(g.pin.ack,true);tick(g,2.5);assert.equal(g.pin,null);
 assert.equal(mark(0,8),'');const cart=g.units.find(t=>t.ram);
 g.hurt(cart,9999,2);g.clean();assert.equal(g.pin,null);
});
