// Local export only. Use the loadout and match totals in the keepsake,
// never a room code, a player identifier, or today's wardrobe selection.
function fairPrint(k,pic,scene){
 const card=document.createElement('canvas');card.width=1600;card.height=1000;
 const c=card.getContext('2d',{alpha:false});
 c.imageSmoothingQuality='high';c.lineJoin=c.lineCap='round';
 const ink='#57331f',red='#b83c25',cream='#fff7db',teal='#17685e';
 const paper=c.createLinearGradient(0,0,625,1140);
 paper.addColorStop(0,'#ffe1a4');paper.addColorStop(.65,'#fff8df');paper.addColorStop(1,'#ffecc2');
 c.fillStyle=paper;c.fillRect(0,0,1600,1000);
 fordBox(c,17,17,1566,966,42,'','#92511c',4);
 c.save();c.setLineDash([8,12]);
 fordBox(c,29,29,1542,942,31,'','#d6a164',2.5);
 c.restore();c.save();
 fordBox(c,47,47,1506,637,22,'');c.clip();
 const w=scene.naturalWidth,h=scene.naturalHeight;
 c.drawImage(scene,0,h*.068,w,w*637/1506,47,47,1506,637);
 const shade=c.createLinearGradient(0,45,0,684);
 for(const [v,col] of [[0,'#131d35ee'],[.31,'#271a2b21'],[.68,'#5633100c'],[1,'#271729cf']])shade.addColorStop(v,col);
 c.fillStyle=shade;c.fillRect(47,47,1506,637);
 fairGlow(c,800,380,282,'#fff4a3ef','#ffff9a00');
 for(const side of [-1,1]){
   const x=800+393*side,j=side<0?0:1;
   oval(c,x,554,139,25,'#3c231d88');
   c.save();c.translate(x,398);c.rotate(.065*side);c.scale(-side*3.63,3.63);
   dressedBaby(c,pic.looks[j],{lead:true,still:true,bounce:j?.39:0});c.restore();
   fordBox(c,x-134,581,268,65,34,side<0?'#115454':'#8b381d',cream,4);
   inkText(c,(j+1)+'P  '+HERO[pic.looks[j]].name,x,615,33,cream);
   for(const [dx,y,r] of [[625,300,22],[540,187,14],[601,488,14],[178,321,28],[220,217,10],[123,451,14],[226,517,17]]){
     fairGlow(c,800+side*dx,y,r*2,'#fbae3cab','#ffc03a00');fairSpark(c,800+side*dx,y,r,'#fffcd2');
   }
 }
 shadow(c,800,547,128);
 Art.paint(c,'egg0',800,397,339);
 inkText(c,'保卫咸鸭蛋！',247,123,51,'#ffd466','#532e24',11);
 inkText(c,countValue(pic.salvos)?'一起破城啦！':'一起守住啦！',800,602,62,cream,'#553025',14);
 localDraw(c,1396,164,1,()=>{
   oval(c,0,0,101,101,red,'#fff1b5',6);
   oval(c,0,0,89,89,'','#ffdda1',2);
   for(const y of [-30,30])line(c,[[-74,y],[74,y]],'#ffde95',2.5);
   inkText(c,pic.spicy?'加辣':'普通',0,-55,27,cream);
   inkText(c,'通 关',0,3,43,cream);inkText(c,pic.practice?'陪练':'双人',0,55,27,cream);
 },.19);
 c.restore();
 fordBox(c,47,47,1506,637,22,'','#844316',3);
 inkText(c,FORD.themes[k][0],324,764,58,ink);
 inkText(c,'双桥游记  ·  '+fairClock(pic.time),324,860,32,teal);
 for(const j of [-1,1])fairSpark(c,324+j*171,766,18,'#e49021');
 line(c,[[583,740],[583,900]],'#c99657',3);
 const siege=countValue(pic.salvos);
 const stats=siege?[pic.kills,pic.salvos,pic.rams,pic.uses]:[pic.kills,pic.links,pic.duets,pic.stops];
 const labels=siege?['击退菜猪','双人连炮','撞破城门','岛上机关']:['击退菜猪','同心接力','放灯合击','拦住滚瓜'];
 labels.forEach((label,i)=>{
   const x=714+i*232;
   inkText(c,String(stats[i]),x,775,70,i%2?red:teal);
   inkText(c,label,x,865,32,ink);
 });
 line(c,[[133,933],[1467,933]],'#d9a263',2);
 for(const x of [106,1494])fairSpark(c,x,933,15,'#cc7749');
 return card;
}
let fairPrintImage=null,fairPrintData='';
function fairPreparePrint(k){
 const img=new Image();
 img.src=fairURL(k);fairPrintImage=img;
}
function fairSave(k){
 const pic=fairPhotoData(k),img=fairPrintImage;
 if(!pic||modal!=='postcard'||!img||img.src!==fairURL(k))return;
 if(!img.naturalWidth){message('合照正在冲印，请稍后再点一次');return}
 try{
   const data=fairPrint(k,pic,img).toDataURL('image/jpeg',.94);
   if(!data.startsWith('data:image/jpeg;base64,'))throw Error('encoding failed');
   if(ANDROID){
     fairPrintData=data.slice(data.indexOf(',')+1);
     window.location.href='https://appassets.androidplatform.net/caizhu/save-postcard';
   }else{
     const link=document.createElement('a');
     link.download='双桥游记-'+FORD.themes[k][0]+'.jpg';link.href=data;
     document.body.appendChild(link);link.click();link.remove();
   }
 }catch{message('合照保存失败，可以截屏留念',2,true)}
}
if(ANDROID)window.gardenTakePostcard=()=>{
 const data=modal==='postcard'?fairPrintData:'';
 fairPrintData='';return data;
};
