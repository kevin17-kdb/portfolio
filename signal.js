const select=s=>document.querySelector(s);
const {sin,cos,PI}=Math;
const clamp=x=>Math.max(0,Math.min(1,x));
const preference=matchMedia('(prefers-reduced-motion: reduce)');
let paused=preference.matches;
const scene=select('.scene'),canvas=select('#wave'),ctx=canvas.getContext('2d');
const motion=select('#motion'),modes=[...document.querySelectorAll('.modes [aria-pressed]')];
let width,height,frame,last=0,time=0,mode=0,visible=true;
let weights=[1,0,0],cursor=0,target=0;

// Blend the carrier shapes so switching modes keeps the phase continuous.
function trace(x,s,t,blend){
  const envelope=.09+.91*Math.pow(sin(PI*x),1.3);
  const u=x*10.7-2.6-t*.84+s*1.6;
  const carrier=blend[0]*sin(u)+blend[1]*Math.tanh(5*sin(u*1.35))
    +blend[2]*sin(u+2.3*sin(2*u*.83+t*.6));
  return envelope*(carrier*.65+.24*sin(x*7+t*.68+s*3)+.18*s*cos(x*12-t));
}
function draw(){
  const mobile=width<=850;
  const left=mobile?-.13*width:width*.36;
  const span=mobile?width*1.26:width*.72;
  const mid=height*(mobile ? .705:.49);
  const amp=Math.min(height*(mobile ? .19:.33),span*.39);
  const count=mobile?54:82,steps=mobile?128:200;
  ctx.clearRect(0,0,width,height);
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<count;i++){
    const s=2*i/(count-1)-1;
    ctx.beginPath();
    const color=s<-.33?'55,129,255':s<.32?'107,90,248':'191,104,245';
    ctx.strokeStyle='rgba('+color+','+(.19+.48*Math.pow(Math.abs(s),4))+')';
    ctx.lineWidth=i%12===0?1.65:.92;
    for(let j=0;j<=steps;j++){
      const x=j/steps;
      const y=mid+amp*(trace(x,s,time,weights)+cursor*sin(PI*x)*.32);
      ctx.lineTo(left+span*x,y);
    }
    ctx.stroke();
  }
  // Bright samples travel along individual strands.
  for(let j=0;j<42;j++){
    const x=(time*(.054+j%3*.013)+j*.618)%1,s=sin(j*42);
    const y=mid+amp*(trace(x,s,time,weights)+cursor*sin(PI*x)*.32);
    ctx.beginPath();
    ctx.fillStyle='rgba(219,235,255,'+(.42+.45*sin(x*PI))+')';
    ctx.arc(left+span*x,y,1+j%5*.35,0,2*PI);ctx.fill();
  }
  ctx.restore();
}
function resizeWave(){
  const dpr=Math.min(devicePixelRatio,2);
  width=scene.clientWidth;height=scene.clientHeight;
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);draw();
}
function tick(now){
  if(now-last>22){
    const dt=Math.min(65,now-last);last=now;time+=dt*.001;
    cursor+=(target-cursor)*.09;
    weights=weights.map((a,i)=>a+((i===mode?1:0)-a)*.105);
    draw();
  }
  frame=requestAnimationFrame(tick);
}
function run(){
  cancelAnimationFrame(frame);
  if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
}
function travel(){
  const progress=paused||select('#home').offsetHeight<=height?0:clamp(-select('#home').getBoundingClientRect().top/Math.max(1,select('#home').offsetHeight-height));
  scene.style.setProperty('--travel',progress);
}
function syncMotion(){
  document.body.classList.toggle('still',paused);
  motion.textContent=paused?'▶':'Ⅱ';
  motion.setAttribute('aria-label',paused?'Play animation':'Pause animation');
  if(paused){weights=weights.map((v,i)=>Number(i===mode));cursor=0}
  resizeWave();travel();run();
  dispatchEvent(new Event('portfolio-motion'));
}
modes.forEach((btn,i)=>btn.onclick=()=>{
  mode=i;modes.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  if(paused){weights=weights.map((v,k)=>Number(k===mode));draw()}
});
scene.onpointermove=e=>{if(e.pointerType==='mouse')target=e.clientY/height-.5};
scene.onpointerleave=()=>target=0;
motion.onclick=()=>{paused=!paused;syncMotion()};
preference.onchange=()=>{paused=preference.matches;syncMotion()};
new IntersectionObserver(([item])=>{visible=item.isIntersecting;run()}).observe(scene);
document.addEventListener('visibilitychange',run);
addEventListener('resize',()=>{resizeWave();travel()});
addEventListener('scroll',travel,{passive:true});
syncMotion();
