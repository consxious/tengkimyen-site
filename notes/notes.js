{
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;
const MOON="M20 14.5A8.5 8.5 0 1 1 9.5 4A7 7 0 0 0 20 14.5Z",SUN="M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5";
const sys=matchMedia("(prefers-color-scheme: dark)"),less=matchMedia("(prefers-reduced-motion: reduce)");
const dark=()=>root.dataset.theme?root.dataset.theme==="dark":sys.matches;
const paint=()=>$$(".mode").forEach(b=>{b.querySelector("path").setAttribute("d",dark()?SUN:MOON);b.setAttribute("aria-label",dark()?"Switch to light mode":"Switch to dark mode")});
$$(".mode").forEach(b=>b.addEventListener("click",()=>{root.dataset.theme=dark()?"light":"dark";try{localStorage.setItem("notes-theme",root.dataset.theme)}catch(e){}paint()}));
sys.addEventListener("change",paint);paint();

/* play one picture once */
function play(el){
  if(less.matches)return;
  $$(".go").forEach(x=>x.classList.remove("go"));
  void el.getBoundingClientRect();
  el.classList.add("go");
  $$("animate",el).forEach(a=>a.beginElement&&a.beginElement());
}

/* opening picture of a note: once, then tap to replay */
const open=document.querySelector(".open");
if(open){setTimeout(()=>play(open),700);open.addEventListener("click",()=>play(open))}

/* main page: pictures take turns */
const tiles=$$(".tile");
if(tiles.length){
  let last=-1,hold=false,paused=false;
  const btn=document.querySelector("#pause");
  const start=k=>{last=k;play(tiles[k])};
  const next=()=>{
    if(paused||hold||document.hidden)return;
    const seen=tiles.map((t,k)=>{const b=t.getBoundingClientRect(),m=b.top+b.height/2;return m>0&&m<innerHeight?k:-1}).filter(k=>k>=0);
    if(!seen.length)return;
    const after=seen.find(k=>k>last);
    start(after===undefined?seen[0]:after);
  };
  tiles.forEach((t,k)=>{
    t.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){hold=true;start(k)}});
    t.addEventListener("pointerleave",()=>{hold=false});
    if(t.tagName==="BUTTON")t.addEventListener("click",()=>start(k));
  });
  if(less.matches)btn.hidden=true;
  btn.addEventListener("click",()=>{paused=!paused;btn.textContent=paused?"Play pictures":"Pause pictures";if(paused)$$(".go").forEach(x=>x.classList.remove("go"));else next()});
  setTimeout(next,900);setInterval(next,3700);
}

/* main page: toaster parts */
const toaster=document.querySelector("#toaster");
if(toaster){
  const P=JSON.parse(document.querySelector("#parts").textContent);
  const $=s=>document.querySelector(s);
  const pick=i=>{
    $$("[data-part]",toaster).forEach(e=>e.classList.toggle("on",+e.dataset.part===i+1));
    $$(".no",toaster).forEach((b,k)=>b.setAttribute("aria-pressed",k===i));
    toaster.classList.toggle("up",i===7);
    const p=P[i],a=$("#pgo");
    $("#pq").textContent=p[0];$("#pt").textContent=p[1];$("#pm").textContent=p[2];
    a.hidden=!p[3];$("#psoon").hidden=!!p[3];if(p[3])a.href=p[3];
  };
  $$(".no",toaster).forEach((b,k)=>b.addEventListener("click",()=>pick(k)));
}
}
