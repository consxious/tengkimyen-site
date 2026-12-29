{
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;
const MOON="M20 14.5A8.5 8.5 0 1 1 9.5 4A7 7 0 0 0 20 14.5Z",SUN="M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5";
const sys=matchMedia("(prefers-color-scheme: dark)"),less=matchMedia("(prefers-reduced-motion: reduce)");
const dark=()=>root.dataset.theme?root.dataset.theme==="dark":sys.matches;
const paint=()=>$$(".mode").forEach(b=>{b.querySelector("path").setAttribute("d",dark()?SUN:MOON);b.setAttribute("aria-label",dark()?"Switch to light mode":"Switch to dark mode")});
$$(".mode").forEach(b=>b.addEventListener("click",()=>{root.dataset.theme=dark()?"light":"dark";try{localStorage.setItem("notes-theme",root.dataset.theme)}catch(e){}paint()}));
sys.addEventListener("change",paint);paint();

/* main page: tap a number on the machine */
const machine=document.querySelector("#machine");
if(machine){
  const P=JSON.parse(document.querySelector("#parts").textContent),$=s=>document.querySelector(s),nos=$$(".no",machine);let cur=0;
  const pick=i=>{
    $$("[data-part]",machine).forEach(e=>e.classList.toggle("on",+e.dataset.part===i+1));
    nos.forEach((b,k)=>b.setAttribute("aria-pressed",k===i));
    const p=P[i],a=$("#pgo");
    $("#pn").textContent=i+1+". "+p[0];$("#pq").textContent=p[1];$("#pt").textContent=p[2];
    a.href=p[3];cur=i;
    $$("[data-s]").forEach(s=>s.toggleAttribute("hidden",+s.dataset.s!==i+1));
    point();
  };
  const point=()=>{const c=$(".card1"),n=nos[cur].getBoundingClientRect();c.style.setProperty("--nx",n.left+n.width/2-c.getBoundingClientRect().left+"px")};
  addEventListener("resize",point);point();
  $("#nx").addEventListener("click",()=>pick((cur+1)%P.length));$("#pv").addEventListener("click",()=>pick((cur+P.length-1)%P.length));
  nos.forEach((b,k)=>b.addEventListener("click",()=>pick(k)));
}
}
