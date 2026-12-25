/* impact force note: pull the pick arm onto the chip by hand.
   Peak force of the thick arm at 0, 10 ... 90 mm/s, from the landing simulation.
   14 px of finger movement = 1 mm of arm movement. */
const landing=(pre,hook)=>{
const $=i=>document.getElementById(pre+i.slice(1)),svg=$('ia');
if(svg){
const END=150,BAND=105,PX=14,MAX=90,LIM=36.8;
const TAB=[2.04,2.29,2.86,3.52,4.23,4.98,5.74,6.5,7.27,8.03],peak=v=>{const i=Math.min(8,Math.floor(v/10));return TAB[i]+(TAB[i+1]-TAB[i])*(v/10-i)};
const say=p=>p>=8?'8 N or more':p>=3.5&&p<4?'just under 4 N':p>=4&&p<4.5?'just over 4 N':'about '+Math.round(p)+' N';
const steps=['Fast landing. Pull the arm down in one fast pull, like the dashed arm.','Slow landing. Pull down again, but take one full second.','The fix. Pull fast. Slow down before the box. Stay slow until you touch the chip.','Done. Fast most of the way, slow only at the end. Quick and safe.'];
const hints=['Fast pull','1 second','Fast, then slow'];
let y=0,grab=null,hit=false,tr=[],stage=0,top=0,entry=null;const best={};
const arm=$('iarm');
arm.innerHTML='<rect x="40" y="0" width="140" height="150" fill="transparent"/><g transform="translate(110 10)"><rect class="ta o" x="-30" y="0" width="60" height="62" rx="5"/><path class="ld" d="M-18 16H18M-18 27H18"/><path class="ld" style="stroke-width:2.5" d="M0 62l-9 4 18 6-18 6 18 6-9 4"/><path class="k" d="M-8 88H8L12 104H-12Z"/><path class="pk" d="M-13 104H13L15 114H-15Z"/></g>';
const put=v=>{y=Math.max(0,Math.min(END,v));arm.setAttribute('transform',`translate(0 ${y})`)};
const needle=v=>hook||$('ineedle').setAttribute('transform',`translate(${20+320*Math.max(0,Math.min(MAX,v))/MAX} 0)`);
const FILL=$('ibar'),NUM=document.createElementNS('http://www.w3.org/2000/svg','text');
NUM.setAttribute('x',13);NUM.setAttribute('text-anchor','middle');NUM.setAttribute('style','font-size:15px;font-weight:700');FILL.after(NUM);let run=0;
const draw=p=>{const h=Math.min(159,p*20),c=p>=4;FILL.setAttribute('height',h);FILL.setAttribute('y',246-h);FILL.setAttribute('fill',c?'var(--pink)':'var(--mid)');
  NUM.setAttribute('y',246-h+18);NUM.style.fill=c?'var(--onacc)':'var(--bg)';NUM.textContent=p<1.2?'':p>=8?'8+':p.toFixed(1)};
/* the bar climbs from 0 to the hardest push, so the eye can follow it past the lines */
const bar=p=>{const id=++run;if(!p||matchMedia('(prefers-reduced-motion: reduce)').matches){draw(p);return}
  const t0=performance.now(),T=150+p*60,f=n=>{if(id!=run)return;const k=Math.min(1,Math.max(0,(n-t0)/T));draw(p*(1-(1-k)*(1-k)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
const chip=b=>$('ichip').innerHTML=b?'<g transform="translate(110 274)"><path class="wf" d="M-34 1L-3 5L-6 12H-34Z"/><path class="wf" d="M34 1L3 5L-1 12H34Z"/><path class="gh" d="M0 -4L-5 4L2 8L-3 14"/></g>':'<rect class="wf" x="76" y="274" width="68" height="12" rx="1.5"/>';
const marks=()=>$('imarks').innerHTML=Object.entries(best).map(([k,p])=>`<path d="M-10 ${246-p*20}H0" stroke="var(--ink)" stroke-width="3"/><text class="lb" x="-14" y="${251-p*20}" text-anchor="end">${k}</text>`).join('');
const out=t=>$('iout').innerHTML=t;
const show=()=>{if(hook)return;$('inum').textContent=stage>2?'✓':stage+1;$('istep').textContent=steps[stage];$('ihint').style.display=stage>2?'none':'';$('iht').textContent=hints[stage]||'';for(const i of['iband','iblab'])$(i).setAttribute('opacity',stage>1?1:0)};
const fresh=()=>{hit=false;chip(false);bar(0)};
const speed=t=>{const l=tr[tr.length-1];let j=tr.length-1;while(j>0&&t-tr[j][0]<=60)j--;const a=tr[j];return Math.max(0,(l[1]-a[1])/Math.max(8,t-a[0])*1000/PX)};
const land=v=>{
  hit=true;put(END);v=Math.max(3,Math.min(MAX,v));const p=peak(v),bad=p>=4;
  needle(v);$('ighost').setAttribute('opacity',0);chip(bad);bar(p);
  const r='Hardest push: '+(bad?`<b>${say(p)}. The chip cracked.</b>`:`${say(p)}. The chip is safe.`);
  if(hook){out(bad?`<b>Cracked. It felt ${say(p)}.</b> But the arm is set to push with 1 N. Why?`:`The chip is fine this time. It felt ${say(p)}. Same arm, same 1 N. Why?`);return}
  if(stage==0){if(bad){best.Fast=p;stage=1;out(r+' You set 1 N, but the arm was still moving fast.')}else out(r+' That was too slow for step 1. Pull faster.')}
  else if(stage==1){if(!bad){best.Slow=p;stage=2;out(r+' But slow all the way takes 5 times as long.')}else out(r+' Too fast. Let go, then stay with the dashed arm.')}
  else if(stage==2){
    if(bad)out(r+' You were still fast when you touched. Slow down before the box.');
    else if(top<LIM)out(r+' But you were slow all the way. Start with a quick pull.');
    else if(entry>=LIM)out(r+' But you were still fast when you reached the box. On the worst day the chip sits that high. Slow down sooner.');
    else{stage=3;out(r+' Pull again to try any speed.')}}
  else out(r+' Pull again to try any speed.');
  marks();show()};
const path=k=>stage==0?Math.min(1,k/200):stage==1?Math.min(1,k/1000):k<180?.62*k/180:k<330?.62+.06*(k-180)/150:Math.min(1,.68+.32*(k-330)/650);
const frame=()=>{const me=grab,t0=performance.now(),G=$('ighost');const f=n=>{
  if(!grab||grab!==me||hit){G.setAttribute('opacity',0);return}
  if(!hook&&stage<3){G.setAttribute('opacity',1);G.setAttribute('transform',`translate(0 ${END*path(n-t0)})`)}
  needle(speed(performance.now()));requestAnimationFrame(f)};requestAnimationFrame(f)};
const pt=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
arm.addEventListener('pointerdown',e=>{if(grab)return;arm.setPointerCapture(e.pointerId);if(hit)fresh();put(0);top=0;entry=null;grab={id:e.pointerId,o:pt(e).y};tr=[[performance.now(),0]];frame()});
arm.addEventListener('pointermove',e=>{if(!grab||e.pointerId!=grab.id||hit)return;
  const w=pt(e).y-grab.o,t=performance.now();tr.push([t,w]);if(tr.length>60)tr.shift();const v=speed(t);
  if(w<BAND)top=Math.max(top,v);else if(entry===null)entry=v;
  if(w>=END)land(v);else put(w)});
const up=()=>{if(!grab)return;grab=null;if(hit)put(0);else{const far=y>4;put(0);needle(0);if(far)out('You let go before the arm landed. Pull it all the way down.')}};
arm.addEventListener('pointerup',up);arm.addEventListener('pointercancel',up);
arm.addEventListener('keydown',e=>{const d=e.key=='ArrowDown',f=e.key=='f'||e.key=='F';if(!d&&!f)return;e.preventDefault();
  if(hit){fresh();put(0);needle(0);return}
  if(f){top=50;entry=10;land(10)}else if(e.shiftKey){top=50;entry=50;land(50)}else if(y+30>=END){top=10;entry=10;land(10)}else put(y+30)});
fresh();show();
if(hook){
  /* plays once: the arm drops by itself, the chip cracks, then it is the reader's turn */
  let done=false;const lift=()=>{if(!grab){put(0);hit=true}$('ihint').style.opacity=1;$('istep').textContent='Your turn. Pull the arm down.'};
  const crack=()=>{hit=true;put(END);chip(true);bar(peak(50));out('<b>Cracked. The chip felt about 5 N.</b> But the arm is set to push with 1 N. Why?')};
  const play=()=>{if(done||grab)return;done=true;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){crack();lift();return}
    const t0=performance.now();const f=n=>{if(grab)return;const k=Math.min(1,Math.max(0,(n-t0-700)/320));put(END*k*k);if(k<1)requestAnimationFrame(f);else{crack();setTimeout(lift,1900)}};requestAnimationFrame(f)};
  arm.addEventListener('pointerdown',()=>{done=true;$('ihint').style.opacity=0;$('istep').textContent='Your turn. Pull the arm down.'});
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();play()}},{threshold:.6}).observe(svg);
}
}
};
landing('h',true);landing('i',false);
