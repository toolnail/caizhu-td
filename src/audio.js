// Original plucked melody, short synthesized UI and combat sounds. No audio files or downloads.
let audio=null,master=null,musicBus=null,sfxBus=null,noteT=0,noteI=0,tones={},audioDenied=false;
function initSound(){
 if(!prefs.audio||audioDenied)return;
 try{
   if(!audio){
     const Ac=window.AudioContext||window.webkitAudioContext;
     if(!Ac){audioDenied=true;return}
     audio=new Ac();master=audio.createGain();
     const comp=audio.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.attack.value=.005;comp.release.value=.25;
     master.connect(comp);comp.connect(audio.destination);
     sfxBus=audio.createGain();sfxBus.gain.value=.54;sfxBus.connect(master);
     musicBus=audio.createGain();musicBus.connect(master);updateAudio()
   }
   if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{audioDenied=true;audio=null}
}
function updateAudio(){
 if(!audio)return;
 master.gain.setTargetAtTime(prefs.audio&&!document.hidden?.62:0,audio.currentTime,.02);
 musicBus.gain.setTargetAtTime(prefs.music?(modal?.16:.45):0,audio.currentTime,.05);
}
function note(hz,dur,vol=.1,delay=0,type='sine',to=0,music=false){
 if(!audio||!prefs.audio||document.hidden)return;
 const t=audio.currentTime+delay,osc=audio.createOscillator(),a=audio.createGain();
 osc.type=type;osc.frequency.setValueAtTime(hz,t);
 if(to)osc.frequency.exponentialRampToValueAtTime(to,t+dur);
 a.gain.setValueAtTime(.00001,t);a.gain.linearRampToValueAtTime(vol,t+.008);
 a.gain.exponentialRampToValueAtTime(.00002,t+dur);
 osc.connect(a);a.connect(music?musicBus:sfxBus);osc.start(t);osc.stop(t+dur+.03)
}
const blips={
 tap:[620,.065,.084,870],select:[730,.13,.14,1140],error:[240,.21,.2,144],splat:[155,.19,.22,53],
 pop:[360,.14,.137,760],arc:[660,.11,.056,247],meteor:[226,.33,.24,70],starlet:[989,.23,.088,1568],
 ouch:[365,.45,.22,93]
};
const jingles={
 link:[440,659,880,988,1319,1760],bell:[1568,1175,1568],deploy:[370,498,740],
 build:[523,659,784],upgrade:[659,784,1047,1319],get:[1210,1661],sell:[789,987],
 wave:[392,523,659,784],boss:[247,220,185,165],star:[880,1047,1319,1568,2093],
 ice:[1760,1568,2093,2637,2349],clear:[523,659,784,1047],win:[523,659,784,1047,784,988,1175,1568],
 lose:[523,494,440,392,330,262]
};
function sound(k){
 if(!audio||!prefs.audio||document.hidden)return;
 const t=audio.currentTime;
 let threshold=k==='splat'||k==='pop'||k==='arc'?.095:k==='tap'?.03:.055;
 if(t-(tones[k]??-1)<threshold)return;tones[k]=t;
 if(blips[k]){
   let [h,d,v,e]=blips[k];
   let pitch=1+(Math.random()-.5)*.08;
   note(h*pitch,d,v,0,k==='arc'||k==='splat'?'triangle':'sine',e*pitch)
 }else if(jingles[k]){
   let slow=['win','lose','boss'].includes(k);
   jingles[k].forEach((h,i)=>note(h,slow?.46:.27,slow?.18:.13,i*(slow?.125:.067),i%2?'triangle':'sine'));
 }
}
// A soft attack transient follows the release, independent of the hit or splash.
// Most plants share a timbre. The twelve contraptions each have a different cue.
// Rows are pitch, final pitch, seconds, gain, optional echo pitch and delay.
const releaseVoices={
 seed:[475,287,.09,.1], frost:[1120,640,.17,.056], thorn:[375,760,.14,.079],
 petal:[660,830,.14,.067], bud:[285,367,.095,.067], heavy:[252,124,.17,.12],
 stem:[296,530,.13,.084], bamboo:[867,247,.125,.064], bite:[246,107,.07,.136,154,.05],
 kettle:[717,1320,.22,.042,1110,.054], camera:[775,143,.042,.102,450,.066],
 fan:[335,617,.183,.057], clock:[997,856,.045,.08], alarm:[1319,1319,.23,.07,1568,.086],
 honey:[243,482,.17,.075,545,.084], lantern:[784,987,.16,.056],
 plane:[630,352,.25,.055], top:[196,523,.24,.07], chime:[1175,1175,.36,.064,1760,.02],
 stamp:[191,75,.072,.16,310,.046], book:[523,659,.14,.056,988,.046], yarn:[320,145,.19,.092,360,.069]
};
const plantTimbre={
 mint:'frost',lotus:'frost',aloe:'frost',cactus:'thorn',pine:'thorn',rose:'thorn',
 gourd:'stem',willow:'stem',garlic:'stem',bamboo:'bamboo',carrot:'bamboo',
 melon:'heavy',cherry:'heavy',tomato:'heavy',pumpkin:'heavy',pineapple:'heavy',apple:'heavy',
 sun:'bud',potato:'bud',peach:'bud',flytrap:'bite',
 canola:'petal',clover:'petal',osmanthus:'petal',dandelion:'petal',cotton:'petal'
};
function soundAttack(k,kind){
 if(!audio||!prefs.audio||document.hidden||!TOWERS[k])return;
 const id=TOWERS[k].id,voice=kind==='time'?'alarm':kind==='bite'?'bite':k>=36?id:plantTimbre[id]||'seed';
 const key='release:'+voice,now=audio.currentTime;
 // Avoid stacking an entire volley of identical notes at the same instant.
 if(now-(tones[key]??-1)<.1)return;
 if(now-(tones.volley??-1)>.065){tones.volley=now;tones.count=0}
 if(tones.count>=2)return;
 tones[key]=now;tones.count++;
 const [from,to,d,g,echo,lag]=releaseVoices[voice]||releaseVoices.seed;
 const shift=1+(Math.random()-.5)*.055;
 const type=['bamboo','bite','camera','clock','stem','stamp','top'].includes(voice)?'triangle':'sine';
 note(from*shift,d,g,0,type,to*shift);
 if(echo)note(echo*shift,d*.82,g*.66,lag,type,type==='triangle'?to*shift:0);
}
const melody=[
 76,0,79,81,0,79,76,0,74,0,72,0,0,0,67,0,
 69,72,76,0,74,0,72,69,67,0,0,0,0,0,0,0,
 74,0,76,0,79,0,81,0,83,81,79,76,74,0,0,0,
 72,0,69,67,0,69,72,0,72,0,0,0,0,0,0,0,
 79,0,0,76,0,74,72,0,69,0,72,74,76,0,0,0,
 81,0,79,76,0,72,69,0,67,0,0,0,0,0,69,71,
 72,0,74,76,0,79,0,81,79,76,74,72,74,0,0,0,
 76,0,74,0,72,0,69,67,72,0,0,0,0,0,0,0
];
const chords=[[48,55,64],[45,52,60],[41,48,57],[43,50,59],[41,48,57],[40,47,55],[38,45,53],[43,50,59],
 [48,55,64],[40,47,55],[41,48,57],[43,50,59],[45,52,60],[43,50,59],[41,48,57],[48,55,64]];
const freq=n=>440*Math.pow(2,(n-69)/12);
function pumpMusic(){
 if(!audio||audio.state!=='running'||!prefs.audio||!prefs.music||document.hidden)return;
 let t=audio.currentTime;
 if(noteT<t-.15)noteT=t+.03;
 while(noteT<t+.15){
   let j=noteI%128,bar=j>>3,step=j%8,trans=[0,2,5,-2][(game?.stage||0)%4],chord=chords[bar],delay=Math.max(0,noteT-t);
   const play=(m,d,v,typ='sine')=>note(freq(m+trans),d,v,delay,typ,0,true);
   if(j%4===0)play(chord[0],.82,.139,'triangle');
   if(step===2||step===6){play(chord[1]+12,.39,.042);play(chord[2]+12,.34,.038,'triangle')}
   if(melody[j]){
     play(melody[j],.51,.086);play(melody[j]+12,.17,.024,'triangle');
   }else if(j%16===13)play(chord[2]+12,.33,.048);
   noteT+=(game?.combat?.231:.273)*(j%2?.88:1.12);noteI++
 }
}
