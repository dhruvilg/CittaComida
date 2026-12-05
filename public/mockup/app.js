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
chips.innerHTML=cats.map((c,i)=>`<button class="chip" type="button" aria-pressed="${i===0}" data-c="${esc(c)}">${esc(c)}<span class="count">${c==="All"?P.length:P.filter(p=>p.c===c).length}</span></button>`).join("");
const drawGrid=c=>{const L=P.filter(p=>c==="All"||p.c===c);grid.innerHTML=L.map((p,i)=>`<li class="mi" data-s="${esc(p.s)}" style="animation:pop .5s var(--ease) ${Math.min(i,10)*35}ms both"><button class="mi-h" type="button" aria-expanded="false" aria-controls="mb-${esc(p.s)}"><span class="mi-n">${esc(p.n)}</span><span class="mi-d" aria-hidden="true"></span><span class="mi-p">${esc(p.pr)}</span><span class="mi-x" aria-hidden="true">+</span></button><div class="mi-b" id="mb-${esc(p.s)}"><div><div class="mi-in"><img data-src="${src(p.i,500)}" alt="${esc(p.n)}" decoding="async"><div><p class="tl">${esc(p.t)}</p><p>${esc(p.d)}</p><div class="tags">${p.tg.map(t=>`<span>${esc(t)}</span>`).join("")}</div><button class="add" type="button" data-add="${esc(p.s)}">Add to box</button></div></div></div></div></li>`).join("");syncAdds()};
grid.addEventListener("click",e=>{const h=e.target.closest(".mi-h");if(!h)return;const li=h.parentElement,open=!li.hasAttribute("open-row");
 grid.querySelectorAll("[open-row]").forEach(x=>{if(x!==li){x.removeAttribute("open-row");x.querySelector(".mi-h").setAttribute("aria-expanded","false")}});
 if(open){const im=li.querySelector("img[data-src]");if(im){im.src=im.dataset.src;im.removeAttribute("data-src")}li.setAttribute("open-row","")}else li.removeAttribute("open-row");
 h.setAttribute("aria-expanded",open)});
/* desktop: the photo floats beside the cursor as you run down the board */
const peek=document.getElementById("peek"),pim=peek.querySelector("img");let curPeek="";
if(matchMedia("(hover:hover)").matches){
 grid.addEventListener("pointermove",e=>{const li=e.target.closest(".mi");if(!li||li.hasAttribute("open-row")){peek.classList.remove("on");return}
  const p=by[li.dataset.s];if(curPeek!==p.s){curPeek=p.s;pim.src=src(p.i,500)}
  peek.style.setProperty("--x",Math.min(innerWidth-260,e.clientX+28)+"px");peek.style.setProperty("--y",Math.max(70,Math.min(innerHeight-320,e.clientY-150))+"px");peek.style.setProperty("--rot",((e.clientX/innerWidth-.5)*8).toFixed(1)+"deg");peek.classList.add("on")},{passive:true});
 grid.addEventListener("pointerleave",()=>peek.classList.remove("on"));
}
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
function flyFrom(btn,s){if(RM)return;const card=btn.closest(".mi,.film,.t-box");const im=card&&card.querySelector("img");if(!im)return;const a=im.getBoundingClientRect(),b=bar.getBoundingClientRect();const f=document.createElement("img");f.className="fly";f.src=src(by[s].i,120);f.alt="";document.body.appendChild(f);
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
const scenes=[...document.querySelectorAll("[data-scene]")];let curEl=null;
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
 const mid=vh*.5;for(const el of scenes){const r=el.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid){if(el!==curEl){curEl=el;const bg=el.dataset.bg;document.body.style.backgroundColor=bg;const dark=bg!=="#fbf6ee"&&bg!=="#f3eadb";onScene&&onScene(el.dataset.scene,dark)}break}}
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

/* ---------- flour dust: one fixed WebGL layer behind the content.
   It forms the hibiscus, blows apart, drifts, and re-forms into each chapter's shape. ---------- */
var onScene=null;const cv=document.getElementById("dust");
function dust(){
 if(RM){document.body.classList.add("no-gl");cv.remove();return}
 const gl=cv.getContext("webgl",{antialias:false,alpha:true,powerPreference:"low-power"});
 if(!gl){document.body.classList.add("no-gl");return}
 const small=innerWidth<700,N=small?3200:7000;
 // sample a shape into points, normalised to height 1 and centred
 const sample=(draw,w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");draw(x);const d=x.getImageData(0,0,w,h).data,pts=[];let x0=w,x1=0,y0=h,y1=0;
  for(let i=0;i<w*h;i++)if(d[i*4+3]>120){const px=i%w,py=(i/w)|0;pts.push(px,py);if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py}
  const cx=(x0+x1)/2,cy=(y0+y1)/2,hh=Math.max(1,y1-y0);const o=new Float32Array(pts.length);for(let i=0;i<pts.length;i+=2){o[i]=(pts[i]-cx)/hh;o[i+1]=-(pts[i+1]-cy)/hh}return{p:o,w:(x1-x0)/hh}};
 const hib=sample(x=>{x.translate(10,6);x.lineWidth=5;x.lineJoin="round";x.lineCap="round";document.querySelectorAll("#hib path").forEach(p=>x.stroke(new Path2D(p.getAttribute("d"))));[[164,30,4],[170,24,3.4],[158,26,3],[172,32,2.6],[166,20,2.4]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()})},220,220);
 const text=(t,font)=>sample(x=>{x.font=font;x.textAlign="center";x.textBaseline="middle";x.fillText(t,300,130)},600,260);
 const shapes={hib};
 const makeText=()=>{shapes.chitta=text("चित्त",'190px "Tiro Devanagari Sanskrit","Kohinoor Devanagari","Noto Serif Devanagari",serif');shapes.n13=text("13",'230px "Instrument Serif",Georgia,serif');shapes.n26=text("26",'230px "Instrument Serif",Georgia,serif')};
 makeText();document.fonts&&document.fonts.ready.then(()=>{makeText();if(cur)setScene(cur,true)});
 const R=new Float32Array(N);for(let i=0;i<N;i++)R[i]=Math.random();
 const S=new Float32Array(N*3);for(let i=0;i<N;i++){const th=Math.random()*6.283,ph=Math.acos(2*Math.random()-1),r=1.6+Math.random()*2.4;S.set([r*Math.sin(ph)*Math.cos(th),r*Math.sin(ph)*Math.sin(th)-1.2,r*Math.cos(ph)],i*3)}
 let asp=1;
 // where each chapter's shape sits: [cx (in screen-half-heights), cy, height, alpha]
 const lay=sc=>{const wide=asp>=1;switch(sc){
  case "hib":return wide?[0,.33,.9,1]:[0,.3,.5,1];
  case "chitta":return wide?[asp*.55,-.05,.55,.75]:[0,.6,.3,.6];
  case "n13":return wide?[asp*.08,.5,1.1,.32]:[0,.62,.5,.35];
  case "n26":return wide?[asp*.55,.52,.8,.4]:[0,.66,.4,.4];
  case "hib2":return wide?[asp*.6,.15,1.1,.6]:[0,.5,.55,.5];
  default:return [0,0,0,.42]}};
 const target=sc=>{const T=new Float32Array(N*3);const [cx,cy,h]=lay(sc);
  if(sc==="amb"){for(let i=0;i<N;i++)T.set([(Math.random()*2-1)*asp*1.05,Math.random()*2.1-1.05,Math.random()-.5],i*3);return T}
  const sh=shapes[sc==="hib2"?"hib":sc]||hib,p=sh.p,n=p.length/2;
  for(let i=0;i<N;i++){const j=(Math.random()*n|0)*2,x=p[j]*h,y=p[j+1]*h,rr=(p[j]*p[j]+p[j+1]*p[j+1]);T.set([cx+x+(Math.random()-.5)*.006,cy+y+(Math.random()-.5)*.006,-.25*rr*h+(Math.random()-.5)*.04],i*3)}return T};
 const vs=`attribute vec3 a;attribute vec3 b;attribute vec3 s;attribute float r;uniform float uA,uM,uS,uT,uAsp,uPx,uAl,uDr;uniform vec2 uR;uniform vec3 uO;varying float vA;varying float vR;
 void main(){float g=clamp(uA*1.7-r*.7,0.,1.);g=g*g*(3.-2.*g);float m=clamp(uM*1.5-r*.5,0.,1.);m=m*m*(3.-2.*m);
 vec3 t=mix(a,b,m);vec3 p=mix(s,t,g);float sp=1.-uDr*.65;
 p+=(.008+uDr*.06)*vec3(sin(uT*1.3*sp+r*40.),cos(uT*1.1*sp+r*31.),sin(uT*.9*sp+r*23.));
 vec3 dir=normalize(t-uO+vec3(fract(r*13.7)-.5,fract(r*7.1)-.2,fract(r*3.3)-.5)*1.3+.001);
 p+=dir*uS*(1.+r*2.6)+vec3(sin(r*90.+uT*.6)*.35*uS,uS*uS*(r-.15)*1.8,0.);
 p-=uO;float cy=cos(uR.x),sy=sin(uR.x);p.xz=mat2(cy,-sy,sy,cy)*p.xz;float cx=cos(uR.y),sx=sin(uR.y);p.yz=mat2(cx,-sx,sx,cx)*p.yz;p+=uO;
 float w=(p.z+3.)/3.;gl_Position=vec4(p.x/uAsp,p.y,0.,w);
 gl_PointSize=uPx*(.55+fract(r*91.)*.9)/w;vA=uAl*(.35+.65*g)*(1.-min(uS,1.)*.7);vR=r;}`;
 const fs=`precision mediump float;varying float vA;varying float vR;uniform vec3 uC;void main(){float d=length(gl_PointCoord-.5);float k=smoothstep(.5,.05,d);vec3 c=mix(uC,vec3(.79,.64,.31),step(.84,vR));gl_FragColor=vec4(c,k*vA);}`;
 const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){document.body.classList.add("no-gl");return}
 gl.useProgram(pr);
 const mk=(name,data,k,dyn)=>{const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,data,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,0,0);return bf};
 let A=new Float32Array(N*3),B=new Float32Array(N*3);
 const bA=mk("a",A,3,1),bB=mk("b",B,3,1);mk("s",S,3,0);mk("r",R,1,0);
 const U=n=>gl.getUniformLocation(pr,n),u={};["uA","uM","uS","uT","uAsp","uPx","uAl","uDr","uR","uO","uC"].forEach(n=>u[n]=U(n));
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
 let W=0,H=0,dpr=1;const size=()=>{dpr=Math.min(devicePixelRatio||1,small?1.5:1.75);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr|0;cv.height=H*dpr|0;gl.viewport(0,0,cv.width,cv.height);asp=W/H};size();
 let cur=null,mStart=0,mDur=1600,O=[0,0,0],col=[.984,.965,.933],colT=col.slice(),al=1,alT=1,dr=0,drT=0;
 const ease=(v,r)=>{let m=Math.min(1,Math.max(0,v*1.5-r*.5));return m*m*(3-2*m)};
 function setScene(sc,force){if(sc===cur&&!force)return;const now=performance.now(),mv=Math.min(1,(now-mStart)/mDur);
  for(let i=0;i<N;i++){const m=ease(mv,R[i]);for(let k=0;k<3;k++){const q=i*3+k;A[q]=A[q]+(B[q]-A[q])*m}}
  B=target(sc);if(cur===null){A.set(B)}
  gl.bindBuffer(gl.ARRAY_BUFFER,bA);gl.bufferData(gl.ARRAY_BUFFER,A,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,bB);gl.bufferData(gl.ARRAY_BUFFER,B,gl.DYNAMIC_DRAW);
  const L=lay(sc);O=sc==="amb"?[0,0,0]:[L[0],L[1],0];alT=L[3];drT=sc==="amb"?1:0;mStart=cur===null?-1e9:now;cur=sc}
 onScene=(sc,dark)=>{colT=dark?[.984,.965,.933]:[.56,.11,.11];setScene(sc)};
 let rsT=0;new ResizeObserver(()=>{size();clearTimeout(rsT);rsT=setTimeout(()=>cur&&setScene(cur,true),200)}).observe(cv);
 let mx=0,my=0,rx=0,ry=0,sS=0;addEventListener("pointermove",e=>{mx=(e.clientX/innerWidth-.5);my=(e.clientY/innerHeight-.5)},{passive:true});
 let raf=0,skip=false;const t0=performance.now();
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!raf)raf=requestAnimationFrame(frame)});
 function frame(now){raf=0;if(document.hidden)return;raf=requestAnimationFrame(frame);
  if(small&&(skip=!skip))return; // phones: 30 fps is plenty for drifting flour
  const t=(now-t0)/1000;rx+=(mx*.6+Math.sin(t*.25)*.16-rx)*.05;ry+=(my*.35-ry)*.05;
  const sT=cur==="hib"?Math.min(1.2,heroP*1.9):0;sS+=(sT-sS)*.08;
  for(let k=0;k<3;k++)col[k]+=(colT[k]-col[k])*.06;al+=(alT-al)*.05;dr+=(drT-dr)*.03;
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(u.uA,Math.min(1,t/2.4));gl.uniform1f(u.uM,Math.min(1,(now-mStart)/mDur));gl.uniform1f(u.uS,sS);gl.uniform1f(u.uT,t);gl.uniform1f(u.uAsp,asp);
  gl.uniform1f(u.uPx,(small?2.3:2.6)*dpr);gl.uniform1f(u.uAl,al);gl.uniform1f(u.uDr,dr);gl.uniform2f(u.uR,rx,ry);gl.uniform3f(u.uO,O[0],O[1],O[2]);gl.uniform3f(u.uC,col[0],col[1],col[2]);
  gl.drawArrays(gl.POINTS,0,N)}
 setScene("hib");raf=requestAnimationFrame(frame);
}
try{dust()}catch(e){document.body.classList.add("no-gl")}
curEl=null;tick();
}
