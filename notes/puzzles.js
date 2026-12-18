/* Touch puzzles. <div data-puzzle="wafer"></div> becomes a drawing the reader moves.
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
    /* what to do now, above the picture. n = step number */
    todo(n,t){if(!this.top){this.top=el("p",{className:"ptodo"});this.top.setAttribute("role","status");pic.before(this.top)}if(this.was!==n+t){this.was=n+t;this.top.replaceChildren(...(n?[el("b",{textContent:n})]:[]),el("span",{textContent:t}))}},
    slider(a,b,o){const i=el("input",{type:"range",...o.attr});i.setAttribute("aria-label",o.label);ctl.append(el("div",{className:"prow"},el("span",{textContent:a}),i,el("span",{textContent:b})));return i},
    pair(a,b,pick){const A=el("button",{type:"button",textContent:a}),B=el("button",{type:"button",textContent:b});const set=s=>{A.setAttribute("aria-pressed",!s);B.setAttribute("aria-pressed",s);pick(s)};A.onclick=()=>set(false);B.onclick=()=>set(true);ctl.append(el("div",{className:"ptwo"},A,B));A.setAttribute("aria-pressed",true);B.setAttribute("aria-pressed",false)},
    handle(l){const b=el("button",{type:"button",className:"grab"});b.setAttribute("aria-label",l);pic.append(b);return b}};
}
const P={};

/* ---------- wafer: four small errors, one narrow slot ---------- */
P.wafer=host=>{
const f=frame(host,"A robot arm slides a wafer into a cassette slot. Four small errors move the wafer up until it touches the shelf above.");
const MM=22,GAP=2,Y0=190,TOP=Y0-3-GAP*MM;                                   /* 2 mm of room above the wafer */
const NAMES=["Frame","Guide","Robot","Blade"];let size=f.still?.75:.2,all=true;
const e=NAMES.map(()=>({p:f.still?.75:.2,v:0})),hit={p:0,v:0};let was=false;
const sum=()=>e.reduce((a,b)=>a+b.p,0),touch=()=>sum()>GAP-.05;
const v=view(f.cv,336,dt=>{
  let b=false;e.forEach((q,i)=>{b=spring(q,size*(all||i!==2?1:-1),16,.8,dt)||b});
  const t=touch();if(t&&!was)hit.v=60;was=t;return spring(hit,0,34,.14,dt)||b;
},x=>{
  const off=Math.min(sum(),GAP)*MM,y=Y0-off+hit.p*.35,h=C.dark;
  soft(x,86,328,90,8,C.sh);
  /* cassette */
  x.fillStyle=lin(x,300,0,390,0,[0,C.m1],[1,C.m3]);x.strokeStyle=C.ink;x.lineWidth=2;
  [TOP-12,TOP+100].forEach(q=>{box(x,300,q,60,12,[3,0,0,3]);x.fill();x.stroke()});
  x.fillStyle=lin(x,350,0,390,0,[0,C.m2],[1,C.m3]);x.fillRect(350,70,40,230);x.beginPath();x.moveTo(390,70);x.lineTo(350,70);x.lineTo(350,300);x.lineTo(390,300);x.stroke();
  /* base, guide, robot */
  x.fillStyle=lin(x,0,296,0,324,[0,C.m1],[1,C.m3]);box(x,18,296,136,28,4);x.fill();x.stroke();
  x.fillStyle=lin(x,60,0,84,0,[0,C.m1],[1,C.m3]);x.fillRect(60,92,24,204);x.strokeRect(60,92,24,204);
  const yb=y+9;x.fillStyle=lin(x,0,yb-24,0,yb+24,[0,C.m1],[.5,C.m2],[1,C.m3]);box(x,40,yb-24,82,48,6);x.fill();x.stroke();
  x.fillStyle=C.ink;[[54,-12],[108,-12],[54,12],[108,12]].forEach(([a,c])=>{x.beginPath();x.arc(a,yb+c,3,0,7);x.fill()});
  x.fillStyle=lin(x,0,y+3,0,y+15,[0,C.m1],[1,C.m3]);box(x,122,y+3,166,12,[0,4,4,0]);x.fill();x.stroke();
  /* wafer */
  x.fillStyle=lin(x,166,0,338,0,[0,"#5d6fa8"],[.45,"#a9b8e6"],[.7,"#7f93cf"],[1,"#4c5d94"]);box(x,166,y-3,172,6,3);x.fill();x.lineWidth=1.4;x.stroke();
  if(touch()){x.strokeStyle=C.acc;x.lineWidth=4;x.beginPath();x.moveTo(292,TOP-6);x.lineTo(280,TOP-18);x.moveTo(288,TOP+3);x.lineTo(271,TOP+1);x.moveTo(296,TOP-12);x.lineTo(293,TOP-28);x.stroke()}
  if(f.still)return;
  /* the four errors */
  x.textAlign="center";font(x,500,14);NAMES.forEach((n,i)=>{const X=124+i*46,l=e[i].p*34;x.fillStyle=C.mut;x.fillText(n,X,96);x.strokeStyle=C.line;x.globalAlpha=.6;x.strokeStyle=C.mut;x.lineWidth=1.2;x.beginPath();x.moveTo(X-16,52);x.lineTo(X+16,52);x.stroke();x.globalAlpha=1;
    if(Math.abs(l)>2){const d=Math.sign(l),w=Math.min(6,Math.abs(l)*.6);x.strokeStyle=l>0?C.acc:C.ink;x.lineWidth=4;x.beginPath();x.moveTo(X,52);x.lineTo(X,52-l);x.moveTo(X-w,52-l+d*w);x.lineTo(X,52-l);x.lineTo(X+w,52-l+d*w);x.stroke()}});
  x.textAlign="right";font(x,600,16);x.fillStyle=touch()?C.acc:C.ink;x.fillText(touch()?"Gap gone":`Gap ${Math.max(0,GAP-sum()).toFixed(1)} mm`,touch()?258:290,touch()?124:Math.max(128,Math.min(y-14,150)));
});
if(f.still)return;
const r=f.slider("Small","Big",{label:"Size of each error in mm",attr:{min:0,max:.9,step:.01,value:.2}});
const on=()=>{size=+r.value;const t=size*(all?4:2)>GAP-.05;f.say(`Each part is only ${size.toFixed(2)} mm off. `+(t?"Added up, the wafer touches.":all?"The wafer slides in.":"One error cancels another. It slides in."));v.wake()};
r.addEventListener("input",on);f.pair("All add up","Some cancel",k=>{all=!k;on()});on();
};

/* ---------- metal: heat three bars ---------- */
P.metal=host=>{
const f=frame(host,"Three machine arms with a pointer at the end: stainless steel, aluminium and Invar. Heat moves the pointer off its target.");
/* growth: um per metre per deg C. flow: W per metre kelvin. Typical handbook values */
const BARS=[["Stainless steel",17.3,16,108],["Aluminium",23.6,167,200],["Invar",1.3,10,292]];
const X0=46,LN=196,UM=.28,HB=15;let want=f.still?70:0,side=false;const T={p:want,v:0},S={p:0,v:0};
const flame=(x,a,b,s)=>{if(s<.05)return;x.save();x.translate(a,b);x.scale(s,s);x.fillStyle=lin(x,0,0,0,-32,[0,"#f7a13a"],[1,C.acc]);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-12,-3,-13,-16,-4,-24);x.bezierCurveTo(-4,-17,1,-17,0,-32);x.bezierCurveTo(12,-23,14,-4,0,0);x.fill();x.restore()};
const v=view(f.cv,354,dt=>{let b=spring(T,want,14,.9,dt);return spring(S,side?1:0,11,.95,dt)||b},x=>{
  const h=Math.max(0,T.p)/80,q=Math.min(1,Math.max(0,S.p));
  BARS.forEach(([n,al,fl,Y])=>{
    const grow=al*.1*T.p*UM*(1-q),curl=al/fl*T.p*.54*q,L=LN+grow,N=36,up=[],dn=[];
    const g=h*(1-q);if(g>.01){soft(x,X0+L*.5,Y-2,L*.72,46,C.acc,.38*g)}
    [.22,.5,.78].forEach((u,i)=>flame(x,X0+LN*u,Y+50,h*q*(.82+.1*(i%2))));
    for(let i=0;i<=N;i++){const u=i/N,sl=-2*curl*u/L,k=Math.hypot(1,sl),px=X0+u*L,py=Y-curl*u*u;up.push([px+HB*sl/k,py-HB/k]);dn.push([px-HB*sl/k,py+HB/k])}
    x.beginPath();up.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));dn.reverse().forEach(p=>x.lineTo(...p));x.closePath();
    x.fillStyle=lin(x,0,Y-HB-curl*.5,0,Y+HB,[0,C.m1],[.45,C.m2],[1,C.m3]);x.fill();
    x.globalAlpha=.62*h;x.fillStyle=q>.5?lin(x,0,Y-HB-curl*.5,0,Y+HB,[0,"rgba(240,110,40,.05)"],[1,"rgba(240,110,40,1)"]):"#f07a35";x.fill();x.globalAlpha=1;x.strokeStyle=C.ink;x.lineWidth=2;x.stroke();
    {const a=Math.atan(2*curl/L);x.save();x.translate(X0+L,Y-curl);x.rotate(-a);x.fillStyle=C.ink;x.beginPath();x.moveTo(-13,HB+1);x.lineTo(0,HB+1);x.lineTo(0,HB+15);x.closePath();x.fill();x.restore()}
    if(!f.still){x.fillStyle=C.ink;font(x,600,17);x.textAlign="left";let px=11;                  /* the name follows the curve of the bar */
      for(const ch of n){const w=x.measureText(ch).width,u=(px+w/2)/L;x.save();x.translate(X0+px+w/2,Y-curl*u*u);x.rotate(-Math.atan(2*curl*u/L));x.fillText(ch,-w/2,6);x.restore();px+=w}
      if(q<.5&&T.p>.5){x.globalAlpha=1-2*q;x.fillStyle=C.acc;font(x,700,17);x.fillText(`+${Math.round(al*.1*T.p)} µm`,X0+L+9,Y+6);x.globalAlpha=1}}
  });
  x.strokeStyle=C.mut;x.lineWidth=1.6;x.setLineDash([6,5]);x.beginPath();x.moveTo(X0+LN,62);x.lineTo(X0+LN,332);x.stroke();x.setLineDash([]);
  x.fillStyle=lin(x,0,0,X0,0,[0,C.m3],[.7,C.m2],[1,C.m1]);x.fillRect(0,58,X0,276);x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.moveTo(0,58);x.lineTo(X0,58);x.lineTo(X0,334);x.lineTo(0,334);x.stroke();
  if(!f.still){x.fillStyle=C.mut;font(x,500,15);x.textAlign="center";x.fillText("Target",X0+LN,50)}
});
if(f.still)return;
const r=f.slider("Cold","Hot",{label:"Heat",attr:{min:0,max:80,step:1,value:0}});
const on=()=>{want=+r.value;f.say(want<4?"Guess first: which arm stays on target? Then heat them.":side?`Heat from below, bend only: stainless curls. The other two barely bend.`:`+${want} °C all over. Aluminium misses most, Invar least.`);v.wake()};
r.addEventListener("input",on);f.pair("Heat all over","Heat from below",s=>{side=s;on()});on();
};

/* ---------- shake: a good stage and a good camera on one frame ---------- */
P.shake=host=>{
const f=frame(host,"A wafer stage under a camera. Two buttons run the machine with a long or a short flash. The stage moves, stops, and shakes the frame it shares with the camera. A row of 6 photos shows which ones are blurry.");
const CX=195,MAX=6,EVERY=.31,AWAY=-44;let goal=0,short=false,busy=false,turn=0;const res={};
const st={p:0,v:0},fr={p:0,v:0};let t=0,next=0,glow=0,peak=1,shots=[],now={o:0,s:0,um:0};
/* one photo: the marks on the wafer, smeared by s pixels */
const photo=(x,ix,iy,r,k,ph)=>{const cell=51;
  x.save();x.beginPath();x.arc(ix,iy,r,0,7);x.fillStyle=C.dark?"#0d1720":"#f4f7fb";x.fill();x.clip();x.translate(ix,iy);x.scale(k,k);
  const n=Math.abs(ph.s)<2.5?1:9;for(let q=0;q<n;q++){x.globalAlpha=n===1?1:.2;const d=ph.o+(n===1?0:ph.s*(q/(n-1)-.5));
    x.strokeStyle=x.fillStyle=C.dark?"#9fb2ee":"#3d4f8a";x.lineWidth=2.4;
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){const a=d%cell+i*cell,b=j*cell;x.strokeRect(a-17,b-17,34,34);x.fillRect(a-9,b-9,8,8);x.fillRect(a+3,b-9,6,18);x.fillRect(a-9,b+4,8,5)}}
  x.globalAlpha=1;x.restore();x.strokeStyle=C.ink;x.lineWidth=r>30?3:2;x.beginPath();x.arc(ix,iy,r,0,7);x.stroke()};
/* the reader picks the flash. The machine does the rest: the stage goes out, comes back, and stops under the camera */
const A=el("button",{type:"button",textContent:"Long flash, 10 ms"}),B=el("button",{type:"button",textContent:"Short flash, 2 ms"});
const tell=()=>{if(f.still)return;
  const ran="long"in res||"short"in res,both="long"in res&&"short"in res,say=k=>`${k==="long"?"Long":"Short"} flash: ${res[k]} of ${MAX} blurry.`;
  A.disabled=B.disabled=busy;A.setAttribute("aria-pressed",(ran||busy)&&!short);B.setAttribute("aria-pressed",(ran||busy)&&short);
  A.classList.toggle("next",!busy&&!("long"in res));B.classList.toggle("next",!busy&&"long"in res&&!("short"in res));
  if(busy){f.todo(ran?2:1,"Watch the 6 photos.");f.say(shots.length?"The wafer has stopped. The camera is still shaking.":"The machine moves the wafer.")}
  else if(!ran){f.todo(1,"Tap Long flash.");f.say("The machine moves the wafer, stops, and takes 6 photos.")}
  else if(!both){f.todo(2,"long"in res?"Now tap Short flash.":"Now tap Long flash.");f.say(say("long"in res?"long":"short"))}
  else{f.todo("\u2713","Same shake. Short flash wins.");f.say(say("long")+" "+say("short"))}};
const v=view(f.cv,438,dt=>{
  let b=false;const w=34,v0=st.v;t+=dt;if(busy&&goal&&t>=turn)goal=0;
  st.v+=(-2*.95*w*st.v-w*w*(st.p-goal))*dt;st.p+=st.v*dt;const acc=(st.v-v0)/dt;
  if(Math.abs(st.v)<.5&&Math.abs(st.p-goal)<.05){st.p=goal;st.v=0}else b=true;
  fr.v+=(-2*.028*27*fr.v-27*27*fr.p-.2*acc)*dt;fr.p+=fr.v*dt;                 /* the push of the stage goes into the frame */
  if(Math.abs(fr.p)>.12||Math.abs(fr.v)>2.5)b=true;else{fr.p=0;fr.v=0}
  glow=Math.max(0,glow-dt*7);if(glow)b=true;
  const run=busy&&!goal;
  if(run){b=true;const still=Math.abs(st.v)<12;if(still)peak=Math.max(peak,Math.hypot(fr.v,fr.p*27));
    if(still&&t>=next){next=t+EVERY;glow=1;const u=fr.v/Math.max(peak,60);               /* 1 = the fastest moment of the swing */
      now={o:(st.p-fr.p*1.5)*2.3,s:-u*(short?4.4:22)*(Math.abs(u)*(short?6:30)>8?1:.4),um:Math.abs(u)*(short?6:30)};shots.push(now);if(shots.length===MAX){busy=false;res[short?"short":"long"]=shots.filter(s=>s.um>8).length}tell()}}
  return b;
},x=>{
  const slab=fr.p*.45,cam=fr.p*1.5,line=(a,b,c,d)=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()};
  x.strokeStyle=C.ink;x.lineWidth=2;soft(x,150,342,134,7,C.sh);line(14,340,286,340);
  const DX=-45;x.save();x.translate(DX,0);
  /* air springs */
  [112,278].forEach(X=>{for(let i=0;i<3;i++){x.fillStyle=C.m3;x.beginPath();x.ellipse(X+slab*(1-i*.4),314+i*9.500,19,6,0,0,7);x.fill();x.stroke()}});
  /* camera bridge stands on the block */
  const L=96,Rr=294,foot=278,lean=u=>slab+(cam-slab)*u;
  x.fillStyle=lin(x,0,130,0,340,[0,C.m1],[1,C.m3]);
  [L,Rr].forEach(X=>{x.beginPath();x.moveTo(X-9+lean(0),foot);x.lineTo(X-9+lean(1),130);x.lineTo(X+9+lean(1),130);x.lineTo(X+9+lean(0),foot);x.closePath();x.fill();x.stroke()});
  x.fillStyle=lin(x,0,128,0,152,[0,C.m1],[1,C.m3]);box(x,L-13+cam,128,Rr-L+26,23,4);x.fill();x.stroke();
  /* block, stage, wafer */
  x.fillStyle=lin(x,0,278,0,308,[0,C.m2],[1,C.m3]);box(x,84+slab,278,222,30,4);x.fill();x.stroke();
  x.fillStyle=C.ink;x.fillRect(94+slab,273,202,5);
  const sx=CX+st.p;x.fillStyle=lin(x,0,246,0,273,[0,C.m1],[1,C.m3]);box(x,sx-40,246,80,27,4);x.fill();x.stroke();
  x.fillStyle=lin(x,sx-54,0,sx+54,0,[0,"#5d6fa8"],[.45,"#a9b8e6"],[.7,"#7f93cf"],[1,"#4c5d94"]);box(x,sx-54,240,108,6,3);x.fill();x.lineWidth=1.4;x.stroke();x.lineWidth=2;
  /* camera, lens, flash */
  const c=CX+cam;if(glow>.02){x.globalAlpha=Math.min(1,glow)*.75;x.fillStyle=C.acc;x.beginPath();x.moveTo(c-12,213);x.lineTo(c+12,213);x.lineTo(c+19,240);x.lineTo(c-19,240);x.fill();x.globalAlpha=1}
  x.fillStyle=lin(x,c-26,0,c+26,0,[0,C.m1],[1,C.m3]);box(x,c-26,92,52,37,5);x.fill();x.stroke();
  x.beginPath();x.moveTo(c-18,151);x.lineTo(c+18,151);x.lineTo(c+18,186);x.lineTo(c+12,213);x.lineTo(c-12,213);x.lineTo(c-18,186);x.closePath();x.fill();x.stroke();x.lineWidth=1.2;line(c-18,164,c+18,164);line(c-18,186,c+18,186);
  x.fillStyle=C.ink;font(x,600,15);x.textAlign="left";x.fillText("Camera",c-92,114);
  x.restore();
  /* the newest photo, big */
  x.strokeStyle=C.ink;x.lineWidth=1.4;x.setLineDash([5,4]);line(c+DX+27,104,262,84);x.setLineDash([]);
  photo(x,318,84,56,1.15,now);x.fillStyle=C.ink;font(x,600,15);x.textAlign="center";x.fillText(shots.length?"Photo "+shots.length:"Photo",318,160);
  x.textAlign="left";x.fillText("One shared",298,262);x.fillText("frame",298,280);x.lineWidth=1.6;line(292,268,264,288);
  /* the row of photos */
  for(let i=0;i<MAX;i++){const X=39+i*62.4,s=shots[i];if(s){photo(x,X,384,25,.55,s);x.textAlign="center";font(x,700,15);x.fillStyle=s.um>8?C.acc:C.ink;x.fillText(s.um>8?"✗ blurry":"✓",X,428)}
    else{x.strokeStyle=C.mut;x.lineWidth=1.5;x.setLineDash([4,5]);x.beginPath();x.arc(X,384,25,0,7);x.stroke();x.setLineDash([])}}
  x.fillStyle=C.ink;font(x,600,15);x.textAlign="left";if(!f.still)x.fillText(short?"Lamp: short flash, 2 ms":"Lamp: long flash, 10 ms",14,30);
});
if(f.still){fr.p=3.4;v.wake();return}
const go=k=>{if(busy)return;short=k;busy=true;shots=[];peak=1;t=0;turn=.4;next=.55;goal=AWAY;st.p=st.v=fr.p=fr.v=0;now={o:0,s:0,um:0};tell();v.wake()};
A.onclick=()=>go(false);B.onclick=()=>go(true);f.ctl.append(el("div",{className:"ptwo"},A,B));tell();
};

/* ---------- hold: your finger is the flash. 100 times slower than real ---------- */
P.hold=host=>{
const f=frame(host,"A camera swings left and right over a scratch. While you hold the button, the lamp is on and the scratch smears. A box below shows the light.");
const calm=matchMedia("(prefers-reduced-motion: reduce)"),K=5,CX=195;let t=4.5,on=false,ms=0,lo=0,hi=0,seen=false,done=false,quick=false,slow=false;
const at=()=>24*Math.sin(2*Math.PI*t/5);                                       /* 24 nm each side, one swing in 5 s */
const v=view(f.cv,318,dt=>{if(on||(done&&!calm.matches))t+=dt;if(on){ms=Math.min(20,ms+dt*10);const d=at();lo=Math.min(lo,d);hi=Math.max(hi,d);if(ms>=20)stop()}return on||(done&&seen&&!calm.matches)},x=>{
  const d=at(),ink=C.ink;x.fillStyle=C.dark||!(on||done)?"#0d1720":"#ffffff";x.strokeStyle=ink;x.lineWidth=2;box(x,24,34,342,112,3);x.fill();x.stroke();
  x.fillStyle=ink;font(x,600,15);x.textAlign="left";x.fillText("The photo",24,22);
  if(on||done){const a=CX+lo*K,w=Math.max(4,(hi-lo)*K);x.fillStyle=C.acc;x.globalAlpha=hi-lo<=8?.9:.5;x.fillRect(a,50,w,80);x.globalAlpha=1}
  else{x.textAlign="center";x.fillStyle="#aab8c2";x.fillText("Dark. The lamp is off",CX,76)}
  /* the camera swings, so the scratch lands in a new place each moment */
  x.fillStyle=ink;x.beginPath();x.moveTo(CX+d*K,146);x.lineTo(CX+d*K-8,160);x.lineTo(CX+d*K+8,160);x.fill();x.font="600 15px Barlow,system-ui,sans-serif";x.textAlign="left";x.fillText("▲ Scratch now",24,180);
  x.strokeStyle=ink;x.lineWidth=2;x.beginPath();x.moveTo(CX+130,170);x.lineTo(CX+130,180);x.moveTo(CX+130+8*K,170);x.lineTo(CX+130+8*K,180);x.moveTo(CX+130,175);x.lineTo(CX+130+8*K,175);x.stroke();x.textAlign="right";x.fillText("OK blur: 8",CX+122,180);
  /* same light every time: width = time, height = brightness */
  x.beginPath();x.moveTo(30,196);x.lineTo(30,298);x.lineTo(290,298);x.stroke();x.textAlign="left";x.fillText("Taller = brighter lamp",150,212);x.textAlign="right";x.fillText("Time →",366,303);
  if(on||done){const m=Math.max(1,ms),h=100/m;x.fillStyle=C.dark?"#ffcf6b":"#f2b33d";x.fillRect(31,297-h,m*12,h);x.lineWidth=1.5;x.strokeRect(31,297-h,m*12,h)}
});
const b=el("button",{type:"button",textContent:"Flash"});b.className="hold";f.ctl.append(b);
const round=n=>Math.max(1,Math.round(n));
const stop=()=>{if(!on)return;on=false;done=true;b.classList.remove("held");const m=round(ms),u=Math.round(hi-lo),worst=Math.round(48*Math.sin(Math.PI*Math.min(ms,25)/50)),lamp=+(10/m).toFixed(1);
  const fits=worst<=8;if(fits)quick=true;else slow=true;
  quick&&slow?f.todo("\u2713","Done. Try other holds too."):fits?f.todo(2,"Now hold it for 1 second."):f.todo(2,"Now do one quick tap.");
  f.say(`Flash ${m} ms, blur ${u} nm. `+(u>8?"Too much. The limit is 8.":worst>8?`Lucky. At the camera's fastest moment, the blur would be ${worst}.`:`OK. But the lamp must be ${lamp} times brighter than for a 10 ms flash.`))};
const start=()=>{if(on)return;on=true;done=false;ms=0;lo=hi=at();b.classList.add("held");f.say("Lamp on. The scratch is smearing…");v.wake()};
b.addEventListener("pointerdown",e=>{b.setPointerCapture(e.pointerId);start()});["pointerup","pointercancel","lostpointercapture","blur"].forEach(n=>b.addEventListener(n,stop));
b.addEventListener("contextmenu",e=>e.preventDefault());
b.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();start()}});b.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter")stop()});
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)v.wake()}).observe(f.cv);
f.todo(1,"Hold the button for 1 second, then let go.");f.say("Your finger is the lamp. 1 second here is a 10 ms flash.");
};

document.querySelectorAll("[data-puzzle]").forEach(h=>P[h.dataset.puzzle]&&P[h.dataset.puzzle](h));
new MutationObserver(theme).observe(root,{attributes:true,attributeFilter:["data-theme"]});mq.addEventListener("change",theme);theme();
if(document.fonts)document.fonts.ready.then(()=>views.forEach(v=>v.wake()));
}
