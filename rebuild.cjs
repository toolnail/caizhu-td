// Run with Node.js. All source and art files are local.
const fs = require('node:fs');
const path = require('node:path');
process.chdir(__dirname);
const read = name => fs.readFileSync(name,'utf8');
const order = ['data','engine','audio','scene','fx','ui','menus','main'];
const scripts = order.map(key => read('src/'+key+'.js')).join('\n');
const assets = require('./artwork.cjs');
const html = read('src/index.html')
  .replace('/*CSS*/', () => read('src/style.css'))
  .replace('/*ASSETS*/', () => JSON.stringify(assets))
  .replace('/*SCRIPTS*/', () => scripts.replace(/<\/script/gi,'<\\/script'));
fs.mkdirSync('docs',{recursive:true});
fs.writeFileSync('docs/index.html', html, 'utf8');
fs.writeFileSync('docs/.nojekyll', '');
console.log('Web build: docs/index.html');
