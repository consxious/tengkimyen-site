{
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;
const MOON="M20 14.5A8.5 8.5 0 1 1 9.5 4A7 7 0 0 0 20 14.5Z",SUN="M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5";
const sys=matchMedia("(prefers-color-scheme: dark)"),less=matchMedia("(prefers-reduced-motion: reduce)");
const dark=()=>root.dataset.theme?root.dataset.theme==="dark":sys.matches;
const paint=()=>$$(".mode").forEach(b=>{b.querySelector("path").setAttribute("d",dark()?SUN:MOON);b.setAttribute("aria-label",dark()?"Switch to light mode":"Switch to dark mode")});
$$(".mode").forEach(b=>b.addEventListener("click",()=>{root.dataset.theme=dark()?"light":"dark";try{localStorage.setItem("notes-theme",root.dataset.theme)}catch(e){}paint()}));
sys.addEventListener("change",paint);paint();

/* main page: machine parts, and a wafer stage you can slide */
const machine=document.querySelector("#machine");
if(machine){
  const P=JSON.parse(document.querySelector("#parts").textContent);
  const $=s=>document.querySelector(s);
  const stage=$(".stg"),knob=$("#knob"),s={p:0,v:0};let to=0,held=false,raf=0,last=0,x0=0,p0=0;
  const put=()=>{stage.style.transform=`translateX(${s.p}px)`;knob.style.left=(163+s.p)/3.9+"%"};
  const tick=now=>{
    raf=0;const dt=last?Math.min((now-last)/1000,.05):1/60;last=now;
    for(let i=0;i<12;i++){const h=dt/12,w=held?50:15,z=held||less.matches?1:.42;s.v+=(-2*z*w*s.v-w*w*(s.p-to))*h;s.p+=s.v*h}
    if(Math.abs(s.v)<.3&&Math.abs(s.p-to)<.05){s.p=to;s.v=0}else raf=requestAnimationFrame(tick);
    put();
  };
  const go=t=>{to=t;if(!raf){last=0;raf=requestAnimationFrame(tick)}},lim=v=>Math.max(-13,Math.min(38,v));
  knob.addEventListener("pointerdown",e=>{knob.setPointerCapture(e.pointerId);held=true;x0=e.clientX;p0=s.p;knob.classList.add("held")});
  knob.addEventListener("pointermove",e=>{if(held)go(lim(p0+(e.clientX-x0)/(machine.querySelector("svg").clientWidth/390)))});
  const off=()=>{if(held){held=false;knob.classList.remove("held");go(0)}};
  knob.addEventListener("pointerup",off);knob.addEventListener("pointercancel",off);
  knob.addEventListener("keydown",e=>{const d={ArrowLeft:-12,ArrowRight:30}[e.key];if(d){e.preventDefault();go(lim(d))}});knob.addEventListener("keyup",()=>go(0));
  const pick=i=>{
    $$("[data-part]",machine).forEach(e=>e.classList.toggle("on",+e.dataset.part===i+1));
    $$(".no",machine).forEach((b,k)=>b.setAttribute("aria-pressed",k===i));
    const p=P[i],a=$("#pgo");
    $("#pq").textContent=p[0];$("#pt").textContent=p[1];$("#pm").textContent=p[2];
    a.hidden=!p[3];$("#psoon").hidden=!!p[3];if(p[3])a.href=p[3];
  };
  $$(".no",machine).forEach((b,k)=>b.addEventListener("click",()=>pick(k)));
}
}
