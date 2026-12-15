const fs=require('node:fs');
process.chdir(__dirname);
const files=require('../artwork.cjs');
const bundle='app/release-assets/game';
fs.mkdirSync(bundle,{recursive:true});
const assets={};
for(const [name,src] of Object.entries(files)){
 if(!/^[a-z0-9]+$/.test(name))throw Error('Unexpected identifier '+name);
 // The first sprite is available while parsing the bundle. Other art is
 // embedded in the page so WebView doesn't have to open 33 Java streams.
 if(!src.startsWith('data:image/webp;base64,'))throw Error('Expected a WebP');
 if(name==='baby0'){
   assets[name]=name+'.webp';
   fs.writeFileSync(bundle+'/'+assets[name],Buffer.from(src.split(',')[1],'base64'))
 }else assets[name]=src;
}
const read=name=>fs.readFileSync(name,'utf8');
let code=['data','engine','audio','scene','fx','ui','menus','main'].map(n=>read('../src/'+n+'.js')).join('\n');
function change(from,to) {
 if(!code.includes(from))throw new Error('Source updated: '+from);
 code=code.replace(from,()=>to)
}
change("ico('expand')+(document.fullscreenElement?'退出全屏':'全屏游戏')","ico('leave')+'保存退出'");
change("const iconPaths={","const iconPaths={\n leave:'<path d=\"M22 6H8V42H22M16 24H43M32 13L43 24L32 35\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\"/>',");
change("自动保存到本波开始前　·　空格键可暂停或继续","返回键可暂停　·　退出后从这波开打前继续");
const start=code.indexOf("$('full').onclick=async()=>"),finish=code.indexOf('\n}',start);
if(start<0||finish<=start)throw Error('Pause menu not found');
code=code.substring(0,start)+"$('full').onclick=window.gardenExit;"+code.substring(finish);
change('战斗时点右下角可自动出战。通关后可继续挑战无尽模式。','长按炮塔或技能查看说明。战斗时点右下角可自动出战，通关后能挑战无尽模式。');
change("initHUD();setupInput();","initHUD();setupInput();touchHints();");
change("boot().catch(",read('mobile.js')+"\nboot().catch(");
change("请用新版 Edge、Chrome 或 Safari 重新打开文件","请更新 Android 系统 WebView 后重新打开游戏");

change("img.src=ASSETS[key];await img.decode();","if(img.decode){img.src=ASSETS[key];await img.decode()}else{await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=ASSETS[key]})}");
change("const want=Math.max(1,Math.min(2,","const want=Math.max(1,Math.min(1.5,");
change("   initBackdrop()\n }","   initBackdrop();if(modal)drawScene()\n }");
change(" show($('intro'),false);",` const buttons=Array.from(document.querySelectorAll('#hud img[src]'));
 await Promise.all(buttons.map(img=>img.decode?img.decode().catch(()=>{}):Promise.resolve()));
 show($('intro'),false);`);
change('声音开关　M','声音开关');change('切换速度　F','切换速度');change('暂停与设置　空格','暂停与设置');
// Render at 30 fps between waves or when reduced motion is enabled.
change('function loop(now){', `function loop(now){
 const cadence=(!modal && (game.combat || drag?.active || game.finished) && !prefs.reduce) ? 1000/60 : 1000/30;
 if(prevFrame>0 && now-prevFrame < cadence-.9){requestAnimationFrame(loop);return}`);
new Function(code);
const data=read('../src/index.html')
 .replace(/(<div id="intro"[^>]*>.*?<\/div>)\s*<\/main>/,"</main>\n$1")
 .replace('/*CSS*/',()=>read('../src/style.css')+'\n'+read('mobile.css'))
 .replace('/*SUPPORT_IMAGE*/', () => JSON.stringify(require('../support-image.cjs')))
 .replace('/*ASSETS*/',()=>JSON.stringify(assets)).replace('/*SCRIPTS*/',()=>code)
 .replace('<b>菜猪来啦！</b><span>正在布置菜园…</span>','<img src="baby0.webp" alt=""><b>菜猪来啦！</b><span>正在布置菜园…</span>')
 .replace('<script>','<script>document.addEventListener("DOMContentLoaded",function(){if(!window.gardenBack)document.getElementById("intro").innerHTML="<b>菜猪来啦！</b><span>请更新 Android 系统 WebView 后重试</span>"})</script>\n<script>');
if(!/<\/main>\s*<div id="intro"/.test(data))throw Error('Intro cannot be inside the scalable board');
fs.writeFileSync(bundle+'/index.html',data);
console.log('Android assets: '+Object.keys(assets).length+' images');
