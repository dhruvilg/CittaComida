{
const P=window.P,C="https://cdn.shopify.com/s/files/1/0780/8968/3251/files/";
const src=(f,w)=>{const [a,b]=f.split("&");return C+a+"?width="+w+(b?"&"+b:"")};
const set=f=>[400,700,1000].map(w=>src(f,w)+" "+w+"w").join(",");
const by=Object.fromEntries(P.map(p=>[p.s,p]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const WA="https://wa.me/919004439235?text=";

/* ---------- menu ---------- */
const cats=["All","Cakes & Bakes","Breads & Breakfast","Cookies","Pantry"];
const chips=document.getElementById("chips"),grid=document.getElementById("grid");
chips.innerHTML=cats.map((c,i)=>`<button class="chip" type="button" aria-pressed="${i===0}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
const drawGrid=c=>{grid.innerHTML=P.filter(p=>c==="All"||p.c===c).map((p,i)=>`<article class="card" style="animation-delay:${Math.min(i,8)*40}ms"><div class="pic"><img loading="lazy" decoding="async" src="${src(p.i,600)}" srcset="${set(p.i)}" sizes="(max-width:600px) 92vw, 300px" alt="${esc(p.n)}"></div><div class="bd"><h3>${esc(p.n)}</h3><p class="tl">${esc(p.t)}</p><div class="tags">${p.tg.slice(0,3).map(t=>`<span>${esc(t)}</span>`).join("")}</div><div class="row2"><span class="price">${esc(p.pr)}</span><button class="add" type="button" data-add="${esc(p.s)}">Add to box</button></div></div></article>`).join("");syncAdds()};
chips.addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;chips.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed",x===b));drawGrid(b.dataset.c)});

/* ---------- box ---------- */
let box={};try{box=JSON.parse(sessionStorage.getItem("cc-box")||"{}")}catch(e){}
const bar=document.getElementById("boxbar"),sheet=document.getElementById("sheet"),lines=document.getElementById("lines");
const count=()=>Object.values(box).reduce((a,b)=>a+b,0);
function syncAdds(){document.querySelectorAll("[data-add]").forEach(b=>{const n=box[b.dataset.add]||0;b.classList.toggle("in-box",n>0);b.textContent=n?`In box · ${n}`:"Add to box"})}
function save(){try{sessionStorage.setItem("cc-box",JSON.stringify(box))}catch(e){}
 const n=count();document.getElementById("boxn").textContent=n;document.getElementById("boxt").textContent=n===1?"1 bake in your box":n+" bakes in your box";
 document.body.classList.toggle("has-box",n>0);syncAdds();
 const list=Object.entries(box).filter(([,q])=>q>0);
 lines.innerHTML=list.map(([s,q])=>{const p=by[s];return `<div class="li"><img src="${src(p.i,120)}" alt=""><div><div class="n">${esc(p.n)}</div><div class="p">${esc(p.pr)}</div></div><div class="qty"><button type="button" data-q="-1" data-s="${esc(s)}" aria-label="One less ${esc(p.n)}">−</button><span>${q}</span><button type="button" data-q="1" data-s="${esc(s)}" aria-label="One more ${esc(p.n)}">+</button></div></div>`}).join("")||"<p>Your box is empty.</p>";
 const msg="Hi Citta Comida! I'd like to order:\n"+list.map(([s,q])=>`• ${q} × ${by[s].n}`).join("\n")+"\nDelivery date and address to follow.";
 document.getElementById("send").href=WA+encodeURIComponent(msg);
 if(n===0&&sheet.classList.contains("open"))closeSheet();
}
function flyFrom(btn,s){if(RM)return;const card=btn.closest(".card,.film,.t-box");const im=card&&card.querySelector("img");if(!im)return;const a=im.getBoundingClientRect(),b=bar.getBoundingClientRect();const f=document.createElement("img");f.className="fly";f.src=src(by[s].i,120);f.alt="";document.body.appendChild(f);
 const x0=a.left+a.width/2-28,y0=a.top+a.height/2-28,x1=innerWidth/2-28,y1=innerHeight-74;
 f.animate([{transform:`translate(${x0}px,${y0}px) scale(1.6)`,opacity:1},{transform:`translate(${(x0+x1)/2}px,${Math.min(y0,y1)-120}px) scale(1)`,opacity:1,offset:.55},{transform:`translate(${x1}px,${y1}px) scale(.4)`,opacity:.2}],{duration:750,easing:"cubic-bezier(.5,0,.3,1)"}).onfinish=()=>{f.remove();bar.classList.remove("bump");void bar.offsetWidth;bar.classList.add("bump")}}
document.addEventListener("click",e=>{
 const a=e.target.closest("[data-add]");if(a){const s=a.dataset.add;if(box[s]){openSheet();return}box[s]=1;save();flyFrom(a,s);return}
 const q=e.target.closest("[data-q]");if(q){const s=q.dataset.s;box[s]=Math.max(0,(box[s]||0)+Number(q.dataset.q));if(!box[s])delete box[s];save();return}
 if(e.target.closest("[data-close]"))closeSheet();
});
let lastFocus=null;
function openSheet(){lastFocus=document.activeElement;sheet.classList.add("open");sheet.querySelector(".x").focus()}
function closeSheet(){sheet.classList.remove("open");lastFocus&&lastFocus.focus&&lastFocus.focus()}
bar.addEventListener("click",openSheet);
addEventListener("keydown",e=>{if(e.key==="Escape"&&sheet.classList.contains("open"))closeSheet()});
drawGrid("All");save();

/* ---------- scroll engine: one rAF, CSS variables only ---------- */
const secs=[...document.querySelectorAll("[data-p]")];
const hdr=document.getElementById("hdr");
const subRows=[...document.querySelectorAll(".row")],subPics=[...document.querySelectorAll(".sub-pics img")],subcap=document.getElementById("subcap");
const tbox=document.querySelector(".t-box"),track=document.getElementById("track");
const meanWords=[...document.querySelectorAll(".mean .w")];
meanWords.forEach((w,i)=>w.style.setProperty("--k",(i/meanWords.length).toFixed(3)));
let vh=innerHeight,ticking=false,curSub=-1,heroP=0;
const reelDesk=matchMedia("(min-width:900px) and (hover:hover)");
function measure(){vh=innerHeight;if(reelDesk.matches){const run=document.querySelector(".reel-run");run.style.setProperty("--shift",Math.max(0,track.scrollWidth-innerWidth)+"px")}}
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v;
function tick(){ticking=false;
 for(const s of secs){const r=s.getBoundingClientRect();if(r.bottom<-50||r.top>vh+50)continue;
  let p=s.dataset.mode==="view"?cl((vh-r.top)/(vh+r.height)):cl(-r.top/Math.max(1,r.height-vh));
  s.style.setProperty("--p",p.toFixed(4));const k=s.dataset.p;
  if(k==="hero"){heroP=p;s.style.setProperty("--f",cl((p-.18)/.72).toFixed(4))}
  else if(k==="sub"){const n=subRows.length;subRows.forEach((row,i)=>row.style.setProperty("--q",cl(p*n*1.08-i).toFixed(3)));const idx=Math.min(n-1,Math.floor(cl(p*n*1.08-.15,0,n-.01)));if(idx!==curSub){curSub=idx;subPics.forEach((im,i)=>im.classList.toggle("on",i===idx));subcap.textContent=subPics[idx].dataset.cap}}
  else if(k==="tear"){tbox.style.setProperty("--q",p.toFixed(4));tbox.style.setProperty("--s",cl((p-.12)/.55).toFixed(4))}
 }
 hdr.classList.toggle("solid",scrollY>vh*1.9);
}
const req=()=>{if(!ticking){ticking=true;requestAnimationFrame(tick)}};
addEventListener("scroll",req,{passive:true});
let lastW=innerWidth;addEventListener("resize",()=>{if(innerWidth!==lastW||Math.abs(innerHeight-vh)>140){lastW=innerWidth;measure()}req()});
addEventListener("load",()=>{measure();req()});measure();tick();

/* reel buttons (phones) */
document.querySelectorAll(".reel-nav button").forEach(b=>b.addEventListener("click",()=>{const w=track.querySelector(".film").getBoundingClientRect().width+18;track.scrollBy({left:w*Number(b.dataset.dir),behavior:RM?"auto":"smooth"})}));

/* ribbon pauses off-screen; counters count once */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.target.classList.contains("ribbon"))e.target.classList.toggle("off",!e.isIntersecting);else if(e.isIntersecting&&!RM){countUp();io.unobserve(e.target)}}),{rootMargin:"0px 0px -20% 0px"});
io.observe(document.querySelector(".ribbon"));io.observe(document.getElementById("facts"));
function countUp(){document.querySelectorAll("#facts b").forEach(b=>{const to=+b.dataset.to,fr=+b.dataset.from,t0=performance.now();const st=t=>{const k=cl((t-t0)/1400),e=1-Math.pow(1-k,4);b.textContent=Math.round(fr+(to-fr)*e);if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)})}

/* ---------- flour dust: WebGL points that become the hibiscus ---------- */
const cv=document.getElementById("dust");
function dust(){
 const gl=cv.getContext("webgl",{antialias:false,alpha:true,powerPreference:"low-power",premultipliedAlpha:false});
 if(!gl){document.body.classList.add("no-gl");return}
 const small=innerWidth<700,N=small?3800:8500;
 // sample the hibiscus outline from the same paths as the logo
 const oc=document.createElement("canvas");oc.width=oc.height=220;const x=oc.getContext("2d");x.translate(10,6);x.lineWidth=5;x.lineJoin="round";x.lineCap="round";x.strokeStyle="#000";
 document.querySelectorAll("#hib path").forEach(p=>x.stroke(new Path2D(p.getAttribute("d"))));
 [[164,30,4],[170,24,3.4],[158,26,3],[172,32,2.6],[166,20,2.4]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});
 const d=x.getImageData(0,0,220,220).data,pts=[];for(let i=0;i<220*220;i++)if(d[i*4+3]>120)pts.push(i%220,(i/220)|0);
 const A=new Float32Array(N*7);
 for(let i=0;i<N;i++){const j=(Math.random()*pts.length/2|0)*2;let tx=(pts[j]-112)/92+(Math.random()-.5)*.02,ty=-(pts[j+1]-112)/92+(Math.random()-.5)*.02;const rr=tx*tx+ty*ty;
  const tz=-.32*rr+(Math.random()-.5)*.05;const th=Math.random()*6.283,ph=Math.acos(2*Math.random()-1),R=1.6+Math.random()*2.4;
  A.set([tx,ty,tz,R*Math.sin(ph)*Math.cos(th),R*Math.sin(ph)*Math.sin(th)-1.2,R*Math.cos(ph),Math.random()],i*7)}
 const vs=`attribute vec3 t;attribute vec3 s;attribute float r;uniform float uA,uS,uT,uAsp,uK,uPx,uOy;uniform vec2 uR;varying float vA;varying float vR;
 void main(){float a=clamp(uA*1.7-r*.7,0.,1.);a=a*a*(3.-2.*a);vec3 p=mix(s,t,a);
 p+=.014*vec3(sin(uT*1.3+r*40.),cos(uT*1.1+r*31.),sin(uT*.9+r*23.));
 vec3 dir=normalize(t+vec3(fract(r*13.7)-.5,fract(r*7.1)-.2,fract(r*3.3)-.5)*1.3+.001);
 p+=dir*uS*(1.2+r*3.2)+vec3(sin(r*90.+uT*.6)*.4*uS,uS*uS*(r-.15)*2.2,0.);
 float cy=cos(uR.x),sy=sin(uR.x);p.xz=mat2(cy,-sy,sy,cy)*p.xz;float cx=cos(uR.y),sx=sin(uR.y);p.yz=mat2(cx,-sx,sx,cx)*p.yz;
 float z=p.z+3.;gl_Position=vec4(p.x*uK/uAsp,p.y*uK+uOy*uK/3.*z,0.,z);
 gl_PointSize=uPx*(.55+fract(r*91.)*.9)*3./z;vA=(.35+.65*a)*(1.-uS*.75);vR=r;}`;
 const fs=`precision mediump float;varying float vA;varying float vR;void main(){float d=length(gl_PointCoord-.5);float m=smoothstep(.5,.05,d);vec3 c=mix(vec3(.984,.965,.933),vec3(.95,.8,.5),step(.8,vR));gl_FragColor=vec4(c,m*vA);}`;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){document.body.classList.add("no-gl");return}
 gl.useProgram(pr);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,A,gl.STATIC_DRAW);
 [["t",3,0],["s",3,12],["r",1,24]].forEach(([n,k,o])=>{const l=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,28,o)});
 const U=n=>gl.getUniformLocation(pr,n),uA=U("uA"),uS=U("uS"),uT=U("uT"),uAsp=U("uAsp"),uK=U("uK"),uPx=U("uPx"),uR=U("uR"),uOy=U("uOy");
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.clearColor(0,0,0,0);
 let W=0,H=0,dpr=1;const size=()=>{dpr=Math.min(devicePixelRatio||1,small?1.5:1.75);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr|0;cv.height=H*dpr|0;gl.viewport(0,0,cv.width,cv.height)};size();
 new ResizeObserver(size).observe(cv);
 let mx=0,my=0,rx=0,ry=0;addEventListener("pointermove",e=>{mx=(e.clientX/innerWidth-.5);my=(e.clientY/innerHeight-.5)},{passive:true});
 let on=true,raf=0;const t0=performance.now();
 new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on&&!raf)raf=requestAnimationFrame(frame)}).observe(cv);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&on&&!raf)raf=requestAnimationFrame(frame)});
 function frame(now){raf=0;if(!on||document.hidden)return;const t=(now-t0)/1000;
  rx+=(mx*.7+Math.sin(t*.25)*.18-rx)*.05;ry+=(my*.4-ry)*.05;
  const asp=W/H,k=asp<1?Math.min(1.1,asp*1.55):.95,oy=asp<1?.55:1.45;
  gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(uA,RM?1:Math.min(1,t/2.4));gl.uniform1f(uS,Math.min(1.2,heroP*1.9));gl.uniform1f(uT,t);gl.uniform1f(uAsp,asp);gl.uniform1f(uK,k);gl.uniform1f(uPx,(small?2.4:2.8)*dpr);gl.uniform2f(uR,rx,ry);gl.uniform1f(uOy,oy);
  gl.drawArrays(gl.POINTS,0,N);
  if(RM)return;raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame);
}
try{dust()}catch(e){document.body.classList.add("no-gl")}
}
