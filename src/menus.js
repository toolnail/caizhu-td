let confirmSell=-1,sellUntil=0;
function openTower(i){
 confirmSell=-1;
 const s=game.sites[i],t=s.t,q=TOWERS[t.k];
 const x=s.x>W/2?s.x-432:s.x+79,y=cap(s.y-135,106,390);
 html($('gameSub'),'<section class="pop clickable" id="towerPop" style="left:'+x+'px;top:'+y+'px;--tint:'+q.bg+'">'+
   '<div class="row topname"><div class="smIcon">'+pic('tower'+t.k)+'</div><div><h3>'+q.name+' <span id="tier"></span></h3><span id="stats"></span></div></div>'+
   '<div id="towerText"></div><div class="row priority"><button id="priority">'+ico('aim')+'<span id="pref"></span>'+ico('retry')+'</button><span id="damage"></span></div>'+
   '<div class="row trade"><button id="up" class="btn green"></button><button id="sell" class="btn amber"></button></div>'+
   '<button class="smallx" aria-label="关闭炮塔面板" id="unpick">'+ico('cross')+'</button></section>');
 $('unpick').onclick=clearSelection;
 $('up').onclick=()=>upgradeSite(i);
 $('sell').onclick=()=>{
   if(confirmSell!==i||performance.now()>sellUntil){
     confirmSell=i;sellUntil=performance.now()+2600;
     $('sell').textContent='确定卖出';$('sell').classList.add('red');return
   }
   game.sell(i);clearSelection()
 };
 $('priority').onclick=()=>{
   t.mode=(t.mode+1)%PRIORITY.length;refreshPanel(true);sound('select')
 };
 refreshPanel(true)
}
function guide(tab=0){
 if(modal==='pause')dialogParent='pause';
 const body='<div class="tabs">'+['怎么玩','炮塔图鉴','菜猪图鉴'].map((txt,i)=>'<button id="tab'+i+'">'+txt+'</button>').join('')+'</div><div id="pages"></div>';
 openDialog('guide','菜园手册','guidePanel',body);
 const sections=[
   ['tower0','先在弯道建塔','点木桩上的「＋」，再选下方炮塔。也可拖动炮塔建造。点猪洞能看路线。点已建的塔升级、出售或改优先目标。'],
   ['obj0','清障赚金币','点宝箱、木箱、石堆或草莓丛，射程内的塔会集火清理。清空后既得金币，也能多建一座塔。'],
   ['pig4','点菜猪，集中火力','菜猪走到宝宝面前就会扣爱心。点一只猪集火，再点一次取消。守住整关就赢，满血得三星，剩 7 心以上得两星。'],
   ['comet','危急时放技能','冰雪风暴冻住全场。糖果流星需要再点一下落点。技能免费，战斗时才会冷却。点宝宝可以换装，获得不同加成。']
 ];
 const update=()=>{
   for(let i=0;i<3;i++){
     $('tab'+i).classList.toggle('active',tab===i);
     $('tab'+i).onclick=()=>{tab=i;update()}
   }
   if(tab===0)html($('pages'),'<div class="tutorialGrid">'+sections.map(([key,h,desc])=>'<article>'+pic(key)+'<div><h3>'+h+'</h3><p>'+desc+'</p></div></article>').join('')+'</div>'+
    '<div class="quickKeys">'+[['1 – 6','选塔'],['Q / E','技能'],['U','升级'],['空格','暂停'],['F','倍速'],['Esc','取消']].map(([k,t])=>'<span><kbd>'+k+'</kbd>'+t+'</span>').join('')+'</div>'+
    '<p class="footnote">战斗时点右下角可自动出战。通关后可继续挑战无尽模式。</p>');
   else if(tab===1)html($('pages'),'<div class="towerGrid">'+TOWERS.map((q,i)=>
    '<article><div class="row">'+pic('tower'+i)+'<div><h3>'+q.name+'<em>'+q.tag+'</em></h3><div class="price">'+money(q.cost[0])+'　射程 '+game.range(i,0)+'</div></div></div><p>'+q.tip+'</p><small>升级需要 '+q.cost[1]+' / '+q.cost[2]+' 金</small></article>').join('')+'</div>');
   else html($('pages'),'<div class="pigGrid">'+PIGS.map((q,i)=>
    '<article>'+pic('pig'+i)+'<div><h3>'+q.name+'<em>'+q.tag+'</em></h3><p>'+q.tip+'</p></div></article>').join('')+'</div>')
 };update()
}
function waveInfo(){
 const g=game,plan=g.plan;
 let remaining=plan.events.slice(g.combat?g.pointer:0).map(p=>p.type);
 if(g.combat)remaining.push(...g.foes.map(e=>e.type));
 const types=[...new Set(remaining)].sort((a,b)=>b-a);
 const lines=types.map(i=>{
   const q=PIGS[i];
   return '<div class="brief">'+pic('pig'+i)+'<b>'+q.name+'</b><strong>× '+remaining.filter(k=>k===i).length+'</strong><span>'+q.tag+'</span><p>'+q.tip+'</p></div>'
 }).join('');
 const stage=g.endless?'无尽挑战':g.m.name;
 const body='<div class="subline">'+stage+'　·　第 '+g.shownWave+' 波　·　'+(g.combat?'剩余':'来袭')+' '+remaining.length+' 只'+(plan.boss?'　·　首领波':'')+'</div>'+
  '<div class="briefList">'+lines+'</div><p class="footnote">本波 '+g.m.paths.length+' 个入口　·　'+(g.combat?'数量包含场上菜猪和待出场队伍':'出场顺序')+'</p>'+
  (!g.combat?'<div class="queue">'+plan.events.slice(0,32).map(e=>pic('pig'+e.type)).join('')+(plan.events.length>32?'…':'')+'</div>':'')+
  '<div class="actions"><button class="btn amber" id="know">返回战场</button></div>';
 openDialog('wave','菜猪情报','wavePanel'+(types.length>=7?' dense':''),body);
 $('know').onclick=backDialog;
}
function endScreen(){
 const g=game,win=g.play==='win',end=g.endless;
 const mins=Math.floor(g.battleTime/60),secs=String(Math.floor(g.battleTime)%60).padStart(2,'0');
 let line=win?'守住了 '+g.m.name+'！':end?'无尽挑战 · 守住 '+(g.wave-1)+' 波':'在第 '+g.wave+' 波被菜猪挤进来了';
 let text=win?(credit||(g.stars===3?'一颗爱心都没丢，完美守护！':'换个布阵，试试满血三星吧！')):end?'无尽最高纪录 · '+(records[recKey(g.stage,g.mode)]?.high||g.m.waves)+' 波':'试试在转弯处放冰沙杯，再让电星星连锁攻击。';
 let buttons=win?'<button class="btn cream" id="choose">选关</button><button class="btn amber" id="extend">无尽挑战</button><button class="btn green" id="nextLevel">'+(g.stage<3?'下一关':'再玩一次')+'</button>':
  '<button class="btn cream" id="choose">选关</button><button class="btn amber" id="again">重开本关</button><button class="btn green" id="retryWave">'+ico('retry')+'重试本波</button>';
 openDialog('end',win?'守护成功':end?'无尽战绩':'差一点点','endPanel',
  '<div class="endArt">'+pic(win?'baby'+g.hero:g.endless?'pig8':'pig0')+(win?stars(g.stars):'')+'</div><h3>'+line+'</h3>'+
  '<div class="endStats"><div>爱心<b>'+g.hp+' / 12</b></div><div>击退菜猪<b>'+g.kills+' 只</b></div><div>战斗用时<b>'+mins+':'+secs+'</b></div></div>'+
  '<p class="subline reward">'+text+'</p><div class="actions">'+buttons+'</div>',false);
 $('choose').onclick=()=>levelMenu();
 if(win){
   $('extend').onclick=()=>{g.toEndless();popDown();saveGame();message('无尽开始！每波都会变得更难')};
   $('nextLevel').onclick=()=>{popDown();newRun(Math.min(3,g.stage+1),g.mode)}
 }else{
   $('again').onclick=()=>{popDown();newRun()};
   $('retryWave').onclick=()=>{
     let old=g.startSnap;popDown();adopt(Battle.resume(old,onEvent),true);message('已回到第 '+game.shownWave+' 波开始前，请重新布阵')
   }
 }
}
function refreshPanel(force=false){
 const p=$('towerPop'),s=game.sites[select],t=s?.t;if(!p||!t)return;
 const q=TOWERS[t.k],l=t.l,cost=q.cost[l+1]||0;
 const dmg='累计伤害 '+num(t.hits);
 if($('damage').textContent!==dmg)$('damage').textContent=dmg;
 if(confirmSell>=0&&performance.now()>sellUntil){confirmSell=-1;force=true}
 if(!force&&p.dataset.check===[l,game.gold>=cost,t.perk,game.hp].join('/'))return;
 p.dataset.check=[l,game.gold>=cost,t.perk,game.hp].join('/');
 $('tier').textContent='★'.repeat(l+1);
 let val=num(q.dmg[l]*(game.hero===3?(game.hp<7?1.18:1.1):1));
 $('stats').textContent='攻击 '+val+'　射程 '+game.radius(s)+'　'+String(num(q.rate[l]/(1+t.perk)*100)/100)+' 秒';
 $('towerText').innerHTML=q.effect[l]+(t.perk?'<b>　蜜速 +'+num(t.perk*100)+'%</b>':'');
 $('pref').textContent='优先'+PRIORITY[t.mode];
 $('up').innerHTML=cost?ico('upgrade')+'升级　'+money(cost):'★ 已满级';
 $('up').disabled=!cost;$('up').classList.toggle('dim',cost>game.gold||!cost);
 if(confirmSell!==select){
   $('sell').innerHTML='出售 '+money(game.refund(t));
   $('sell').classList.remove('red')
 }
 $('up').onpointerenter=e=>{
   if(e.pointerType!=='mouse'||!cost)return;
   tipAt($('up'),'<strong>升到 '+(l+2)+' 级</strong>'+q.effect[l+1]+'<div class="accent">攻击 '+num(q.dmg[l+1]*(game.hero===3?(game.hp<7?1.18:1.1):1))+'　射程 '+game.range(t.k,l+1)+'</div>')
 };$('up').onpointerleave=hideTip;
}
function upgradeSite(i){
 const t=game.sites[i].t;if(!t)return;
 const cost=TOWERS[t.k].cost[t.l+1];
 if(!cost){message('已经满级啦！',1.3);return}
 if(!game.upgrade(i)){sound('error');message('升级还差 '+(cost-game.gold)+' 枚金币',1.45,true);return}
 confirmSell=-1;hideTip();refreshPanel(true)
}
function openDialog(kind,title,cls,body,close=true,art=''){
 if(!modal){
   clearSelection();show($('msg'),false);dialogParent='';
   $('hud').inert=true;$('fieldButtons').inert=true;
 }
 modal=kind;hideTip();updateAudio();
 const veil=$('veil');
 html(veil,'<section role="dialog" aria-label="'+title+'" aria-modal="true" class="panel '+cls+'">'+
  '<div class="crown wood"><span class="leafL">'+ico('leaf')+'</span><h2 class="stroke">'+title+'</h2><span class="leafR">'+ico('leaf')+'</span></div>'+
  (art?'<div class="popArt">'+pic(art)+'</div>':'')+
  (close?'<button class="close red btn" id="backDialog" aria-label="返回游戏">'+ico('cross')+'</button>':'')+
  '<div class="inside">'+body+'</div></section>');
 show(veil,true);veil.onclick=e=>{if(e.target===veil&&close)backDialog()};
 if(close)$('backDialog').onclick=backDialog;
 if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur();
}
function trapFocus(e){
 const buttons=[...$('veil').querySelectorAll('button:not(:disabled),a[href]')];
 if(!buttons.length)return;
 const ix=buttons.indexOf(document.activeElement);
 e.preventDefault();buttons[(ix+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()
}
function popDown(){
 modal='';dialogParent='';show($('veil'),false);$('veil').innerHTML='';$('veil').onclick=null;
 $('hud').inert=false;$('fieldButtons').inert=false;
 uiDirty=true;prevFrame=0;hoverSite=-1;updateAudio()
}
function backDialog(){
 if(!modal)return;
 if(modal==='end')return;
 if(modal==='supportZoom'){supportMenu();return}
 if(modal==='confirm'){if($('cancel'))$('cancel').click();return}
 if(dialogParent==='pause'&&modal!=='pause'){pauseMenu();return}
 if(game.finished){endScreen();return}
 popDown()
}
function pauseGame(auto=false){
 if(modal){if(modal==='pause'&&!auto)popDown();return}
 if(game.finished)return;
 pauseMenu()
}
function pauseMenu(){
 const toggle=(id,text,on)=>'<button class="toggle '+(on?'on':'')+'" aria-pressed="'+on+'" id="'+id+'"><span>'+text+'</span><i></i></button>';
 const body='<p class="subline">'+game.m.name+'　·　'+MODES[game.mode].name+'　·　第 '+game.shownWave+' 波</p>'+
   '<div class="pauseOpts">'+toggle('muting','游戏声音',prefs.audio)+toggle('bgm','背景音乐',prefs.music&&prefs.audio)+toggle('auto','自动出战',prefs.auto)+toggle('motion','减少动效',prefs.reduce)+'</div>'+
   '<div class="pauseLinks"><button id="pickMap">'+ico('map')+'选择关卡</button><button id="ward">'+pic('baby'+game.hero)+'宝宝衣柜</button><button id="handbook">'+pic('book')+'玩法图鉴</button><button id="supportBtn">'+ico('heart')+'赞赏作者</button><button id="full">'+ico('expand')+(document.fullscreenElement?'退出全屏':'全屏游戏')+'</button></div>'+
   '<div class="actions"><button id="again" class="btn amber">'+ico('retry')+'重新开始</button><button id="resume" class="btn green">'+ico('play')+'继续游戏</button></div>'+
   '<p class="footnote">自动保存到本波开始前　·　空格键可暂停或继续</p>';
 openDialog('pause','休息一下','pausePanel',body,true);
 dialogParent='';
 $('resume').onclick=popDown;
 $('again').onclick=()=>confirmReset(game.stage,game.mode,pauseMenu);
 $('pickMap').onclick=()=>levelMenu();
 $('ward').onclick=()=>wardrobe();
 $('handbook').onclick=()=>guide();
 $('supportBtn').onclick=supportMenu;
 $('muting').onclick=()=>{toggleSound();pauseMenu()};
 $('bgm').onclick=()=>{
   if(!prefs.audio){prefs.audio=true;prefs.music=true;initSound()}
   else prefs.music=!prefs.music;
   updateAudio();storePrefs();pauseMenu()
 };
 $('motion').onclick=()=>{prefs.reduce=!prefs.reduce;storePrefs();pauseMenu()};
 $('auto').onclick=()=>{
   prefs.auto=!prefs.auto;if(!prefs.auto)autoTimer=-1;
   else if(game.play==='ready'&&game.wave>0)autoTimer=4;
   storePrefs();pauseMenu()
 };
 $('full').onclick=async()=>{
   try{
     if(document.fullscreenElement)await document.exitFullscreen();
     else await document.documentElement.requestFullscreen();
     if(modal==='pause')pauseMenu()
   }catch{document.querySelector('.footnote').textContent='此浏览器未开启全屏功能，可试试按 F11'}
 };
}
function supportMenu(){
 dialogParent='pause';
 const canSave=typeof window.gardenBack!=='function';
 const note=canSave?'点击保存原图，在微信「扫一扫」中从相册选择。':'点击赞赏码放大并截图，在微信「扫一扫」中从相册选择。';
 const save=canSave?'<a id="saveSupport" class="btn cream" download="Ada-support.jpg" href="'+SUPPORT_IMAGE+'">保存原图</a>':'';
 const content='<div class="supportCard">'+
  '<button id="zoomSupport" aria-label="放大赞赏码"><img id="supportImage" alt="Ada 的微信赞赏码" src="'+SUPPORT_IMAGE+'"></button>'+
  '<div class="supportCopy">'+pic('baby0')+
  '<h3>谢谢你来守护菜园！</h3><p>喜欢这款游戏的话，可以用微信扫一扫，给 Ada 一份鼓励。</p>'+
  '<p class="how">'+note+'</p><p class="optional">赞赏完全自愿，所有关卡都能免费玩。</p>'+
  '<div class="supportActions">'+save+'<button id="returnPause" class="btn green">返回菜单</button></div></div></div>';
 openDialog('support','赞赏作者','supportPanel',content);
 $('backDialog').setAttribute('aria-label','返回暂停菜单');
 $('returnPause').onclick=backDialog;
 $('zoomSupport').onclick=()=>{
    $('veil').innerHTML='<button id="unzoomSupport" aria-label="收起赞赏码"><img alt="Ada 的微信赞赏码" src="'+SUPPORT_IMAGE+'"><span>轻触返回</span></button>';
    modal='supportZoom';
    $('unzoomSupport').onclick=supportMenu;
    $('unzoomSupport').focus({preventScroll:true})
 };
}
function ask(title,msg,accept,cancel,yes='确认'){
 openDialog('confirm',title,'confirmPanel','<div class="query">'+pic('pig1')+'<p>'+msg+'</p></div><div class="actions"><button id="cancel" class="btn cream">再想想</button><button id="ok" class="btn amber">'+yes+'</button></div>',false);
 $('cancel').onclick=cancel;$('ok').onclick=accept
}
function confirmReset(s,d,cancel){
 let same=game.stage===s&&d===game.mode;
 if(game.finished||(!game.wave&&!game.built&&!game.clears&&game.gold===game.m.gold+MODES[game.mode].cash)){
   popDown();newRun(s,d);return
 }
 ask(same?'重新开始？':'更换关卡？','当前布阵和波次进度会清空。<br>星星和已解锁的装扮会保留。',()=>{popDown();newRun(s,d)},cancel,same?'重新开始':'进入新关')
}
function stars(n,max=3){return '<span class="stars" aria-label="'+n+' 颗星">'+Array.from({length:max},(_,i)=>'<span class="'+(i<n?'gold':'grey')+'">'+ico('star')+'</span>').join('')+'</span>'}
function previewMap(i){
 const m=STAGES[i];
 const road=m.paths.map(p=>'M'+p.pts.map(n=>num(n.x)+' '+num(n.y)).join('L')).join(' ');
 let path='<svg viewBox="0 0 1440 810" class="roads"><path d="'+road+'" stroke="#a2683c" fill="none" stroke-width="102" stroke-linecap="round" stroke-linejoin="round"/><path d="'+road+'" stroke="'+(i===3?'#e7c3e2':i===2?'#efffff':'#ffdf94')+'" fill="none" stroke-width="74" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const end=m.paths[0].end;
 return '<div class="mini">'+pic(m.bg)+path+'<div class="miniHero" style="left:'+end.x/W*100+'%;top:'+end.y/H*100+'%">'+pic('baby'+game.hero)+'</div></div>'
}
function levelMenu(chosen=game.stage,diff=game.mode){
 if(modal==='pause')dialogParent='pause';
 const body='<div class="choices">'+STAGES.map((m,i)=>
 '<button class="stageCard" id="level'+i+'">'+previewMap(i)+'<h3><span>0'+(i+1)+'</span>'+m.name+'</h3><p>'+m.waves+' 波　·　'+m.badge+'</p><div class="record"></div></button>').join('')+'</div>'+
 '<div class="introLevel" id="levelDesc"></div>'+
 '<div class="levels">'+MODES.map((d,i)=>'<button class="mode" id="diff'+i+'"><b>'+d.name+'</b><span>'+d.desc+'</span></button>').join('')+'</div>'+
 '<div class="actions"><button type="button" id="enterMap" class="btn green"></button></div>';
 openDialog('levels','选择关卡','levelsPanel',body);
 function refresh(){
   STAGES.forEach((m,i)=>{
     const b=$('level'+i);
     b.classList.toggle('active',chosen===i);b.setAttribute('aria-pressed',String(chosen===i));
     let rec=records[recKey(i,diff)];
     b.querySelector('.record').innerHTML=stars(rec?.stars||0)+(rec?.high?'<em>∞ '+rec.high+'</em>':'');
     b.onclick=()=>{chosen=i;refresh()}
   });
   MODES.forEach((m,i)=>{
     const b=$('diff'+i);b.classList.toggle('active',diff===i);b.setAttribute('aria-pressed',String(diff===i));
     b.onclick=()=>{diff=i;refresh()}
   });
   $('levelDesc').innerHTML='<b>'+STAGES[chosen].name+'</b>　'+STAGES[chosen].intro;
   $('enterMap').innerHTML=ico('play')+((chosen===game.stage&&diff===game.mode&&!game.finished)?'重新开始':'进入关卡');
   $('enterMap').onclick=()=>confirmReset(chosen,diff,()=>levelMenu(chosen,diff))
 }
 refresh()
}
function wardrobe(chosen=game.hero){
 if(modal==='pause')dialogParent='pause';
 const allow=game.play==='ready';
 const body='<p class="subline">已经守住 '+clearedMaps()+' 张地图　·　每守住一张新地图，就能解锁一套新衣服，最多三套</p>'+
  '<div class="dressGrid">'+HERO.map((q,i)=>{
    const active=heroOpened(i);
    return '<button class="outfit '+(active?'':'locked')+'" id="skin'+i+'" style="--tint:'+q.tint+'">'+
      '<div class="costume">'+pic('baby'+i)+'</div><div><h3>'+q.name+'</h3><p>'+q.brief+'</p><div class="skillBadge">'+(!active?ico('lock')+' 通过 '+(i-2)+' 张图':game.hero===i?ico('check')+' 正在穿':q.pass)+'</div></div></button>'
  }).join('')+'</div>'+
  '<div id="power"></div><div class="actions"><button id="dress" class="btn green"></button></div>';
 openDialog('wardrobe','宝宝衣柜','dressPanel',body);
 function update(){
   HERO.forEach((q,i)=>{
     $('skin'+i).classList.toggle('active',i===chosen);
     $('skin'+i).onclick=()=>{chosen=i;update()}
   });
   $('power').innerHTML='<b>'+HERO[chosen].pass+'</b>　'+HERO[chosen].desc;
   const a=$('dress');let locked=!heroOpened(chosen);
   a.disabled=locked||!allow;a.textContent=locked?'还没解锁':!allow?'波次间可以换装':chosen===game.hero?'穿好啦':'换上这套';
   a.onclick=()=>{
     if(game.setHero(chosen)){
       saveGame();uiDirty=true;sound('upgrade');
       if(dialogParent==='pause'){drawScene();refreshHUD();pauseMenu()}else popDown()
     }
   };
 }
 update()
}
