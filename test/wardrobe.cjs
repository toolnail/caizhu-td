'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const {Battle,CAST,HERO,TOWERS,FEATURES}=require('./common.cjs');
const sources=['costumes','tailor','choreography','pig-dress'].map(k=>fs.readFileSync(path.join(__dirname,'../src/'+k+'.js'),'utf8')).join('\n');
const {DRESS,LEADERS,PIG_DRESS,WARDROBE,ROUTINE,PIG_CROWN}=new Function(sources+';return {DRESS,LEADERS,PIG_DRESS,WARDROBE,ROUTINE,PIG_CROWN}')();
test('the road, riders and reinforcements are pigs, defenders keep distinct wardrobe keys',()=>{
 assert.equal(CAST.length,54);assert.equal(HERO.length,36);assert.equal(TOWERS.length,72);
 assert.ok(CAST.every(p=>p.species==='pig'&&p.family===0&&!/宝宝/.test(p.name)));
 assert.ok(HERO.every(p=>p.species==='baby'));
 const special=CAST.filter(p=>p.special).map(p=>p.type);
 assert.equal(special.length,36);assert.deepEqual([...PIG_DRESS.keys()],special);
 assert.ok(special.every(k=>PIG_DRESS.get(k)&&PIG_CROWN[k]>0));
 assert.deepEqual(TOWERS.map(t=>t.id).sort(),[...DRESS.keys()].sort());
 const outfits=[...DRESS.values(),...LEADERS].map(q=>q.id);
 assert.equal(new Set(outfits).size,108);
 assert.deepEqual(outfits.sort(),[...WARDROBE.keys()].sort());
 assert.ok([...ROUTINE.keys()].every(id=>WARDROBE.has(id)));
 assert.ok(TOWERS.every(t=>t.title.endsWith('宝宝')));
});
test('all 26 clear payouts match selection and both wallets, even on a simultaneous last hit',()=>{
 const base=[110,20,34,13,24,10,42,38,42,48,36,34,50,44,35,16,12,60,29,42,26,40,21,30,15,36];
 assert.deepEqual(FEATURES.map(f=>f.bounty),base);
 for(const duo of [false,true])for(const bees of [0,1,2])for(const f of FEATURES){
   const g=new Battle(0,1,bees?10:0,()=>{},duo,42);
   if(duo&&bees===1)g.players[0].look=0;
   const target=g.sites.find(s=>s.object);
   target.feature=f.id;
   const n=base[f.id]+(bees&&f.id!==0&&(f.id<6||f.id>=14)?12:0);
   assert.equal(g.clearReward(target),n);
   const wallet=g.players.map(p=>p.gold);
   g.freeLand(target,0);g.freeLand(target,duo?1:0);
   assert.deepEqual(g.players.map(p=>p.gold),wallet.map(v=>v+(duo?Math.ceil(n*.55):n)),f.key);
 }
});
