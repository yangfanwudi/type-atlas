// The master and the 16-city playlist each use the audio element as their clock.
// Unvoiced cities occupy silence on the playlist and cannot play another city's take.
export class Playhead extends EventTarget {
 private main = new Audio()
 private shorts = new Audio()
 private track = this.main
 private pending: number | null = null
 constructor(){
  super()
  const volume=Math.max(0,Math.min(1,Number(localStorage.getItem('atlas-volume')??1)||0))
  for(const audio of [this.main,this.shorts]){
   audio.preload='metadata'
   audio.volume=volume
   audio.onloadedmetadata=()=>{
    if(audio===this.track&&this.pending!==null){audio.currentTime=this.pending;this.pending=null}
   }
   for(const type of ['play','pause','ended','error'])audio.addEventListener(type,()=>{
    if(audio===this.track)this.dispatchEvent(new Event(type==='ended'?'pause':type))
   })
  }
  this.main.src='./voice/guide.m4a'
  this.shorts.src='./voice/shorts.m4a'
 }
 get limit(){return this.track===this.main?240:288}
 set limit(duration:number){
  const next=duration===240?this.main:this.shorts
  if(next===this.track)return
  this.track.pause()
  this.track=next
  this.pending=null
 }
 get volume(){return this.track.volume}
 set volume(v:number){this.main.volume=this.shorts.volume=v;localStorage.setItem('atlas-volume',String(v))}
 get paused(){return this.track.paused}
 get currentTime(){return this.pending??this.track.currentTime}
 set currentTime(t:number){
  t=Math.min(this.limit,Math.max(0,t))
  if(this.track.readyState>=1){this.track.currentTime=t;this.pending=null}
  else this.pending=t
 }
 get ended(){return this.currentTime>=this.limit-.001}
 pause(){this.track.pause()}
 async play(){return this.track.play()}
}
