'use strict';
const fs=require('node:fs'),path=require('node:path');
const {core}=require('./core.cjs');
const root=__dirname;
function read(f){return fs.readFileSync(path.join(root,f),'utf8')}
function build(android=false){
 const scripts=[core,...['audio','art','icons','cards','scene','pigment','enamel','toy-art','garden-art','counter-art','stickers','costumes','hats','accessories','tailor','trimmings','choreography','defenders','pig-hands','pig-caps','pig-props','pig-dress','motion','gait','feet','parade','wardrobe','stride','acting','mechanisms','springs','brush','toy-fx','projectiles','terrain','river','spells','blooms','bursts','fx','network','ui','journey','journey-ui','menus','trial','camera','ford-land','fair-art','siege-land','sling-art','siege-fx','ford-art','festival-ui','postcard','siege-ui','growth-ui','ford-ui','ford-client','main'].map(k=>read('src/'+k+'.js'))].join('\n');
 const vendor='/*! '+read('vendor/peerjs.LICENSE')+' */\n'+read('vendor/peerjs.min.js').replace(/\/\/# sourceMappingURL=.*$/gm,'')+'\n;\n'+read('vendor/qrcode.js');
 new Function(scripts);new Function(vendor);
 const cover='data:image/webp;base64,'+fs.readFileSync(path.join(root,'assets/meadow.webp')).toString('base64');
 const fair=['valley','picnic','harvest','snowlight','moonfair','lantern'].map(k=>fs.readFileSync(path.join(root,'assets',k+'.webp')).toString('base64'));
 const dir=path.join(root,'assets/garden');
 const atlas=Object.fromEntries(fs.readdirSync(dir).filter(f=>f.endsWith('.webp')&&!/^(?:flora\d|tools\d|plants\d|terrain|woods|wilds|camps|ground|hedges|animals|heads|babies[12]|pigs|sprout[1-4]|pigcaps|kidhood|market|fur|fest|bell|river|mascot|fairhood)\./.test(f)).sort().map(file=>{
   const name=path.basename(file,'.webp');
   return [name,{data:'data:image/webp;base64,'+fs.readFileSync(path.join(dir,file)).toString('base64'),
     rects:JSON.parse(read('assets/garden/'+name+'.json'))}];
 }));
 const tunes=JSON.parse(read('assets/music/tracks.json'));
 const music=tunes.map(({isrc})=>fs.readFileSync(path.join(root,'assets/music',isrc+'.ogg')).toString('base64'));
 const safe=js=>js.replace(/<\/script/gi,'<\\/script');
 return read('src/index.html').replace('/*CSS*/',()=>read('src/style.css')+'\n'+read('src/phone.css')+'\n'+read('src/journey.css')+'\n'+read('src/comfort.css')+'\n'+read('src/ford.css')+'\n'+read('src/festival.css')+'\n'+read('src/siege.css')+'\n'+read('src/growth.css'))
   .replace('/*GARDEN_ART*/',()=>JSON.stringify(atlas))
   .replace('/*TRACKS*/',()=>safe(JSON.stringify(tunes)))
   .replace('/*AUDIO_BANK*/',()=>JSON.stringify(music))
   .replace('/*COVER*/',()=>JSON.stringify(cover))
   .replace('/*FAIR*/',()=>JSON.stringify(fair))
   .replace('/*APP_ICON*/',()=> 'data:image/png;base64,'+fs.readFileSync(path.join(root,'android/app/res/mipmap-xxxhdpi/garden.png')).toString('base64'))
   .replace('/*ANDROID*/false',()=>String(android))
   .replace('/*SUPPORT_IMAGE*/',()=>JSON.stringify(require('./support-image.cjs')))
   .replace('/*VENDOR*/',()=>safe(vendor))
   .replace('/*SCRIPTS*/',()=>safe(scripts));
}
function write(file,data){
 const dest=path.join(root,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,data);
}
module.exports={build,write};
if(require.main===module){
 const doc=build();
 write('dist/Caizhu-3.4.0.html',doc);
 write('docs/index.html',doc);
 write('docs/.nojekyll','');
 console.log('Built docs/index.html and dist/Caizhu-3.4.0.html ('+Math.round(Buffer.byteLength(doc)/1024)+' KiB)');
}
