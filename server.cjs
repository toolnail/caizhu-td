'use strict';
// LAN / self-hosted rooms. No dependencies, account service, or external signaling.
// Only serve the built game; the project tree and personal files are never public.
const http=require('node:http'),os=require('node:os'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {Room,PROTOCOL}=require('./core.cjs');
const newCode=()=>String(crypto.randomInt(1000000)).padStart(6,'0');
function addresses(port){
 const ips=Object.values(os.networkInterfaces()).flat().filter(a=>a&&!a.internal&&a.family==='IPv4')
   .map(a=>a.address).filter(ip=>/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip));
 return [...new Set(ips)].map(ip=>'http://'+ip+':'+port+'/');
}
function makeServer({random=Math.random,page,clock=()=>performance.now(),limit=64}={}){
 const html=page??fs.readFileSync(path.join(__dirname,'docs/index.html'),'utf8');
 const rooms=new Map();
 function send(res,status,data){
   res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
   res.end(JSON.stringify(data));
 }
 function disconnect(entry,p,release){
   entry.game.leave(p);
   const seat=entry.seats[p];if(!seat)return;
   const stream=seat.res;seat.res=null;seat.last=Date.now();
   if(stream)stream.end();
   if(release){entry.seats[p]=null;entry.game.lastCmd[p]=0}
   if(!entry.seats.some(Boolean))rooms.delete(entry.code);
 }
 function broadcast(entry){
   const data='data:'+JSON.stringify(entry.game.frame())+'\n\n';
   for(const s of entry.seats)if(s?.res){
     if(s.res.writableLength>400000){s.res.destroy();continue}
     s.res.write(data);
   }
   entry.lastFlush=clock();
 }
 function handle(req,res,url,body){
   const op=url.pathname;
   const bad=(error,code=400)=>send(res,code,{error});
   if(body.v!==PROTOCOL)return bad('版本不一致，请刷新两边的游戏');
   if(op!=='/room/create'&&(typeof body.code!=='string'||!/^[0-9]{6}$/.test(body.code)))return bad('房间码应为 6 位数字');
   let code=body.code,entry=rooms.get(code);
   if(op==='/room/create'||op==='/room/join'){
     if(op==='/room/create'){
       if(rooms.size>=limit)return bad('房间已满，请稍后再试',429);
       do{code=newCode()}while(rooms.has(code));
       entry={code,game:new Room(random,body.escort===true,body.ford===true),seats:[null,null],last:clock(),lastFlush:0,birth:Date.now()};
       rooms.set(code,entry);
     }
     if(!entry)return bad('没找到房间，请核对地址和房间码',404);
     const p=entry.seats.findIndex(a=>!a);
     if(p===-1)return bad('房间已经有两位守园人',409);
     const token=crypto.randomBytes(24).toString('hex');
     entry.seats[p]={token,last:Date.now(),res:null,window:Date.now(),count:0};
     return send(res,200,{code,token,p,v:PROTOCOL});
   }
   if(!entry)return bad('房间已关闭',404);
   const p=entry.seats.findIndex(s=>s&&s.token===body.token);
   if(p===-1)return bad('位置已失效，请重新加入',403);
   const seat=entry.seats[p];
   if(op==='/room/stream'){
     const old=seat.res;seat.res=res;if(old)old.end();
     res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Connection':'keep-alive','X-Accel-Buffering':'no'});
     res.write('retry: 1200\n\n');
     req.socket.setNoDelay(true);req.socket.setKeepAlive(true,10000);
     res.on('close',()=>{if(seat.res===res)disconnect(entry,p,false)});
     advance(entry);entry.game.enter(p);broadcast(entry);return;
   }
   if(op==='/room/leave'){
     disconnect(entry,p,true);return send(res,200,{ok:true});
   }
   if(op==='/room/act'){
     const now=Date.now();
     if(now-seat.window>1000){seat.window=now;seat.count=0}
     if(++seat.count>30)return bad('操作太快啦',429);
     advance(entry);const error=entry.game.command(p,body.cmd);
     return send(res,200,{error});
   }
   bad('没有这个操作',404);
 }
 const server=http.createServer(async(req,res)=>{
   res.setHeader('Referrer-Policy','no-referrer');
   res.setHeader('Cache-Control','no-store');
   res.setHeader('X-Content-Type-Options','nosniff');
   res.setHeader('X-Frame-Options','DENY');
   try{
     const u=new URL(req.url,'http://localhost');
     if(req.method==='GET'&&['/','/index.html'].includes(u.pathname)){
       const local=/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/i.test(req.headers.host||'');
       const network={lan:true,links:local?addresses(server.address().port):[]};
       res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
       return res.end(html.replace('/*ROOM_SERVER*/null',()=>JSON.stringify(network)));
     }
     if(req.method==='GET'&&u.pathname==='/health')return send(res,200,{v:PROTOCOL});
     if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return send(res,403,{error:'请通过同一地址加入房间'});
     if(req.method==='GET'&&u.pathname==='/room/stream'){
       const body=Object.fromEntries(u.searchParams);body.v=Number(body.v);return handle(req,res,u,body);
     }
     if(req.method!=='POST'||!u.pathname.startsWith('/room/'))return send(res,404,{error:'页面不存在'});
     if(!req.headers['content-type']?.startsWith('application/json'))return send(res,415,{error:'不支持的请求'});
     let data='';req.setEncoding('utf8');
     for await(const chunk of req){
       data+=chunk;if(data.length>4096)return send(res,413,{error:'消息太长'});
     }
     handle(req,res,u,JSON.parse(data));
   }catch{if(!res.headersSent)send(res,400,{error:'无效请求'});else res.end()}
 });
 function advance(entry){
   const now=clock();entry.game.advance(Math.max(0,now-entry.last)/1000);entry.last=now;
 }
 const timer=setInterval(()=>{
   const now=Date.now();
   for(const [code,entry] of rooms){
     for(const [p,seat] of entry.seats.entries())if(seat&&!seat.res&&now-seat.last>60000)disconnect(entry,p,true);
     if(now-entry.birth>3*3600000){
       for(const s of entry.seats)if(s?.res)s.res.end();
       rooms.delete(code);continue;
     }
     advance(entry);
     const g=entry.game;
     if(g.dirty||clock()-entry.lastFlush>=(g.game&&!g.game.finished?85:3000))broadcast(entry);
   }
 },1000/30);
 timer.unref();
 server.on('close',()=>clearInterval(timer));
 server.stopRooms=()=>{clearInterval(timer);for(const entry of rooms.values())for(const s of entry.seats)s?.res?.end();rooms.clear()};
 return server;
}
module.exports={makeServer,addresses};
if(require.main===module){
 const port=Number(process.env.PORT||8787),host=process.env.HOST||'0.0.0.0',server=makeServer();
 server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'端口已被占用，可以直接访问当前地址，或设置其他 PORT。':e.message);process.exitCode=1});
 server.listen(port,host,()=>{
   console.log('\n  保卫咸鸭蛋！ 双人菜园\n  本机打开   http://localhost:'+server.address().port+'/');
   if(host==='0.0.0.0')for(const a of addresses(server.address().port))console.log('  同一网络   '+a);
   console.log('  两人都打开同一台服务器的游戏，点击「双人联机」。\n  保持此窗口开启，按 Ctrl+C 关闭房间服务。\n');
 });
}
