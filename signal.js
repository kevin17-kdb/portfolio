const select = s => document.querySelector(s);
const canvas = select('canvas'), ctx = canvas.getContext('2d');
const motion = select('#motion'), preference = matchMedia('(prefers-reduced-motion:reduce)');
let paused = preference.matches, visible = true, frame, last = 0, time = 0;
let yaw = 0, pitch = 0, drag, shape = 0, width, height;
const {sin,cos,PI} = Math;
const dust = Array.from({length:780},()=>[Math.random(),Math.random(),Math.random()]);
const names = ['Signal knot','Wave ring','Orbit'];
function draw(){
  ctx.clearRect(0,0,width,height);
  ctx.save();
  ctx.translate(width/2,height/2);
  const scale = Math.min(width,height)/10.3;
  ctx.globalCompositeOperation = 'lighter';
  for(const [x,y,k] of dust){
    ctx.fillStyle = 'rgba(105,172,255,'+k*k*.72+')';
    ctx.fillRect((x-.5)*width+8*sin(time*.45+k*60),(y-.5)*height,1.6*k,1.6*k);
  }
  const a = yaw + .36*sin(time*.35), b = pitch + .31*cos(time*.4);
  const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
  ctx.rotate(-.36+.11*sin(time*.36));
  // Sweep a rippling surface around a parametric curve, shading each strand by depth.
  const steps = width<560 ? 260 : 380;
  const curve = [];
  for(let j=0;j<=steps;j++){
    const t=j*2*PI/steps;
    const r=shape===0?2.18+.95*cos(3*t):shape===1?2.65:2.35+.62*cos(5*t);
    const u=shape===0?2*t:t;
    const z=shape===0?1.28*sin(3*t):shape===1?1.1*sin(4*t+time):1.3*sin(2*t);
    curve.push([r*cos(u),r*sin(u),z,cos(u),sin(u),3*t+time*.76]);
  }
  for(let i=0;i<100;i++){
    const v=i*PI/50+time*.16;
    let depth=0;
    ctx.beginPath();
    for(let j=0;j<=steps;j++){
      const [cx,cy,cz,nx,ny,phase]=curve[j];
      const f=v+.62*sin(phase), radius=.76+.16*cos(phase+v*3);
      const x=cx+nx*radius*cos(f),y=cy+ny*radius*cos(f),z=cz+radius*sin(f);
      const X=x*ca-z*sa, Z=x*sa+z*ca, Y=y*cb-Z*sb;
      const d=y*sb+Z*cb, s=scale*(1+d*.05);
      depth+=d;
      ctx.lineTo(X*s,Y*s);
      if(j%10===0 && j){
        const glow=.5+.5*cos(v+phase*1.3);
        const light=Math.max(.04,.23+depth*.012+glow*.15);
        ctx.strokeStyle='rgba('+(18+glow*35)+','+(60+glow*85)+',255,'+light+')';
        ctx.lineWidth=Math.max(.52,scale*.011);
        ctx.stroke();ctx.beginPath();ctx.moveTo(X*s,Y*s);depth=0;
      }
    }
  }
  ctx.restore();
}
function tick(now){
  if(now-last>31){
    time+=Math.min(.05,(now-last)/1000);last=now;draw();
  }
  frame=requestAnimationFrame(tick);
}
function sync(){
  cancelAnimationFrame(frame);
  motion.textContent=paused?'▶':'Ⅱ';
  motion.setAttribute('aria-label',paused?'Play animation':'Pause animation');
  if(!paused && visible)frame=requestAnimationFrame(tick);
}
new ResizeObserver(()=>{
  width=canvas.clientWidth;height=canvas.clientHeight;
  const ratio=Math.min(devicePixelRatio,2);
  canvas.width=width*ratio;canvas.height=height*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);draw();
}).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
motion.onclick=()=>{paused=!paused;sync()};
preference.onchange=()=>{paused=preference.matches;sync()};
canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{
  if(!drag)return;
  yaw+=(e.clientX-drag.clientX)*.009; pitch+=(e.clientY-drag.clientY)*.009;drag=e;
  if(paused)draw();
};
canvas.onlostpointercapture=()=>drag=null;
function change(step){
  shape=(shape+step+3)%3;
  yaw=pitch=0;
  select('.controls output').textContent='0'+(shape+1)+' / '+names[shape];
  if(!paused)canvas.animate([{opacity:.2,scale:.78},{opacity:1,scale:1}],{duration:500,easing:'ease-out'});
  draw();
}
select('#next').onclick=()=>change(1);
select('#prev').onclick=()=>change(-1);
sync();