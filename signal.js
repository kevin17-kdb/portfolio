const select = s=>document.querySelector(s);
const {sin,cos,PI}=Math;
const clamp=x=>Math.max(0,Math.min(1,x));
const preference=matchMedia('(prefers-reduced-motion: reduce)');
let paused=preference.matches;
const sky=select('#sky'), stars=sky.getContext('2d');
const lake=select('#vista').getContext('2d');
const plate=document.createElement('canvas');
plate.width=760; plate.height=1200;
const pen=plate.getContext('2d');
const dust=Array.from({length:650},()=>[Math.random(),Math.random(),Math.random()]);
function disk(g,x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill();
}
function paint(){
  const skyColor=pen.createLinearGradient(0,0,0,815);
  ['#222567','#5657af','#a39aef','#efbcd2','#ffd192'].forEach((c,i)=>skyColor.addColorStop(i/4,c));
  pen.fillStyle=skyColor;pen.fillRect(0,0,760,1200);
  for(const [x,y,k] of dust)disk(pen,x*760,y*590,k*2,'#ffffff9e');
  const light=pen.createRadialGradient(380,510,80,380,510,430);
  light.addColorStop(0,'#fff6db99');light.addColorStop(1,'#ffb18800');
  pen.fillStyle=light;pen.fillRect(0,0,760,850);
  disk(pen,380,506,110,'#fff9e7');
  // Build successive ridgelines from overlapping frequencies, with the valley at center.
  ['#b180a2','#856799','#514887','#302e68','#131936'].forEach((color,j)=>{
    const base=675+j*36;
    pen.beginPath();pen.moveTo(0,855);
    for(let x=0;x<=760;x++){
      const k=x+157*j;
      const slope=Math.abs(x-380+sin(j*4)*90)/440;
      let y=base-Math.pow(slope,1.5)*(145+j*43);
      for(let f=1;f<=128;f*=2)y+=sin(k*f*.017+j)*28/f**.82;
      pen.lineTo(x,Math.min(834,y));
    }
    pen.lineTo(760,855);pen.fillStyle=color;pen.fill();
  });
  const water=pen.createLinearGradient(0,850,0,1200);
  water.addColorStop(0,'#ffa88d');water.addColorStop(.38,'#8069bd');water.addColorStop(1,'#101536');
  pen.fillStyle=water;pen.fillRect(0,850,760,350);
  pen.save();pen.globalAlpha=.59;pen.translate(0,1700);pen.scale(1,-1);
  pen.drawImage(plate,0,0);pen.restore();
}
paint();
function vista(t){
  lake.drawImage(plate,0,0);
  for(let j=0;j<350;j+=2){
    const x=sin(j*1.7+t*2)*j*.053+sin(j*.27-t)*5;
    lake.drawImage(plate,18,850+j,724,2,x-18,850+j,796,2);
    const k=(j*31%101)/101;
    lake.fillStyle='rgba(255,237,197,'+(.45+.4*sin(t*3+j))+')';
    lake.fillRect(380+(k-.5)*(65+j*.72)+x,850+j,4+k*24,1.6);
  }
  for(let j=0;j<7;j++){
    const x=((j*39+t*22)%960)-85,y=370+sin(j*8)*59+10*sin(t+j);
    const flap=9*sin(4*t+j);
    lake.strokeStyle='#282549';lake.lineWidth=3;
    lake.beginPath();lake.moveTo(x-17,y-flap);lake.quadraticCurveTo(x-6,y-6,x,y+4);
    lake.quadraticCurveTo(x+6,y-6,x+17,y-flap);lake.stroke();
  }
}
const scene=select('.scene'),door=select('.stage'),titles=select('.titles'),facts=select('.facts');
let w,h,px=0,py=0,clock=0,last=0,zoom=0,frameId;
function resizeSky(){
  w=sky.width=scene.clientWidth;h=sky.height=scene.clientHeight;
  renderSky(clock);
}
function renderSky(t){
  stars.clearRect(0,0,w,h);
  for(const [u,v,k] of dust){
    const x=((u*w+px*k*28+t*(3+k*6)+w)%w);
    const y=((v*h+py*k*24-t*k*5)%h+h)%h;
    stars.globalAlpha=.5+.46*sin(t*2+u*94);
    disk(stars,x,y,k*1.45,'#e3deff');
  }
  stars.globalAlpha=1;
  for(let j=0;j<3;j++){
    const q=(t*.27+j*.39)%1;
    const x=w*(.18+j*.36-q*.49),y=h*(.04+.48*q);
    const trail=stars.createLinearGradient(x,y,x+120,y-72);
    trail.addColorStop(0,'#fff3d9');trail.addColorStop(1,'#d4c6ff00');
    stars.beginPath();stars.moveTo(x,y);stars.lineTo(x+120,y-72);
    stars.strokeStyle=trail;stars.stroke();
  }
  vista(t);
}
function travel(){
  zoom=paused||select('#home').offsetHeight<=scene.offsetHeight?0:clamp(-select('#home').getBoundingClientRect().top/Math.max(1,select('#home').offsetHeight-scene.offsetHeight));
  const size=1+zoom**4*Math.max(6,w/Math.max(1,door.offsetWidth)*1.25);
  door.style.transform='translate('+px*12+'px,'+py*8+'px) scale('+size+')';
  titles.style.opacity=clamp(1-zoom*4);
  titles.style.transform='scale('+(1+zoom*.65)+')';
  facts.style.opacity=clamp((zoom-.17)*8)*clamp((.72-zoom)*7);
  facts.style.transform='scale('+(.82+zoom*.48)+')';
  scene.style.setProperty('--fade',clamp((zoom-.79)*5));
}
function tick(now){
  if(now-last>=32){
    clock+=Math.min(64,now-last)*.001;last=now;
    if(scene.getBoundingClientRect().bottom>0)renderSky(clock);
    simulateBalls();
  }
  frameId=requestAnimationFrame(tick);
}
scene.addEventListener('pointermove',e=>{
  if(paused || e.pointerType!=='mouse')return;
  px=e.clientX/w-.5;py=e.clientY/h-.5;travel();
});
const role=select('.roles div');
const roles=['Software Engineer','VLSI Designer','C++ Developer','RTL Designer'];
let currentRole=0;
setInterval(()=>{
  if(paused||document.hidden||zoom>.2)return;
  currentRole=(currentRole+1)%roles.length;
  role.textContent=roles[currentRole];
  role.animate([{transform:'rotateX(-105deg)',opacity:0},{transform:'rotateX(0)',opacity:1}],{duration:680,easing:'cubic-bezier(.2,.9,.25,1.15)'});
},2450);

// Equal mass discs with gravity, boundary constraints and pairwise impulses.
const play=select('#play');
let balls=[],held=null,active=false,steps=0;
function drop(){
  const labels='C++|Python|Java|React|RTL|Vivado|Verilog|SQL|Docker|Git|RISC-V|Node.js|C|ARM|FPGA|Linux|FastAPI|AI / ML|Cadence|TypeScript'.split('|');
  const r=Math.min(58,play.clientWidth/10,play.clientHeight/8);
  play.replaceChildren();steps=420;held=null;
  balls=labels.map((label,j)=>{
    const el=document.createElement('div');
    el.textContent=label;play.append(el);
    el.style.width=2*r+'px';el.style.fontSize=r*.32+'px';
    const cols=Math.floor(play.clientWidth/(2*r));
    const b={el,r,x:r+2*r*(j%cols),y:paused?play.clientHeight-r-2*r*Math.floor(j/cols):-r-2.4*r*Math.floor(j/cols),vx:Math.random()*10-5,vy:0};
    el.onpointerdown=e=>{if(paused)return;held=b;el.setPointerCapture(e.pointerId)};
    el.onpointermove=e=>{
      if(held!==b)return;
      const rect=play.getBoundingClientRect();
      const x=Math.min(rect.width-r,Math.max(r,e.clientX-rect.left)),y=Math.min(rect.height-r,Math.max(r,e.clientY-rect.top));
      b.vx=Math.max(-18,Math.min(18,x-b.x));b.vy=Math.max(-18,Math.min(18,y-b.y));b.x=x;b.y=y;
    };
    el.onlostpointercapture=()=>{held=null;steps=240};
    el.style.transform='translate('+(b.x-r)+'px,'+(b.y-r)+'px)';
    return b;
  });
}
function simulateBalls(){
  if(!active||(!held&&steps--<=0))return;
  const W=play.clientWidth,H=play.clientHeight;
  for(const b of balls)if(b!==held){b.vy+=.85;b.x+=b.vx;b.y+=b.vy}
  for(let pass=0;pass<4;pass++)balls.forEach((b,i)=>{
    for(let j=0;j<i;j++){
      const a=balls[j],x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y)||.01;
      if(d>=b.r*2)continue;
      const nx=x/d,ny=y/d,weight=(held===a||held===b)?1:.5;
      const offset=(b.r*2-d)*weight;
      const force=Math.min(0,(b.vx-a.vx)*nx+(b.vy-a.vy)*ny)*1.55*weight;
      if(a!==held){a.x-=offset*nx;a.y-=offset*ny;a.vx+=force*nx;a.vy+=force*ny}
      if(b!==held){b.x+=offset*nx;b.y+=offset*ny;b.vx-=force*nx;b.vy-=force*ny}
    }
    if(b.x<b.r||b.x>W-b.r){b.x=Math.max(b.r,Math.min(W-b.r,b.x));b.vx*=-.69}
    if(b.y>H-b.r){b.y=H-b.r;b.vy*=-.56;b.vx*=.92}
  });
  for(const b of balls)b.el.style.transform='translate('+(b.x-b.r)+'px,'+(b.y-b.r)+'px)';
}
new IntersectionObserver(([entry])=>{
  active=entry.isIntersecting;
  if(active&&!balls.length)drop();
}).observe(play);
select('#drop').onclick=drop;
function syncMotion(){
  cancelAnimationFrame(frameId);
  document.body.classList.toggle('still',paused);
  select('#motion').textContent=paused?'▶ Play':'Ⅱ Pause';
  if(paused){px=py=0;role.textContent='Software & VLSI'}
  else role.textContent=roles[currentRole];
  if(!paused)frameId=requestAnimationFrame(tick);
  resizeSky();travel();
  if(balls.length)drop();
  dispatchEvent(new Event('portfolio-motion'));
}
select('#motion').onclick=()=>{paused=!paused;syncMotion()};
preference.onchange=()=>{paused=preference.matches;syncMotion()};
addEventListener('resize',()=>{resizeSky();travel();if(balls.length)drop()});
addEventListener('scroll',travel,{passive:true});
syncMotion();