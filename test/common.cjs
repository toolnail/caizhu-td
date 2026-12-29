const assert=require('node:assert/strict');
const core=require('../core.cjs');
// Real purchases also exercise the wallet, draw, site ownership and the
// empty opening. Prefer an interior grass cell in the player's region.
function purchase(g,owner=0,k=g.duo?g.hands[owner][0]:core.TYPES.pea,spot){
 const p=spot||g.land.pads.find(z=>!g.placeError(z.x,z.y,owner));
 assert.ok(p,'available plot in '+g.m.name);
 assert.equal(g.act(owner,{op:'plant',k,x:p.x,y:p.y}),'');
 return g.sites.at(-1);
}
function readyFord(g,seat,plan=seat,first=[]){
 const offer=g.players[seat].offer;
 assert.ok(first.every(k=>offer.includes(k)),'fixture requires cards not in this deal');
 return {op:'ready',cards:core.fordFill(offer,plan,first)};
}
module.exports={...core,purchase,readyFord};
