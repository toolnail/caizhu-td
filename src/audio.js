// Music plays offline. Only the selected map's loop is decoded.
// The score stays on a separate bus from synthesized combat and UI sounds.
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
 const soft=modal&&modal!=='music';
 musicBus.gain.setTargetAtTime(prefs.audio&&prefs.music?(soft?.20:.49):0,audio.currentTime,.075);
 pumpMusic();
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
 ouch:[365,.45,.22,93],drummer:[164,.21,.158,76],friend:[622,.21,.069,932]
};
const jingles={
 link:[440,659,880,988,1319,1760],bell:[1568,1175,1568],deploy:[370,498,740],combine:[1047,1568,1976],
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
 seed:[472,243,.098,.117], frost:[1220,690,.17,.061,1620,.04], thorn:[375,760,.14,.079],
 juice:[301,96,.145,.094,470,.026],bubble:[530,970,.087,.061,740,.043],
 arc:[745,292,.11,.068,1243,.024],swish:[323,927,.134,.062],
 petal:[660,830,.14,.067], bud:[285,367,.095,.067], heavy:[252,124,.17,.12],
 stem:[296,530,.13,.084], bamboo:[867,247,.125,.064], bite:[246,107,.07,.136,154,.05],
 kettle:[717,1320,.22,.042,1110,.054], camera:[775,143,.042,.102,450,.066],
 fan:[335,617,.183,.057], clock:[997,856,.045,.08], alarm:[1319,1319,.23,.07,1568,.086],
 honey:[243,482,.17,.075,545,.084], lantern:[784,987,.16,.056],
 plane:[630,352,.25,.055], top:[196,523,.24,.07], chime:[1175,1175,.36,.064,1760,.02],
 stamp:[191,75,.072,.16,310,.046], book:[523,659,.14,.056,988,.046], yarn:[320,145,.19,.092,360,.069]
};
const plantTimbre={
 tomato:'juice',cherry:'juice',grape:'bubble',berry:'bubble',lemon:'bubble',
 banana:'swish',chili:'swish',onion:'bubble',strawberry:'juice',corn:'arc',
 mint:'frost',lotus:'frost',aloe:'frost',cactus:'thorn',pine:'thorn',rose:'thorn',
 gourd:'stem',willow:'stem',garlic:'stem',bamboo:'bamboo',carrot:'bamboo',
 melon:'heavy',pumpkin:'heavy',pineapple:'heavy',apple:'heavy',
 sun:'bud',potato:'bud',peach:'bud',flytrap:'bite',
 canola:'petal',clover:'petal',osmanthus:'petal',dandelion:'petal',cotton:'petal'
};
Object.assign(releaseVoices,{
 water:[850,320,.103,.063,972,.019],rocket:[214,58,.29,.135,458,.013],
 bubble:[459,1082,.147,.082,1000,.062],magnet:[215,618,.166,.087,295,.072],
 prism:[1050,586,.163,.058,1564,.02],coil:[673,105,.124,.071,1348,.029],
 marble:[1080,552,.105,.066,1440,.035],glove:[190,56,.137,.154,247,.022],
 dice:[666,396,.076,.06,890,.056],horn:[392,410,.229,.104,587,.045],
 hoop:[586,439,.123,.066,834,.056],train:[659,648,.18,.076,880,.082],
 beam:[975,184,.307,.073,524,.11],dish:[740,1510,.214,.067,1470,.06],
 ufo:[487,884,.208,.063,586,.08],hourglass:[1205,655,.194,.059,945,.135],
 orbit:[610,900,.23,.065,1220,.093],sonar:[1397,1308,.35,.069,1397,.152],
 palette:[478,694,.144,.066,732,.036],forge:[206,94,.18,.123,378,.025],
 genie:[659,830,.15,.071,987,.069],auger:[285,181,.129,.087,475,.039],
 icebox:[1550,1064,.154,.059,2040,.034],lucky:[1140,1450,.118,.063,1720,.083]
});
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
// Short cues share the exact event time with the live effect. The two
// taps of hooves, shield chimes and the slide on a corner stay audible
// without filling the mix with a sound for every footstep.
const castVoices={
 hoof:[[214,.091,.15,0,83],[283,.083,.12,.094,115],[182,.11,.15,.235,72]],
 slide:[[643,.16,.067,0,204],[905,.125,.042,.052,400]],
 shield:[[987,.18,.05,0],[1479,.24,.046,.047]],
 stomp:[[158,.23,.17,0,46],[283,.1,.056,.086,92]],
 wings:[[415,.098,.051,0,622],[622,.12,.052,.072,987]],
 frost:[[1568,.175,.047,0,1245],[2093,.20,.032,.061,1760]],
 charge:[[184,.098,.132,0,375],[370,.15,.089,.071,112]],
 crown:[[392,.21,.115,0],[523,.235,.096,.107],[784,.29,.094,.203]],
 leap:[[233,.21,.101,0,820],[680,.111,.049,.081,924]],
 thread:[[735,.115,.079,0,247],[330,.105,.045,.087,626]],
 bloom:[[784,.13,.061,0,988],[1175,.174,.044,.084,1319]]
};
const moveVoices={
 3:'leap',5:'slide',7:'shield',8:'crown',9:'thread',10:'hoof',11:'stomp',12:'wings',
 13:'leap',14:'shield',17:'charge',19:'bloom',20:'wings',22:'stomp',23:'leap',
 24:'bloom',25:'leap',27:'shield',28:'leap',30:'bloom',31:'shield',33:'wings',
 36:'bloom',37:'slide',38:'charge',39:'leap',41:'slide',43:'shield',44:'crown',
 45:'leap',46:'bloom',48:'frost',49:'shield',50:'leap',52:'slide',53:'bloom'
};
function visitorSound(e){
 const voice=moveVoices[e.skin],t=audio.currentTime;
 if(!voice||t-(tones.visitor??-1)<.36&&voice!=='crown')return;
 tones.visitor=t;
 for(const [hz,d,v,lag,to] of castVoices[voice])note(hz,d,v,lag,hz<320?'triangle':'sine',to);
}
const eventTones={hero:'starlet',tunnel:'select',clear:'get',poof:'pop',upgrade:'upgrade',build:'build',sell:'sell',splash:'splat',meteor:'meteor',heart:'get',leak:'ouch',ping:'select',gold:'get',blizzard:'ice',gift:'get',shower:'star'};
function combatCue(e){
 if(!audio||!prefs.audio||document.hidden)return;
 const {kind,k}=e;
 if(kind==='fire'||kind==='gadget'||kind==='lens'||kind==='gust'||kind==='time'||kind==='spear'||kind==='arc')return soundAttack(k,kind);
 if(kind==='bite')return soundAttack(TYPES.flytrap,kind);
 if(kind==='crossing')return sound(['deploy','starlet','ice','pop','get','deploy','meteor','build','arc'][k]);
 if(kind==='aura'&&e.type===6)return sound('drummer');
 if(kind==='aura'&&e.type===4)return sound('friend');
 if(kind==='talent'||kind==='aura'||kind==='rally')return visitorSound(e);
 if(eventTones[kind])sound(eventTones[kind]);
 if(kind==='meteor'&&e.points?.length)sound('combine');
}
function demoCue(e){
 // A live room keeps playing behind the guide. Never mask its warnings.
 if(game?.duo&&!game.finished||e.kind==='leak')return;
 combatCue(e);
}
// A single in-flight decode is sufficient even during fast previews. Avoid
// holding all 25 PCM buffers in a mobile WebView. Never drive this from a
// network snapshot or scaled game time: repeated frames would restart a song.
const HOME_TUNE=TRACKS.length-1;
let musicPage=0,previewTune=HOME_TUNE;
let liveTune=null,decodingTune=null;
const unsupportedTracks=new Set();
function preferredTune(){return modal==='music'?previewTune:game?.stage??HOME_TUNE}
function stopLoop(seconds){
 const prev=liveTune;if(!prev)return;
 liveTune=null;
 const t=audio.currentTime,p=prev.volume.gain;
 if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);
 else{const current=p.value;p.cancelScheduledValues(t);p.setValueAtTime(current,t)}
 p.linearRampToValueAtTime(0,t+seconds);
 prev.node.stop(t+seconds+.02);
}
async function decodeTrack(index){
 const data=AUDIO_BANK[index];
 let bytes;
 if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(data);
 else{
   const raw=atob(data);bytes=new Uint8Array(raw.length);
   for(let n=0;n<raw.length;n++)bytes[n]=raw.charCodeAt(n);
 }
 return audio.decodeAudioData(bytes.buffer);
}
function pumpMusic(){
 if(!audio||document.hidden)return;
 if(!prefs.audio||!prefs.music){
   if(liveTune)stopLoop(.12);
   return;
 }
 if(audio.state!=='running')return;
 const index=preferredTune();
 if(liveTune?.index===index||decodingTune!==null)return;
 if(unsupportedTracks.has(index)){
   stopLoop(.25);playPlucked();return;
 }
 decodingTune=index;
 decodeTrack(index).then(buffer=>{
   if(index!==preferredTune()||!prefs.audio||!prefs.music||document.hidden)return;
   const node=audio.createBufferSource(),volume=audio.createGain(),t=audio.currentTime;
   node.buffer=buffer;node.loop=true;
   node.connect(volume);volume.connect(musicBus);
   node.onended=()=>{volume.disconnect();node.disconnect()};
   volume.gain.setValueAtTime(0,t);
   volume.gain.linearRampToValueAtTime(1,t+(liveTune?.48:.20));
   node.start(t);stopLoop(.40);liveTune={node,volume,index};
 }).catch(()=>unsupportedTracks.add(index)).finally(()=>{
   decodingTune=null;
   if(preferredTune()!==index)pumpMusic();
 });
}
// Fallback for older engines without an Ogg Opus decoder.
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
function playPlucked(){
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
