// Shared motion controls for the opening scene and project gallery.
const select=s=>document.querySelector(s);
const {sin,cos,PI}=Math;
const clamp=x=>Math.max(0,Math.min(1,x));
const preference=matchMedia('(prefers-reduced-motion: reduce)');
let paused=preference.matches;
const scene=select('.scene'),home=select('#home'),motion=select('#motion');
function travel(){
  const distance=home.offsetHeight-scene.offsetHeight;
  const progress=paused||distance<=0?0:clamp(-home.getBoundingClientRect().top/distance);
  scene.style.setProperty('--progress',progress);
}
function tilt(x=0,y=0){
  scene.style.setProperty('--pitch',(-y*10)+'deg');
  scene.style.setProperty('--yaw',(x*14)+'deg');
}
scene.onpointermove=e=>{
  if(paused||e.pointerType!=='mouse')return;
  const rect=scene.getBoundingClientRect();
  tilt((e.clientX-rect.left)/rect.width-.5,(e.clientY-rect.top)/rect.height-.5);
};
scene.onpointerleave=()=>tilt();
function syncMotion(){
  document.body.classList.toggle('still',paused);
  motion.textContent=paused?'▶':'Ⅱ';
  motion.setAttribute('aria-label',paused?'Play animation':'Pause animation');
  tilt();travel();
  dispatchEvent(new Event('portfolio-motion'));
}
motion.onclick=()=>{paused=!paused;syncMotion()};
preference.onchange=()=>{paused=preference.matches;syncMotion()};
addEventListener('resize',travel);
addEventListener('scroll',travel,{passive:true});
syncMotion();
