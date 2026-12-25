/* First-party local MP3/WAV audio. Playback is intentionally user-triggered. */
(function(root,factory){
 const make=factory();
 if(typeof module==="object"&&module.exports){module.exports=make;return;}
 const by=id=>document.getElementById(id);
 root.OrbitAudio=make({
  ambient:by("ambient-audio"),test:by("test-audio"),entry:by("entry-audio"),correct:by("correct-audio"),
  header:by("sound-toggle"),play:by("audio-play"),testButton:by("audio-test"),slider:by("audio-volume"),volumeValue:by("volume-value"),status:by("audio-status"),indicator:by("audio-indicator")
 });
})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
return function createAudio(o){
 const {ambient,test,entry,correct,header,play,testButton,slider,volumeValue,status,indicator}=o;
 let enabled=false, requested=false, testing=false, volume=.65, serial=0;
 const media=[ambient,test,entry,correct];
 function message(text){status.textContent=text;}
 function state(isOn){
  enabled=isOn;header.setAttribute("aria-pressed",String(isOn));play.setAttribute("aria-pressed",String(isOn));
  header.innerHTML=isOn?'♫ <span>Sound on</span>':'♫ <span>Enable sound</span>';
  play.textContent=isOn?"Ⅱ Mute soundtrack":"▶ Enable sound";
  indicator.classList.toggle("playing",isOn);
 }
 function setVolume(percent){
  const v=Number(percent);volume=Number.isFinite(v)?Math.max(0,Math.min(1,v/100)):.65;
  for(const a of media){try{a.volume=volume;a.muted=false}catch{}}
  slider.value=String(Math.round(volume*100));volumeValue.textContent=Math.round(volume*100)+"%";
 }
 function safePlay(a,onFail){try{const p=a.play();if(p&&typeof p.catch==="function")p.catch(onFail);}catch(e){onFail(e);}}
 function failed(){
  requested=false;state(false);message("Playback could not start. Open Native audio / troubleshooting, then press the native Play control or open the MP3 directly.");
 }
 function start(){
  const token=++serial;requested=true;
  setVolume(slider.value);ambient.muted=false;
  message("Starting local soundtrack…");
  // Invoke play synchronously inside the user click handler, without awaiting anything.
  safePlay(ambient,()=>{if(token===serial)failed()});
 }
 function stop(){++serial;requested=false;ambient.pause();state(false);message("Soundtrack paused. Test sound remains available.");}
 function toggle(){if(requested||enabled||!ambient.paused)stop();else start();}
 function playTest(){
  setVolume(slider.value);
  if(volume===0){setVolume(65);}
  testing=true;
  try{test.currentTime=0;}catch{}
  message("Playing a clearly audible test chime…");
  safePlay(test,()=>{testing=false;message("Test audio could not start. Open the WAV directly in Native audio / troubleshooting.");});
 }
 function playEffect(success){
  if(!enabled||volume===0)return;
  const a=success?correct:entry;
  try{a.currentTime=0;a.volume=Math.min(1,volume*.82);a.muted=false;}catch{}
  safePlay(a,()=>{});
 }
 header.addEventListener("click",toggle);play.addEventListener("click",toggle);
 testButton.addEventListener("click",playTest);
 slider.addEventListener("input",()=>{setVolume(slider.value);if(volume===0)message("Volume is zero. Raise the slider or press Test sound.");else if(enabled)message("Soundtrack playing · "+Math.round(volume*100)+"% volume.");});
 ambient.addEventListener("playing",()=>{requested=true;state(true);message("Soundtrack playing · "+Math.round(volume*100)+"% volume.");});
 ambient.addEventListener("pause",()=>{requested=false;state(false);if(!testing)message("Soundtrack paused. Click Enable sound to resume.");});
 ambient.addEventListener("waiting",()=>{if(requested)message("Buffering the local soundtrack…");});
 ambient.addEventListener("error",failed);
 ambient.addEventListener("volumechange",()=>{if(Number.isFinite(ambient.volume)&&Math.abs(ambient.volume-volume)>.005){volume=ambient.volume;slider.value=String(Math.round(volume*100));volumeValue.textContent=Math.round(volume*100)+"%";for(const a of [test,entry,correct]){try{a.volume=volume}catch{}}}if(ambient.muted){message("Native soundtrack player is muted. Unmute it or use Enable sound.");}else if(enabled)message("Soundtrack playing · "+Math.round(volume*100)+"% volume.");});
 test.addEventListener("playing",()=>{testing=true;message("Test chime playing. If you cannot hear it, check speaker and browser-tab mute.");});
 test.addEventListener("ended",()=>{testing=false;message(enabled?"Sound test complete · soundtrack playing.":"Sound test complete. Click Enable sound for continuous music.");});
 test.addEventListener("error",()=>{testing=false;message("Sound-test file did not load. Open the test WAV directly.");});
 setVolume(slider.value||65);state(false);
 return {toggle,playTest,playEffect,setVolume,getState:()=>({enabled,requested,testing,volume})};
};
});
