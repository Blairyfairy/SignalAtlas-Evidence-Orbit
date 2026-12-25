const assert=require("node:assert/strict"),make=require("../game/audio.js");
class Control {
 constructor(){this.listeners={};this.textContent="";this.innerHTML="";this.attrs={};this.value="65";this.classList={toggle:(c,b)=>{this.playing=b}}}
 addEventListener(type,callback){(this.listeners[type]??=[]).push(callback)}
 fire(type){for(const cb of this.listeners[type]||[])cb()}
 setAttribute(k,v){this.attrs[k]=v}
}
class Media extends Control{
 constructor(){super();this.volume=0;this.muted=true;this.paused=true;this.currentTime=0;this.playCalls=0;this.fail=false}
 play(){this.playCalls++;if(this.fail)return Promise.reject(new Error("autoplay denied"));this.paused=false;this.fire("playing");return Promise.resolve();}
 pause(){this.paused=true;this.fire("pause")}
}
(async()=>{
 const o={ambient:new Media(),test:new Media(),entry:new Media(),correct:new Media(),header:new Control(),play:new Control(),testButton:new Control(),slider:new Control(),volumeValue:new Control(),status:new Control(),indicator:new Control()};
 const a=make(o);
 assert.equal(o.ambient.playCalls,0,"No autoplay");
 assert.equal(o.ambient.volume,.65);
 o.header.fire("click");assert.equal(o.ambient.playCalls,1);assert.equal(a.getState().enabled,true);assert.match(o.status.textContent,/playing/);
 a.playEffect(false);a.playEffect(true);assert.equal(o.entry.playCalls,1);assert.equal(o.correct.playCalls,1);
 o.slider.value="80";o.slider.fire("input");assert.equal(o.ambient.volume,.8);assert.equal(o.volumeValue.textContent,"80%");
 o.play.fire("click");assert.equal(a.getState().enabled,false);assert.equal(o.ambient.paused,true);
 o.testButton.fire("click");assert.equal(o.test.playCalls,1);assert.equal(a.getState().testing,true);
 o.test.fire("ended");assert.equal(a.getState().testing,false);assert.match(o.status.textContent,/Test complete|Sound test complete/);
 o.slider.value="0";o.slider.fire("input");assert.equal(o.ambient.volume,0);o.testButton.fire("click");assert.equal(o.test.volume,.65);
 o.test.fire("ended");o.ambient.fail=true;o.header.fire("click");await new Promise(r=>setImmediate(r));assert.match(o.status.textContent,/Native audio/);assert.equal(a.getState().enabled,false);
 console.log("PASS: no autoplay, click-triggered actual media playback, sound/entry/correct effects, volume, pause, test playback, zero-volume recovery, and rejected-play fallback.");
})();
