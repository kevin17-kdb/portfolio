const projects = [
  ['Viora','Software','React · Node.js · MongoDB','A shared workspace for tasks, files and daily habits. Four permission levels let teams decide who can manage the workspace and who can view it.',null,'#6846a6'],
  ['ReSilicon','VLSI','Verilog · Python · Yosys','A five-stage RISC-V processor that votes on register values, corrects instruction errors and retries faulty ALU operations.','Resillicon','#185590'],
  ['LatencyBreaker','Software','C++20 · Python · CMake','Replays identical order bursts against two builds. I isolated a 34-message sequence that reproduced an injected cancellation delay.','LatencyBreaker','#0b6564'],
  ['Trellis64','VLSI','SystemVerilog · Verilator','A 64-state Viterbi decoder. I compared hard and soft decisions on the same noisy signal to measure the trade-off between bit errors and FPGA area.','viterbi','#654384'],
  ['CampusGenie','Software','LangGraph · React · ChromaDB','Ten agents search campus documents and coordinate tasks. Students can inspect the retrieved information and approve actions in chat.','agentx2','#19457e'],
  ['Veil','VLSI','SystemVerilog · AXI4-Stream','A streaming video filter that masks sensitive regions as pixels arrive. The hardware uses the same rectangle coordinates as the screen-sharing editor.','Veil','#774937'],
  ['Rift','Software','C++20 · WebAssembly','Replays market data to check whether a decision relied on stale prices or a gap in the order book feed.','rwp','#30517e']
];
const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
function artwork(i){
  let content;
  if(i===0)content=repeat(4,j=>`<path transform="translate(${j*22-33} 0)" d="M-63 -54L-16 47Q0 76 16 47L63 -54" stroke-width="13" opacity="${1-j*.21}"/>`);
  if(i===1)content=repeat(13,j=>`<path d="M${j*9-54} -55v-20l${(j-6)*5} -25M${j*9-54} 55v20l${(j-6)*5} 25M-55 ${j*9-54}h-24l-35 ${(j-6)*6}h-170M55 ${j*9-54}h24l35 ${(j-6)*6}h170" opacity=".48"/>`)+
  '<rect x="-55" y="-55" width="110" height="110" rx="10"/><rect x="-44" y="-44" width="88" height="88" rx="5"/><text text-anchor="middle" y="7" fill="white" stroke="none" font-family="monospace" font-size="21">RV32I</text>';
  if(i===2 || i===6)content=repeat(100,j=>{
    const h=5+Math.abs(sin(j*.31))*(i===2?120*Math.exp(-((j-51)**2)/130):42)+13*cos(j*7)**2;
    return `<path d="M${j*5-250} ${i===2?h/2:40*sin(j*.11)}v${-h}" stroke-width="2.5" opacity="${.45+.45*sin(j*.17)**2}"/>`;
  });
  if(i===3)content=repeat(6,j=>repeat(4,k=>{
    const x=j*62-155,y=k*39-58;
    return `<circle cx="${x}" cy="${y}" r="4" fill="white"/>`+(j===5?'':repeat(2,m=>`<path d="M${x} ${y}L${x+62} ${((k*2+m)%4)*39-58}" opacity=".45"/>`));
  }));
  if(i===4)content=repeat(10,j=>`<g transform="rotate(${36*j})"><path d="M0 20L0 68 40 55Z" opacity=".55"/><circle cy="68" r="7" fill="#70bdff"/></g>`)+'<circle r="20"/><circle r="8" fill="white"/>';
  if(i===5)content=repeat(21,j=>repeat(9,k=>`<rect x="${j*13-136}" y="${k*13-58}" width="11" height="11" stroke="none" fill="#ffcb99" opacity="${.1+.6*sin(j+k*3)**2}"/>`))+'<rect x="-80" y="-31" width="160" height="62" fill="#0a101c"/>';
  return `<div class="cover" aria-hidden="true" style="--tint:${projects[i][5]}"><svg viewBox="-265 -100 530 200" fill="none" stroke="#d0efff" stroke-width="1.4" stroke-linecap="round">${content}</svg></div>`;
}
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
const labels=['Workspace','Fault injection','Burst replay','Decoder comparison','Campus assistant','Privacy regions','Feed recovery'];
const readings=[['Today','Plan the week','Review pull requests','Prepare lab notes'],['RV32I','Fetch','Decode','Execute'],['p99 latency','Baseline','Candidate','Reproduction'],['64 states','Hard decision','Soft decision','FPGA area'],['AgentX','Documents','Timetable','Room finder'],['Video input','Region 01','Region 02','Output'],['Order book','Snapshot','Sequence','Recovery']];
function preview(i){
  const [name,,,,,color]=projects[i], [metric,...rows]=readings[i];
  return `<div class="screen" style="--tint:${color}" aria-hidden="true">
  <div class="barline">● ● ● <strong>${name}</strong></div>
  <div class="panel"><div><strong>${metric}</strong>${rows.map((s,k)=>`<div>${k?'○':'●'}　${s}</div>`).join('')}</div>
  <div class="monitor"><small>${labels[i]}</small>${artwork(i)}
  <div class="trace"></div></div></div></div>`;
}
function show(n){
  if(n===index)return;
  index=n;
  const i=shown[n], [name,type,stack,desc,repo]=projects[i];
  select('#position').textContent='0'+(index+1)+' / 0'+shown.length;
  select('#caption').innerHTML=`<div><small>${type} · ${stack}</small><h3>${name}</h3></div>
  <div><p>${desc}</p><div class="actions">${repo?`<button data-demo="${i}">Explore demo →</button>
  <a href="https://github.com/kevin17-kdb/${repo}" target="_blank" rel="noopener">GitHub ↗</a>`:
  '<a href="https://viora-zipy.onrender.com/" target="_blank" rel="noopener">Launch Viora ↗</a>'}</div></div>`;
  select('#prev').disabled=n===0;
  select('#next').disabled=n===shown.length-1;
  room.style.setProperty('--glow',projects[i][5]);
  if(!paused)select('#caption').animate([{opacity:.25,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:340});
}
function place(progress){
  show(Math.round(progress));
  [...deck.children].forEach((el,n)=>{
    const delta=n-progress,dist=Math.abs(delta);
    el.style.zIndex=10-Math.round(dist*2);
    const stack=innerWidth<680;
    el.style.opacity=clamp(1-dist*(stack ? .68 : .42));
    el.style.transform=stack?'translateY('+ (delta<0?delta*14:delta*38)+'%) scale('+(1-.1*Math.min(dist,2))+')':'translate3d('+delta*82+'%,'+Math.min(dist,1)*7+'%,'+(-dist*160)+'px) rotateY('+(-delta*22)+'deg) scale('+(1-Math.min(dist,1)*.12)+')';
  });
}
function update(){
  select("header").classList.toggle("scrolled",scrollY>50);
  if(!paused && gallery.offsetHeight>room.offsetHeight){
    const distance=gallery.offsetHeight-room.offsetHeight;
    const q=clamp(-gallery.getBoundingClientRect().top/Math.max(distance,1))*(shown.length-1);
    const f=q%1;
    place(Math.floor(q)+f*f*(3-2*f));
  }
  const year=select('.year div');
  const events=[...select('.events').children];
  const n=events.filter(el=>el.getBoundingClientRect().top<innerHeight*.52).length;
  year.style.transform='translateY(-'+Math.max(0,n-1)*100/3+'%)';
  events.forEach((el,i)=>el.classList.toggle('now',i===Math.max(0,n-1)));
}
function go(n){
  n=Math.max(0,Math.min(shown.length-1,n));
  if(paused || gallery.offsetHeight<=room.offsetHeight){place(n);return}
  scrollTo({top:scrollY+gallery.getBoundingClientRect().top+n*(gallery.offsetHeight-room.offsetHeight)/(shown.length-1),behavior:'smooth'});
}
function render(filter){
  shown=projects.map((_,i)=>i).filter(i=>filter==='All'||projects[i][1]===filter);
  index=-1;
  gallery.style.setProperty('--count',shown.length-1);
  deck.innerHTML=shown.map(i=>`<button tabindex="-1" aria-label="Show ${projects[i][0]}">${preview(i)}</button>`).join('');
  [...deck.children].forEach((el,i)=>el.onclick=()=>go(i));
  place(0);
}
select('#caption').onclick=e=>{if(e.target.hasAttribute('data-demo'))openDemo(+e.target.dataset.demo)};
select('#prev').onclick=()=>go(index-1);
select('#next').onclick=()=>go(index+1);
deck.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1))}
};
deck.onpointerdown=e=>{startX=e.clientX};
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
addEventListener('portfolio-motion',()=>{if(!paused)update()});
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