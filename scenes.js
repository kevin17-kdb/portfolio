// Draw each project as a live vector illustration. Coordinates are local to the artwork.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const inks=['#d1aaff','#76d6ff','#5affe0','#ffbb82','#acbaff','#f7a1c4','#8bf1ff'];
function illustration(id){
  const ink=inks[id], grad='url(#metal'+id+')';
  const path=(d,attr='')=>`<path d="${d}" ${attr}/>`;
  const circle=(x,y,r,attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${attr}/>`;
  const label=(x,y,t,size=19)=>`<text x="${x}" y="${y}" font-family="monospace" font-size="${size}" text-anchor="middle" fill="#fff" stroke="none">${t}</text>`;
  const orbit=(radius,period)=>`<g class="spin" style="--period:${period}s">${circle(0,0,radius,'opacity=".4"')}${circle(radius,0,8,'fill="white" class="lit"')}</g>`;
  const stream=d=>path(d,'opacity=".24"')+path(d,'class="stream"');
  let art='';
  if(id===0){
    // A planning dial and tasks that complete in sequence.
    art=orbit(249,22)+orbit(216,14)+repeat(120,i=>path('M0 -193v'+(i%5?8:20),`transform="rotate(${i*3})" opacity=".65"`))+
      circle(0,0,159,'fill="#14132f"')+circle(0,0,146,'class="cycle" stroke-width="9"')+
      `<g class="spin" style="--period:8s">${path('M0 0V-126','stroke-width="5" stroke-linecap="round" class="lit"')}</g>`+
      circle(0,0,11,'fill="#fff"')+label(0,72,'VIORA',24)+
      ['Plan','Build','Review'].map((t,j)=>`<g transform="translate(${[92,-302,90][j]} ${[-158,-12,120][j]})"><g class="bob" style="animation-delay:-${j}s">
      <rect width="201" height="72" rx="21" fill="#21193c" stroke="${ink}"/>
      ${circle(36,36,17)}${path('M27 36l7 7 12-15',`class="check" style="animation-delay:${j*1.1}s" stroke="white" stroke-width="4"`)}${label(125,44,t,24)}</g></g>`).join('');
  }
  if(id===1){
    art=`<g transform="scale(1 .68) rotate(-35)">`+repeat(4,j=>`<g transform="rotate(${90*j})">`+repeat(11,i=>{
      const x=i*24-120;
      return stream(`M${x} -132v-42l${x*.53} -64v-89`)+circle(x*1.53,-327,4,'fill="white"');
    })+'</g>')+repeat(4,i=>`<rect x="-158" y="${-125-i*15}" width="316" height="316" rx="24" fill="#092847"/>`)+
    `<g class="bob"><rect x="-132" y="-158" width="264" height="264" rx="14" fill="${grad}" class="lit"/>
    <rect x="-114" y="-141" width="228" height="228" rx="10" fill="#081b38"/>${label(0,-18,'RV32I',48)}${label(0,26,'RE SILICON',17)}</g></g>`;
  }
  if(id===2){
    art=repeat(9,j=>path('M-335 '+(j*50-200)+'h670','opacity=".15"'))+
    repeat(79,j=>{
      const x=j*8.4-328,h=13+150*Math.exp(-(((j-46)/6)**2))+34*cos(j*.15)**4+22*sin(j*4)**2;
      return path(`M${x} ${-h}v${2*h}`,`stroke-width="4" stroke-linecap="round" class="wave" style="animation-delay:-${(j*.045).toFixed(3)}s" stroke="${j>41&&j<51?'#fff':ink}"`);
    })+`<g class="scan">${path('M0 -210V210','class="lit" stroke="#fff" stroke-width="2"')}${circle(0,0,7,'fill="white"')}</g>`+label(0,249,'ORDER REPLAY   /   P99');
  }
  if(id===3){
    const pt=(x,y)=>[x*102-306,y*116-174].join(' ');
    art=repeat(6,x=>repeat(4,y=>repeat(2,b=>path('M'+pt(x,y)+'L'+pt(x+1,(2*y+b)%4),'opacity=".32" stroke-width="2"'))))+
    repeat(7,x=>repeat(4,y=>circle(x*102-306,y*116-174,11,'fill="#1b152a" stroke-width="3"')))+
    path('M'+[0,1,3,2,0,1,2].map((y,x)=>pt(x,y)).join('L'),'class="decode lit" stroke="white" stroke-width="6"')+label(0,245,'SURVIVOR PATH');
  }
  if(id===4){
    art=orbit(170,13)+repeat(10,i=>{
      const a=i*PI/5,x=233*cos(a),y=233*sin(a);
      return stream('M0 0L'+x+' '+y)+circle(x,y,31,'fill="#191d42"')+label(x,y+7,String(i+1).padStart(2,'0'));
    })+circle(0,0,88,'fill="#1c2546" class="lit"')+label(0,8,'AgentX',33);
  }
  if(id===5){
    art=`<rect x="-304" y="-205" width="608" height="410" rx="18" fill="#29162d"/>`+
    repeat(22,i=>path('M-270 '+(i*15-154)+'h'+(260+262*Math.abs(sin(i*19))),'stroke-width="6" stroke-dasharray="34 8 15 6 9 14" opacity=".39"'))+
    `<g class="redact"><rect x="-176" y="-80" width="352" height="160" fill="#100c1e" stroke-width="3"/>`+
    repeat(4,i=>`<g transform="scale(${i%2?1:-1} ${i>1?1:-1})">${path('M145 91H188V48','stroke-width="6"')}</g>`)+
    label(0,9,'MASKED',28)+'</g><g class="scan">'+path('M0 -202V202','class="lit" stroke-width="4"')+'</g>';
  }
  if(id===6){
    art=repeat(26,i=>{
      const x=i*25-315,y=60*cos(i*.43)-5*i+58;
      return `<g class="candle" style="animation-delay:-${i*.21}s" stroke="${i>10&&i<14?'#ff9678':ink}">${path('M'+x+' '+(y-64)+'v128','stroke-width="2"')}${path('M'+x+' '+(y-36)+'v72','stroke-width="14"')}</g>`;
    })+path('M-330 0H330','stroke-dasharray="4 7"')+stream('M-325 181H-72V221H32V181H322')+label(-20,-187,'SEQUENCE GAP');
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-370 -305 740 610" fill="none" stroke="${ink}" stroke-width="1.5" aria-hidden="true">
  <defs><linearGradient id="metal${id}" x2="1" y2="1"><stop stop-color="#f5ffff"/><stop offset=".5" stop-color="${ink}"/><stop offset="1" stop-color="#4856ad"/></linearGradient></defs>
  ${repeat(88,j=>circle((j*137)%700-350,(j*j*11)%550-275,j%3*.65+.4,'opacity=".32"'))}
  ${art}</svg>`;
}
