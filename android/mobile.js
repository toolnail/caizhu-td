// Android activity hooks. They only affect gameplay and do not export device APIs.
window.gardenBack=function(){
 if(typeof game==='undefined'||!game)return false;
 if(modal==='end'){saveGame();return false}
 if(modal){backDialog();return true}
 if(aim||picked>=0||select>=0||routePin>=0||game.focus){
   game.focus=null;clearSelection();return true
 }
 pauseGame();
 return true
};
window.gardenSuspend=function(){
 if(!game)return;
 if(!modal&&(game.combat||autoTimer>0))pauseGame(true);
 if(drag)clearSelection();
 saveGame();prevFrame=0;
 if(typeof audio!=='undefined'&&audio&&audio.state==='running')audio.suspend().catch(()=>{})
};
window.gardenResume=function(){
 if(!game)return;
 prevFrame=0;
 setGeometry();drawScene();updateAudio();
 if(!document.hidden&&!modal&&prefs.audio&&audio&&audio.state==='suspended')audio.resume().catch(()=>{})
};
window.gardenExit=function(){
 saveGame();storePrefs();
 window.location.href='https://appassets.androidplatform.net/caizhu/save-and-exit'
};
function touchHints(){
 const gameNode=$('game');
 gameNode.classList.add('playTouch');
 let hold=0,origin=null,showing=false;
 const reset=()=>{if(hold){clearTimeout(hold);hold=0}};
 gameNode.addEventListener('pointerdown',function(e){
   reset();showing=false;
   if(modal||game.finished||e.pointerType==='mouse')return;
   let b=e.target.closest('.card,.spell');
   if(!b)return;
   origin=toLocal(e.clientX,e.clientY);
   hold=setTimeout(function(){
     if(drag?.active||modal)return;
     if(b.classList.contains('card'))towerTip(Number(b.dataset.card),b);
     else{
       let j=b.id==='spell1'?1:0;
       const sk=SKILLS[j],duration=num(sk.cd*(game.hero===4?.8:1)*10)/10;
       tipAt(b,'<strong>'+sk.name+'</strong>'+sk.desc.replace('3 秒',game.hero===4?'4 秒':'3 秒')+'<div class="accent">冷却 '+duration+' 秒</div>')
     }
     showing=true;
   },420)
 },true);
 document.addEventListener('pointermove',e=>{
    if(!hold||!origin)return;
    if(dist2(toLocal(e.clientX,e.clientY),origin)>14*14){reset();if(showing)hideTip();showing=false}
 },true);
 function letGo(){
    reset();if(showing){hideTip();suppress=performance.now()+210;showing=false}
 }
 document.addEventListener('pointerup',letGo,true);
 document.addEventListener('pointercancel',letGo,true);
 document.addEventListener('click',e=>{
   if(performance.now()<suppress&&e.target.closest('.card,.spell'))e.stopImmediatePropagation()
 },true)
}
if(!CanvasRenderingContext2D.prototype.roundRect){
 CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){
   r=Math.min(r,Math.abs(w)*.5,Math.abs(h)*.5);
   this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);
   this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();return this
 }
}
