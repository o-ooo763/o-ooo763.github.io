'use strict';
const music=(()=>{
 const button=document.getElementById('music');
 const player=new Audio();
 player.loop=true;
 let track='',enabled=false,explicitMute=false,level=.7,request=0;
 let context,gain;
 function display(){
  button.textContent=enabled?'♪ BGMオフ':'♪ BGMオン';
  button.setAttribute('aria-pressed',String(enabled));
 }
 function volume(value){
  level=value;
  if(gain)gain.gain.setTargetAtTime(value,context.currentTime,.025);
  else player.volume=value;
 }
 function unlock(){
  // On a hosted page, use a gain node for mobile browsers with fixed media volume.
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  if(location.protocol!=='file:'&&AudioEngine&&!context){
   context=new AudioEngine();
   gain=context.createGain();
   context.createMediaElementSource(player).connect(gain);
   gain.connect(context.destination);
   gain.gain.value=level;
  }
  if(context?.state==='suspended')context.resume().catch(()=>{});
 }
 function play(){
  const token=++request;
  player.play().catch(()=>{if(request===token){enabled=false;display();}});
 }
 function select(name){
  if(name===track)return;
  track=name;
  player.src='./audio/maou_bgm_'+name+'.mp3';
  if(enabled)play();
 }
 button.addEventListener('click',()=>{
  enabled=!enabled;explicitMute=!enabled;display();
  if(!enabled){request++;player.pause();return;}
  unlock();
  if(track)play();else select('8bit29');
 });
 return {
  begin(){
   unlock();
   const resume=!enabled&&!explicitMute;
   if(resume){enabled=true;display();}
   volume(.7);
   if(track==='8bit29'){if(resume)play();}
   else select('8bit29');
  },
  cut(count){
   if(count>=30&&count<50)volume(.7*(50-count)/21);
   if(count===50){volume(.7);select('neorock48');}
  },
  result(count){volume(.7);select(count<=50?'orchestra19':'acoustic15');}
 };
})();
