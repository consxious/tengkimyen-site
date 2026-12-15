{
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;
const MOON="M20 14.5A8.5 8.5 0 1 1 9.5 4A7 7 0 0 0 20 14.5Z",SUN="M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5";
const sys=matchMedia("(prefers-color-scheme: dark)"),less=matchMedia("(prefers-reduced-motion: reduce)");
const dark=()=>root.dataset.theme?root.dataset.theme==="dark":sys.matches;
const paint=()=>$$(".mode").forEach(b=>{b.querySelector("path").setAttribute("d",dark()?SUN:MOON);b.setAttribute("aria-label",dark()?"Switch to light mode":"Switch to dark mode")});
$$(".mode").forEach(b=>b.addEventListener("click",()=>{root.dataset.theme=dark()?"light":"dark";try{localStorage.setItem("notes-theme",root.dataset.theme)}catch(e){}paint()}));
sys.addEventListener("change",paint);paint();

/* main page: toaster parts, and a lever you can flick */
const toaster=document.querySelector("#toaster");
if(toaster){
  const P=JSON.parse(document.querySelector("#parts").textContent);
  const $=s=>document.querySelector(s);
  const bread=$(".pop"),coil=$(".spring"),lever=$("#lever"),dim=$(".only[data-part='1']");
  const s={p:0,v:0};let to=0,held=false,raf=0,last=0,y0=0,p0=0,moved=false;         /* p: 0 = pushed down, 1 = popped up */
  const put=()=>{bread.style.transform=`translateY(${-40*s.p}px)`;coil.style.transform=`scaleY(${1-.38*s.p})`;lever.style.top=(252-40*s.p)/3.9+"%";dim.style.opacity=dim.classList.contains("on")?Math.max(0,1-5*Math.abs(s.p)):0};
  const tick=now=>{
    raf=0;const dt=last?Math.min((now-last)/1000,.05):1/60;last=now;
    for(let i=0;i<12;i++){const h=dt/12,w=held?60:22,z=held?1:to?(less.matches?1:.34):.95;s.v+=(-2*z*w*s.v-w*w*(s.p-to))*h;s.p+=s.v*h}
    if(Math.abs(s.v)<.01&&Math.abs(s.p-to)<.002){s.p=to;s.v=0}else raf=requestAnimationFrame(tick);
    put();
  };
  const go=t=>{to=t;if(!raf){last=0;raf=requestAnimationFrame(tick)}};
  lever.addEventListener("pointerdown",e=>{lever.setPointerCapture(e.pointerId);held=true;moved=false;y0=e.clientY;p0=s.p;lever.classList.add("held")});
  lever.addEventListener("pointermove",e=>{if(!held)return;const d=(y0-e.clientY)/(40*toaster.querySelector("svg").clientWidth/390);if(Math.abs(d)>.08)moved=true;go(Math.min(1.1,Math.max(0,p0+d)))});
  const off=()=>{if(!held)return;held=false;lever.classList.remove("held");go(moved?(s.p>.18?1:0):(p0>.5?0:1))};
  lever.addEventListener("pointerup",off);lever.addEventListener("pointercancel",off);
  lever.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go(to?0:1)}});
  const pick=i=>{
    $$("[data-part]",toaster).forEach(e=>e.classList.toggle("on",+e.dataset.part===i+1));
    $$(".no",toaster).forEach((b,k)=>b.setAttribute("aria-pressed",k===i));
    go(i===7?1:0);put();
    const p=P[i],a=$("#pgo");
    $("#pq").textContent=p[0];$("#pt").textContent=p[1];$("#pm").textContent=p[2];
    a.hidden=!p[3];$("#psoon").hidden=!!p[3];if(p[3])a.href=p[3];
  };
  $$(".no",toaster).forEach((b,k)=>b.addEventListener("click",()=>pick(k)));
}
}
