{
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* opening: runs once */
if(!calm)$('#open').classList.add('go');

/* 1. slide the month: the machine grows */
const G=$('#gsvg'),bars=[...G.querySelectorAll('.gb')],parts=k=>G.querySelector(`[data-m="${k}"]`);
const all=['cover','base','box','robot','stage','bridge','light','cam','sensor','fan','pc'];
const ST=[
 [1,1,'Step 1: ask','us and the customer','the spec','$1'],
 [2,2,'Step 2: choose','the architect, optics','the idea, a bench test','$3 to $8'],
 [3,3,'Step 3: split','the architect, all teams','a spec for each module','$3 to $8'],
 [4,5,'Step 4: design','all design teams','drawings, wiring, software plan','$3 to $8'],
 [6,8,'Step 5: build one','workshop, all design teams','part checks, module tests','$7 to $16'],
 [9,10,'Step 6: test hard','test team, process team','test and safety reports','$21 to $78'],
 [11,11,'Step 7: fix and freeze','all design teams','change notes, final drawings','$21 to $78'],
 [12,12,'Step 8: customer test','us and the customer','two signed test reports','$21 to $78'],
 [13,15,'Step 9: small batch','production, engineers watch','work instructions, PFMEA','$29 to $1,500+'],
 [16,27,'Step 10: make 50','production, service','a test report for each machine','$29 to $1,500+']];
const mini=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect width="60" height="44" rx="4" class="o tb"/><rect x="8" y="8" width="18" height="26" rx="2" class="o ar"/><rect x="34" y="10" width="16" height="10" class="o k"/></g>`;
const txt=(x,y,s,c='lb')=>`<text x="${x}" y="${y}" class="${c}" text-anchor="middle">${s}</text>`;
const month=m=>{
  const s=ST.find(a=>m>=a[0]&&m<=a[1]);
  G.classList.toggle('sk',m===2||m===3);G.classList.toggle('dr',m===4||m===5);
  let on=all,x='';
  if(m===1){on=[];x='<rect x="120" y="14" width="120" height="164" rx="3" class="o ar"/>'+[0,1,2,3,4,5,6].map(i=>`<path d="M134 ${62+i*16}H${i%2?210:226}" stroke="#8796a2" stroke-width="3"/>`).join('')+'<text x="180" y="42" class="lbk" text-anchor="middle">one page</text>'}
  if(m===3)x=[['optics',256,40],['motion',268,122],['mechanical',214,166],['electrical',316,56],['process',40,24]].map(a=>`<text x="${a[1]}" y="${a[2]}" class="lb s13" text-anchor="middle">${a[0]}</text>`).join('');
  if(m===6)on=['base','box'];
  if(m===7)on=['base','box','robot','stage','pc'];
  if(m===11)x=txt(262,46,'locked','lb b17');
  if(m===12)x=txt(286,46,'their factory','lb b17');
  if(m>=13&&m<=15){on=[];x=[0,1,2].slice(0,m-12).map(i=>mini(50+i*92,66,1.3)).join('')+txt(180,160,`${m-12} of 3 built by the production team`)}
  if(m>=16){on=[];const n=Math.round(50*(m-15)/12);for(let i=0;i<n;i++)x+=mini(20+i%10*33,14+Math.floor(i/10)*29,.46);x+=txt(180,180,`${n} of 50 machines`,'lb b17')}
  all.forEach(k=>parts(k).style.display=on.includes(k)?'':'none');
  $('#gx').innerHTML=x;
  bars.forEach(b=>{const a=+b.dataset.a,z=+b.dataset.z;b.classList.toggle('on',m>=a&&m<=z);b.classList.toggle('done',m>z)});
  $('#gl').setAttribute('d',`M${104+(m-1)*8.9+4.45} 220V442`);
  $('#gt').textContent=`Month ${m}. ${s[2]}`;
  $('#gi').innerHTML=`<li><b>Busy</b><span>${s[3]}</span></li><li><b>Papers</b><span>${s[4]}</span></li><li><b>Mistake</b><span>costs ${s[5]} to fix now</span></li>`+(m>=4&&m<=7?'<li><b>Waiting</b><span>for the lens, month '+(m-3)+' of 4</span></li>':'');
};
const mo=$('#mo');mo.addEventListener('input',()=>month(+mo.value));month(+mo.value);

/* 2. focus knob. Blur = lens limit + how far the wafer is from focus */
const K=$('#kn'),PX=6,L=[{na:.1525,half:10,w:20},{na:.305,half:2.7,w:40}];
let lens=0,z=-14;
const draw=()=>{
  const l=L[lens],s=Math.hypot(.21*.5/l.na,Math.abs(z)*l.na/2)*PX/2,y0=125,k=3.4;
  $('#bs').setAttribute('stdDeviation',s.toFixed(2));
  $('#fc').setAttribute('d',`M${284-l.w} 48L283 ${y0}L${284-l.w*.6} 178H${284+l.w*.6}L285 ${y0}L${284+l.w} 48Z`);
  const f=$('#fz');f.setAttribute('y',y0-l.half*k);f.setAttribute('height',l.half*2*k);
  $('#fw').setAttribute('transform',`translate(0 ${(-z*k).toFixed(1)})`);
  K.style.transform=`rotate(${z*9}deg)`;K.setAttribute('aria-valuenow',Math.round(z));
  const a=Math.round(Math.abs(z)),ok=Math.abs(z)<=l.half,t=$('#kt'),where=a?`${a} micron${a>1?'s':''} too ${z<0?'low':'high'}`:'at the best height';
  K.setAttribute('aria-valuetext',`${where}, ${ok?'sharp':'soft'}`);
  t.className=ok?'':'bad';t.textContent=`Wafer is ${where}. `+(ok?(lens?'Sharp. Even the small dirt shows':'Sharp for this lens. The small dirt stays faint'):'Outside the depth of field, so it is soft');
  $('#la').setAttribute('aria-pressed',!lens);$('#lb').setAttribute('aria-pressed',!!lens);
};
const set=v=>{z=Math.max(-15,Math.min(15,v));draw()};
let last=null;const ang=e=>{const r=K.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
K.addEventListener('pointerdown',e=>{K.setPointerCapture(e.pointerId);last=ang(e)});
K.addEventListener('pointermove',e=>{if(last===null)return;let d=ang(e)-last;d-=360*Math.round(d/360);last=ang(e);set(z+d/9)});
for(const n of['pointerup','pointercancel'])K.addEventListener(n,()=>last=null);
K.addEventListener('keydown',e=>{const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();set(Math.round(z)+d)}});
$('#la').addEventListener('click',()=>{lens=0;draw()});$('#lb').addEventListener('click',()=>{lens=1;draw()});
draw();
}
