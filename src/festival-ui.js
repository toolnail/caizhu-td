// Ink seals are earned locally. They never change stats or affect matchmaking.
const FAIR_SEALS=['守住蛋堡','拦瓜两次','合击两次'];
const FAIR_SKIES=['#66995d','#da7696','#d36a26','#5085b1','#33427c'];
let fairMode='',fairPanelKey='',fairTalk=false,fairEarned=0,fairNotice=-1;
function fairMarks(k){
 const s=profile.fordSeals?.[k];
 return Number.isInteger(s)?s&15:0;
}
function fairCount(){
 return FORD.themes.reduce((total,_,k)=>total+[1,2,4,8].filter(x=>fairMarks(k)&x).length,0);
}
function fairRecord(g){
 const before=fairMarks(g.theme);
 const mask=festivalTrophies(g)|siegeBadge(g);
 fairEarned=mask&~before;
 if(!Array.isArray(profile.fordSeals))profile.fordSeals=[];
 if(!Array.isArray(profile.fordSpicy))profile.fordSpicy=[];
 profile.fordSeals[g.theme]=before|mask;
 if(g.spicy&&g.play==='win')profile.fordSpicy[g.theme]=true;
 if(g.play==='win'){
   if(!Array.isArray(profile.fordPictures))profile.fordPictures=[];
   const prior=fairPhotoData(g.theme);
   // A practice win never replaces a keepsake from a human match.
   if(!prior||!net.practice||prior.practice)profile.fordPictures[g.theme]={
     looks:g.players.map(p=>p.look),practice:!!net.practice,kills:g.kills,links:g.players[0].links,
     duets:g.duets,stops:g.stops,spicy:g.spicy,time:Math.floor(g.time),
     salvos:g.salvos,rams:g.rams,uses:g.isle.uses,interrupts:g.interrupts
   };
 }
 storePrefs();
}
function fairSeal(k){
 return '<svg viewBox="0 0 64 64" class="fair-seal" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+
 '<circle cx="32" cy="32" r="29" stroke-width="3"/><circle cx="32" cy="32" r="24.5" stroke-dasharray="2 5" stroke-width="2"/>'+
 '<g stroke-width="3.7">'+[
 '<path d="M32 19C22 19 15 35 21 42C26 49 37 50 43 42C49 34 42 19 32 19ZM22 16L26 21M32 13V18M42 16L38 21"/><circle cx="32" cy="36" r="6" fill="currentColor"/>',
 '<path d="M32 24Q43 20 47 31Q52 42 40 45Q36 47 32 45Q14 49 16 33Q17 22 32 24Q29 17 37 16M31 24Q22 30 28 44M34 24Q42 33 36 44"/>',
 '<path d="M19 19L44 44M45 19L20 44M18 26L27 17M46 26L37 17M20 43L18 46M44 43L46 46"/>',
 '<path d="M17 39L14 21L24 28L32 16L40 28L50 21L47 39ZM19 45H45"/><circle cx="32" cy="30" r="2"/>'
 ][k]+'</g></g></svg>';
}
function fairStampRow(mask,fresh=0,k=game.theme){
 return FAIR_SEALS.concat(SIEGE_BADGES[k]).map((label,i)=>'<span class="fair-award'+(mask&(1<<i)?' on':'')+(fresh&(1<<i)?' new-mark':'')+'">'+fairSeal(i)+label+'</span>').join('');
}
function fairLamp(small=false){
 return '<svg class="paper-lamp'+(small?' little':'')+'" aria-hidden="true" viewBox="0 0 80 94">'+
 '<g stroke="#64311f" stroke-linejoin="round" stroke-linecap="round" stroke-width="3"><path d="M40 72V88M35 82L33 88M45 82L47 88" stroke="#ffa348" stroke-width="5"/>'+
 '<path d="M28 18Q40 -4 52 18" stroke="#f8cd63" fill="none"/><path d="M26 68H54V76H26Z" fill="#ffc247"/>'+
 '<ellipse cx="40" cy="44" rx="34" ry="29" fill="#ed502e"/><ellipse cx="40" cy="43" rx="23" ry="28" fill="#ff922c" stroke="#c63524" stroke-width="2"/>'+
 '<ellipse cx="40" cy="43" rx="10" ry="27" fill="#ffdc5f" stroke="#ff7129" stroke-width="2"/>'+
 '<path d="M26 12H54V20H26Z" fill="#ffe680"/><path d="M34 39L40 29L45 39L55 43L45 48L40 58L34 48L25 43Z" fill="#fff9c4" stroke="#fff9c4"/>'+
 '<path d="M13 40Q14 34 20 30" fill="none" stroke="#fff1c7"/></g></svg>';
}
function fairScenery(k){
 return 'style="--print:url('+fairURL(k)+');--edge:'+FAIR_SKIES[k]+'"';
}
function fairAlbum(){
 const order=[4,0,1,2,3];
 dialog('album','双桥游记','book',
   '<p class="fair-intro">每张图的第四枚是合作章，完成对应目标并攻破堡垒即可收集。陪练也能集章。</p>'+
   '<div class="fair-book">'+order.map(k=>'<article '+fairScenery(k)+'>'+fairThumbnail(k)+'<h3>'+FORD.themes[k][0]+'</h3><div>'+fairStampRow(fairMarks(k),0,k)+'</div>'+
    btn('fordPractice:'+k,'去练习'+ico('arrow',24),'btn')+'</article>').join('')+'</div>'+
   '<div class="row menu-foot"><span class="note">印章保存在这台设备上。</span><i class="grow"></i>'+btn('lobby',ico('users')+'和朋友玩','btn primary')+'</div>',
   'stamp-book','<span class="badge">'+fairCount()+' / 20 枚</span>');
}
function fairDust(){
 return '<div class="fair-dust" aria-hidden="true">'+Array.from({length:23},(_,i)=>
  '<i style="left:'+(38+(i*37.8)%61)+'%;top:'+(5+(i*31.3)%88)+'%;animation-delay:-'+(i*2.2)+'s;animation-duration:'+(4+i%6)+'s"></i>').join('')+'</div>';
}
function fairHome(){
 const home=$('home'),day=!!profile.dayScene;
 home.classList.toggle('starlit',!day);
 home.style.backgroundImage='url("'+(day?COVER:fairURL(5))+'")';
 $('game').classList.toggle('less-motion',!!prefs.reduce);
}
function fairHomeTop(){
 const sun='<svg viewBox="0 0 36 36" width="40" height="40" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="#ffcb52"><circle cx="18" cy="18" r="8"/><path d="M18 2V5M18 31V34M2 18H5M31 18H34M7 7L9 9M27 27L29 29M7 29L9 27M27 9L29 7"/></svg>';
 return btn('sky',profile.dayScene?fairLamp():sun,'circle change-sky',profile.dayScene?'换成灯会夜景':'换成白天');
}
function fairSetPiece(g){
 const k=g.theme,can=me===0&&!g.players[0].ready;
 const nav=d=>can?btn('fordScene:'+d,ico(d<0?'back':'next',31),'flip-map',d<0?'上一处':'下一处'):'';
 return '<aside class="fc-manual" '+fairScenery(k)+'>'+
   '<div class="fair-view">'+nav(-1)+'<strong>'+g.name+'</strong>'+nav(1)+
   '<span class="fair-pips">'+FORD.themes.map((_,n)=>'<i class="'+(n===k?'now':'')+'"></i>').join('')+'</span></div>'+
   '<div class="fair-mode"><b>'+(g.spicy?'加辣挑战':'普通挑战')+'</b>'+
   (can?btn('fordSpicy',g.spicy?'回普通':'试试加辣','plain switch-heat'):('<small>'+(me?'房主选图':'已锁定')+'</small>'))+'</div>'+
   '<div class="fair-foe siege-device"><canvas id="isleIcon" width="195" height="180" aria-hidden="true"></canvas><div><b>弹弓岛 · '+ISLANDS[k].name+'</b><span>'+ISLANDS[k].tip+'</span></div></div>'+
   '<div class="fair-tip siege-task">'+fairSeal(3)+'<p>合作章 · '+SIEGE_BADGES[k]+'<br><b>完成目标并攻破堡垒</b></p></div></aside>';
}
function fairBoard(){
 return '<div id="fcSignal" class="fair-signal" hidden></div><div id="fcTalk" hidden>'+
   LANTERN.calls.map((text,k)=>btn('fordReact:'+k,Art.tag('b'+[9,15,10,4][k])+text,'')).join('')+'</div>';
}
function fairReset(){
 fairMode='';fairPanelKey='';fairTalk=false;fairNotice=-1;fairEarned=0;
}
function fairHide(){
 fairTalk=false;fairMode='';
 if($('fcTalk'))$('fcTalk').hidden=true;
}
function fairSeat(p){
 return btn('fordTalk',Art.tag('b'+p.look)+'<b class="seat'+me+'">'+(me+1)+'P</b><span class="fair-chat">•••</span>',
   'fc-glass fc-seat','发送表情');
}
const fairRoad=i=>i?'下桥':'上桥';
function fairControls(g,p){
 const target=$('fcCommand');if(!target)return;
 const r=g.invite,waiting=r?.owner===me,respond=!!r&&!waiting;
 if(r||g.lights!==LANTERN.need)fairMode='';
 const full=g.lights===LANTERN.need&&g.play==='wave'&&!g.dragon;
 const key=[g.lights,full,r?.owner,r?.lane,fairMode,!!g.dragon].join('/');
 if(key!==fairPanelKey){
   fairPanelKey=key;
   const mode=waiting?'pending':respond?'respond':fairMode?'choose':full?'ready':'charge';
   target.className='fc-ask '+mode;
   const lamps='<span class="fair-chain">'+Array.from({length:LANTERN.need},(_,i)=>'<i class="'+(i<g.lights?'lit':'')+'">'+fairLamp(true)+'</i>').join('')+'</span>';
   const main=waiting?'已选'+fairRoad(r.lane)+' · 撤回':respond?'队友点了'+fairRoad(r.lane):fairMode?'取消选路':g.dragon?'灯龙出巡':full?'放灯合击':'同心 '+g.lights+'/4';
   const manual=waiting?'fordWithdraw':respond?'fordSignal':'fordLight';
   const top=btn(manual,(r?'<span id="fcReply"></span>':lamps)+'<strong>'+main+'</strong>','fc-call');
   const choices=[0,1].map(i=>{
     const name=respond?(i===r.lane?fairRoad(i)+'强攻':'分两路'):fairMode?'选'+fairRoad(i):(i?'下路':'上路')+'求援';
     return btn((respond||fairMode?'fordLaunch:':'fordPing:')+i,ico('up',23)+name,'btn');
   }).join('');
   target.innerHTML=top+choices;
 }
 if(r)setText('fcReply',Math.max(1,Math.ceil(r.left))+' 秒');
 const roll=festivalPath(g);
 if(roll&&g.resolved!==fairNotice){fairNotice=g.resolved;sound('friend')}
 const band=$('fcSignal');
 const link=g.bonds.findIndex(b=>b.left>0&&b.owner!==me);
 const siege=siegeTip(g,p);
 const line=respond?'队友选了'+fairRoad(r.lane)+'　选同路强攻，选另一路分击':
    fairMode?'选择一路，邀请队友一起点灯':roll?fairRoad(roll.lane)+'滚瓜！同路接力拦截　'+Math.max(1,Math.ceil(roll.left))+' 秒':
    waiting?'等待队友合灯 · 超时保留灯火':
    siege?siege:link>=0&&p.links===0?'队友已出牌，跟上'+fairRoad(link)+'触发同心':
    !g.duets&&full?'四灯齐了，点右下角「放灯合击」':'';
 const show=!!line&&fordPick<0&&!g.finished;
 if(show){setText('fcSignal',line);band.classList.toggle('hazard',(!!roll||g.isle.raid!==-1&&g.isle.warn<7)&&!respond&&!fairMode)}
 band.hidden=!show;
 $('fcTalk').hidden=!fairTalk;
}
function fairAction(a,n){
 if(!game?.ford||game.finished)return;
 const g=game;
 if(a==='fordScene'){
   net.send({op:'scenery',k:(g.theme+n+FORD.themes.length)%FORD.themes.length});return;
 }
 if(a==='fordSpicy'){
   net.send({op:'spicy',on:!g.spicy});return;
 }
 if(g.play==='pick')return;
 if(a==='fordTalk'){
   if(fordPick>=0||studyOpen)fordCancel();
   fairTalk=!fairTalk;fairMode='';fordUpdate();return;
 }
 if(a==='fordLight'){
   if(g.lights<LANTERN.need){message('两人 3.6 秒内在同一路出牌，点亮一盏灯。集满四盏可合击。',2);return}
   if(fordPick>=0||studyOpen)fordCancel();
   fairTalk=false;fairMode=fairMode?'':'pick';fordUpdate();return;
 }
 if(a==='fordSignal'){message('点下方两个按钮之一，选择集中强攻或分守两路。',1.8);return}
 fairHide();
 if(a==='fordReact')net.send({op:'react',k:n});
 if(a==='fordLaunch'){
   if(fordPick>=0||studyOpen)fordCancel();
   net.send({op:'light',lane:n});
 }
 if(a==='fordWithdraw')net.send({op:'withdraw'});
 fordUpdate();
}

function fairAimRead(){
 if(fordPick<0||!game?.ford||!$('fcRead'))return;
 if(fordPick===SIEGE_SLOT){siegeRead();return}
 const k=game.players[me].deck[fordPick],c=fordStats(game.players[me],k),pt=fordGuide;
 if(!pt||pt.y<97||pt.y>620){
   $('fcRead').classList.remove('bad','lit');
   setText('fcRead',c.name+' · '+(c.spell?'全场施放':c.post?'原地驻守':'亮区出兵')+'　'+(c.top?c.skill+' · '+c.text:c.tip));return;
 }
 const intent=fordIntent(game,me,k,pt);
 const verbs={wind:'吹退',tea:'治疗',fire:'轰击',ice:'冻结'};
 const head=c.spell?verbs[c.spell]+' '+intent.targets.length+' 个目标':c.post?'就地驻守':intent.via?'登岛夺弹弓':game.isle.openLane===intent.lane&&pt.x>823?'空降前线':'向前推进';
 const suffix=intent.link?festivalPath(game)?.lane===intent.lane?' · 同心拦瓜！':' · 触发同心！':'';
 setText('fcRead',intent.error||fairRoad(intent.lane)+' · '+head+suffix);
 $('fcRead').classList.toggle('bad',!!intent.error);
 $('fcRead').classList.toggle('lit',!intent.error&&intent.link);
}

function fairPhotoData(k){
 const pic=profile.fordPictures?.[k];
 return pic&&Array.isArray(pic.looks)&&pic.looks.length===2&&pic.looks.every(n=>Number.isInteger(n)&&HERO[n])&&
  (pic.salvos==null||['salvos','rams','uses','interrupts'].every(name=>countValue(pic[name])&&pic[name]<1e6))&&
  ['links','duets','stops','kills','time'].every(name=>countValue(pic[name])&&pic[name]<1e6)?pic:null;
}
function fairThumbnail(k){
 const pic=fairPhotoData(k);
 if(!pic)return '<div class="fair-photo">'+Art.tag('b'+[0,15,10,4,9][k])+'</div>';
 return btn('postcard:'+k,pic.looks.map(v=>Art.tag('b'+v)).join('')+'<small>看合照</small>'+
   (profile.fordSpicy?.[k]?'<b>加辣通关</b>':''),'fair-photo has-picture','查看'+FORD.themes[k][0]+'通关合照');
}
function fairPicture(k,looks,win){
 return '<div class="fair-keepsake" '+fairScenery(k)+'><div class="fair-actors">'+
   Art.tag('b'+looks[0])+Art.tag(win?'egg0':'e8_0')+Art.tag('b'+looks[1])+'</div>'+
   '<b>'+FORD.themes[k][0]+'</b></div>';
}
function fairClock(seconds){
 return Math.floor(seconds/60)+' 分 '+Math.floor(seconds%60)+' 秒';
}
function fairTotals(stats){
 const siege=countValue(stats.salvos);
 const labels=siege?['击退','连炮','撞门','发射']:['击退','同心','合击','拦瓜'];
 const counts=siege?[stats.kills,stats.salvos,stats.rams,stats.uses]:[stats.kills,stats.links,stats.duets,stats.stops];
 return '<div class="fair-totals">'+labels.map((label,i)=>
   '<span>'+label+'<b>'+counts[i]+(i?' 次':' 只')+'</b></span>').join('')+'</div>'+
   (siege?'<div class="siege-totals">同心 '+stats.links+'　合击 '+stats.duets+'　拦瓜 '+stats.stops+'　打断 '+stats.interrupts+'</div>':'');
}
function fairPostcard(k){
 const pic=fairPhotoData(k);
 if(!pic||!FORD.themes[k])return;
 fairPreparePrint(k);
 dialog('postcard','双桥游记 · 通关合照','heart',
   '<div class="fair-report">'+fairPicture(k,pic.looks,true)+'<section>'+
   '<h3>'+(countValue(pic.salvos)?'菜猪堡垒攻破啦！':'一起守住咸鸭蛋！')+'</h3><p class="note">'+(pic.practice?'电脑陪练':'双人联机')+'　·　'+(pic.spicy?'加辣挑战':'普通挑战')+'　·　'+fairClock(pic.time)+'</p>'+
   '<p class="fair-names">'+pic.looks.map(n=>HERO[n].name).join('　×　')+'</p>'+
   fairTotals(pic)+'<div class="fair-seals">'+fairStampRow(fairMarks(k),0,k)+'</div></section></div>'+
   '<div class="row menu-foot"><span class="note">保存到本机 · 仅含装扮和战绩</span><i class="grow"></i>'+btn('back','返回游记','btn')+btn('savePrint:'+k,ico('heart',29)+'保存合照','btn primary')+'</div>','fair-finish souvenir');
}
