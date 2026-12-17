'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {TOWERS,TYPES,GROUND_ONLY,Battle,newSite,makeRoute,STEP}=require('./common.cjs');
const approx=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' should be '+b);
const species=new Set();
function rig(id,level=0){
 species.add(id);
 const log=[];
 const g=new Battle(0,1,0,e=>log.push(e));g.start();
 g.m={...g.m,paths:[makeRoute([[0,270],[1200,270]])]};
 g.goal=g.m.paths[0].end;
 const t=newSite(++g.serial,375,355,TYPES[id],0);t.l=level;
 g.sites=[t];g.updateAura();
 const add=(k,x=450,y=367,l=0)=>{
   const a=newSite(++g.serial,x,y,TYPES[k],0);a.l=l;g.sites.push(a);g.updateAura();return a;
 };
 function spawn(type=0,d=385,hp=5000){
   const e=g.spawn(type,0,d);e.hp=e.max=hp;
   return e;
 }
 function attack(...foes){
   g.attack(t,foes.length?foes:g.targets(t));
   const shots=g.missiles.splice(0);for(const s of shots)g.impact(s);
   return shots;
 }
 return {g,t,add,spawn,attack,log,power:TOWERS[t.k].dmg[level]};
}

test('rapid-fire peas reset, mint slows groups, tomato strips armor, corn chains, cactus anti-air and sunflower income',()=>{
 {
   const {spawn,attack,t,power}=rig('pea',2),a=spawn(),b=spawn();
   approx(attack(a)[0].power,power);approx(attack(a)[0].power,power*1.12);
   assert.equal(attack(a).length,2);for(let i=0;i<8;i++)attack(a);
   assert.equal(t.combo,6);approx(attack(b)[0].power,power);
 }
 {
   const {spawn,attack}=rig('mint',2),a=spawn(),b=spawn(0,435);attack(a);
   assert.equal(b.slow,.5);assert.equal(a.cold,1.8);assert.ok(a.hp<b.hp);
 }
 {
   const {g,spawn,attack,power}=rig('tomato',2),a=spawn(2),b=spawn(11,427);attack(a);
   approx(a.max-a.hp,power*1.18);assert.ok(a.sauce&&b.sauce&&b.expose);
   const h=b.hp;g.hit(b,50);approx(h-b.hp,59);
 }
 {
   const {spawn,attack,power}=rig('corn'),a=Array.from({length:7},(_,i)=>spawn(0,385+60*i));attack(a[0]);
   assert.equal(a.filter(e=>e.hp<e.max).length,4);approx(a[3].max-a[3].hp,power*.85**3);
 }
 {
   const {spawn,attack,power}=rig('cactus'),a=spawn(),b=spawn(12);assert.equal(attack().length,2);
   approx(a.max-a.hp,power);approx(b.max-b.hp,power*2);
 }
 {
   const {g,t}=rig('sun',2),p=g.players[0],money=p.gold;
   t.timer=8.99;g.grow(t,.04);assert.equal(t.earned,39);assert.equal(p.gold,money+39);
 }
});
test('six different blast patterns including delayed and road-bound moves',()=>{
 {
   const {spawn,attack}=rig('melon'),a=spawn(),b=spawn(0,395),c=spawn(0,465);
   attack(a);assert.ok(a.hp<c.hp&&c.hp<b.hp&&b.hp===b.max);
 }
 {
   const {spawn,attack,g}=rig('chili'),a=spawn(),b=spawn(0,316),bird=spawn(12,316);attack(a);
   assert.equal(g.fields.length,4);g.tickFields(STEP);assert.ok(b.hp<b.max);assert.equal(bird.hp,bird.max);
 }
 {
   const {spawn,attack,g}=rig('cherry'),a=spawn(),b=spawn(0,501);attack(a);
   assert.equal(b.hp,b.max);g.tickFields(.62);assert.ok(b.hp<b.max);assert.equal(g.fields.length,0);
 }
 {
   const {spawn,attack,g}=rig('pumpkin'),a=spawn(),b=spawn(0,282),bird=spawn(12,270);attack(a);
   assert.equal(b.hp,b.max);for(let i=0;i<32;i++)g.tickFields(STEP);
   assert.ok(b.hp<b.max);assert.equal(a.hp,b.hp);assert.equal(bird.hp,bird.max);
 }
 {
   const {spawn,attack,power}=rig('grape'),a=spawn(),b=spawn();assert.equal(attack(a).length,5);
   approx(a.max-a.hp,4*power);const aa=a.hp;attack(a,b);approx(aa-a.hp,3*power);approx(b.max-b.hp,2*power);
 }
 {
   const {spawn,attack,g}=rig('pineapple'),a=spawn(),b=spawn(0,378);a.shield=b.shield=700;
   attack(a);g.tickFields(.15);assert.equal(a.shield,700);
   const c=spawn();g.tickFields(STEP);assert.equal(a.shield,0);assert.ok(a.hp<a.max&&c.hp<c.max);
   g.foes=[a];const h=a.hp;attack(a);g.tickFields(2.1);assert.ok(a.hp<h);
 }
});
test('bind immunity, silencing, slips, fear, sleep and one-way propagation of a shared hit',()=>{
 {
   const {spawn,attack}=rig('gourd'),a=spawn(),b=spawn(0,340),c=spawn(0,322);attack(a);
   assert.ok(a.bind&&b.bind&&a.immune);assert.equal(c.bind,0);
   a.bind=0;attack(a);assert.equal(a.bind,0);
 }
 {
   const {g,spawn,attack}=rig('onion'),a=spawn(15),b=spawn(10,335);a.hide=a.boost=b.charge=b.dash=1;attack(a);
   assert.ok(a.mute&&b.mute);assert.equal(a.hide+a.boost+b.dash+b.charge,0);
   a.pulse=0;g.enemySkill(a,STEP);assert.equal(a.hide,0);
 }
 {
   const {spawn,attack}=rig('banana'),a=spawn(),b=spawn(0,340),c=spawn(11,420);attack(a);
   assert.equal(a.d,296);assert.ok(b.hp<b.max);attack(c);assert.equal(c.d,420);
 }
 {
   const {g,spawn,attack,power}=rig('garlic'),a=spawn(),boss=spawn(8);attack(a);attack(boss);g.walk(a,STEP);
   assert.ok(a.d<385&&a.daze);assert.equal(boss.daze,0);approx(boss.max-boss.hp,power*2.3*(1-boss.armor));
 }
 {
   const {g,spawn,attack}=rig('cotton'),a=spawn();attack(a);attack(a);assert.equal(a.sleep,0);attack(a);assert.ok(a.sleep);
   const h=a.hp;g.hit(a,30);approx(h-a.hp,78);assert.equal(a.sleep,0);
 }
 {
   const {g,spawn,attack}=rig('lotus'),a=spawn(),b=spawn(2,344);attack(a);
   assert.equal(a.pair,b);assert.equal(b.pair,a);const x=a.hp,y=b.hp;g.hit(a,100);
   approx(x-a.hp,100);approx(y-b.hp,26);
 }
});
test('underground armor bonus, line piercing, mass, charging, grounding and execute threshold',()=>{
 {
   const {spawn,attack,power}=rig('carrot'),a=spawn(2);attack(a);approx(a.max-a.hp,power*(1+1.35*.48));
 }
 {
   const {spawn,attack,t}=rig('bamboo'),a=spawn(0,375),b=spawn(0,480),c=spawn(0,392);
   t.x=200;t.y=270;c.y+=53;attack(a);assert.ok(a.hp<a.max&&b.hp<b.max);assert.equal(c.hp,c.max);
 }
 {
   const {spawn,attack}=rig('apple'),a=spawn(),b=spawn(11);attack(a);attack(b);assert.ok(b.hp<a.hp&&a.freeze&&b.freeze);
 }
 {
   const {g,t,spawn,attack,power}=rig('tea');t.timer=7;g.grow(t,.1);assert.equal(t.stock,3);
   const a=spawn(0,425,999),b=spawn(11);assert.equal(g.targets(t)[0],b);approx(attack()[0].power,power*2.74);
   assert.equal(t.stock,0);assert.equal(a.hp,a.max);
 }
 {
   const {g,t,spawn,attack}=rig('pine'),a=spawn(12),b=spawn(0,420);a.glide=1;
   assert.equal(g.targets(t)[0],a);attack(a);assert.equal(a.glide,0);assert.equal(g.flying(a),false);assert.ok(b.hp<b.max);
 }
 {
   const {spawn,attack,t}=rig('flytrap'),a=spawn(),b=spawn(8);a.hp=b.hp=650;a.shield=200;
   attack(a);assert.equal(a.hp,0);assert.ok(t.cool>2);attack(b);assert.ok(b.hp>0);
 }
 for(const id of GROUND_ONLY){
   const {spawn,g,t}=rig(id);const a=spawn(12);assert.equal(g.targets(t).length,0);a.land=2;assert.equal(g.targets(t)[0],a);
 }
});
test('distance wounds including knockback, seed generations, jam, runners, shield splash and stockpile',()=>{
 {
   const {spawn,attack,g,t,add}=rig('rose'),a=spawn();attack(a);const h=a.hp;g.walk(a,.1);approx(h-a.hp,.16*8.6);
   const extra=add('banana'),d=a.d,prev=t.hits;g.attack(extra,[a]);g.impact(g.missiles.pop());
   approx(t.hits-prev,(d-a.d)*.16);assert.ok(d>a.d);
 }
 {
   const {spawn,attack,g}=rig('dandelion'),a=spawn(),b=spawn(0,269);attack(a);assert.equal(a.fruit,2);
   g.hit(a,20000);assert.ok(b.fruit>0);assert.equal(b.gens,0);const before=b.hp;g.walk(b,1.7);assert.ok(b.hp<before);
 }
 {
   const {spawn,attack,g,log}=rig('berry'),a=spawn();attack(a);g.hit(a,1);g.hit(a,1);assert.ok(a.mark);
   g.hit(a,1);assert.equal(a.mark,0);assert.ok(log.some(e=>e.kind==='berry'));
 }
 {
   const {spawn,attack,g,t}=rig('strawberry'),a=spawn();t.timer=7;attack(a);
   assert.equal(g.fields[0].kind,'runner');g.tickFields(STEP);assert.equal(g.missiles[0].basic,true);g.tickFields(5);assert.equal(g.fields.length,0);
 }
 {
   const {spawn,attack,g,t}=rig('lemon'),a=spawn(),b=spawn(0,421);a.shield=175;
   assert.equal(g.targets(t)[0],a);attack(a);assert.equal(a.shield,0);assert.ok(b.hp<b.max);
 }
 {
   const {g,t,spawn,attack}=rig('potato');for(let j=0;j<5;j++)g.grow(t,1);assert.equal(t.stock,4);
   const a=spawn();assert.equal(attack(a).length,4);assert.equal(t.stock,0);
 }
});

test('support auras, cleansing and defense, bounties, healing, plant diversity',()=>{
 {
   const {add}=rig('osmanthus',1),a=add('mint');assert.equal(a.perk,.23);
   add('osmanthus',344,319,2);assert.equal(a.perk,.32);
 }
 {
   const {add,g,t}=rig('aloe'),a=add('pea');a.web=a.jam=2;t.timer=3.6;g.grow(t,STEP);
   assert.equal(a.web+a.jam,0);assert.ok(a.protect>1);
 }
 {
   const {spawn,attack,g}=rig('clover'),a=spawn();for(let i=0;i<4;i++)attack(a);
   assert.ok(a.bounty>0);const before=g.players[0].gold;g.hit(a,20000);assert.equal(g.players[0].gold-before,8+4);
 }
 {
   const {add,g}=rig('willow',1),a=add('mint');approx(a.reach,.23);
   add('willow',320,319,2);approx(a.reach,.30);assert.equal(g.radius(a),Math.round(g.baseRange(a.k)*1.3));
 }
 {
   const {spawn,g,t}=rig('peach',1);t.energy=22;g.hp=9;g.hit(spawn(),20000);
   assert.equal(g.hp,10);assert.equal(t.energy,0);
 }
 {
   const {spawn,attack,add,t,power}=rig('canola');for(const id of ['mint','pea','tea','pea'])add(id);
   assert.equal(t.neighbors,3);approx(attack(spawn())[0].power,power*1.66);
 }
});
test('teapot steam, camera, fan, clock, honey and lantern relay',()=>{
 {
   const {g,spawn,attack,power}=rig('kettle');
   const a=spawn(),b=spawn(0,415);b.shield=300;attack(a);assert.equal(g.fields[0].kind,'kettle');
   g.tickFields(.1);approx(300-b.shield,power*.26*2.6);assert.ok(a.hp<a.max-power);
 }
 {
   const {g,spawn,attack,t}=rig('camera');const a=spawn(15);a.hide=2;a.x=508;a.y=272;
   const b=spawn();b.x=504;b.y=301;const back=spawn();back.x=256;back.y=389;
   assert.equal(g.targets(t)[0],a);attack();assert.ok(!a.hide&&a.photo&&b.photo&&!back.photo);
   const h=a.hp;g.hit(a,100);approx(h-a.hp,121);
 }
 {
   const {spawn,attack}=rig('fan');const a=spawn(12,397);attack(a);attack(a);assert.equal(a.d,397);
   attack(a);assert.equal(a.d,339);assert.equal(a.glide,0);
 }
 {
   const {spawn,attack,add}=rig('clock',1);const t=add('pea');t.cool=1;const a=spawn();attack(a);attack(a);
   assert.equal(a.freeze,0);attack(a);approx(t.cool,.61);approx(a.freeze,.78);
 }
 {
   const {g,spawn,attack}=rig('honey',2);const a=spawn(),b=spawn(12);attack(a);
   for(let i=0;i<9;i++)g.tickFields(.21);
   approx(a.syrup,.62);assert.equal(b.syrup,0);
 }
 {
   const {g,t,spawn,attack,add}=rig('lantern');const a=spawn(0,625);
   assert.ok(!g.targets(t).length);
   const ally=add('tea',513,304);assert.ok(g.targets(t).includes(a));
   const p=attack()[0];assert.equal(p.sx,ally.x);assert.ok(p.age<0);assert.ok(a.hp<a.max);
 }
});
test('paper plane, spinning top, echo, postal mark, spellbook and yarn',()=>{
 {
   const {g,spawn,attack}=rig('plane');const a=spawn(),b=spawn();b.x=415;b.y=316;
   attack(a);for(let i=0;i<20;i++)g.tickFields(STEP);
   assert.ok(b.hp<b.max);assert.equal(g.fields.length,0);
 }
 {
   const {g,spawn,attack,power}=rig('top');const a=spawn(),b=spawn(12);attack(a);
   for(let i=0;i<30;i++)g.tickFields(STEP);
   assert.ok(a.max-a.hp>power*2);assert.equal(b.hp,b.max);
 }
 {
   const {g,spawn,attack,power}=rig('chime');const a=spawn(),b=spawn();attack(a);
   g.tickFields(.5);assert.equal(b.hp,b.max);g.tickFields(.1);approx(b.max-b.hp,power*.7*1.185);
 }
 {
   const {g,spawn,attack}=rig('stamp',2);const a=spawn(0,1052);attack(a);assert.ok(a.mail);
   g.walk(a,STEP);assert.ok(a.posted&&a.d<800);attack(a);assert.ok(!a.mail);
   const boss=spawn(8);attack(boss);assert.ok(!boss.mail);
 }
 {
   const {spawn,attack,power}=rig('book');const a=spawn(2),b=spawn();
   attack(a);approx(a.max-a.hp,power);assert.equal(attack(a,b).length,2);
   const before=a.hp=a.max*.25;attack(a);approx(before-a.hp,power*(1+1.8*.75)*.52);
 }
 {
   const {g,spawn,attack}=rig('yarn');const a=spawn(),hits=Array.from({length:5},()=>spawn());attack(a);g.tickFields(.1);
   assert.equal(hits.filter(b=>b.bind).length,4);assert.equal(g.fields.length,0);
 }
});
test('every garden and household tower has a dedicated behavior test',()=>{
 assert.deepEqual([...species].filter(id=>TYPES[id]<48).sort(),TOWERS.slice(0,48).map(q=>q.id).sort());
});
