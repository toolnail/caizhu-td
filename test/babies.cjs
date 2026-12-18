'use strict';
const {purchase}=require('./common.cjs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Battle,HERO,CAST,STEP,TILE,TOWERS,TYPES,newSite,STAGES,EXPRESS,buildWave,isObstacle,viewFrame,unpackFrame,validFrame,Room}=require('./common.cjs');
const json=x=>JSON.parse(JSON.stringify(x));
const almost=(a,b)=>assert.ok(Math.abs(a-b)<.000001,a+' != '+b);
function scene(hero=0){
 const events=[],g=new Battle(0,1,hero,e=>events.push(e));
 g.sites=[];g.start();g.foes=[];g.fields=[];g.missiles=[];
 const visitor=(skin,d=170)=>g.spawn(CAST[skin].role,0,d,5,false,1,skin);
 const tower=(at,k=TYPES.pea)=>{
   const t=newSite(++g.serial,at.x,at.y,k,0);
   g.sites.push(t);g.updateAura();return t;
 };
 const cast=e=>{e.pulse=0;g.enemySkill(e,STEP)};
 return {g,visitor,tower,cast,events};
}
test('36 keeper abilities are independent of 36 specials in the pig roster',()=>{
 const specials=CAST.filter(v=>v.special);
 const unique=(a,n)=>assert.equal(new Set(a).size,n);
 assert.equal(specials.length,36);
 for(const field of ['tag','tip'])unique(specials.map(e=>e[field]),36);
 for(const field of ['skin','pass','desc'])unique(HERO.map(e=>e[field]),36);
 const encountered=new Set();
 for(const m of [...STAGES,...EXPRESS])for(let w=1;w<=m.waves;w++)for(const offset of [0,114,311,1092]){
   for(const e of buildWave(m.stage,w,false,true,159+m.stage+offset,!!m.track).events)encountered.add(e.skin);
 }
 for(const b of specials){
   assert.ok(encountered.has(b.type),b.name);
   assert.ok(HERO.every(h=>h.skin!==b.type && h.name!==b.name),b.name);
 }
});
test('nine river visitors call a friend, bounce, deliver a parcel, cleanse, score, drink, run, feed and sweep',()=>{
 const cues=new Set();
 for(let k=27;k<=35;k++){
   const {g,visitor,tower,cast,events}=scene(),e=visitor(k),a=visitor(0,144),b=visitor(0,211),t=tower(e);
   e.hp=.47*e.max;
   if(k===27){cast(e);assert.ok(a.dash>0);assert.equal(b.dash,0)}
   if(k===28){
     cast(e);almost(e.shield,e.max*.14);assert.ok(e.hop>0);
     e.shield=0;cast(e);assert.equal(e.shield,0);
   }
   if(k===29){cast(e);assert.ok(b.boost>0&&b.shield>0);assert.equal(a.shield,0)}
   if(k===30){
     a.cold=a.bind=a.slow=a.sticky=a.syrup=a.freeze=1;
     cast(e);assert.equal(a.cold+a.bind+a.slow+a.sticky+a.syrup,0);assert.equal(a.freeze,1);
   }
   if(k===31){
     g.hit(e,2,t);g.hit(e,2,t);assert.equal(e.shield,0);g.hit(e,2,t);almost(e.shield,.1*e.max);
   }
   if(k===32){
     e.sauce=e.expose=1;cast(e);almost(e.hp,.62*e.max);assert.equal(e.sauce+e.expose,0);
     cast(e);almost(e.hp,.62*e.max);
   }
   if(k===33){cast(e);assert.ok(e.hide>0&&e.boost>0);e.hide=0;cast(e);assert.equal(e.hide,0)}
   if(k===34){
     const c=visitor(0,208);
     a.hp=1;b.hp=4;c.hp=8;
     g.hit(e,2000,t);assert.ok(a.hp>1&&b.hp>4);assert.equal(c.hp,8);
   }
   if(k===35){
     const spot=g.m.paths[0].at(e.d+45);
     g.fields=[{kind:'mine',...spot},{kind:'honey',...spot},{kind:'hot',...spot}];
     cast(e);assert.equal(g.fields.length,2);g.enemySkill(e,STEP);assert.equal(g.fields.length,2);
     cast(e);assert.deepEqual(g.fields.map(f=>f.kind),['hot']);
   }
   for(const ev of events)if(ev.kind==='talent')cues.add(ev.skin);
 }
 assert.equal(cues.size,9);
});
test('nine fairy visitors pass a bubble, regenerate, vanish, frost, eclipse, double jump, shelter, roll and protect',()=>{
 for(let k=45;k<=53;k++){
   const {g,visitor,tower,cast,events}=scene(),e=visitor(k),a=visitor(0,131),t=tower(e),t2=tower(a,TYPES.mint);
   a.hp=10;
   switch(k){
   case 45:e.freeze=2;g.walk(e,STEP);assert.equal(e.freeze,0);assert.ok(a.shield>0);break;
   case 46:
     cast(e);assert.equal(a.berries,3);g.walk(a,STEP);const h=a.hp;assert.ok(h>10);
     for(let i=0;i<40;i++)g.walk(a,STEP);
     almost(a.hp-10,(h-10)*3);assert.equal(a.berries,0);break;
   case 47:
     g.hit(e,1,t);assert.ok(e.hide&&e.dash);e.hide=0;g.hit(e,1,t);assert.equal(e.hide,0);break;
   case 48:
     t2.protect=2;cast(e);assert.ok(t.rime>0&&!t2.rime);assert.ok(g.flying(e));
     t.rime=0;e.land=2;cast(e);assert.equal(t.rime,0);break;
   case 49:{
     const normal=g.radius(t);t2.protect=2;
     cast(e);almost(g.radius(t),Math.round(normal*.76));assert.ok(!t2.moon);
     g.grow(t,2.3);assert.equal(g.radius(t),normal);break;
   }
   case 50:
     cast(e);assert.ok(e.hop&&e.rebound);
     for(let i=0;i<11;i++)g.walk(e,STEP);assert.equal(e.hop,0);
     for(let i=0;i<5;i++)g.walk(e,STEP);assert.ok(e.hop&&!e.rebound);break;
   case 51:
     const block={x:e.x+26,y:e.y,object:true,feature:1};g.sites.push(block);cast(e);almost(e.armor,.42);
     g.sites.pop();cast(e);almost(e.armor,.18);break;
   case 52:
     e.hp=e.max/2;cast(e);assert.ok(e.dash>0&&e.armor>.5);
     for(let i=0;i<30;i++)g.walk(e,STEP);almost(e.armor,.27);assert.equal(e.dash,0);break;
   case 53:
     cast(e);assert.ok(a.parasol>0);g.hit(a,4,t);assert.equal(a.hp,10);g.hit(a,4,t);assert.equal(a.hp,6);break;
   }
   assert.ok(events.some(v=>v.kind==='talent'&&v.skin===k),CAST[k].name);
 }
});

test('guardian talents reward accurate shots, resource planning, obstacle clearing and timing',()=>{
 for(let i=18;i<36;i++){
   const {g,visitor,tower}=scene(i),e=visitor(0),t=tower(e);
   const player=g.players[0],gold=player.gold;
   switch(i){
    case 18:
     g.hit(e,5,t);almost(e.cold,.8);almost(e.slow,.24);e.cold=0;
     g.hit(e,5,t);assert.equal(e.cold,0);break;
    case 19:
     t.cool=1;g.hit(e,1e5,t);almost(t.cool,.82);break;
    case 20:{
     const boss=visitor(8);g.hit(boss,100,t,true);almost(boss.max-boss.hp,126);break;
    }
    case 21:{
     const p={x:e.x+180,y:e.y};g.launch(p,e,10,t);g.launch(p,e,10,null);
     almost(g.missiles[0].duration,g.missiles[1].duration*.65);break;
    }
    case 22:{
     const other=visitor(1);g.kills=5;g.hit(e,1e5,t);
     assert.equal(g.missiles.at(-1).e,other);break;
    }
    case 23:
     g.reward();assert.equal(player.gold,gold+52);
     g.loseLife(e);g.reward();assert.equal(player.gold,gold+84);break;
    case 24:
     e.hp=100;g.hit(e,50,t);almost(e.hp,38);break;
    case 25:
     almost(t.perk,.12);t.l=1;g.updateAura();assert.equal(t.perk,0);break;
    case 26:{
     const knight=visitor(2);g.hit(knight,100,t);almost(knight.max-knight.hp,71.2);break;
    }
    case 27:{
     const before=g.hp;g.loseLife(visitor(8));assert.equal(g.hp,before-2);break;
    }
    case 28:assert.equal(g.refund(t),Math.floor(TOWERS[t.k].cost[0]*.85));break;
    case 29:tower(e,TYPES.mint);almost(t.perk,.07);break;
    case 30:g.kills=9;player.cd=[10,.7];g.hit(e,1e5,t);assert.deepEqual(player.cd,[8.5,0]);break;
    case 31:
     for(let j=0;j<3;j++)g.hit(e,1,t);assert.equal(e.expose,0);
     g.hit(e,1,t);almost(e.expose,1.2);break;
    case 32:g.goal={x:e.x,y:e.y};g.hit(e,100,t);almost(e.max-e.hp,118);break;
    case 33:{
     let field=new Battle(0,1,i);field.hp=6;
     for(const block of field.sites.filter(isObstacle).slice(0,3))field.hit(block,1e4,field.sites[0]);
     assert.equal(field.hp,6);field=Battle.resume(json(field.snapshot()));
     field.hit(field.sites.find(isObstacle),1e4,field.sites[0]);
     assert.equal(field.hp,7);break;
    }
    case 34:t.web=t.jam=t.rime=t.moon=1;g.cast(0,0);assert.equal(t.web+t.jam+t.rime+t.moon,0);break;
    case 35:{
     const boss=visitor(8);g.hit(boss,1e9,t);assert.equal(player.gold,gold+CAST[8].gold+60);break;
    }
   }
 }
});
test('two keeper talents work together, activate once per wave and travel with a reconnect',()=>{
 const room=new Room(()=>.368,true);room.enter(0);room.enter(1);
 const g=room.game,first=purchase(g);
 const choose=(w,k)=>assert.equal(g.act(w,{op:'look',k}),'');
 choose(0,25);choose(1,25);
 almost(first.perk,.12);
 const before=g.players.map(p=>p.gold);
 choose(1,12);g.nextWave();
 assert.deepEqual(g.players.map(p=>p.gold),before.map(n=>n+45));
 choose(1,3);assert.ok(g.hasKeeper(12));assert.ok(!g.hasKeeper(3));
 const a=unpackFrame(json(viewFrame(g)));
 assert.equal(a.players[1].look,3);assert.ok(a.hasKeeper(12));assert.ok(!a.hasKeeper(3));
 g.nextWave();assert.ok(g.hasKeeper(3));assert.ok(!g.hasKeeper(12));almost(first.perk,.12);
 const b=unpackFrame(json(viewFrame(g)),a);
 assert.equal(b.attackPower(first),g.attackPower(first));assert.ok(b.hasKeeper(3));
 assert.deepEqual(g.players.map(p=>p.gold),before.map(n=>n+45));
 const bad=json(viewFrame(g));bad.players[0].keeper=104;assert.throws(()=>unpackFrame(bad));
});
test('the guest sees moon shadow, frost and named moves on real room frames',()=>{
 const room=new Room(()=>.168,true);room.enter(0);room.enter(1);const g=room.game;g.nextWave();
 const t=purchase(g);
 for(const skin of [49,48]){
   const e=g.spawn(CAST[skin].role,0,0,1,false,1,skin);
   e.x=t.x;e.y=t.y;e.pulse=0;g.enemySkill(e,STEP);
 }
 const f=json(room.frame());assert.ok(validFrame(f));
 assert.deepEqual(f.events.filter(e=>e.kind==='talent').map(e=>e.skin),[49,48]);
 const guest=unpackFrame(f.state);const gt=guest.getSite(t.id);
 almost(gt.rime,.98);almost(gt.moon,2.2);assert.equal(guest.radius(gt),g.radius(t));
 const fake=json(f);fake.events.find(e=>e.kind==='talent').skin=1;assert.equal(validFrame(fake),false);
});
