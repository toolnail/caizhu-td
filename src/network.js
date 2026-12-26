// Two transports, one room protocol. A local server owns LAN matches. On a static
// site the first player owns the same Room, and PeerJS carries commands + snapshots.
const CHANNEL='caizhu-garden-v'+PROTOCOL+'-';
// Keep the public invitation distinct from private seat keys. Rejection
// sampling avoids compact-range bias and preserves all leading zeroes.
function roomNumber(){
 const a=new Uint32Array(1);
 do{crypto.getRandomValues(a)}while(a[0]>=4294000000);
 return String(a[0]%1000000).padStart(6,'0');
}
function seatKey(length){
 const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 return Array.from(crypto.getRandomValues(new Uint8Array(length)),v=>chars[v%32]).join('');
}
const validCode=s=>typeof s==='string'&&/^[0-9]{6}$/.test(s);
const cleanCode=s=>s.normalize('NFKC').replace(/[^0-9]/g,'').slice(0,6);
function inviteURL(code,index=0){
 if(net?.localLinks?.length)return net.localLinks[index]+'#room='+code;
 if(!/^https?:$/.test(location.protocol)||ANDROID)return '';
 const base=ROOM_SERVER?.links?.[index]||location.origin+location.pathname;
 return base+'#room='+code;
}
function cacheSeat(data){
 try{if(data)sessionStorage.setItem('Caizhu.room',JSON.stringify(data));else sessionStorage.removeItem('Caizhu.room')}catch{}
}
function storedSeat(){try{return JSON.parse(sessionStorage.getItem('Caizhu.room'))}catch{return null}}
class Coop{
 constructor(escort=true,ford=false){
   this.ford=ford;
   this.escort=escort;
   this.code='';this.p=0;this.secret='';this.room=null;this.round=0;this.seq=0;this.lastFrame=0;
   this.online=[false,false];this.votes=[false,false];this.closed=false;this.guestKey='';this.guestLeft=0;this.codeRetries=0;
   this.queue=Promise.resolve();this.bad=false;this.connecting=true;this.timers=new Set();
 }
 later(f,ms){
   const h=setTimeout(()=>{this.timers.delete(h);if(!this.closed)f()},ms);
   this.timers.add(h);return h;
 }
 async open(mode,code=''){
   this.p=mode==='join'?1:0;this.code=code;
   this.timeout=this.later(()=>this.fail('连接超时。请检查网络，或改用局域网版。'),22000);
   try{
     if(mode==='nearby'&&ANDROID&&window.NearbyGarden){
       this.code=roomNumber();this.p=0;
       this.localLinks=JSON.parse(window.NearbyGarden.open(this.code,PROTOCOL));
       if(!this.localLinks.length)throw Error('未找到局域网，请连上 Wi-Fi 或开启手机热点');
       this.host();
     }else if(ROOM_SERVER){
       const info=mode==='resume'?storedSeat():await this.post(mode,{code,escort:this.escort,ford:this.ford});
       if(this.closed){if(info?.token)this.post('leave',info).catch(()=>{});return}
       if(!info?.token||!validCode(info.code))throw Error('没有可恢复的房间');
       this.secret=info.token;this.code=info.code;this.p=info.p;
       cacheSeat(info);
       this.stream=new EventSource('/room/stream?'+new URLSearchParams({code:this.code,token:this.secret,v:PROTOCOL}));
       this.stream.onmessage=e=>{try{this.take(JSON.parse(e.data))}catch{this.fail('联机数据异常，请重新进房')}};
       this.stream.onerror=()=>{
         if(this.stream?.readyState===2){if(!this.lastFrame)cacheSeat(null);this.fail('连接已关闭，请重新加入房间')}
         else this.interrupted();
       };
     }else{
       if(!window.Peer||!window.RTCPeerConnection)throw Error('此浏览器不支持直连，请使用新版浏览器或局域网版');
       if(mode==='resume'){
         const s=storedSeat();
         if(!s||!s.guest)throw Error('没有可恢复的房间');
         this.code=s.code;this.p=1;this.secret=s.guest;
       }
       if(!this.p)this.code=roomNumber();
       else this.secret=this.secret||seatKey(24);
       this.makePeer();
     }
   }catch(e){this.fail(e.message)}
 }
 async post(action,body,keepalive=false){
   let res;
   try{
     res=await fetch('/room/'+action,{method:'POST',headers:{'Content-Type':'application/json'},
       body:JSON.stringify({v:PROTOCOL,code:this.code,token:this.secret,...body}),keepalive});
   }catch{throw Error('连不上房间服务器，请检查同一网络下的地址')}
   const reply=await res.json();
   if(!res.ok)throw Error(reply.error||'连接失败');return reply;
 }
 host(){
   this.room=new Room(()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296,this.escort,this.ford);
   this.room.enter(0);this.lastTick=performance.now();this.lastSent=0;
   this.push();this.clock=setInterval(()=>this.pump(),1000/30);
 }
 receiveNearby(){
   const list=JSON.parse(window.NearbyGarden.collect());
   if(!list){this.fail('局域网房间已关闭，请重新建房');return}
   for(const item of list){
     if(item.enter){
       if(item.fresh)this.room.lastCmd[1]=0;
       this.room.enter(1);
     }else if(item.leave)this.room.leave(1);
     else if(item.cmd){
       const err=this.room.command(1,item.cmd);
       if(err)this.guestError=err;
     }
   }
 }
 makePeer(){
   const peer=this.peer=new Peer(this.p?CHANNEL+'visit-'+seatKey(16):CHANNEL+this.code,{debug:0,secure:true});
   peer.on('open',()=>{
     if(this.closed||this.peer!==peer)return;
     if(this.p){if(!this.conn?.open)this.dial();return}
     if(this.room)return;
     this.host();
   });
   peer.on('connection',conn=>this.accept(conn));
   peer.on('disconnected',()=>{
     if(this.closed||this.peer!==peer)return;
     this.later(()=>{try{if(peer.disconnected&&!peer.destroyed)peer.reconnect()}catch{}},1250);
   });
   peer.on('error',e=>{
     if(this.closed||this.peer!==peer||this.conn?.open)return;
     if(!this.p&&!this.room&&e.type==='unavailable-id'&&this.codeRetries++<4){
       this.peer=null;peer.destroy();this.code=roomNumber();this.makePeer();return;
     }
     if((this.lastFrame>0||storedSeat()?.guest===this.secret)&&this.p&&['peer-unavailable','network','webrtc','disconnected','socket-error','socket-closed'].includes(e.type)){
       this.interrupted();this.retryGuest();return;
     }
     if(this.room&&e.type!=='unavailable-id')return;
     this.fail(e.type==='peer-unavailable'?'没找到这个房间，请核对房间码和版本':e.type==='unavailable-id'?'房间码被占用，请再建一次':'直连服务不可用，请检查网络或使用局域网版');
   });
 }
 dial(){
   if(this.closed||this.conn?.open||!this.peer||this.peer.destroyed)return;
   if(this.peer.disconnected){this.retryGuest();return}
   const conn=this.peer.connect(CHANNEL+this.code,{serialization:'json',reliable:true,metadata:{v:PROTOCOL,guest:this.secret}});
   this.conn=conn;
   conn.on('data',data=>{
     if(this.conn!==conn||this.closed)return;
     if(data?.deny){cacheSeat(null);this.fail('房间已经有两位守园人');return}
     if(data?.bye){cacheSeat(null);this.fail('房主已经离开房间');return}
     if(data?.err){message(String(data.err).slice(0,64),1.7,true);return}
     try{
       if(!this.lastFrame)cacheSeat({code:this.code,guest:this.secret});
       this.take(data);
     }catch{this.fail('房间版本不匹配，请重新加入')}
   });
   const lost=()=>{
     if(this.conn!==conn||this.closed)return;
     this.conn=null;this.interrupted();this.retryGuest();
   };
   conn.on('error',lost);conn.on('close',lost);
   this.later(()=>{if(this.conn===conn&&!conn.open){conn.close();lost()}},8500);
 }
 retryGuest(){
   if(this.retry||this.closed)return;
   this.retry=this.later(()=>{this.retry=null;this.dial()},2400);
 }
 accept(conn){
   if(this.p||this.closed){conn.close();return}
   let accepted=false,count=0,windowAt=0;
   conn.on('open',()=>{
     if(this.closed)return;
     const key=conn.metadata?.guest;
     if(!this.room||conn.metadata?.v!==PROTOCOL||typeof key!=='string'||key.length!==24||
       (this.guestKey&&key!==this.guestKey&&(this.conn?.open||performance.now()-this.guestLeft<60000))){
       conn.send({deny:true});this.later(()=>conn.close(),320);return;
     }
     const old=this.conn;this.conn=conn;if(old&&old!==conn)old.close();
     if(key!==this.guestKey)this.room.lastCmd[1]=0;
     this.guestKey=key;accepted=true;this.advance();this.room.enter(1);this.push();
   });
   conn.on('data',data=>{
     if(!accepted||this.conn!==conn||this.closed)return;
     if(data?.bye){this.guestKey='';conn.close();return}
     const now=performance.now();if(now-windowAt>1000){count=0;windowAt=now}
     if(++count>30)return;
     this.advance();
     const err=this.room.command(1,data?.cmd);if(err&&conn.open)conn.send({err});
     this.push();
   });
   const lost=()=>{
     if(this.conn!==conn||this.closed)return;
     this.guestLeft=performance.now();this.conn=null;this.room.leave(1);this.push();
   };
   conn.on('error',lost);conn.on('close',lost);
 }
 advance(){
   const now=performance.now();
   const dt=Math.max(0,now-this.lastTick)/1000;
   // A phone may suspend WebView completely in the background. Do not
   // replay minutes of unattended raids when the host returns.
   this.room.advance(this.ford?Math.min(.5,dt):dt);this.lastTick=now;
 }
 pump(){
   if(this.closed||!this.room)return;
   this.advance();
   if(this.localLinks){this.receiveNearby();if(this.closed)return}
   const game=this.room.game;
   if(this.room.dirty||performance.now()-this.lastSent>=(game&&!game.finished?85:2500))this.push();
 }
 push(){
   this.lastSent=performance.now();const data=this.room.frame();
   if(this.localLinks&&this.room.online[1]){
     if(this.guestError){data.guestError=this.guestError;this.guestError=''}
     window.NearbyGarden.publish(JSON.stringify(data));
   }
   if(this.conn?.open&&this.conn.dataChannel.bufferedAmount<300000){
     try{this.conn.send(data)}catch{}
   }
   this.take(data);
 }
 take(frame){
   if(this.closed||net!==this)return;
   if(!validFrame(frame))throw Error('room protocol');
   if(frame.seq<=this.lastFrame)return;
   clearTimeout(this.timeout);this.connecting=false;this.bad=false;
   const first=!this.lastFrame,changed=this.round!==frame.round,was=this.online[1-this.p];
   this.lastFrame=frame.seq;this.round=frame.round;this.online=frame.online;this.votes=frame.votes;
   this.seq=Math.max(this.seq,frame.ack[this.p]||0);
   if(!frame.state){if(first)waitingRoom();return}
   const fresh=unpackFrame(frame.state,changed?null:game);
   if(fresh.ford){
     this.ford=true;
     takeFord(this,fresh,frame,changed,was);
     return;
   }
   if(changed||!game?.duo){
     me=this.p;adopt(fresh);
     if(fresh.players[me].look!==menuHero)this.later(()=>{if(!game?.finished)this.send({op:'look',k:menuHero})},35);
     message('你是 '+(me+1)+' 号守园人 · '+fresh.m.name+' · '+GRADE[fresh.m.grade],2.1);
   }else{
     const end=!game.finished&&fresh.finished;
     tweenFrames(game,fresh);game=fresh;
     if(was!==this.online[1-this.p])message(was?'同伴已掉线，战斗继续':'同伴回来啦！',2.3);
     if(end)finishUI();
     if(game.finished&&modal==='end')syncVotes();
   }
   if(this.p===1&&frame.guestError)message(String(frame.guestError).slice(0,64),1.8,true);
   for(const ev of frame.events)onEvent(ev);
   if(fresh.finished&&changed)finishUI();
   hudDirty=true;
 }
 send(c){
   if(this.closed||this.bad){message('正在重新连接…',1.5,true);return}
   const cmd={...c,seq:++this.seq,round:this.round};
   if(ROOM_SERVER){
     this.queue=this.queue.then(async()=>{
       if(this.closed)return;
       const a=await this.post('act',{cmd});if(a.error)message(a.error,1.5,true);
     }).catch(e=>{if(!this.closed)message(e.message,1.6,true)});
   }else if(this.room){
     this.advance();const err=this.room.command(0,cmd);if(err)message(err,1.5,true);this.push();
   }else if(this.conn?.open){try{this.conn.send({cmd})}catch{this.interrupted()}}
   else this.interrupted();
 }
 interrupted(){
   if(this.closed||this.bad)return;
   this.bad=true;hudDirty=true;
   if(this.lastFrame)message('连接中断，正在重连…',2.5,true);
   clearTimeout(this.timeout);
   this.timeout=this.later(()=>{if(this.bad)this.fail('连接超时，可重试。同一网络也能用「同网建房」扫码。')},27000);
 }
 fail(reason){
   if(this.closed||net!==this)return;
   const code=this.p===1&&validCode(this.code)?this.code:'';
   this.close(false);net=null;game=null;me=0;showHome();lobby(code,String(reason).slice(0,88));
 }
 close(release=true){
   if(this.closed)return;
   this.closed=true;clearInterval(this.clock);for(const id of this.timers)clearTimeout(id);
   if(release&&!this.practice)cacheSeat(null);
   if(this.localLinks)window.NearbyGarden.stop();
   if(this.stream){
     this.stream.close();
     if(release)this.post('leave',{},true).catch(()=>{});
   }
   if(this.conn?.open&&release)try{this.conn.send({bye:true})}catch{}
   const peer=this.peer;
   if(peer)setTimeout(()=>peer.destroy(),150);
 }
}
