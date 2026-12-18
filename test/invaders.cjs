'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const {Battle,STAGES,HERO,PIGS,FEATURES,MAXHP,newSite,TYPES,STEP,dist2,near}=require('./common.cjs');
function spot(e,pos){e.x=pos.x;e.y=pos.y;return e}
function game(hero=0){
 const g=new Battle(0,1,hero);g.start();
 g.sites=[];return g;
}
function ready(g,type,d=200){const e=g.spawn(type,0,d);e.pulse=0;return e}
function add(g,key,at,dx=0){
 const t=newSite(++g.serial,at.x+dx,at.y,TYPES[key],0);g.sites.push(t);return t;
}
test('nine pig variants: armor, split, healing, dash, rally, shield, reinforcements',()=>{
 const g=game(),a=g.spawn(0,0,200),b=g.spawn(1,0,200),knight=g.spawn(2,0,200);
 assert.ok(a.pace<b.pace);assert.equal(PIGS[0].id,'leaf');
 const prev=knight.hp;g.hit(knight,100);assert.equal(prev-knight.hp,52);
 const twins=g.spawn(3,0,190);g.hit(twins,1e4);assert.equal(g.foes.filter(e=>e.mini&&e.type===0).length,2);
 const nurse=ready(g,4),ninja=ready(g,5),drum=ready(g,6),mage=ready(g,7);
 a.hp=3;for(const e of [nurse,ninja,drum,mage])g.walk(e,STEP);
 assert.ok(a.hp>3&&a.boost>0&&a.shield>0);assert.ok(ninja.dash);
 const king=ready(g,8),start=g.foes.length;king.hp*=.44;g.walk(king,STEP);g.walk(king,STEP);
 assert.equal(g.foes.length,start+3);assert.ok(king.boss&&king.summon);
 assert.equal(PIGS[8].hurt,5);
});
test('festival babies: yarn, rider, lion dance, kite, spring shoes, leaf, moonlight, scholar and chestnut',()=>{
 const g=game(),knitter=ready(g,9);
 const slow=add(g,'melon',knitter),fast=add(g,'pea',knitter,82);
 g.walk(knitter,STEP);assert.ok(fast.web&&!slow.web);
 const rider=ready(g,10);g.walk(rider,STEP);const loc=rider.d;assert.ok(rider.charge);
 for(let n=0;n<17;n++)g.walk(rider,STEP);assert.ok(rider.d>loc&&rider.dash>0);
 fast.protect=2;g.walk(ready(g,11),STEP);assert.ok(!fast.jam&&slow.jam);
 const kite=ready(g,12,107);g.walk(kite,STEP);assert.ok(g.flying(kite)&&kite.glide>0);
 const takeoff=kite.d;
 for(let i=0;i<18;i++){
   g.walk(kite,STEP);
   assert.ok(dist2(kite,g.m.paths[0].at(kite.d))<.01,'gliding must trace the bend');
 }
 assert.ok(kite.d-takeoff>kite.pace*STEP*18,'still accelerates in the air');
 const skipper=ready(g,13);g.walk(skipper,STEP);assert.ok(g.flying(skipper));skipper.hop=0;skipper.land=4;skipper.pulse=0;g.walk(skipper,STEP);assert.ok(!g.flying(skipper));
 const leaf=ready(g,14);leaf.hp*=.4;g.walk(leaf,STEP);assert.ok(leaf.shell>0);
 const old=leaf.hp;g.hit(leaf,100);assert.ok(old-leaf.hp<20);
 const night=ready(g,15);g.walk(night,STEP);assert.ok(night.hide>0);
 const far=add(g,'tea',night,155);assert.ok(!g.targets(far).includes(night));
 assert.equal(g.act(0,{op:'focus',id:night.id}),'');assert.equal(g.targets(far)[0],night);
 const group=[ready(g,16),ready(g,16),ready(g,16),ready(g,16),ready(g,16)];
 g.walk(group[0],STEP);assert.equal(group[0].pack,3);
 const thorn=ready(g,17);slow.jam=0;g.hit(thorn,1,slow);assert.ok(slow.jam);
});
function camp(id){
 for(const m of STAGES){
   const g=new Battle(m.stage);const s=g.sites.find(t=>t.feature===id);
   if(!s)continue;
   g.sites=[s];g.wave=s.opens-1;g.nextWave();g.time=3;s.pulse=0;
   const z=g.land.parcels[s.zone];
   const a=g.spawn(0,z.route,z.d),b=g.spawn(0,z.route,z.d);
   const t=add(g,'mint',s,80);
   if(id!==6){spot(a,s);spot(b,s)}
   return {g,s,z,a,b,t};
 }
 assert.fail('Missing camp '+id);
}
test('tunnels transfer exactly one eligible raider, obey cooldown and never repeat',()=>{
 const {g,s,z,a,b}=camp(6);
 const immune=[8,11,12].map(type=>g.spawn(type,z.route,z.d));
 g.foes=[...immune,a,b];g.tickLand(STEP);
 for(const e of immune)assert.equal(e.d,z.d);
 assert.equal(s.runner,a.id);assert.equal(a.d,z.d);g.tickLand(.5);assert.equal(a.d,z.d);g.tickLand(.5);
 assert.equal(a.d,z.exit);assert.ok(a.usedTunnel);assert.equal(b.d,z.d);
 g.moveTo(a,z.d);g.tickLand(.3);assert.equal(b.d,z.d);g.tickLand(4.1);assert.equal(s.runner,b.id);g.tickLand(1);
 assert.equal(b.d,z.exit);assert.equal(a.d,z.d);
 g.freeLand(s);const other=g.spawn(0,z.route,z.d);g.tickLand(5);assert.equal(other.d,z.d);
});
test('each active camp confers a different, reversible advantage',()=>{
 assert.equal(FEATURES.length,26);
 {
   const {g,s,a}=camp(7);g.wave=s.opens-1;g.tickLand(STEP);assert.equal(a.boost,0);
   g.wave++;g.tickLand(STEP);assert.equal(a.boost,2.5);assert.equal(s.pulse,4);
 }
 {
   const {g,a}=camp(8);a.hp=1;a.thorn=2;g.tickLand(STEP);assert.equal(a.hp,1+a.max*.13);assert.equal(a.thorn,0);
 }
 {
   const {g,s,z}=camp(9);for(let j=0;j<4;j++)spot(g.spawn(0,z.route,z.d),s);
   g.tickLand(STEP);assert.equal(g.foes.filter(e=>e.shield>0).length,3);
 }
 {
   const {g,z}=camp(10);g.tickLand(STEP);const e=g.foes.at(-1);assert.equal(e.type,9);
   assert.ok(e.mini);assert.equal(e.r,z.route);assert.equal(e.d,z.d);
   const n=g.foes.length;g.pointer=g.plan.events.length;g.tickLand(10);assert.equal(g.foes.length,n);
 }
 {
   const {g,a,b}=camp(11);a.mute=1;g.tickLand(STEP);assert.equal(a.hide,0);assert.equal(b.hide,2);
 }
 {
   const {g,a,b,s}=camp(12);const n=g.foes.length;g.hit(a,1e5);assert.equal(g.foes.length,n+1);
   const extra=g.foes.at(-1);assert.ok(extra.mini&&extra.max<a.max*.4);g.hit(b,1e5);
   assert.equal(g.foes.length,n+1);s.pulse=0;spot(extra,s);g.hit(extra,1e5);assert.equal(g.foes.length,n+1);
 }
 {
   const {g,t,s}=camp(13);const safe=add(g,'pea',s,60);safe.protect=1;
   g.tickLand(STEP);assert.ok(t.jam&&!safe.jam);
 }
});
test('focus order, structure attack rewards, shielded chest and manual clearing',()=>{
 const {g,t,s,z,a}=camp(6);t.cool=0;
 assert.equal(g.act(0,{op:'focus',id:s.id}),'');assert.equal(g.targets(t)[0],s);
 const before=g.players[0].gold;g.hit(s,99999,t);assert.ok(!g.focusFor(0));
 assert.equal(g.players[0].gold,before+FEATURES[6].bounty);assert.equal(g.section(s.x,s.y),null);
 const h=new Battle();const chest=h.sites.find(c=>c.feature===0);
 h.sites=[chest];const pea=add(h,'pea',chest,115);const m=h.players[0].gold;
 assert.equal(h.act(0,{op:'focus',id:chest.id}),'');for(let i=0;i<495;i++)h.step();
 assert.ok(!h.getSite(chest.id));assert.ok(pea.shots>0);assert.equal(h.players[0].gold-m,110);
 const test=game(),small=test.spawn(0,0,115),nurse=test.spawn(4,0,116),end=test.spawn(0,0,250),fast=test.spawn(1,0,198);
 const caster=add(test,'tea',small,28);assert.equal(test.targets(caster)[0],end);
 assert.equal(test.act(0,{op:'focus',id:nurse.id}),'');assert.equal(test.targets(caster)[0],nurse);
 test.hit(nurse,1e6,caster);assert.equal(test.targets(caster)[0],end);
});
test('outfit effects: resources, skills, clearing, defenses and contextual damage',()=>{
 const p=game(1);const cost=p.players[0].gold;
 for(let i=0;i<12;i++)p.hit(p.spawn(0,0),1e4);
 assert.equal(p.players[0].gold-cost,12*8+35);
 const a=game(2);a.wave=2;a.hp=10;a.reward();assert.equal(a.hp,11);
 const strong=game(3),plant=add(strong,'pea',{x:375,y:200});assert.equal(strong.attackPower(plant),15*1.10);
 strong.hp=5;assert.equal(strong.attackPower(plant),15*1.18);
 const mage=game(5);mage.spawn(0,0);mage.act(0,{op:'cast',k:1,x:55,y:400});assert.equal(mage.fields[0].power,34*1.3);
 const bunny=game(6),visitor=bunny.spawn(0,0,90,10);
 assert.ok(bunny.baseRange(0)<game(0).baseRange(0));
 bunny.hit(visitor,100,add(bunny,'pea',visitor));assert.equal(visitor.max-visitor.hp,122);
 const gardener=new Battle(0,1,7),tree=gardener.sites.find(s=>s.feature>=1&&s.feature<6);
 gardener.hit(tree,25,require('./common.cjs').purchase(gardener));assert.equal(tree.max-tree.hp,40);
 const panda=game(8);for(let i=0;i<2;i++)panda.walk(panda.spawn(0,0,panda.m.paths[0].length-.1),STEP);
 assert.equal(panda.hp,MAXHP-1);
 const jacket=game(9),web=ready(jacket,9),t=add(jacket,'pea',web);jacket.enemySkill(web,STEP);assert.equal(t.web,1.65);
 const bee=new Battle(0,1,10),cash=bee.players[0].gold;
 const straw=bee.sites.find(s=>s.feature===15);bee.hit(straw,1e5,bee.sites[0]);assert.equal(bee.players[0].gold,cash+12+FEATURES[15].bounty);
 assert.equal(game(12).players[0].gold-game(0).players[0].gold,90);
 for(const [hero,mult] of [[11,1.36],[13,1.4],[14,1.16],[15,1.25],[16,2]]){
   const g=game(hero),foe=g.spawn(hero===11?12:0,0,10,10,hero===16);
   if(hero===13)foe.shield=5;if(hero===14)foe.cold=2;if(hero===15)foe.hide=2;
   g.hit(foe,100,add(g,'pea',foe));assert.ok(Math.abs(foe.max-foe.hp-100*mult+(hero===13?5:0))<.01);
 }
 const head=new Battle(0,1,17),box=head.sites.find(s=>s.feature===0),hp=box.hp;
 head.hit(box,25,head.sites[0]);assert.equal(hp-box.hp,50);
});

test('the nine bell raiders have distinct powers, including raincoat immunity',()=>{
 let g=game(),rain=ready(g,18);
 rain.freeze=2;g.walk(rain,STEP);assert.ok(!rain.freeze&&!rain.dry);rain.freeze=2;g.walk(rain,STEP);assert.ok(rain.freeze);
 const bee=ready(g,19);bee.hp*=.5;add(g,'rose',bee);g.walk(bee,STEP);
 assert.ok(g.flying(bee));assert.ok(bee.hp>bee.max*.5);bee.land=1;assert.ok(!g.flying(bee));
 const aviator=ready(g,20);g.walk(aviator,STEP);assert.ok(aviator.glide&&g.flying(aviator));
 g=game();
 const chef=ready(g,21),hurt=ready(g,0);hurt.hp=2;g.walk(chef,STEP);
 assert.ok(hurt.hp>2&&hurt.boost);
 const storm=ready(g,22),weak=add(g,'pea',storm),strong=add(g,'tea',storm,56);strong.l=2;g.walk(storm,STEP);
 assert.ok(!weak.jam&&strong.jam);
 const frog=ready(g,23);g.walk(frog,STEP);assert.ok(frog.charge);
 for(let i=0;i<12;i++)g.walk(frog,STEP);assert.ok(frog.hop&&g.flying(frog));
 const fae=ready(g,24);fae.hp=5;g.walk(fae,STEP);assert.ok(fae.hide&&storm.hide);
 const mushroom=ready(g,25);g.walk(mushroom,STEP);assert.ok(mushroom.parasol);
 g.hit(mushroom,20,weak);assert.equal(mushroom.hp,mushroom.max);g.hit(mushroom,20,weak);assert.equal(mushroom.hp,mushroom.max-20);
 const leader=ready(g,26);g.walk(leader,STEP);assert.ok(leader.armor>.3&&mushroom.boost>0);
});
