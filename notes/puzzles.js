/* Touch puzzles. <div data-puzzle="bread"></div> becomes a drawing the reader moves.
   Nothing plays by itself; a picture is only redrawn while something is moving. */
{
const root=document.documentElement,mq=matchMedia("(prefers-color-scheme: dark)");
const LIGHT={dark:false,ink:"#14202b",sheet:"#e9edf0",m1:"#f7f9fa",m2:"#cfd7dd",m3:"#aab5be",acc:"#c93a00",sh:"rgba(20,32,43,.20)",hole:"#d3dae0",hole2:"#bcc6ce",mut:"#4a5863"};
const DARK={dark:true,ink:"#e9eff3",sheet:"#1a262f",m1:"#50616e",m2:"#33444f",m3:"#25333d",acc:"#ff8552",sh:"rgba(0,0,0,.42)",hole:"#0f171d",hole2:"#0a1014",mut:"#aab8c2"};
let C=LIGHT;const views=[];
const theme=()=>{const t=root.dataset.theme;C=(t?t==="dark":mq.matches)?DARK:LIGHT;views.forEach(v=>v.wake())};
const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(props))k in e&&k!=="role"?e[k]=v:e.setAttribute(k,v);e.append(...kids);return e};
const W=390;
function view(cv,H,step,draw){
  const x=cv.getContext("2d");let k=1,raf=0,last=0;
  let keep=null;
  const v={cv,scale:()=>cv.clientWidth/W,
    /* a part that never changes is drawn once, then reused */
    layer(paint){const id=cv.width+(C.dark?'d':'l');if(!keep||keep.id!==id){const c=el('canvas',{width:cv.width,height:cv.height}),y=c.getContext('2d');y.setTransform(k,0,0,k,0,0);y.lineJoin=y.lineCap='round';paint(y);keep={id,c}}x.drawImage(keep.c,0,0,W,H)},
    wake(){if(!raf){last=0;raf=requestAnimationFrame(tick)}}};
  const size=()=>{if(!cv.clientWidth)return;const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientWidth*H/W*d);k=cv.width/W;v.wake()};
  function tick(now){
    raf=0;const dt=last?Math.min((now-last)/1000,.05):1/60;last=now;
    let busy=false;const n=Math.max(1,Math.ceil(dt/.004));for(let i=0;i<n;i++)busy=step(dt/n)||busy;
    x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,W,H);x.lineJoin=x.lineCap="round";draw(x);
    x.fillStyle=C.mut;font(x,500,11);x.textAlign="right";x.fillText("tengkimyen.com",W-10,18);
    if(busy)raf=requestAnimationFrame(tick);
  }
  cv.style.aspectRatio=W+"/"+H;new ResizeObserver(size).observe(cv);views.push(v);return v;
}
const lin=(x,x0,y0,x1,y1,...s)=>{const g=x.createLinearGradient(x0,y0,x1,y1);s.forEach(([o,c])=>g.addColorStop(o,c));return g};
const box=(x,a,b,w,h,r)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)};
const soft=(x,cx,cy,rx,ry,c,a=1)=>{x.save();x.globalAlpha*=a;x.translate(cx,cy);x.scale(1,ry/rx);const g=x.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,c);g.addColorStop(1,c.startsWith("#")?c+"00":c.replace(/[\d.]+\)$/,"0)"));x.fillStyle=g;x.fillRect(-rx,-rx,2*rx,2*rx);x.restore()};
const spring=(s,to,w,z,dt)=>{s.v+=(-2*z*w*s.v-w*w*(s.p-to))*dt;s.p+=s.v*dt;return Math.abs(s.v)>.02||Math.abs(s.p-to)>.02||((s.p=to,s.v=0),false)};
const font=(x,w,s)=>{x.font=`${w} ${s}px Barlow,system-ui,sans-serif`};
/* frame: drawing, one spoken line, controls */
function frame(host,label){
  const still=host.hasAttribute("data-still"),cv=el("canvas",{role:"img"});cv.setAttribute("aria-label",label);
  if(still)cv.setAttribute("aria-hidden","true");
  const pic=el("div",{className:"pz"},cv);host.append(pic);
  const line=el("p",{className:"pline"});line.setAttribute("role","status");const ctl=el("div",{className:"pctl"});if(!still)host.append(el("div",{className:"pbox"},line,ctl));
  return{still,cv,pic,ctl,say:t=>{if(line.textContent!==t)line.textContent=t},
    slider(a,b,o){const i=el("input",{type:"range",...o.attr});i.setAttribute("aria-label",o.label);ctl.append(el("div",{className:"prow"},el("span",{textContent:a}),i,el("span",{textContent:b})));return i},
    pair(a,b,pick){const A=el("button",{type:"button",textContent:a}),B=el("button",{type:"button",textContent:b});const set=s=>{A.setAttribute("aria-pressed",!s);B.setAttribute("aria-pressed",s);pick(s)};A.onclick=()=>set(false);B.onclick=()=>set(true);ctl.append(el("div",{className:"ptwo"},A,B));A.setAttribute("aria-pressed",true);B.setAttribute("aria-pressed",false)},
    handle(l){const b=el("button",{type:"button",className:"grab"});b.setAttribute("aria-label",l);pic.append(b);return b}};
}
const P={};

/* ---------- bread: will it fit? ---------- */
P.bread=host=>{
const f=frame(host,"A slice of bread above a toaster slot. A thin slice drops in. A thick one sits stuck on top.");
const PX=5.2,SLOT=15,TOP=232,DEEP=330,LEN=196;let want=f.still?18:11;
const th={p:want,v:0},y={p:f.still?TOP-1:DEEP,v:0};
const fits=()=>th.p<=SLOT+.05;
const v=view(f.cv,350,dt=>{
  let b=spring(th,want,26,1,dt);
  if(!fits()&&y.p>TOP-.5)b=spring(y,TOP-1,17,.72,dt)||b;                  /* too thick: pushed up and out */
  else{const floor=fits()?DEEP:TOP-1;y.v+=1500*dt;if(fits()&&y.p>TOP)y.v-=y.v*3.2*dt;y.p+=y.v*dt;
    if(y.p>=floor){y.p=floor;if(Math.abs(y.v)>60){y.v*=-.28;b=true}else y.v=0}else b=true}
  return b;
},x=>{
  const s=SLOT*PX/2,w=th.p*PX/2,c=195,top=y.p-LEN;
  x.fillStyle=lin(x,0,TOP,0,350,[0,C.hole],[1,C.hole2]);x.fillRect(c-s,TOP,2*s,120);
  x.save();x.beginPath();x.rect(0,0,W,TOP);x.rect(c-s,TOP-1,2*s,130);x.clip();
  const r=Math.min(w*.8,26);
  x.fillStyle=lin(x,c-w,0,c+w,0,[0,"#a86a2c"],[.18,"#d79a55"],[.8,"#c98742"],[1,"#8f5620"]);box(x,c-w,top,2*w,LEN,[r,r,5,5]);x.fill();
  const e=Math.min(9,w*.28);x.fillStyle=lin(x,c-w,0,c+w,0,[0,"#f1dcb0"],[.35,"#fff4da"],[1,"#eed39f"]);box(x,c-w+e,top+e,2*w-2*e,LEN-2*e,[r*.75,r*.75,3,3]);x.fill();
  x.fillStyle="rgba(150,100,45,.30)";[[-.4,.16,3],[.3,.26,4.2],[-.1,.39,2.6],[.45,.52,3],[-.45,.6,3.8],[.1,.72,3.2],[-.3,.86,2.6]].forEach(([a,b,q])=>{x.beginPath();x.ellipse(c+a*(w-e-4),top+b*LEN,q,q*1.25,0,0,7);x.fill()});
  x.restore();
  const metal=x=>{for(const d of[-1,1]){
    x.save();x.translate(c,0);x.scale(d,1);
    x.fillStyle=lin(x,0,TOP,0,350,[0,C.m1],[.2,C.m2],[1,C.m3]);x.beginPath();x.moveTo(s,352);x.lineTo(s,TOP+10);x.quadraticCurveTo(s,TOP,s+10,TOP);x.lineTo(156,TOP);x.quadraticCurveTo(190,TOP,192,TOP+40);x.lineTo(192,352);x.closePath();x.fill();
    x.strokeStyle=C.ink;x.lineWidth=2;x.stroke();x.strokeStyle=C.dark?"rgba(255,255,255,.18)":"rgba(255,255,255,.9)";x.beginPath();x.moveTo(s+12,TOP+3.5);x.lineTo(154,TOP+3.5);x.stroke();x.restore()}};
  v.layer(metal);
  for(const d of[-1,1]){
    x.save();x.translate(c,0);x.scale(d,1);
    if(!fits()&&y.p<TOP+1){x.strokeStyle=C.acc;x.lineWidth=4;x.beginPath();x.moveTo(w+12,TOP-10);x.lineTo(w+24,TOP-22);x.moveTo(w+16,TOP-4);x.lineTo(w+32,TOP-5);x.stroke()}
    x.restore();
  }
  if(f.still)return;
  x.fillStyle=x.strokeStyle=C.ink;font(x,600,16);x.textAlign="center";x.lineWidth=1.6;
  const ly=334;x.beginPath();for(const d of[-1,1]){x.moveTo(c+d*(s+34),ly);x.lineTo(c+d*(s+3),ly);x.moveTo(c+d*(s+10),ly-5);x.lineTo(c+d*(s+3),ly);x.lineTo(c+d*(s+10),ly+5)}x.stroke();x.fillText("Slot 15 mm",c+s+80,ly+5.5);
});
if(f.still)return;
const r=f.slider("Thin","Thick",{label:"Slice thickness in mm",attr:{min:8,max:20,step:.1,value:11}});
const on=()=>{want=+r.value;f.say(want<=SLOT+.05?`Slice ${want.toFixed(1)} mm. In it goes.`:`Slice ${want.toFixed(1)} mm. Stuck. Same loaf, but this slice is too thick.`);v.wake()};r.addEventListener("input",on);on();
};

/* ---------- metal: heat three bars ---------- */
P.metal=host=>{
const f=frame(host,"Three metal bars fixed to a wall: stainless steel, aluminium and Invar. Heat makes them grow. Heat from one side makes them curl.");
/* growth: um per metre per deg C. flow: W per metre kelvin. Typical handbook values */
const BARS=[["Stainless steel",17.3,16,108],["Aluminium",23.6,167,200],["Invar",1.3,10,292]];
const X0=46,LN=196,UM=.28,HB=15;let want=f.still?70:0,side=false;const T={p:want,v:0},S={p:0,v:0};
const flame=(x,a,b,s)=>{if(s<.05)return;x.save();x.translate(a,b);x.scale(s,s);x.fillStyle=lin(x,0,0,0,-32,[0,"#f7a13a"],[1,C.acc]);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-12,-3,-13,-16,-4,-24);x.bezierCurveTo(-4,-17,1,-17,0,-32);x.bezierCurveTo(12,-23,14,-4,0,0);x.fill();x.restore()};
const v=view(f.cv,354,dt=>{let b=spring(T,want,14,.9,dt);return spring(S,side?1:0,11,.95,dt)||b},x=>{
  const h=Math.max(0,T.p)/80,q=Math.min(1,Math.max(0,S.p));
  BARS.forEach(([n,al,fl,Y])=>{
    const grow=al*.1*T.p*UM*(1-.5*q),curl=al/fl*T.p*.54*q,L=LN+grow,N=36,up=[],dn=[];
    const g=h*(1-q);if(g>.01){soft(x,X0+L*.5,Y-2,L*.72,46,C.acc,.38*g)}
    [.22,.5,.78].forEach((u,i)=>flame(x,X0+LN*u,Y+50,h*q*(.82+.1*(i%2))));
    for(let i=0;i<=N;i++){const u=i/N,sl=-2*curl*u/L,k=Math.hypot(1,sl),px=X0+u*L,py=Y-curl*u*u;up.push([px+HB*sl/k,py-HB/k]);dn.push([px-HB*sl/k,py+HB/k])}
    x.beginPath();up.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));dn.reverse().forEach(p=>x.lineTo(...p));x.closePath();
    x.fillStyle=lin(x,0,Y-HB-curl*.5,0,Y+HB,[0,C.m1],[.45,C.m2],[1,C.m3]);x.fill();
    x.globalAlpha=.62*h;x.fillStyle=q>.5?lin(x,0,Y-HB-curl*.5,0,Y+HB,[0,"rgba(240,110,40,.05)"],[1,"rgba(240,110,40,1)"]):"#f07a35";x.fill();x.globalAlpha=1;x.strokeStyle=C.ink;x.lineWidth=2;x.stroke();
    if(!f.still){x.fillStyle=C.ink;font(x,600,17);x.textAlign="left";let px=11;                  /* the name follows the curve of the bar */
      for(const ch of n){const w=x.measureText(ch).width,u=(px+w/2)/L;x.save();x.translate(X0+px+w/2,Y-curl*u*u);x.rotate(-Math.atan(2*curl*u/L));x.fillText(ch,-w/2,6);x.restore();px+=w}
      if(q<.5&&T.p>.5){x.globalAlpha=1-2*q;x.fillStyle=C.acc;font(x,700,17);x.fillText(`+${Math.round(al*.1*T.p)} µm`,X0+L+9,Y+6);x.globalAlpha=1}}
  });
  x.strokeStyle=C.mut;x.lineWidth=1.6;x.setLineDash([6,5]);x.beginPath();x.moveTo(X0+LN,62);x.lineTo(X0+LN,332);x.stroke();x.setLineDash([]);
  x.fillStyle=lin(x,0,0,X0,0,[0,C.m3],[.7,C.m2],[1,C.m1]);x.fillRect(0,58,X0,276);x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.moveTo(0,58);x.lineTo(X0,58);x.lineTo(X0,334);x.lineTo(0,334);x.stroke();
  if(!f.still){x.fillStyle=C.mut;font(x,500,15);x.textAlign="center";x.fillText("Cold length",X0+LN,50)}
});
if(f.still)return;
const r=f.slider("Cold","Hot",{label:"Heat",attr:{min:0,max:80,step:1,value:0}});
const on=()=>{want=+r.value;f.say(want<4?"Guess first: which bar moves least? Then heat them.":side?`Same heat from below. Stainless curls. Aluminium and Invar barely bend.`:`+${want} °C all over. Aluminium grows most, Invar least.`);v.wake()};
r.addEventListener("input",on);f.pair("Heat all over","Heat from below",s=>{side=s;on()});on();
};

/* ---------- gears: two turn, three lock ---------- */
P.gears=host=>{
const f=frame(host,"Gears you can turn. Two turn freely. With a third one touching both, they lock.");
const N=12,R=62,HALF=Math.PI/N,TT=2*HALF,A=[133,212],B=[257,212],D=[195,212-124*Math.sin(Math.PI/3)];
let held=false,three=f.still,goal=0,base=TT/4;const a={p:TT/4,v:0},in3={p:f.still?1:0,v:0};
const path=new Path2D();{const ri=R-8.2,ro=R+6.8;for(let i=0;i<N;i++)[[-.29,ri],[-.135,ro],[.135,ro],[.29,ri]].forEach(([o,r],j)=>{const t=(i+o)*TT;path[i||j?"lineTo":"moveTo"](r*Math.cos(t),r*Math.sin(t))});path.closePath()}
const gear=(x,c,t)=>{
  soft(x,c[0]+5,c[1]+10,R+16,R+14,C.sh);x.save();x.translate(...c);x.rotate(t);x.fillStyle=C.m2;x.fill(path);x.strokeStyle=C.ink;x.lineWidth=2;x.stroke(path);
  x.rotate(-t);x.fillStyle=lin(x,-30,-45,30,45,[0,C.m1],[1,C.m3]);x.beginPath();x.arc(0,0,R-15,0,7);x.fill();x.lineWidth=1.2;x.globalAlpha*=.5;x.stroke();x.globalAlpha=1;x.rotate(t);
  x.fillStyle=C.sheet;for(let i=0;i<4;i++){x.beginPath();x.arc(30*Math.cos(i*Math.PI/2+.4),30*Math.sin(i*Math.PI/2+.4),9.5,0,7);x.fill();x.stroke()}
  x.fillStyle=C.ink;x.beginPath();x.arc(0,0,9,0,7);x.fill();x.restore()};
const home=()=>(Math.round(base/TT-.25)+.25)*TT,forced=()=>held&&three&&Math.abs(goal-home())>.25;
const g=f.still?null:f.handle("Turn the gear. Use the left and right arrow keys.");
const v=view(f.cv,330,dt=>{
  let b=spring(in3,three?1:0,9,.95,dt);
  if(three){const to=home()+(held?.03*Math.tanh((goal-home())*1.6):0);a.v+=(-2*.28*48*a.v-48*48*(a.p-to))*dt;a.p+=a.v*dt;if(Math.abs(a.v)>.004||Math.abs(a.p-to)>.0006)b=true}
  else if(held){const pv=a.p;a.p+=(goal-a.p)*Math.min(1,dt*45);a.v+=((a.p-pv)/dt-a.v)*Math.min(1,dt*30);base=a.p;b=true}
  else{a.v*=Math.exp(-1.3*dt);a.p+=a.v*dt;base=a.p;if(Math.abs(a.v)>.02)b=true;else a.v=0}
  return b||held;
},x=>{
  gear(x,A,a.p);gear(x,B,Math.PI+HALF-a.p);
  const q=in3.p;if(q>.01){x.globalAlpha=Math.min(1,q*1.5);gear(x,[D[0],D[1]-(1-q)*190],HALF-TT/4+(a.p-home())*.25);x.globalAlpha=1}
  if(forced()||f.still){x.strokeStyle=C.acc;x.lineWidth=4;[[164,160],[226,160],[195,212]].forEach(([cx,cy],i)=>{x.beginPath();for(let j=0;j<3;j++){const u=j*2.094+i;x.moveTo(cx+13*Math.cos(u),cy+13*Math.sin(u));x.lineTo(cx+21*Math.cos(u),cy+21*Math.sin(u))}x.stroke()})}
  if(g){const s=v.scale(),t=a.p+Math.PI;g.style.transform=`translate(${(A[0]+40*Math.cos(t))*s}px,${(A[1]+40*Math.sin(t))*s}px)`}
});
if(f.still)return;
const ang=e=>{const r=f.cv.getBoundingClientRect(),s=v.scale();return Math.atan2((e.clientY-r.top)/s-A[1],(e.clientX-r.left)/s-A[0])};let pa=0;
const word=()=>f.say(three?(forced()?"Locked. But every gear is perfect.":"Try to turn it now."):"Drag the gear round.");
g.addEventListener("pointerdown",e=>{g.setPointerCapture(e.pointerId);held=true;goal=a.p;pa=ang(e);g.classList.add("held");word();v.wake()});
g.addEventListener("pointermove",e=>{if(!held)return;const n=ang(e);let d=n-pa;d-=Math.round(d/(2*Math.PI))*2*Math.PI;goal+=d;pa=n;word();v.wake()});
const off=()=>{held=false;g.classList.remove("held");word();v.wake()};["pointerup","pointercancel","keyup","blur"].forEach(n=>g.addEventListener(n,off));
g.addEventListener("keydown",e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();if(!held){held=true;goal=a.p}goal+=d*.2;word();v.wake()}});
f.pair("2 gears","3 gears",s=>{three=s;if(s){a.v=0;base=a.p}word();v.wake()});word();
};

document.querySelectorAll("[data-puzzle]").forEach(h=>P[h.dataset.puzzle]&&P[h.dataset.puzzle](h));
new MutationObserver(theme).observe(root,{attributes:true,attributeFilter:["data-theme"]});mq.addEventListener("change",theme);theme();
if(document.fonts)document.fonts.ready.then(()=>views.forEach(v=>v.wake()));
}
