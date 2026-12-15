const fs = require('node:fs');
const path = require('node:path');
const files = ['field','sakura','snow','moon',
  'baby0','baby1','baby2','pig0','pig1','pig2','pig3','pig4','pig5','pig6','pig7','pig8',
  'tower0','tower1','tower2','tower3','tower4','tower5',
  'gate','seat','obj0','obj1','obj2','obj3','baby3','baby4','baby5','ice','comet','book'];
const assets = {};
for (const key of files) {
  const data = fs.readFileSync(path.join(__dirname,'assets',key+'.webp'));
  assets[key] = 'data:image/webp;base64,'+data.toString('base64');
}
module.exports = assets;
