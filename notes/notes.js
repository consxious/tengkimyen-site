{
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;
const MOON="M20 14.5A8.5 8.5 0 1 1 9.5 4A7 7 0 0 0 20 14.5Z",SUN="M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5";
const sys=matchMedia("(prefers-color-scheme: dark)"),less=matchMedia("(prefers-reduced-motion: reduce)");
const dark=()=>root.dataset.theme?root.dataset.theme==="dark":sys.matches;
const paint=()=>$$(".mode").forEach(b=>{b.querySelector("path").setAttribute("d",dark()?SUN:MOON);b.setAttribute("aria-label",dark()?"Switch to light mode":"Switch to dark mode")});
$$(".mode").forEach(b=>b.addEventListener("click",()=>{root.dataset.theme=dark()?"light":"dark";try{localStorage.setItem("notes-theme",root.dataset.theme)}catch(e){}paint()}));
sys.addEventListener("change",paint);paint();

/* ---------- puzzle motion ----------
   Every picture is a function of time. It starts and ends on the still picture,
   so nothing ever jumps. One requestAnimationFrame loop draws it. */
const cl=x=>x<0?0:x>1?1:x;
const io=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};      /* slow, fast, slow */
const out=(t,a,b)=>1-Math.pow(1-cl((t-a)/(b-a)),3);                              /* fast, then settle */
const hump=(t,a,b)=>{const x=cl((t-a)/(b-a)),s=Math.sin(Math.PI*x);return s*s};  /* up and down once */
const away=(t,o,i,j)=>1-io(t,0,o)+io(t,i,j);                                     /* 1, to 0, back to 1 */
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const r1=v=>Math.round(v*100)/100;
const tr=(x,y)=>`translate(${r1(x)} ${r1(y)})`;
const rot=(a,x,y)=>`rotate(${r1(a)} ${x} ${y})`;
const at=(x,y,sx,sy,a=0)=>`translate(${x} ${y}) rotate(${r1(a)}) scale(${Math.max(Math.abs(sx),.001)*(sx<0?-1:1)} ${Math.max(Math.abs(sy),.001)*(sy<0?-1:1)}) translate(${-x} ${-y})`;
/* drop from 1 to 0 with two small bounces */
const drop=(t,a,d,b1,b2)=>{let s=t-a;if(s<=0)return 1;if(s<d)return 1-(s/d)*(s/d);s-=d;if(s<.34)return b1*4*(s/.34)*(1-s/.34);s-=.34;if(s<.22)return b2*4*(s/.22)*(1-s/.22);return 0};
const M2=[[58,80,58,115,58,152,58,152,68,115,68,80,68],[58,80,58,124,58,140,78,132,85,118,68,80,68]];
const M3=[[94,84,94,118,94,152,94,152,97,152,99,152,101,152,104,118,104,84,104],[94,84,94,104,94,106,108,107,114,101,114,97,114,96,109,94,104,84,104]];
const RL=[[22,84,22,142,22,142,28,84,28,26,28],[22,96,22,138,46,135,51,94,28,26,28]];
const bend=(y,k)=>26*k*Math.exp(-(((y-68)/20)**2));
const DUST=[[88,60],[27,72],[96,84],[82,34],[20,96],[98,108],[34,32]];
const SCR=[[24,56],[46,56],[68,56],[24,80],[46,80],[68,80]];
const FL=[[160,60],[160,94],[160,127]];
const ACTS={
slice:{T:3.5,p:t=>{const up=io(t,0,.85);return{a:up*(1-io(t,1.1,1.95)),b:t<1.1?up:drop(t,1.1,.42,.2,.07),s:1-io(t,0,.4)+io(t,1.5,1.62),w:1-io(t,0,.3)+io(t,1.9,2.4)}},
  d:(q,p,el)=>{const big=+el.dataset.big||0;q("s1").setAttribute("transform",tr(0,-(big?135:64)*p.a));q("s2").setAttribute("transform",tr(0,-(big?66:36)*p.b));q("sp").style.opacity=p.s;q("aw").style.opacity=p.w}},
metal:{T:4,p:t=>({k:away(t,1,1.3,3.5),d:1-io(t,0,.35)+io(t,3.3,3.9),f:io(t,0,.4)*(1-io(t,3.5,4)),t}),
  d:(q,p)=>{const a=mix(...M2,p.k),b=mix(...M3,p.k).map(r1);const n=a.map(r1);
    q("m2").setAttribute("d",`M30 ${n[0]}H${n[1]}Q${n[3]} ${n[4]} ${n[5]} ${n[6]}L${n[7]} ${n[8]}Q${n[9]} ${n[10]} ${n[11]} ${n[12]}H30Z`);
    q("m3").setAttribute("d",`M30 ${b[0]}H${b[1]}Q${b[3]} ${b[4]} ${b[5]} ${b[6]}Q${b[7]} ${b[8]} ${b[9]} ${b[10]}Q${b[11]} ${b[12]} ${b[13]} ${b[14]}Q${b[15]} ${b[16]} ${b[17]} ${b[18]}H30Z`);
    q("dr").style.opacity=p.d;q.all("fl").forEach((e,i)=>e.setAttribute("transform",`scale(${r1(1-.07*p.f*Math.sin(p.t*9+i*2))} ${r1(1+.16*p.f*Math.sin(p.t*9+i*2))})`))}},
gears:{T:3.3,p:t=>{const h=hump(t,.1,1.1)+hump(t,1.15,2.15)+hump(t,2.2,3.2);return{h,j:h*Math.sin(t*26),u:io(t,0,.4)*(1-io(t,2.9,3.3))}},
  d:(q,p)=>{q("g1").setAttribute("transform",rot(4.2*p.h,63,82));q("g2").setAttribute("transform",rot(-4.2*p.h,117,82));q("g3").setAttribute("transform",rot(.9*p.j,90,35.23));q("gp").style.opacity=1-.55*(1-p.h)*p.u}},
bolts:{T:3.8,p:t=>({r:away(t,.7,1,3.3),s:away(t,.5,2.3,3.1),a:io(t,0,.5)-io(t,2.3,3.1)}),
  d:(q,p)=>{q("ru").style.opacity=p.r;q("tw").setAttribute("transform",at(156,24,p.s,p.s,90*p.a))}},
tower:{T:3.9,p:t=>({b:[0,1,2,3,4,5].map(i=>[1-io(t,.06*(5-i),.5+.06*(5-i))+io(t,.9+i*.34,1.15+i*.34),t<.9?0:1-out(t,.9+i*.34,1.45+i*.34)]),a:1-io(t,0,.3)+io(t,3.2,3.7)}),
  d:(q,p)=>{q.all("tb").forEach((e,i)=>{e.style.opacity=p.b[i][0];e.setAttribute("transform",tr(0,-20*p.b[i][1]))});q("lt").style.opacity=p.a}},
rail:{T:4,p:t=>({k:away(t,1,1.4,3.4),s:hump(t,.9,3.7)}),
  d:(q,p)=>{const line=x=>{let d="";for(let y=2;y<130;y+=4)d+=(d?"L":"M")+r1(x+bend(y,p.k))+" "+y;return d};let s="";for(let y=8;y<130;y+=14){const b=bend(y,p.k);s+=`M${r1(38+b)} ${y}H${r1(98+b)}`}
    q("ra1").setAttribute("d",line(50));q("ra2").setAttribute("d",line(86));q("ras").setAttribute("d",s);q("pu").setAttribute("transform",at(152,26,1+.2*p.s,1+.2*p.s))}},
spoon:{T:3.8,p:t=>({f:io(t,0,3.8),a:hump(t,.3,1.5)+hump(t,2.1,3.3),b:hump(t,1.2,2.4)}),
  d:(q,p)=>{const st=x=>{let d="";for(let y=44;y>=14;y-=2)d+=(d?"L":"M")+r1(x+4.2*Math.sin((44-y)/30*Math.PI*2-p.f*Math.PI*6))+" "+y;return d};q("st").setAttribute("d",st(84)+st(97));q("q1").setAttribute("transform",at(38,17,1+.4*p.a,1+.4*p.a));q("q2").setAttribute("transform",at(143,17,1+.4*p.b,1+.4*p.b))}},
ruler:{T:4.1,p:t=>{let k=1-io(t,0,.9);if(t>1.2){const s=t-1.2,e=Math.exp(-2*s);k=1-e*(Math.cos(8.5*s)+.235*Math.sin(8.5*s))*(1-io(t,3.3,4.1))}return{k}},
  d:(q,p)=>{const n=mix(...RL,p.k).map(r1);q("ru8").setAttribute("d",`M26 ${n[0]}Q${n[1]} ${n[2]} ${n[3]} ${n[4]}L${n[5]} ${n[6]}Q${n[7]} ${n[8]} ${n[9]} ${n[10]}Z`);q("we").setAttribute("transform",tr(5*(1-p.k),-22.5*(1-p.k)))}},
swing:{T:3.9,p:t=>{const x=-52*(io(t,0,1)-io(t,1.3,2.05));let a=36*io(t,0,1)+36*io(t,1.35,2.1);if(t>2.1)a=36+36*Math.cos((t-2.1)/1.2*2*Math.PI);if(t>=3.9)a=0;return{x,a,g:1-io(t,0,.5)+io(t,3.2,3.8)}},
  d:(q,p)=>{q("tr").setAttribute("transform",tr(p.x,0));q("sw").setAttribute("transform",rot(p.a,90,36));q("gh").style.opacity=.3*p.g}},
mesh:{T:3.5,p:t=>({h:hump(t,.3,1.3)+hump(t,1.3,2.3)+hump(t,2.3,3.3),u:io(t,0,.4)*(1-io(t,3.1,3.5))}),
  d:(q,p)=>{q("be").setAttribute("transform",rot(2.6*p.h,49,18));q("pr").setAttribute("transform",tr(0,-8*p.u+14*p.h*p.u))}},
cross:{T:3.8,p:t=>({k:away(t,.9,1.3,3.4)}),d:(q,p)=>{q("th").setAttribute("transform",at(42,98,1,.25+.75*p.k));q("cm").setAttribute("transform",tr(-18*(1-p.k),8*(1-p.k)))}},
screws:{T:4,p:t=>({s:SCR.map((_,i)=>[1-io(t,0,.4)+io(t,.7+i*.3,.95+i*.3),t<.7?0:1-io(t,.7+i*.3,1.2+i*.3)]),y:t<2.7?io(t,0,.7):drop(t,2.7,.3,-.1,.03)}),
  d:(q,p)=>{q.all("sc").forEach((e,i)=>{e.style.opacity=p.s[i][0];const k=1+.4*p.s[i][1];e.setAttribute("transform",at(SCR[i][0],SCR[i][1],k,k,-180*p.s[i][1]))});q("sn").setAttribute("transform",tr(0,-26*p.y))}},
archer:{T:3.6,p:t=>({o:[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const s=.7+(i%6)*.4+(i>5?.2:0);return[1-io(t,0,.4)+io(t,s,s+.16),t<.7?0:1-out(t,s,s+.4)]})}),
  d:(q,p)=>q.all("ar").forEach((e,i)=>{e.style.opacity=p.o[i][0];e.setAttribute("r",r1(3.4+5*p.o[i][1]))})},
air:{T:4.1,p:t=>({k:1-io(t,0,.9)+.5*io(t,1.2,2.3)+.5*io(t,2.5,3.7),w:hump(t,1.1,2.3)+hump(t,2.4,3.7),u:io(t,0,.4)*(1-io(t,3.7,4.1))}),
  d:(q,p)=>{q("bg").setAttribute("transform",at(90,112,1,.37+.63*p.k));q("bk").setAttribute("transform",tr(0,34*(1-p.k)));q("bl").style.opacity=1-.75*p.u*(1-p.w);q("bl").setAttribute("transform",tr(10*p.u*(1-p.w),0))}},
clean:{T:4.1,p:t=>({o:DUST.map((_,i)=>[1-io(t,0,.5)+io(t,.8+i*.22,1.2+i*.22),t<.8?0:1-io(t,.8+i*.22,2.6+i*.22)]),t,u:io(t,.8,1.6)*(1-io(t,3.4,4.1))}),
  d:(q,p)=>q.all("pa").forEach((e,i)=>{e.style.opacity=p.o[i][0];e.setAttribute("transform",tr((58-DUST[i][0])*p.o[i][1]+2.5*p.u*Math.sin(p.t*2+i),(84-DUST[i][1])*p.o[i][1]+2.5*p.u*Math.cos(p.t*1.7+i)))})},
lens:{T:3.9,p:t=>({k:away(t,.9,1.2,2.9),f:1-2*io(t,.25,.9)+2*io(t,2,2.7)}),d:(q,p)=>{q("wf").setAttribute("transform",at(133,111,1,p.k));q("af").setAttribute("transform",at(133,70,p.f,1))}},
arms:{T:3.9,p:t=>({x:io(t,0,.7)-io(t,1,1.7)+.5*io(t,1.75,2.2)-.5*io(t,2.3,2.8)+.35*io(t,2.85,3.2)-.35*io(t,3.3,3.8)}),d:(q,p)=>{q("la").setAttribute("transform",tr(-24*p.x,0));q("ra").setAttribute("transform",tr(24*p.x,0))}},
glass:{T:3.8,p:t=>({a:Math.sin(t/3.8*Math.PI*4)*Math.sin(Math.PI*t/3.8),h:hump(t,.1,1.3)+hump(t,1.3,2.5)+hump(t,2.5,3.7)}),d:(q,p)=>{q("gt").setAttribute("transform",rot(6.5*p.a,90,60));q("dn").style.opacity=1-.5*p.h;q("dn").setAttribute("transform",rot(6.5*p.a,90,60)+" "+tr(0,5*p.h))}}
};
const lerp=(a,b,k)=>typeof a==="number"?a+(b-a)*k:Array.isArray(a)?a.map((v,i)=>lerp(v,b[i],k)):Object.fromEntries(Object.keys(a).map(n=>[n,n==="t"?a[n]:lerp(a[n],b[n],k)]));
const live=new Map();let raf=0;
const finder=el=>{const c={};const q=n=>c[n]||(c[n]=el.querySelector("."+n));q.all=n=>c["*"+n]||(c["*"+n]=$$("."+n,el));return q};
function frame(now){
  raf=0;
  live.forEach((s,el)=>{
    if(s.t0===null)s.t0=now;
    const t=(now-s.t0)/1000;
    if(s.from){const k=io(t,0,.35);s.now=lerp(s.from,s.act.p(s.act.T),k);s.act.d(s.q,s.now,el);if(t>=.35)live.delete(el);return}
    s.now=s.act.p(Math.min(t,s.act.T));s.act.d(s.q,s.now,el);
    if(t>=s.act.T){live.delete(el);s.done&&s.done()}
  });
  if(live.size)raf=requestAnimationFrame(frame);
}
/* ease a picture back to still */
const settle=el=>{const s=live.get(el);if(s&&!s.from&&s.now){s.from=s.now;s.t0=null;s.done=null}else if(s&&!s.from)live.delete(el)};
function play(el,done){
  const act=ACTS[el.dataset.act];
  if(!act||less.matches||(live.has(el)&&!live.get(el).from))return;
  live.forEach((_,o)=>{if(o!==el)settle(o)});
  live.set(el,{act,q:finder(el),t0:null,done});
  if(!raf)raf=requestAnimationFrame(frame);
}

/* opening picture of a note: once, then tap to replay */
const open=document.querySelector(".open");
if(open){setTimeout(()=>play(open),700);open.addEventListener("click",()=>play(open))}

/* main page: pictures take turns */
const tiles=$$(".tile");
if(tiles.length){
  let last=-1,hold=false,paused=false,timer=0,scrolled=0;
  const btn=document.querySelector("#pause");
  addEventListener("scroll",()=>{scrolled=performance.now()},{passive:true});
  const soon=ms=>{clearTimeout(timer);timer=setTimeout(next,ms)};
  const start=k=>{last=k;play(tiles[k],()=>soon(700))};
  function next(){
    if(paused||hold||document.hidden||live.size||performance.now()-scrolled<250)return soon(300);
    const seen=tiles.map((t,k)=>{const b=t.querySelector("svg").getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight?k:-1}).filter(k=>k>=0);
    if(!seen.length)return soon(400);
    const after=seen.find(k=>k>last);
    start(after===undefined?seen[0]:after);
  }
  tiles.forEach((t,k)=>{
    t.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){hold=true;start(k)}});
    t.addEventListener("pointerleave",()=>{hold=false;soon(900)});
    if(t.tagName==="BUTTON")t.addEventListener("click",()=>start(k));
  });
  if(less.matches)btn.hidden=true;
  btn.addEventListener("click",()=>{paused=!paused;btn.textContent=paused?"Play pictures":"Pause pictures";if(paused)live.forEach((_,o)=>settle(o));else soon(100)});
  soon(900);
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
