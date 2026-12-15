(() => {
"use strict";
const world=document.getElementById("world");
const avatar=document.getElementById("avatar");
const joystick=document.getElementById("joystick");
const knob=document.getElementById("joy-knob");
const viewButton=document.getElementById("view-toggle");
if(!world||!avatar||!joystick||!knob||!viewButton)return;

const doors=[...document.querySelectorAll(".door")];
const state={x:0,z:5.2,yaw:0,axisX:0,axisY:0,pointer:null,view:3,last:0,walk:0,entered:false};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const speed=2.65;

function setStick(event){
 const r=joystick.getBoundingClientRect(),radius=r.width*.34;
 let x=(event.clientX-r.left-r.width/2)/radius;
 let y=(event.clientY-r.top-r.height/2)/radius;
 const len=Math.hypot(x,y);if(len>1){x/=len;y/=len}
 state.axisX=x;state.axisY=y;
 knob.style.left=`calc(50% + ${x*radius}px)`;
 knob.style.top=`calc(50% + ${y*radius}px)`;
}
function resetStick(){state.pointer=null;state.axisX=0;state.axisY=0;knob.style.left="50%";knob.style.top="50%"}
joystick.addEventListener("pointerdown",e=>{state.pointer=e.pointerId;joystick.setPointerCapture(e.pointerId);setStick(e)});
joystick.addEventListener("pointermove",e=>{if(state.pointer===e.pointerId)setStick(e)});
joystick.addEventListener("pointerup",e=>{if(state.pointer===e.pointerId)resetStick()});
joystick.addEventListener("pointercancel",resetStick);
viewButton.addEventListener("click",()=>{
 state.view=state.view===3?1:3;
 avatar.classList.toggle("first-person",state.view===1);
 viewButton.innerHTML=state.view===1?'<span class="view-icon">Ⅰ</span>':'<span class="view-icon">◉</span>';
 viewButton.setAttribute("aria-label",state.view===1?"Góc nhìn thứ nhất":"Góc nhìn thứ ba");
});

const keys=new Set();
window.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","w","a","s","d","W","A","S","D"].includes(e.key)){keys.add(e.key);e.preventDefault()}});
window.addEventListener("keyup",e=>keys.delete(e.key));
window.addEventListener("blur",()=>{keys.clear();resetStick()});

function update(dt){
 let turn=state.axisX,forward=-state.axisY;
 if(keys.has("ArrowLeft")||keys.has("a")||keys.has("A"))turn-=1;
 if(keys.has("ArrowRight")||keys.has("d")||keys.has("D"))turn+=1;
 if(keys.has("ArrowUp")||keys.has("w")||keys.has("W"))forward+=1;
 if(keys.has("ArrowDown")||keys.has("s")||keys.has("S"))forward-=1;
 turn=clamp(turn,-1,1);forward=clamp(forward,-1,1);
 state.yaw-=turn*2.15*dt;
 const pace=speed*dt*forward;
 state.x+=Math.sin(state.yaw)*pace;
 state.z-=Math.cos(state.yaw)*pace;
 state.x=clamp(state.x,-9.25,9.25);
 state.z=clamp(state.z,-9.15,9.1);
 const moving=Math.abs(forward)>.05||Math.abs(turn)>.08;
 avatar.classList.toggle("walking",moving);
 avatar.style.transform=`translate3d(${state.x*100}px,0,${state.z*100}px) rotateY(${state.yaw}rad)`;
 const cameraZ=state.view===3?state.z+4.3:state.z;
 const cameraY=state.view===3?-1.75:-1.56;
 const cameraX=state.x;
 world.style.transform=`rotateY(${-state.yaw}rad) translate3d(${-cameraX*100}px,${cameraY*100}px,${-cameraZ*100}px) scale(100)`;
 if(forward!==0)state.walk+=dt*Math.abs(forward);
 checkDoor();
}
function checkDoor(){
 if(state.entered)return;
 let best=null,bestDistance=Infinity;
 doors.forEach(d=>{
  const cls=[...d.classList];
  let p;
  if(cls.includes("door-back")){const x=parseFloat(getComputedStyle(d).left);p={x,z:-10.15}}
  else if(cls.includes("door-left")){const top=parseFloat(getComputedStyle(d).top);p={x:-10.15,z:top+1.7}}
  else{const top=parseFloat(getComputedStyle(d).top);p={x:10.15,z:top+1.7}}
  const distance=Math.hypot(state.x-p.x,state.z-p.z);
  if(distance<bestDistance){bestDistance=distance;best=d}
 });
 if(best&&bestDistance<1.15){
  state.entered=true;
  best.classList.add("door-enter");
  const href=best.getAttribute("href");
  window.setTimeout(()=>{window.location.href=href},420);
 }
}
function frame(t){
 const dt=Math.min((t-state.last)/1000||0,.04);state.last=t;update(dt);requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
})();