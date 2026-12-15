// Run with Node.js. All source and art files are local.
const fs = require('node:fs');
const path = require('node:path');
process.chdir(__dirname);
const read = name => fs.readFileSync(name,'utf8');
const order = ['data','engine','audio','scene','fx','ui','menus','main'];
const scripts = order.map(key => read('src/'+key+'.js')).join('\n');
const assets = require('./artwork.cjs');
const build = (art) => read('src/index.html')
  .replace(/(<div id="intro"[^>]*>.*?<\/div>)\s*<\/main>/, "</main>\n$1")
  .replace('<div id="intro" role="status">', '<div id="intro" role="status"><img src="'+assets.baby0+'" alt="">')
  .replace('/*CSS*/', () => read('src/style.css')+'\n'+read('src/intro.css'))
  .replace('/*SUPPORT_IMAGE*/', () => JSON.stringify(require('./support-image.cjs')))
  .replace('/*ASSETS*/', () => JSON.stringify(art))
  .replace('/*SCRIPTS*/', () => scripts.replace(/<\/script/gi,'<\\/script'));
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/Caizhu-1.1.0.html', build(assets), 'utf8');
fs.mkdirSync('docs/maps',{recursive:true});
const online = {...assets};
for(const name of ['field','sakura','snow','moon']) {
  online[name]='maps/'+name+'.webp';
  fs.copyFileSync('assets/'+name+'.webp','docs/'+online[name]);
}
const firstMap = '<script>try{const s=JSON.parse(localStorage.getItem("GardenPiglets.v2"));const art=["field","sakura","snow","moon"][s&&s.stage]||"field";const hint=document.createElement("link");hint.rel="preload";hint.as="image";hint.href="maps/"+art+".webp";document.head.appendChild(hint)}catch(e){}</script>';
fs.writeFileSync('docs/index.html', build(online).replace('</head>', firstMap+'</head>'), 'utf8');
fs.writeFileSync('docs/.nojekyll', '');
console.log('Built docs/index.html and dist/Caizhu-1.1.0.html');
