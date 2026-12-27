const projects = [
  ['Viora','Software','React · Node.js · MongoDB','A shared workspace for tasks, files and daily habits. Four permission levels let teams decide who can manage the workspace and who can view it.',null,'#6846a6'],
  ['ReSilicon','VLSI','Verilog · Python · Yosys','A five-stage RISC-V processor that votes on register values, corrects instruction errors and retries faulty ALU operations.','Resillicon','#185590'],
  ['LatencyBreaker','Software','C++20 · Python · CMake','Replays identical order bursts against two builds. I isolated a 34-message sequence that reproduced an injected cancellation delay.','LatencyBreaker','#0b6564'],
  ['Trellis64','VLSI','SystemVerilog · Verilator','A 64-state Viterbi decoder. I compared hard and soft decisions on the same noisy signal to measure the trade-off between bit errors and FPGA area.','viterbi','#654384'],
  ['CampusGenie','Software','LangGraph · React · ChromaDB','Ten agents search campus documents and coordinate tasks. Students can inspect the retrieved information and approve actions in chat.','agentx2','#19457e'],
  ['Veil','VLSI','SystemVerilog · AXI4-Stream','A streaming video filter that masks sensitive regions as pixels arrive. The hardware uses the same rectangle coordinates as the screen-sharing editor.','Veil','#774937'],
  ['Rift','Software','C++20 · WebAssembly','Replays market data to check whether a decision relied on stale prices or a gap in the order book feed.','rwp','#30517e']
];
const demo = [
  null,
  ['ALU fault duration',['None','Transient','Persistent'],['Normal execution. No retry.','One retry restores the result at a cost of one cycle.','After two failed retries the processor stops before storing a bad result.']],
  ['Add a delay to the two slowest orders',['Baseline','Injected delay'],['','']],
  ['Decoder mode',['Hard decision','3-bit soft decision'],['1,689 bit errors out of 7,808 payload bits.','395 bit errors out of 7,808 payload bits. The soft decoder uses 341 additional estimated logic cells.']],
  ['Choose a sample campus question',['When is the exam?','Where is my class?'],['Search the exam timetable → match the course → cite the date and source.','Find the course slot → extract the room → look up the building.']],
  ['Privacy mask',['On','Off'],['The selected coordinates are covered.','The original pixels pass through.']],
  ['Receive sequence',['100, 101, 102','100, 102','Fresh snapshot'],['Contiguous updates. The local book is usable.','Update 101 is missing. Block decisions until the feed recovers.','Rebuild from the snapshot and resume after checking continuity.']]
];
const modal=select('dialog');
function openDemo(i){
  const [name,,,,repo]=projects[i], [label,options,results]=demo[i];
  select('#detail').innerHTML=`<small>Interactive example</small><h3 id="title">${name}</h3>
  <p>${label}</p><div class="actions">${options.map((option,j)=>`<button class="outline" data-index="${j}">${option}</button>`).join('')}</div>
  <div id="visual"></div><output id="result"></output>
  <a class="primary" href="https://github.com/kevin17-kdb/${repo}" target="_blank" rel="noopener">View source ↗</a>`;
  const buttons=[...modal.querySelectorAll('[data-index]')];
  function choose(n){
    buttons.forEach((btn,j)=>{
      btn.className=j===n?'primary':'outline';
      btn.setAttribute('aria-pressed',j===n);
    });
    select('#result').textContent=results[n];
    if(i===2){
      const times=Array.from({length:100},(_,j)=>10+Math.floor(j/10)+(j>=98?n*60:0));
      select('#visual').innerHTML='<div class="sample">'+times.map(t=>`<div style="height:${t}px"></div>`).join('')+'</div>';
      select('#result').textContent='Illustrative batch of 100 orders · median '+times[49]+' ns (nearest rank) · p99 '+times[98]+' ns';
    }
    if(i===3)select('#visual').innerHTML=`<div class="sample"><div style="flex:0 0 ${100*(n?395:1689)/7808}%;height:14px"></div></div><small>Bit error rate ${(100*(n?395:1689)/7808).toFixed(1)}% · σ = 0.9</small>`;
    if(i===5)select('#visual').innerHTML=`<div class="mask" style="margin-top:22px;--scale:${1-n}">ID 1234 5678</div>`;
  }
  buttons.forEach((btn,j)=>btn.onclick=()=>choose(j));
  choose(0);modal.showModal();
}
modal.onclick=e=>{
  const rect=modal.getBoundingClientRect();
  if(e.target===modal && (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom))modal.close();
};
const deck=select('#deck'), gallery=select('#projects'),room=select('.showroom');
const filters=document.querySelectorAll('#filters button');
let shown=[],index=-1,startX=null;
function show(n){
  if(n===index)return;
  const direction=n>=index?1:-1;
  const outgoing=deck.children[index];
  const incoming=deck.children[n];
  index=n;
  [...deck.children].forEach((el,k)=>{
    el.classList.toggle('front',k===n);
    el.classList.toggle('leaving',el===outgoing);
    el.getAnimations().forEach(a=>a.cancel());
  });
  [...select('#steps').children].forEach((btn,k)=>btn.setAttribute('aria-pressed',k===n));
  if(!paused){
    const duration=920,easing='cubic-bezier(.23,.75,.22,1)';
    if(outgoing)outgoing.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale('+(direction>0?2.3:.3)+')'}],{duration,easing});
    incoming.animate([
      {clipPath:'inset(32% 39% 32% 39% round 50% 50% 0 0)',transform:'scale(.52)',opacity:0},
      {clipPath:'inset(12% 22% 12% 22% round 50% 50% 0 0)',opacity:1,offset:.46},
      {clipPath:'inset(-15% -15% -15% -15% round 0%)',transform:'scale(1)',opacity:1}
    ],{duration,easing});
    deck.classList.remove('pass');
    void deck.offsetWidth;
    deck.classList.add('pass');
  }
  const i=shown[n], [name,type,stack,desc,repo]=projects[i];
  select('#position').textContent='0'+(index+1)+' / 0'+shown.length;
  select('#caption').innerHTML=`<div><small>${type} · ${stack}</small><h3>${name}</h3></div>
  <div><p>${desc}</p><div class="actions">${repo?`<button data-demo="${i}">Explore demo →</button>
  <a href="https://github.com/kevin17-kdb/${repo}" target="_blank" rel="noopener">GitHub ↗</a>`:
  '<a href="https://viora-zipy.onrender.com/" target="_blank" rel="noopener">Launch Viora ↗</a>'}</div></div>`;
  select('#prev').disabled=n===0;
  select('#next').disabled=n===shown.length-1;
  room.style.setProperty('--glow',projects[i][5]);
  room.style.setProperty('--ink',inks[i]);
  if(!paused)select('#caption').animate([{opacity:.25,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:340});
}
function place(progress){show(Math.round(progress))}
let entered=false;
function update(){
  const year=select('.year div');
  const events=[...select('.events').children];
  const n=events.filter(el=>el.getBoundingClientRect().top<innerHeight*.52).length;
  year.style.transform='translateY(-'+Math.max(0,n-1)*100/3+'%)';
  events.forEach((el,i)=>el.classList.toggle('now',i===Math.max(0,n-1)));

  select('header').classList.toggle('scrolled',gallery.getBoundingClientRect().top<innerHeight*.53);
  const distance=gallery.offsetHeight-room.offsetHeight;
  const top=gallery.getBoundingClientRect().top;
  if(!paused && distance>0){
    room.style.setProperty('--entry',clamp(1-top/(room.offsetHeight*.65)));
    if(!entered && top < room.offsetHeight*.32 && top>0){
      entered=true;
      deck.animate([{transform:'scale(.4)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:840,easing:'cubic-bezier(.2,.8,.3,1)'});
      deck.classList.remove('pass');
      void deck.offsetWidth;
      deck.classList.add('pass');
    }
    if(top>room.offsetHeight*.95)entered=false;
    place(clamp(-top/distance)*(shown.length-1));
  }else room.style.setProperty('--entry',1);
}
function go(n){
  n=Math.max(0,Math.min(shown.length-1,n));
  if(paused || gallery.offsetHeight<=room.offsetHeight){place(n);return}
  place(n);
  scrollTo({top:scrollY+gallery.getBoundingClientRect().top+n*(gallery.offsetHeight-room.offsetHeight)/(shown.length-1),behavior:'instant'});
}
function render(filter){
  shown=projects.map((_,i)=>i).filter(i=>filter==='All'||projects[i][1]===filter);
  index=-1;
  gallery.style.setProperty('--count',shown.length-1);
  deck.innerHTML=shown.map(i=>'<div class="picture" aria-hidden="true">'+illustration(i)+'</div>').join('');
  select('#steps').innerHTML=shown.map(i=>'<button aria-label="Show '+projects[i][0]+'">'+projects[i][0]+'</button>').join('');
  [...select('#steps').children].forEach((el,k)=>el.onclick=()=>go(k));
  place(0);
}
select('#caption').onclick=e=>{if(e.target.hasAttribute('data-demo'))openDemo(+e.target.dataset.demo)};
select('#prev').onclick=()=>go(index-1);
select('#next').onclick=()=>go(index+1);
deck.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1))}
};
deck.onpointermove=e=>{
  if(paused||e.pointerType!=='mouse')return;
  const box=deck.getBoundingClientRect();
  deck.style.setProperty('--rx',8*(.5-(e.clientY-box.top)/box.height)+'deg');
  deck.style.setProperty('--ry',12*((e.clientX-box.left)/box.width-.5)+'deg');
};
deck.onpointerleave=()=>{deck.style.setProperty('--rx','0deg');deck.style.setProperty('--ry','0deg')};
deck.onpointerdown=e=>{startX=e.clientX;deck.setPointerCapture(e.pointerId)};
deck.onpointercancel=()=>startX=null;
let swiped=false;
deck.onpointerup=e=>{
  if(startX!==null&&Math.abs(e.clientX-startX)>36){
    go(index+Math.sign(startX-e.clientX));
    swiped=true;setTimeout(()=>swiped=false,350);
  }
  startX=null;
};
deck.addEventListener('click',e=>{
  if(swiped&&e.detail) e.stopPropagation();
  startX=null;
},true);
filters.forEach(btn=>btn.onclick=()=>{
  const top=gallery.getBoundingClientRect().top+scrollY;
  filters.forEach(el=>el.setAttribute('aria-pressed',el===btn));
  render(btn.textContent);
  scrollTo({top,behavior:'instant'});
});
render('All');
addEventListener('portfolio-motion',update);
addEventListener('scroll',update,{passive:true});
addEventListener('resize',update);
update();
const menu=select('#menu'), nav=select('nav');
function toggle(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.textContent=open?'×':'☰';
}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(e.target!==menu)toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
function highlight(){
  const current=[...document.querySelectorAll('main section')].filter(s=>s.getBoundingClientRect().top<innerHeight*.4).pop();
  for(const a of nav.children){
    if(a.hash==='#'+current?.id)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
addEventListener('scroll',highlight,{passive:true});
highlight();
const skills=[
 ['Interfaces','React · Next.js · TypeScript · JavaScript','Viora','I built a shared planner with different controls for each workspace role.'],
 ['APIs & AI','Node.js · Express · Java · Spring Boot · Python · LangGraph · MongoDB · SQL','CampusGenie','I connected a chat interface to agents that search campus documents.'],
 ['Systems','C++ · C · Linux · Docker · Git · CMake','LatencyBreaker','I replayed the same order bursts against two builds to isolate timing changes.'],
 ['Digital design','Verilog · SystemVerilog · RTL · Vivado · Cadence','ReSilicon','I designed a five-stage pipeline that retries faulty arithmetic operations.'],
 ['Verification','Verilator · Icarus Verilog · GTKWave · Yosys · OpenSTA','Trellis64','I tested two decoders against identical noisy inputs and compared bit errors.']
];
const layers=select('#layers'),board=select('.board');
layers.innerHTML=skills.map(([title,tools],i)=>`<button aria-pressed="false"><small>0${i+1}</small><span><strong>${title}</strong><span>${tools}</span></span></button>`).join('');
board.innerHTML=`<svg viewBox="0 0 600 590" fill="none">
${repeat(5,j=>`<g class="sheet" style="--j:${4-j}">
<path d="M60 282L300 173L540 282V299L300 411L60 299Z" fill="#292855" stroke="#9594da"/>
<path d="M60 282L300 173L540 282L300 394Z" fill="currentColor" stroke="#abafff"/>
${repeat(9,k=>`<path class="stream" d="M${108+k*20} ${282+k*9}l64 -30h52l102 -48" stroke="#cccaff" fill="none"/>`)}
<path d="M218 282L300 244L382 282L300 320Z" fill="#100f2c" stroke="#fff"/>
<text x="300" y="290" font-size="24" font-family="monospace" fill="white" text-anchor="middle">0${5-j}</text></g>`)}
</svg>`;
const example=select('#example');
const keys=[...layers.querySelectorAll('button')];
function layer(n){
  example.innerHTML='<strong>'+skills[n][2]+'</strong> · '+skills[n][3];
  keys.forEach((btn,i)=>{
    btn.setAttribute('aria-pressed',i===n);
  });
  [...board.querySelectorAll('.sheet')].forEach((el,j)=>{
    const d=4-j-n;
    el.classList.toggle('live',!d);
    el.style.transform='translateY('+((2-j)*55+Math.sign(d)*50)+'px)';
  });
}
keys.forEach((btn,i)=>{
  btn.onclick=btn.onfocus=()=>layer(i);
  btn.onpointerenter=e=>{if(e.pointerType==='mouse')layer(i)};
});
layer(0);
select('.seal').innerHTML=`<svg viewBox="-230 -230 460 460" fill="none" stroke="#eccc9d">
<circle r="211" opacity=".45"/><circle r="183"/><circle r="164" opacity=".4"/>
<g class="spin" style="--period:55s">${repeat(100,i=>`<path transform="rotate(${3.6*i})" d="M0 -206v${i%5?6:15}"/>`)}</g>
<g class="spin" style="--period:36s">${repeat(30,i=>`<ellipse rx="148" ry="61" opacity=".62" transform="rotate(${i*6})"/>`)}</g>
<path fill="#ffe1b7" d="M0 -49Q2 -3 46 0Q2 3 0 49Q-2 3 -46 0Q-2 -3 0 -49"/></svg>`;
const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return;
  reveal.unobserve(target);
  if(!paused)target.animate([{opacity:0,transform:'translateY(35px)'},{opacity:1,transform:'translateY(0)'}],{duration:730,easing:'ease-out'});
}),{threshold:.12});
document.querySelectorAll('.records li,.records h3,.seal,.stack').forEach(el=>reveal.observe(el));

// The two preview windows lead straight to the featured project, even after filtering.
document.querySelectorAll('.desk button').forEach(btn=>btn.onclick=()=>{
  filters.forEach((filter,i)=>filter.setAttribute('aria-pressed',i===0));
  render('All');
  const target=Number(btn.dataset.project);
  if(paused || gallery.offsetHeight<=room.offsetHeight){
    gallery.scrollIntoView({behavior:'instant'});
  }
  go(target);
  deck.focus({preventScroll:true});
});
