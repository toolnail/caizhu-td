let menuStage=0,menuMode=1,menuHero=0,menuPage=0,outfitPage=0,bookPage=0,bookTab=0,bookItem=0;
let menuEscort=true,menuFord=true;
function coopTabs(){
 return '<div class="tabs route-tabs coop-tabs">'+['双桥攻城','护送蛋车','经典守点'].map((label,i)=>
   btn('scenario:'+(2-i),label,(menuFord?0:menuEscort?1:2)===i?'on':'')).join('')+'</div>';
}
function routeTabs(){
 return '<div class="tabs route-tabs">'+btn('scenario:1',ico('flag',25)+'护送蛋车',menuEscort?'on':'')+btn('scenario:0','经典守点',!menuEscort?'on':'')+'</div>';
}
function clearedKey(st,d,escort){return (escort?'road-':'')+st+'-'+d}
let linkIndex=0,backTo='',returnPage='',lastTrigger=null;
const chooseText=['入门','进阶','困难','险境'];
function showHome(){
 fordClose();
 if(game&&!game.duo)saveGame();
 game=null;me=0;modal='';backTo='';hideTip();
 $('battle').hidden=true;$('veil').hidden=true;$('msg').hidden=true;toastUntil=0;
 const home=$('home');home.hidden=false;fairHome();
 home.innerHTML=`${fairDust()}<h1 class="home-sub"><i></i>双桥攻城 · 合力破堡<i></i></h1>
 <div class="row home-corner">${circle('sound',prefs.audio?'sound':'mute','声音开关')}${circle('settings','settings','游戏设置')}${fairHomeTop()}</div>
 ${btn('album',fairSeal(0)+'<span>双桥游记<small>'+fairCount()+' / 20</small></span>','open-book')}
 <nav class="home-nav">
 ${btn('lobby',ico('users',43)+'双人联机'+ico('arrow',35),'btn primary')}
 ${btn('solo',ico('single',41)+'单人闯关'+ico('next',32),'btn')}
 <div class="home-tools">${btn('guide',ico('book',29)+'菜园图鉴','plain')}<i class="sep"></i>${btn('wardrobe',ico('bell',28)+'宝宝衣柜','plain')}</div>
 </nav><small class="home-version">v${VERSION}</small>`;
 updateAudio();
}
function dialog(id,title,icon,body,cls='',head='',close='back'){
 if(id!=='trial')trial=null;
 hideTip();$('msg').hidden=true;toastUntil=0;drag=null;
 const v=$('veil');
 if(!modal)lastTrigger=document.activeElement;
 // Solo freezes the scene behind a dialog. Remove transient placement ink first.
 if(game&&(picked>=0||point||bridgePin>=0)){
   clearSelection();refreshHUD(true);drawScene();
 }
 modal=id;v.hidden=false;
 v.innerHTML=`<section class="panel ${cls}" role="dialog" aria-modal="true" aria-label="${title}">
 <div class="panel-head"><span class="stamp">${ico(icon,29)}</span><h2>${title}</h2>${head}<i class="grow"></i>
 ${close?circle(close,'close','关闭',24):''}</div>${body}</section>`;
 updateAudio();
}
function closeModal(){
 trial=null;modal='';backTo='';$('veil').hidden=true;$('veil').innerHTML='';prevFrame=0;
 if(lastTrigger?.isConnected)lastTrigger.focus({preventScroll:true});
 updateAudio();
}
function backDialog(){
 if(modal==='lobby'&&$('roomPad')&&!$('roomPad').hidden){roomDial(false);return}
 if(modal==='postcard'){fairPrintImage=null;fairPrintData='';fairAlbum();return}
 if(modal==='fordRules'&&backTo==='fordPause'){fordPause();return}
 switch(modal){
   case 'end':return;
   case 'trial':trial=null;guide();return;
   case 'waiting':case 'connecting':leaveRoom();lobby();return;
   case 'leave':case 'restart':case 'settings':case 'guide':case 'wardrobe':case 'support':case 'music':
     if(backTo==='pause'){pauseMenu();return}
     if(backTo==='settings'){settingsMenu();return}
     if(backTo==='stages'){stageMenu();return}
     break;
   case 'zoomSupport':supportMenu();return;
   case 'replace':stageMenu();return;
   case 'lobby':case 'stages':if(game){pauseMenu();return}break;
 }
 closeModal();
}
// Touch screens get a fixed keypad inside the room sheet. Android's full
// landscape keyboard can otherwise cover the input and Join together.
function roomDial(show){
 const code=$('roomCode'),keys=$('roomPad');
 if(!keys||!code)return;
 const sheet=code.closest('.lobby');
 keys.hidden=!show;sheet.classList.toggle('typing',show);
 sheet.querySelector('h2').textContent=show?'输入房间码':'双人联机';
 if(show){
   setText('networkError','');
   code.setSelectionRange(code.value.length,code.value.length);
 }else code.blur();
}
function enterDigit(key){
 const code=$('roomCode');
 if(!code||$('roomPad')?.hidden)return;
 const value=code.value;
 code.value=key==='erase'?value.slice(0,-1):key==='reset'?'':cleanCode(value+key);
 code.setSelectionRange(code.value.length,code.value.length);
 setText('networkError','');
}
function lobby(fill='',reason=''){
 const local=!!ROOM_SERVER,mobile=ROOM_SERVER?.nearby,seat=storedSeat();
 const same=seat&&(local?seat.token:seat.guest)&&validCode(seat.code||'');
 if(!validCode(fill))fill='';
 const ford=menuFord&&!mobile;
 const description=mobile?'你正通过房主的手机加入游戏。请保持在同一个 Wi-Fi 或热点下。':local?'两台设备打开同一台服务器的地址，扫码或输入房间码加入。':'房主创建房间，同伴输入 6 位数字加入。';
 dialog('lobby','双人联机','users',`
 <div class="coop-columns">
  <section class="coop-left">
   <div class="lobby-art${ford?' fair-poster':''}" ${ford?fairScenery(LANTERN.night):''}>${Art.tag(ford?'p55':'b9')}${Art.tag('egg0')}${Art.tag('e0_1')}</div>
   <h3>${ford?'双桥攻城 · 合力破堡':mobile?'一起守护咸鸭蛋':menuEscort?'合力护送蛋车回家':'两个人，守住一颗蛋'}</h3>
   <p>${ford?'占岛发射巨蛋，升星解锁新招。<br>护送攻城车，击溃菜猪堡垒！':mobile?'输入房间码加入房主的对局。<br>玩法和地图由房主的手机同步。':menuEscort?'击退抢蛋队，蛋车沿途分段前进。<br>第 1、3 站补盾，沿途照看前后两端。':'选好塔点加号放下，点障碍集火。<br>和队友相邻放不同塔，攻击 +12%。'}</p>
    ${ford?btn('fordPractice',ico('play',26)+'先和电脑练一局','btn blue fc-practice'):mobile?'':'<small>全图或分区各半 · 每人抽 5 张 · '+PREP+' 秒开波</small>'}
  </section>
  <section class="coop-right">
   <p class="note">${description}</p>
    ${mobile?'':btn('create',ico('users',31)+'创建房间','btn primary')}
   ${ANDROID?btn('nearby',ico('link',28)+'同网建房 · 扫码玩','btn blue'):''}
   <div class="or"><span>${mobile?'加入手机房间':'或加入同伴'}</span></div>
   <div class="row"><input id="roomCode" placeholder="6 位数字" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" enterkeyhint="go" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="房间码" value="${fill}">
    ${btn('join','加入'+ico('arrow',25),'btn green')}</div>
   ${same?btn('rejoin',ico('refresh',21)+'重连房间 '+esc(seat.code),'plain resume'):''}
   <div id="networkError" role="status">${esc(reason)}</div>
  </section>
  <div id="roomPad" hidden aria-label="房间码数字键盘">${['1','2','3','4','5','6','7','8','9','reset','0','erase'].map(k=>btn('digit:'+k,k==='reset'?'清空':k==='erase'?'退格':k,'tile digit'+(k.length>1?' edit-key':''))).join('')}</div>
 </div>
 <div class="net-note">${ico('link',23)}<span>${ANDROID?'房间码直连使用 PeerJS 配对。同网建房时，朋友连相同 Wi-Fi 或热点后扫码加入。':local?'房间由当前服务器运行，不依赖外部配对服务。':'房间码直连使用 PeerJS 配对。游戏中请保持房主页面在前台。'}</span></div>`,'lobby',
 mobile?'<span class="badge">同网扫码</span>':coopTabs());
 const input=$('roomCode');
 if(ANDROID||matchMedia('(pointer:coarse)').matches){
   input.inputMode='none';
   input.onfocus=()=>roomDial(true);
   input.onclick=()=>{if($('roomPad').hidden)roomDial(true)};
 }
 input.oninput=e=>{if(!e.isComposing)e.target.value=cleanCode(e.target.value);setText('networkError','')};
 $('roomCode').onpaste=e=>{
   const text=e.clipboardData?.getData('text');
   if(text){e.preventDefault();e.currentTarget.value=cleanCode(text)}
 };
}
function connectRoom(mode){
 const code=cleanCode($('roomCode')?.value||'');
 if(mode==='join'&&!validCode(code)){
   $('roomCode').focus();setText('networkError','请输入 6 位数字房间码');return;
 }
 const text=mode==='nearby'?'正在打开同网房间…':mode==='create'?'正在搭建小屋…':'正在寻找同伴…';
 dialog('connecting','双人联机','users',`<div class="center-box">${Art.tag('b0','big-baby')}<h3>${text}</h3><p class="note">${mode==='nearby'?'正在准备二维码':ROOM_SERVER?'正在连接房间服务器':'正在通过 PeerJS 配对'}</p>${btn('back','取消','btn')}</div>`,'waiting-small');
 net=new Coop(!menuFord&&menuEscort,menuFord);linkIndex=0;net.open(mode,code);
}
function waitingRoom(){
 const url=inviteURL(net.code,linkIndex),nearby=net.localLinks,links=nearby||ROOM_SERVER?.links;
 let qr='';
 if(url&&window.qrcode){
   const gen=qrcode(0,'M');gen.addData(url);gen.make();
   qr='<div class="qr">'+gen.createSvgTag({cellSize:4,margin:10,scalable:true})+'</div>';
 }
 dialog('waiting','等同伴进来','users',`
 <div class="waiting-body">
 <div class="stack">
 <small>${nearby?'让同伴用浏览器扫码':'把房间码告诉同伴'}</small>
 <div class="room-key" id="roomKey">${net.code}</div>
 <div class="row">${btn('copyCode',ico('copy',24)+'复制房间码','btn primary')+ (url?btn('copyLink',ico('link',23)+'复制邀请链接','btn'):'')}</div>
 <p class="note">${net.ford?'两人到齐，各自随机发 15 张，选好 10 张再出发。':'两人到齐就会抽地图并自动倒数。'}<br>${nearby?'仅在可信的 Wi-Fi 或热点下使用。<br>请保持此页面打开，离开会关闭房间。':ROOM_SERVER?'请保持房间服务器运行。':'请保持此页面打开，避免房主掉线。'}</p></div>
 <div class="wait-right">${qr||Art.tag('e0_1','wait-pig')}<p>${nearby?'同一 Wi-Fi 或手机热点':qr?'同伴也可以扫码加入':'同伴打开同版游戏<br>选「双人联机」输入房间码'}</p></div>
 </div>
 ${links?.length?'<div class="lan-row"><span>局域网地址　'+esc(url.split('#')[0])+'</span>'+(links.length>1?btn('nextIP','切换网卡','btn xs'):'')+'</div>':''}
 <div class="net-note">${ico('shuffle',25)}  ${net.ford?'双桥攻城　·　两人同队　·　抢弹弓岛，击溃菜猪堡垒':(net.escort?'护送蛋车':'经典守点')+'　·　随机 '+DUO_MAPS.length+' 张地图　·　困难地图优先　·　仅限两人'}</div>`,'waiting');
}
function leaveRoom(){
 if(net)net.close();net=null;game=null;me=0;showHome();
}
async function copyValue(value){
 try{
   if(!navigator.clipboard?.writeText)throw Error();
   await navigator.clipboard.writeText(value);
 }catch{
   const el=document.createElement('textarea');el.value=value;el.style.cssText='position:fixed;top:-500px;user-select:text';
   document.body.appendChild(el);el.select();
   const ok=document.execCommand('copy');el.remove();
   if(!ok){message('请手动复制 '+value,4);return}
 }
 message('已复制',1.4);
}
// The small map cards use the same roads and pigment as the full field.
// Keep a handful of characteristic groves so the route still reads at 250px.
const landscapeCards=new Map();
function preview(m){
 if(!landscapeCards.has(m)){
   const cv=document.createElement('canvas');cv.width=540;cv.height=237;
   const c=cv.getContext('2d'),base=LAND[m.biome],rand=rngSeed(m.seed+52);
   c.scale(.375,.331);c.translate(0,-66);c.lineCap='round';c.lineJoin='round';
   c.fillStyle=base[0];c.fillRect(0,66,1440,718);
   c.imageSmoothingQuality='medium';c.save();c.globalAlpha=.4;c.globalCompositeOperation='multiply';
   c.drawImage(Art.sprites.pastel0.source,0,66,1440,718);c.restore();
   const sites=[m.goal,...m.paths.map(p=>p.first)];
   const trees=GROVES[m.biome][0];
   for(let i=0;i<210;i++){
     const x=rand()*1440,y=68+rand()*708;
     if(i%3)oval(c,x,y,3+rand()*16,3+rand()*7,i%2?'#fff5c36b':'#57813437');
     else tuft(c,x,y,1,'#47642d8a');
   }
   paintRiver(c,m,true);
   const candidates=sceneryPlots(m).map(p=>({...p,r:rand()})).sort((a,b)=>a.r-b.r);
   for(const p of candidates){
     if(sites.some(q=>near(q,p,145)))continue;
     const margin=Math.min(...(m.roads||m.paths).map(a=>Math.sqrt(a.distance2(p.x,p.y))));
     if(margin<59)continue;
     const size=Math.min(137,2*margin-39),idx=sites.length;
     const key=idx%5===0?GROVES[m.biome][2][1]:trees[idx%trees.length];
     oval(c,p.x,p.y+size*.29,size*.38,size*.115,'#3c3e233a');
     Art.paint(c,'f'+key,p.x,p.y,size,rand()<.5?1:-1);
     sites.push(p);if(sites.length>21)break;
   }
   pathRoad(c,m,'#af8954',96,6);pathRoad(c,m,'#744522',89,1);
   pathRoad(c,m,base[2],75);pathRoad(c,m,'#fff3ce91',37,-3);
   for(const b of crossingPlan(m)){
     paintSpan(c,m,b);
     Art.paint(c,'crossing'+b.kind,b.x,b.y-8,117);
   }
   for(const [i,path] of m.paths.entries()){
     const p=path.first;
     localDraw(c,p.x,p.y,1,()=>{
       oval(c,0,18,37,14,'#69492877');
       pathInk(c,'M-12 20 L-12 -47 L55 -35 L35 -17 L54 -3 L-12 -13',gateColors[i],PEN,10);
     });
   }
   if(m.track){
     c.beginPath();for(const p of m.track.pts)c.lineTo(p.x,p.y);
     c.setLineDash([20,28]);c.strokeStyle='#ba4421';c.lineWidth=13;c.stroke();c.setLineDash([]);
     Art.paint(c,'cart2',m.goal.x,m.goal.y-8,173);
   }
   const pos=m.track?m.track.first:m.goal,y=cap(pos.y,143,698);
   oval(c,pos.x,y+45,65,19,'#f7c758',PEN,8);
   Art.paint(c,'egg0',pos.x,y-8,132);
   landscapeCards.set(m,cv.toDataURL('image/webp',.92));
 }
 return '<img class="preview" alt="" draggable="false" width="540" height="237" src="'+landscapeCards.get(m)+'">';
}
function stageMenu(){
 const saved=validSave(),maps=menuEscort?EXPRESS:STAGES,m=maps[menuStage];menuPage=Math.floor(menuStage/6);
 const items=maps.slice(menuPage*6,menuPage*6+6).map(s=>{
   const stars=records[clearedKey(s.stage,menuMode,menuEscort)]?.stars||0;
   return btn('choose:'+s.stage,`${preview(s)}
    <div class="row card-caption"><b>${s.name}</b><span class="grow"></span>
    <span class="tag level${s.grade}">${GRADE[s.grade]}</span></div>
    <div class="row mini-caption"><span>${s.paths.length} 路 · ${s.waves} 波</span><span class="grow"></span><em>${'★'.repeat(stars)+'☆'.repeat(3-stars)}</em></div>`,
    'tile map-card'+(s.stage===menuStage?' chosen':''));
 }).join('');
 dialog('stages','单人闯关','map',`<div class="stage-pick">
  <div class="map-grid">${items}</div>
  <aside class="stage-info">
   <div class="row"><h3>${m.name}</h3><span class="tag level${m.grade}">${m.paths.length} 路</span></div>
   <p class="note">${m.tip}</p>
   <div class="tabs">${MODES.map((s,i)=>btn('diff:'+i,s.name,menuMode===i?'on':'')).join('')}</div>
   <small>${MODES[menuMode].desc}</small>
   ${btn('wardrobe',Art.tag('b'+menuHero)+'<div>'+HERO[menuHero].name+'<small>'+HERO[menuHero].pass+'</small></div><i class="grow"></i>'+ico('next',20),'slip outfit-link')}
   ${btn('newRun',ico('play',24)+(menuEscort?'出发护送':'进入菜园'),'btn primary')}
  </aside></div>
 <div class="row menu-foot">${circle('page:-1','prev','上一页',22)}<b>${menuPage+1} / ${Math.ceil(STAGES.length/6)}</b>${circle('page:1','next','下一页',22)}
 ${btn('random',ico('shuffle',22)+'随机一张','plain')}<i class="grow"></i>
 ${saved&&!game?btn('resume',ico('refresh',21)+'继续上次 · '+saved.m.name+' · 第 '+saved.shownWave+' 波','btn xs green'):'<span class="note">可随时暂停，单机进度保存在本机。</span>'}
 </div>`,'stages',routeTabs()+'<span class="badge">'+maps.length+' 张地图</span>');
}
function confirmSolo(){
 const s=validSave();
 if(s&&(s.wave||s.built)&&!s.finished){
   dialog('replace','另开一局','map',`<div class="stack">
   <p class="note">将替换「${s.m.name}」第 ${s.shownWave} 波的单机进度，已获得的星星和装扮会保留。</p>
   <div class="row center">${btn('back','返回','btn')+btn('forceRun','确定进入','btn primary')}</div></div>`,'confirm');
 }else newRun();
}
function openGuide(k=picked>=0?picked:game?.duo?game.hands[me][0]:group*6){
 backTo=modal==='pause'?'pause':'';
 const pinned=game?.crossings.find(b=>b.index===bridgePin);
 if(pinned){bookTab=2;bookPage=4;bookItem=pinned.kind}
 else{bookTab=0;bookPage=game?Math.floor(k/6):HOME_GROUP;bookItem=game?k:HOME_GROUP*6}
 guide();
}
const BOOK_CATS=[CATEGORIES,['巡游猪','街坊猪','花园猪','童话猪','菜猪','盛装猪'],['敌营','障碍宝箱','林间草木','四季风物','机关桥']];
const badgeNames=['一级','二级','满级'];
const CAST_PAGES=[9,27,18,45,0,36];
function browseEntries(){
 if(bookTab===2)return [FEATURES.slice(6,14),FEATURES.slice(0,6),FEATURES.slice(14,20),FEATURES.slice(20,26),CROSSINGS][bookPage];
 if(bookTab===1){const first=CAST_PAGES[bookPage];return CAST.slice(first,first+9)}
 const start=bookPage*6;return TOWERS.slice(start,start+6);
}
function bookKey(q){return q.kind!=null&&bookTab===2?'crossing'+q.kind:bookTab===2?'f'+q.id:bookTab?'e'+q.type+'_0':'p'+q.k}
function bookNumber(q){return bookTab===2&&q.kind!=null?q.kind:bookTab===2?q.id:bookTab?q.type:q.k}
function fieldCard(q){
 const k=bookNumber(q),plant=!bookTab;
 const cost=bookTab===2&&q.kind!=null?(game?.crossings.some(b=>b.kind===q.kind)?'本图':''):plant?coin(q.cost[0]):bookTab===1?Art.tag('heart')+q.hurt:'+'+coin(q.bounty);
 return btn('bookItem:'+k,`<span class="index-no">${String(k+1).padStart(2,'0')}</span>
   <span class="card-price">${cost}</span>
   <span class="paint-swatch" style="--tint:${q.color||'#c57435'}"></span>
   ${Art.tag(bookKey(q),'specimen-pic',q.name)}
   <span class="label-set"><b>${q.name}</b><em>${q.tag}</em></span>
   ${plant?'<small>'+q.brief+'</small>':''}`,'tile specimen'+(bookItem===k?' chosen':''),(q.title||q.name)+' · '+q.tag);
}
function guideDetail(q){
 if(bookTab===2&&q.kind!=null)return crossingDetail(q);
 let detail;
 if(!bookTab){
   detail=`<p>${q.tip}</p><table class="evolution">
     <thead><tr><th>阶段</th><th>花费</th><th>攻击</th><th>射程</th><th>间隔</th></tr></thead>
     <tbody>${q.cost.map((cost,l)=>'<tr><td>'+badgeNames[l]+'</td><td>'+cost+'</td><td>'+q.dmg[l]+'</td><td>'+q.range[l]+'</td><td>'+q.rate[l].toFixed(2)+'s</td></tr>').join('')}</tbody></table>
     <div class="growth">${ico('up',19)} ${q.growth}</div>
     <div class="field-note"><b>${ico('sprout',22)} 布阵建议</b><p>${q.tactic}</p></div>`;
   detail+='<div class="row test-row">'+btn('trial:'+q.k,ico('play',20)+'技能演示','btn xs '+(game?'green':'primary'))+
       (game&&!game.finished&&(!game.duo||game.hands[me].includes(q.k))?btn('usePlant:'+q.k,ico('sprout',22)+'选用'+q.name,'btn xs primary'):'')+'</div>';
 }else if(bookTab===1){
   detail=`<p>${q.tip}</p><div class="book-stats"><span>速度<b>${num(q.speed)}</b></span><span>漏过<b>${q.hurt} 心</b></span><span>护甲<b>${num(q.armor*100)}%</b></span><span>${game?.duo?'每人得金':'单人得金'}<b>${game?.duo?q.teamGold:q.gold}</b></span></div>
    <div class="field-note"><div class="row"><b>${ico('target',22)} 推荐搭配</b><i class="grow"></i>${btn('visitorTrial:'+q.type,ico('play',20)+'看招式','btn xs green see-move')}</div>
    <div class="counter-pair">${(COSTUME_COUNTER[q.type]||ENEMY_COUNTER[q.role]).map(k=>btn('counter:'+k,Art.tag('p'+k)+TOWERS[k].name,'plain')).join('')}</div></div>`;
 }else{
   const camp=q.id>=CAMP&&q.id<14;
   detail=`<p>${q.tip}</p>
    <div class="book-stats"><span>基础耐久<b>${featureHealth(q.id)}</b></span><span>单人奖励<b>${q.bounty} 金</b></span>
    <span>双人各得<b>${Math.ceil(q.bounty*.55)} 金</b></span></div>
    <div class="field-note"><b>${ico('target',22)} 宝宝清障</b><p>轻点${q.name}，射程内的己方炮塔会优先攻击它，再点取消。${camp?'开战前也能集火。打掉后敌人失去这项支援。':'击破后每格能放一座塔。联机时可以分头清理，也可以集火同一处。'}</p></div>`;
 }
 const role=!bookTab?(GROUND_ONLY.has(q.id)?'只打地面':'地面与空中'):q.tag;
 return `<aside class="detail ${bookTab?'extended':''}">
   <div class="detail-title">${bookTab===1?'<canvas data-cast="'+q.type+'" class="book-art live-art" width="320" height="320" aria-label="'+q.name+'动作"></canvas>':bookTab===0?'<canvas data-defender="'+q.k+'" class="book-art live-art" width="288" height="288" aria-label="'+q.title+'动作"></canvas>':Art.tag(bookKey(q),'book-art')}<div><h3>${q.title||q.name}</h3>
    <small>${bookTab?'':q.tag+'　·　'}${role}</small></div></div>${detail}
 </aside>`;
}
function guide(){
 const tabs=['宝宝塔','菜猪','地形','玩法','护送'];
 const tabbar='<div class="tabs book-tabs">'+tabs.map((s,i)=>btn('bookTab:'+i,s,bookTab===i?'on':'')).join('')+'</div>'+
 (game?.duo?'<span class="tag level3">联机战斗仍在继续</span>':'');
 let body='';
 if(bookTab>=3){
   const help=bookTab===4?[
    ['flag','把蛋车送回家','顶栏的金条是到下一站的推力。击退来敌加 1，首领加 5，拆敌营加 2。攒满就发车，最后一站要先打败猪王。'],
    ['target','守住车头和车尾','蛋车走金色车道，敌人从彩旗出发。到第 1、3 站自动补充一层护盾，可抵消一次伤害中的 1 点。'],
    ['users','宝宝随车护航','车旁的塔攻速加快。双人各放一座，单人放两种，最多每 10 秒自动震退来敌一次。分区各守一桥，车旁有塔也能触发。'],
    ['bell','别让他们咬到蛋','被围时蛋车刹停。趁红条没走完，点蛋车摇铃弹开追兵，或用霜降争取时间。两人轮流摇铃，各冷却 12 秒。'],
    ['map','沿路布防','开局派宝宝守路。守住两边来路，留些金币在下一站布防。到站刷新两座机关桥，留意新开的侧路。'],
    ['bolt','掌握时机','冲站时有拦截队空降。两人集火同一来敌，伤害再加 35%。点桥再开图鉴看效果。按 V 或点蛋车摇铃。']
   ]:[
    ['users','双人护蛋','全图共建和分区防守各占一半。分区只在己方半场放塔，清障和射击不受限。每人抽 5 张牌。每局有 3～4 种特勤猪和普通菜猪，点「看牌」查看。18 秒后连续出怪。'],
    ['sprout','炮塔清障','路外空格都能派宝宝。选塔后加号才出现，也可先点空地再选塔。轻点障碍让射程内的炮塔集火，再点取消。击破后得金币，腾出 1 至 4 格。布阵时也能打。'],
    ['flag','共同防守','1P 蓝台、2P 橙台，灯数表示等级。和队友在 166 步内放不同宝宝，各加 12% 攻击，同一座塔不叠加。金币各自结算，礼物送 50 金，旗子标记位置。'],
    ['target','守住地道出口','点兔耳洞集火，可看到进出口。趁敌人刨土时冰冻、缠住或击退就能打断。点彩旗看路线，拆掉洞口就能封住近路。'],
    ['bolt','升级与技能','绿箭头表示可升级。点塔可升级或出售。流星雨可直接拖放。队友用霜降冻住来敌，你接流星，每只首次命中多受 50% 伤害。单人可自行连放。'],
    ['clock','单机与快捷键','单机可暂停、变速，经典守点可挑战无尽。双人 1–5、单人 1–6 选塔，U 升级，Q / E 施法，R 标点，B 图鉴，M 声音，F 倍速，空格暂停。']
   ];
   body='<div class="help-grid">'+help.map(([icon,name,text])=>'<article><h3>'+ico(icon,26)+name+'</h3><p>'+text+'</p></article>').join('')+'</div>';
 }else{
   const list=browseEntries();
   if(!list.some(q=>bookNumber(q)===bookItem))bookItem=bookNumber(list[0]);
   const item=list.find(q=>bookNumber(q)===bookItem);
   const sub=(bookTab?BOOK_CATS[bookTab].map((_,i)=>i):SHELVES).map(i=>btn('bookPage:'+i,BOOK_CATS[bookTab][i],bookPage===i?'on':'')).join('');
   body=`<div class="book-layout"><section class="collection">
     <div class="tabs shelf ${bookTab?'':'tower-shelf'}">${sub}${bookTab?'<small>'+(bookTab===1?'54 款':'35 种')+'</small>':''}</div>
     <div class="specimens ${list.length===9?'parade':list.length>6?'compact':''} ${bookTab?'short-labels':''}">${list.map(fieldCard).join('')}</div>
   </section>${guideDetail(item)}</div>`;
 }
 const keep=modal==='guide';
 dialog('guide','菜园图鉴','book',body,'book',tabbar);
 if(keep)$('veil').querySelector('.panel').style.animation='none';
}
function clearedMaps(){return STAGES.filter(m=>MODES.some((_,d)=>[false,true].some(escort=>records[clearedKey(m.stage,d,escort)]?.stars>0))).length}
function unlocked(i){return i<3||i>5||clearedMaps()>=i-2}
function wardrobe(){
 const current=menuHero;
 const parade=game?.ford;
 const intro=parade?'选好就穿上，点右上角返回卡组。双桥攻城中装扮不改变战斗数值。':game?.duo?'两人能力共享，同款不叠加。开战后换装，下一波生效。':game?.combat?'战斗中可查看装扮，下一波准备时可以更换。':'选择领队，给守方宝宝加成。双人共享不同能力，同款不叠加。';
 const list=HERO.map((q,i)=>Math.floor(i/9)!==outfitPage?'':btn('outfit:'+i,Art.tag('b'+i)+'<b>'+q.name+'</b><small>'+(unlocked(i)?parade?(i===current?'已穿上':'试穿'):q.pass:'通关 '+(i-2)+' 张地图')+'</small>',
   'tile outfit'+(i===current?' chosen':'')+(!unlocked(i)?' locked':''))).join('');
 const keep=modal==='wardrobe';
 const nav='<div class="tabs closet-pages">'+['初遇','铃铛','巡游','河畔'].map((title,i)=>btn('outfitPage:'+i,title,i===outfitPage?'on':'')).join('')+'</div>';
 dialog('wardrobe','宝宝衣柜','bell',`<div class="closet">
 <div class="outfits">${list}</div>
 <aside class="outfit-desc">
 <canvas data-keeper="${current}" class="live-keeper" width="384" height="324" aria-label="宝宝动作"></canvas>
 <h3>${HERO[current].name}</h3><strong>${parade?'双桥攻城':HERO[current].pass}${!parade&&game?.duo?'（共享）':''}</strong>
 <p class="note">${parade?'这套装扮会出现在哨塔和通关合照里。':HERO[current].desc}</p><p class="closet-help note">${intro}</p>
 </aside></div>`,'wardrobe',nav+'<span class="badge">36 套装扮</span>');
 if(keep)$('veil').querySelector('.panel').style.animation='none';
}
function musicLink(){return btn('soundtrack',ico('music',26)+'配乐表','plain tune-link')}
function musicMenu(){
 const head=Array.from({length:Math.ceil(STAGES.length/8)},(_,page)=>
   btn('musicPage:'+page,(page*8+1)+'–'+(page*8+8),musicPage===page?'on':'')).join('');
 const title=game?.duo?'<span class="tag level3">联机进行中</span>':'';
 const audible=prefs.audio&&prefs.music;
 function tune(i){
   const chosen=audible&&previewTune===i;
   const name=i===HOME_TUNE?'首页':String(i+1).padStart(2,'0')+'　'+EXPRESS[i].name+' / '+STAGES[i].name;
   return btn('preview:'+i,ico(chosen?'music':'play',31)+'<span>'+name+'<b>'+esc(TRACKS[i].title)+'</b></span>',
     'tile tune'+(chosen?' active-tune':''),name+' · '+TRACKS[i].title);
 }
 let tiles='';
 for(let i=musicPage*8;i<Math.min(STAGES.length,musicPage*8+8);i++)tiles+=tune(i);
 const keep=modal==='music';
 dialog('music','配乐表','music',`<div class="track-list">${tiles}</div>
   <div class="credits">${tune(HOME_TUNE)}<div>Kevin MacLeod　incompetech.com<br>
   CC BY 4.0　节选、循环剪辑与音量调整<br>https://creativecommons.org/licenses/by/4.0/</div></div>`,
   'soundtrack','<div class="tabs">'+head+'</div>'+title+
   '<span class="note">'+(audible?'点曲名试听':'声音已关闭')+'</span>');
 if(keep)$('veil').querySelector('.panel').style.animation='none';
}
function preferenceRows(){
 const opts=[['audio','游戏声音'],['music','背景音乐'],['reduce','减少动效']];
 return '<div class="row prefs">'+opts.map(([k,name])=>btn('pref:'+k,name+'<strong>'+(prefs[k]?'开':'关')+'</strong>','slip switch'+(prefs[k]?' yes':''))).join('')+'</div>';
}
function pauseMenu(){
 if(game?.ford){fordPause();return}
 if(!game||game.finished)return;
 backTo='';clearSelection();
 const duo=game.duo;
 dialog('pause',duo?'双人菜园':'已暂停',duo?'users':'pause',`
 <div class="status-row">${game.m.name} · 第 ${game.shownWave} 波<span>${duo?'房间 '+net.code:MODES[game.mode].name}</span></div>
 ${preferenceRows()}
 <div class="pause-tools">
 ${btn('guide',ico('book')+'菜园图鉴','btn')+btn('wardrobe',ico('bell')+'宝宝衣柜','btn')}
 ${duo?btn('copyCode',ico('copy')+'复制房间码','btn'):btn('solo',ico('map')+'选择地图','btn')}
 ${ANDROID?btn('support',ico('heart')+'赞赏作者','btn'):btn('full',ico('expand')+(document.fullscreenElement?'退出全屏':'全屏游戏'),'btn')}
 </div>
 <p class="note">${duo?'联机不会暂停。'+(!ROOM_SERVER&&me===0?'房主离开会结束对局。':'离开后同伴仍在防守。'):'自动保存到本波开始前，退出后可继续。'}</p>
 <div class="row menu-foot">${btn(duo?'leave':'home',ico('home',24)+(duo?'离开房间':'保存并返回'),'btn '+(duo?'danger':''))}
 ${!ANDROID?btn('support',ico('heart',21)+'赞赏作者','plain'):''}<i class="grow"></i>${btn('back',ico('play',22)+'返回战场','btn primary')}</div>`,'pause',
 (duo?'<span class="tag level3">战斗进行中</span>':'')+musicLink());
}
function settingsMenu(){
 backTo='';
 dialog('settings','游戏设置','settings',`${preferenceRows()}<div class="pause-tools">
 ${btn('support',ico('heart')+'赞赏作者','btn')}
 ${ANDROID?btn('exitApp',ico('home')+'退出游戏','btn'):btn('full',ico('expand')+(document.fullscreenElement?'退出全屏':'全屏游戏'),'btn')}
 </div>
 <p class="note">单机进度保存在本机。双人对局中请保持网络连接。</p>`,'pause',musicLink());
}
function supportMenu(){
 const copy=ANDROID?'点图放大并截屏，可用微信「扫一扫」从相册选择。':'保存原图后，可用微信「扫一扫」从相册选择。';
 dialog('support','赞赏作者','heart',`<div class="row support-middle">
 ${btn('zoomSupport','<img id="supportImage" alt="Ada 的微信赞赏码" src="'+SUPPORT_IMAGE+'">','','放大赞赏码')}
 <div class="stack"><h3>谢谢你来守菜园</h3><p class="note">赞赏完全自愿，不影响任何关卡、装扮或存档。</p>
 <p class="note">${copy}</p>${ANDROID?'':'<a class="btn primary" download="Ada-support.jpg" href="'+SUPPORT_IMAGE+'">保存原图</a>'}</div></div>`,'support');
}
function confirmLeave(){
 dialog('leave','离开房间','home',`<div class="stack"><p class="note">${!ROOM_SERVER&&me===0?'你是直连房主，离开会结束两人的对局。':'离开后，队友的战斗仍会继续。'}</p>
 <div class="row center">${btn('back','继续防守','btn green')+btn('leaveNow','确定离开','btn danger')}</div></div>`,'confirm');
}
function recordResult(){
 if(!game||game.duo)return;
 if(game.play==='win'||game.endless){
   const key=clearedKey(game.stage,game.mode,!!game.cart),r=records[key]||{stars:0,high:0};
   if(game.play==='win')r.stars=Math.max(r.stars||0,game.stars);
   if(game.endless)r.high=Math.max(r.high||0,game.wave-(game.play==='loss'?1:0));
   records[key]=r;storePrefs();
 }
 saveGame();
}
function finishUI(){
 clearSelection();recordResult();autoTimer=0;endTime=performance.now()+610;
 if(modal)closeModal();
}
function endScreen(){
 const win=game.play==='win',duo=game.duo;
 const stars=win?'★'.repeat(game.stars)+'☆'.repeat(3-game.stars):'';
 const sec=Math.floor(game.battleTime);
 dialog('end',win?game.cart?'蛋车到家啦！':'守住啦！':game.endless?'无尽挑战结束':'咸鸭蛋被抢走了',win?'heart':'flag',`
 <div class="result-body">
 ${Art.tag(win?'b'+(game.duo?game.players[me].look:game.hero):'e8_0','result-art')}
 <div><h3>${game.m.name}　<span>${stars}</span></h3>
 <p class="note">${game.cart?'已到 '+game.cart.stop+' / 4 站　'+(duo?'护车 '+game.cart.sweeps+' 次　':''):''}第 ${game.wave} 波　·　${Math.floor(sec/60)} 分 ${sec%60} 秒</p>
 <div class="row book-stats"><span>击退<b>${game.kills} 只</b></span><span>建塔<b>${game.built} 座</b></span><span>剩余<b>${game.hp} 心</b></span></div></div></div>
 ${duo?'<div class="duo-result">'+game.players.map((p,i)=>'<p><b>'+(i+1)+'P '+(i===me?'· 我':'· 同伴')+'</b>　建塔 '+p.builds+' 座　'+(game.cart?'救援 '+p.saves+' 次　':'')+'伤害 '+num(p.damage)+'</p>').join('')+'</div><p id="voteText" class="note"></p>':
   '<p class="note">'+(win?game.cart?'全程护送完成！星星和战绩已保存。':'已保存星星。还可以带上现在的炮塔挑战无尽。':game.m.tip)+'</p>'}
 <div class="row menu-foot">
 ${btn(duo?'leaveNow':'home','回到大厅','btn')}<i class="grow"></i>
 ${duo?btn('again',ico('shuffle',23)+'换图再战','btn primary'):win?(game.cart?'':btn('endless','无尽模式','btn green'))+btn('nextStage','下一张图','btn primary'):btn('retry',ico('refresh',24)+'重试本波','btn primary')}
 </div>`,'result','','');
 if(duo)syncVotes();
}
function syncVotes(){
 if(!net)return;
 setText('voteText',!net.online[1-me]?'同伴已离开，可返回大厅。':net.votes[me]?'等同伴同意换图…':net.votes[1-me]?'同伴邀请你换图再战！':'两人都选择换图再战，就会抽取一张新地图。');
 const b=document.querySelector('[data-do=again]');if(b)b.disabled=net.votes[me];
}
