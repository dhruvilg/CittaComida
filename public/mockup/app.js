{
const P=window.P,C="https://cdn.shopify.com/s/files/1/0780/8968/3251/files/";
const src=(f,w)=>{const [a,b]=f.split("&");return C+a+"?width="+w+(b?"&"+b:"")};
const set=f=>[400,700,1000].map(w=>src(f,w)+" "+w+"w").join(",");
const by=Object.fromEntries(P.map(p=>[p.s,p]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* scroll-scrubbed cake cut (AI clip from the real Dark Forest photo) */
const cutV=document.getElementById("cutv"),cutMob=matchMedia("(max-width:820px)").matches;let cutGoal=0,cutCur=0,cutRaf=0,cutOk=false;
if(cutV){const b=cutMob?"/mockup/assets/cut-mob":"/mockup/assets/cut-desk";cutV.poster=(cutMob?"/mockup/assets/cut-poster-mob":"/mockup/assets/cut-poster")+".jpg";document.getElementById("cutst").src=(cutMob?"/mockup/assets/cut-end-mob":"/mockup/assets/cut-end")+".jpg";
 if(!RM){cutV.src=b+".mp4";cutV.load();cutV.addEventListener("loadedmetadata",()=>{cutOk=true;cutStep()});
  const prime=()=>{const q=cutV.play();if(q&&q.then)q.then(()=>{cutV.pause();cutStep()}).catch(()=>{});removeEventListener("touchstart",prime);removeEventListener("pointerdown",prime)};addEventListener("touchstart",prime,{passive:true});addEventListener("pointerdown",prime)}}
function cutStep(){cutRaf=0;if(!cutOk||!cutV)return;const d=cutV.duration||3.3;cutCur+=(cutGoal-cutCur)*.22;if(Math.abs(cutGoal-cutCur)<.002)cutCur=cutGoal;const t=Math.min(d-.04,cutCur*d);if(Math.abs(cutV.currentTime-t)>.02&&!cutV.seeking)cutV.currentTime=t;if(cutCur!==cutGoal)cutRaf=requestAnimationFrame(cutStep)}

const WA="https://wa.me/919004439235?text=";

/* ---------- menu ---------- */
const CR={"Everything":()=>true,
 "Chocolate":p=>/forest|chocolate|mocha|brownie|babka|tiramisu|salt|nutter|cookies-pack|truffel|cupcake|hazelnut/.test(p.s),
 "Fruity":p=>/lemon|raspberry|banana|granola/.test(p.s),
 "Savoury":p=>/garlic|pesto|quiche|vada|savoury/.test(p.s),
 "Breads":p=>p.c==="Breads & Breakfast",
 "Cookies":p=>p.c==="Cookies",
 "Pantry":p=>p.c==="Pantry"};
const chips=document.getElementById("chips"),dial=document.getElementById("dial"),drum=document.getElementById("drum"),ttph=document.getElementById("ttph"),ttxt=document.getElementById("ttxt"),tti=document.getElementById("tti"),tcap=document.getElementById("tcap");
chips.innerHTML=Object.keys(CR).map((c,i)=>`<button class="chip" type="button" aria-pressed="${i===0}" data-c="${esc(c)}">${esc(c)}<span class="count">${P.filter(CR[c]).length}</span></button>`).join("");

let phTok=0,L=P.slice(),sel=0,pos=0,goal=0,dRaf=0,dragged=false,its=[];
const ANG=17;
function R(){return Math.max(90,dial.clientHeight*.42)}
const dlth=document.getElementById("dlth"),dlhint=document.getElementById("dlhint");
const md=(a,n)=>((a%n)+n)%n;
let wrap=true;
function paint(){const r=R(),n=its.length;dial.style.setProperty("--R",r+"px");
 for(let k=0;k<n;k++){let d=k-pos;if(wrap)d=md(d+n/2,n)-n/2;const a=Math.abs(d);const el=its[k];
  if(a>5.2){el.style.visibility="hidden";continue}el.style.visibility="";
  el.style.transform=`translateZ(${-r}px) rotateX(${(-d*ANG).toFixed(2)}deg) translateZ(${r}px)`;
  el.style.opacity=Math.max(0,1-a*.2).toFixed(3)}
 if(n){const f=wrap?md(pos,n)/Math.max(1,n-1):pos/Math.max(1,n-1);dlth.style.setProperty("--th",Math.max(8,100/n)+"%");dlth.style.setProperty("--tp",Math.max(0,Math.min(1,f)).toFixed(3))}}
function dTick(){const d=goal-pos;if(Math.abs(d)<.002||RM){pos=goal;paint();dRaf=0;return}pos+=d*.16;paint();dRaf=requestAnimationFrame(dTick)}
function anim(){if(!dRaf)dRaf=requestAnimationFrame(dTick)}
function build(){wrap=L.length>=6;drum.innerHTML=L.map((p,i)=>`<button class="dl-it" type="button" role="option" data-i="${i}" aria-selected="false">${esc(p.n)}</button>`).join("");its=[...drum.children];pos=goal=0;paint();go(0)}
function go(t){const n=L.length;if(!wrap)t=Math.max(0,Math.min(n-1,t));sel=md(t,n);goal=t;anim();
 its.forEach((b,k)=>{b.classList.toggle("on",k===sel);b.setAttribute("aria-selected",k===sel)});
 const p=L[sel];const im=new Image();im.alt=p.n;im.className="rv";const tok=++phTok;im.src=src(p.i,700);
 const put=()=>{if(tok!==phTok)return;const old=[...ttph.children];ttph.appendChild(im);setTimeout(()=>{if(tok===phTok)old.forEach(o=>o.remove())},950)};
 (im.decode?im.decode():Promise.resolve()).then(put,put);
 ttxt.innerHTML=`<p class="cat">${esc(p.c)}</p><h3>${esc(p.n)}</h3><p class="tl">${esc(p.t)}</p><p class="d">${esc(p.d)}</p><div class="tags">${p.tg.map(t=>`<span>${esc(t)}</span>`).join("")}</div><div class="row2"><span class="price">${esc(p.pr)}</span><button class="add" type="button" data-add="${esc(p.s)}">Add to box</button></div>`;
 const tx=`${String(sel+1).padStart(2,"0")} / ${String(n).padStart(2,"0")}`;tti.textContent=tx;tcap.textContent=tx;syncAdds()}
const cur=()=>Math.round(goal);
let used=false;const usedIt=()=>{if(used)return;used=true;dlhint.classList.add("gone")};
if(matchMedia("(hover:none)").matches)dlhint.querySelector(".dl-ht").textContent="Swipe to browse";
chips.addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;chips.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed",x===b));L=P.filter(CR[b.dataset.c]);build()});
document.querySelectorAll("[data-step]").forEach(b=>b.addEventListener("click",()=>{usedIt();go(cur()+Number(b.dataset.step))}));
drum.addEventListener("click",e=>{const b=e.target.closest(".dl-it");if(!b||dragged)return;usedIt();const n=L.length,k=+b.dataset.i;let d=k-goal;if(wrap)d=md(d+n/2,n)-n/2;go(Math.round(goal+d))});
dial.addEventListener("keydown",e=>{if(e.key==="ArrowDown"||e.key==="ArrowRight"){usedIt();go(cur()+1);e.preventDefault()}if(e.key==="ArrowUp"||e.key==="ArrowLeft"){usedIt();go(cur()-1);e.preventDefault()}});
let wAcc=0,wT=0;
dial.addEventListener("wheel",e=>{const dir=Math.sign(e.deltaY);if((dir>0&&sel>=L.length-1)||(dir<0&&sel<=0))return;e.preventDefault();usedIt();wAcc+=e.deltaY;const now=performance.now();if(Math.abs(wAcc)>40&&now-wT>110){go(cur()+Math.sign(wAcc));wAcc=0;wT=now}},{passive:false});
let y0=0,p0=0,dragging=false,pid=null;
dial.addEventListener("pointerdown",e=>{pid=e.pointerId;y0=e.clientY;p0=pos;dragging=true;dragged=false});
addEventListener("pointermove",e=>{if(!dragging||e.pointerId!==pid)return;const dy=e.clientY-y0;if(!dragged&&Math.abs(dy)>6){dragged=true;usedIt();dial.classList.add("drag")}if(dragged){const step=R()*ANG*Math.PI/180;let v=p0-dy/step;if(!wrap)v=Math.max(-.4,Math.min(L.length-.6,v));pos=goal=v;paint()}},{passive:true});
const endDrag=()=>{if(!dragging)return;dragging=false;dial.classList.remove("drag");if(dragged){go(Math.round(pos));setTimeout(()=>dragged=false,60)}};
addEventListener("pointerup",endDrag);addEventListener("pointercancel",endDrag);
if(!RM&&"IntersectionObserver" in window){const io=new IntersectionObserver(es=>{if(!es.some(x=>x.isIntersecting))return;io.disconnect();const b0=Math.round(goal),nd=(v,t)=>setTimeout(()=>{if(used)return;goal=b0+v;anim()},t);nd(.5,500);nd(0,950);nd(.5,1900);nd(0,2350)},{threshold:.6});io.observe(dial)}
new ResizeObserver(()=>paint()).observe(dial);

/* ---------- order journey + chat ---------- */
const ordSec=document.querySelector(".order"),ordSteps=[...document.querySelectorAll(".steps li")],rtp=document.getElementById("rt"),obox=document.getElementById("obox");let ordIdx=-1;
function ordTick(p){const o=cl(p*1.06),f=o*4;for(let i=0;i<4;i++)ordSec.style.setProperty("--s"+(i+1),cl(f-i).toFixed(3));
 const idx=Math.min(3,Math.floor(f));if(idx!==ordIdx){ordIdx=idx;ordSteps.forEach((l,i)=>{l.classList.toggle("on",i===idx);l.classList.toggle("done",i<idx)})}
 const s4=cl(f-3),e=s4<.5?2*s4*s4:1-Math.pow(-2*s4+2,2)/2;const L=rtp.getTotalLength(),pt=rtp.getPointAtLength(e*L);obox.style.left=(pt.x/6)+"%";obox.style.top=(pt.y/6)+"%";ordSec.classList.toggle("arrived",s4>=.98)}
const phbody=document.getElementById("phbody"),b1t=document.getElementById("b1t");let chatRan=false;
function runChat(){if(chatRan)return;chatRan=true;const list=Object.entries(box).filter(([,q])=>q>0);
 const txt="Hi Citta Comida! I'd like to order "+(list.length?list.map(([s,q])=>`${q} × ${by[s].n}`).join(", "):"1 Dark Forest Cake and 2 Korean Garlic Buns")+".";
 const show=id=>document.getElementById(id).classList.add("show"),ty=document.getElementById("phty"),st=document.getElementById("phst");
 show("b1");if(RM){b1t.textContent=txt;document.getElementById("b1").classList.add("done");["b2","b3","b4"].forEach(show);return}
 let i=0;const step=()=>{b1t.textContent=txt.slice(0,++i);if(i<txt.length)setTimeout(step,28+Math.random()*40);else{document.getElementById("b1").classList.add("done");setTimeout(()=>{ty.classList.add("show");st.textContent="typing…"},500);setTimeout(()=>{ty.classList.remove("show");st.textContent="online";show("b2")},1900);setTimeout(()=>show("b3"),3000);setTimeout(()=>{ty.classList.add("show");st.textContent="typing…"},3500);setTimeout(()=>{ty.classList.remove("show");st.textContent="online";show("b4")},4800)}};setTimeout(step,400)}
const foot=document.querySelector("footer");
if("IntersectionObserver" in window){const io2=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;if(x.target===foot)foot.classList.add("ft-on");else runChat();io2.unobserve(x.target)}),{threshold:.35});io2.observe(document.querySelector(".phone"));io2.observe(foot)}else{runChat();foot.classList.add("ft-on")}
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
function flyFrom(btn,s){if(RM)return;const card=btn.closest(".film,.t-box,.tt,.c-copy");const im=card&&(card.querySelector("#ttph img:last-child")||card.querySelector("img"))||document.querySelector(".c-body-img");if(!im)return;const a=im.getBoundingClientRect(),b=bar.getBoundingClientRect();const f=document.createElement("img");f.className="fly";f.src=src(by[s].i,120);f.alt="";document.body.appendChild(f);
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
build();save();

/* ---------- scroll engine: one rAF, CSS variables only ---------- */
const secs=[...document.querySelectorAll("[data-p]")];
const chps=[...document.querySelectorAll(".chp")],rails=[...document.querySelectorAll(".st-rail li")],stph=[...document.querySelectorAll(".st-ph .sp")],subTicks=[...document.querySelectorAll(".sub-ticks span")],stbig=document.getElementById("stbig");let curCh=0,curSc="";
const scenes=[...document.querySelectorAll("[data-scene],[data-scenes]")];let curEl=null;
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
  if(k==="hero"){heroP=p;cutGoal=cl((p-.3)/.5);s.style.setProperty("--t",cutGoal.toFixed(4));if(!cutRaf)cutRaf=requestAnimationFrame(cutStep);s.style.setProperty("--c",cl((p-.06)/.28).toFixed(4));s.style.setProperty("--k",cl((p-.36)/.1).toFixed(4));s.style.setProperty("--w",cl((p-.47)/.17).toFixed(4));s.style.setProperty("--x",cl((p-.66)/.2).toFixed(4));s.style.setProperty("--r",(Math.min(p,.36)*200).toFixed(2))}
  else if(k==="story"){const n=chps.length,f=p*n,idx=Math.min(n-1,Math.floor(f));rails.forEach((r,i)=>{r.style.setProperty("--f",cl(f-i).toFixed(3));r.classList.toggle("on",i===idx);r.classList.toggle("done",i<idx)});if(stph[idx])stph[idx].style.setProperty("--cp",cl(f-idx).toFixed(3));if(idx!==curCh){curCh=idx;chps.forEach((c,i)=>c.classList.toggle("on",i===idx));stph.forEach((c,i)=>c.classList.toggle("on",i===idx));stbig.textContent=chps[idx].dataset.n}}
  else if(k==="sub"){const n=subRows.length,f=p*n,idx=Math.min(n-1,Math.floor(f));subRows.forEach((row,i)=>row.style.setProperty("--q",cl((f-i)*1.3).toFixed(3)));subTicks.forEach((t,i)=>t.style.setProperty("--f",cl(f-i).toFixed(3)));if(subPics[idx])subPics[idx].style.setProperty("--lq",cl(f-idx).toFixed(3));if(idx!==curSub){curSub=idx;subRows.forEach((r,i)=>r.classList.toggle("on",i===idx));subPics.forEach((im,i)=>im.classList.toggle("on",i===idx));subcap.textContent=subPics[idx].dataset.cap}}
  else if(k==="order")ordTick(p);
  else if(k==="tear"){tbox.style.setProperty("--q",p.toFixed(4));tbox.style.setProperty("--s",cl((p-.12)/.55).toFixed(4))}
 }
 hdr.classList.toggle("solid",scrollY>vh*1.9);
 const mid=vh*.5;for(const el of scenes){const r=el.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid){let sc=el.dataset.scene;if(el.dataset.scenes){const a=el.dataset.scenes.split(","),q=cl(-r.top/Math.max(1,r.height-vh));sc=a[Math.min(a.length-1,Math.floor(q*a.length))]}
  if(el!==curEl||sc!==curSc){curEl=el;curSc=sc;const bg=el.dataset.bg;document.body.style.backgroundColor=bg;const dark=bg!=="#fbf6ee"&&bg!=="#f3eadb";onScene&&onScene(sc,dark)}break}}
}
const req=()=>{if(!ticking){ticking=true;requestAnimationFrame(tick)}};
addEventListener("scroll",req,{passive:true});
let lastW=innerWidth;addEventListener("resize",()=>{if(innerWidth!==lastW||Math.abs(innerHeight-vh)>140){lastW=innerWidth;measure()}req()});
addEventListener("load",()=>{measure();req()});measure();tick();

/* reel buttons (phones) */
document.querySelectorAll(".reel-nav button").forEach(b=>b.addEventListener("click",()=>{const w=track.querySelector(".film").getBoundingClientRect().width+18;track.scrollBy({left:w*Number(b.dataset.dir),behavior:RM?"auto":"smooth"})}));

/* ribbon pauses off-screen; counters count once */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.target.classList.contains("ribbon"))e.target.classList.toggle("off",!e.isIntersecting);else if(e.isIntersecting&&!RM){countUp();io.unobserve(e.target)}}),{rootMargin:"0px 0px -20% 0px"});
io.observe(document.querySelector(".ribbon"));
function countUp(){document.querySelectorAll("#facts b").forEach(b=>{const to=+b.dataset.to,fr=+b.dataset.from,t0=performance.now();const st=t=>{const k=cl((t-t0)/1400),e=1-Math.pow(1-k,4);b.textContent=Math.round(fr+(to-fr)*e);if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)})}

/* ---------- flour dust: one fixed WebGL layer behind the content.
   It forms the hibiscus, blows apart, drifts, and re-forms into each chapter's shape. ---------- */
var onScene=null;const cv=document.getElementById("dust");
function dust(){
 if(RM){document.body.classList.add("no-gl");cv.remove();return}
 const gl=cv.getContext("webgl",{antialias:false,alpha:true,powerPreference:"low-power"});
 if(!gl){document.body.classList.add("no-gl");return}
 const small=innerWidth<700,N=small?3600:8000;
 // sample a shape into points, normalised to height 1 and centred
 const sample=(draw,w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");draw(x);const d=x.getImageData(0,0,w,h).data,pts=[];let x0=w,x1=0,y0=h,y1=0;
  for(let i=0;i<w*h;i++)if(d[i*4+3]>120){const px=i%w,py=(i/w)|0;pts.push(px,py);if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py}
  const cx=(x0+x1)/2,cy=(y0+y1)/2,hh=Math.max(1,y1-y0);const o=new Float32Array(pts.length);for(let i=0;i<pts.length;i+=2){o[i]=(pts[i]-cx)/hh;o[i+1]=-(pts[i+1]-cy)/hh}return{p:o,w:(x1-x0)/hh}};
 const hib=sample(x=>{x.translate(10,6);x.lineWidth=5;x.lineJoin="round";x.lineCap="round";document.querySelectorAll("#hib path").forEach(p=>x.stroke(new Path2D(p.getAttribute("d"))));[[164,30,4],[170,24,3.4],[158,26,3],[172,32,2.6],[166,20,2.4]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()})},220,220);
 const text=(t,font)=>sample(x=>{x.font=font;x.textAlign="center";x.textBaseline="middle";x.fillText(t,300,130)},600,260);
 const shapes={hib};
 const makeText=()=>{shapes.mind=text("mind",'italic 210px "Instrument Serif",Georgia,serif');["13","2020","2023"].forEach(t=>shapes["y"+t]=text(t,'230px "Instrument Serif",Georgia,serif'));shapes.n13=shapes.y13};
 const st=(f)=>sample(x=>{x.lineWidth=7;x.lineJoin="round";x.lineCap="round";x.strokeStyle=x.fillStyle="#000";f(x)},220,220);
 const E=(x,cx,cy,rx,ry,r)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,r||0,0,7);x.stroke()};
 shapes.wheat=st(x=>{x.beginPath();x.moveTo(110,214);x.quadraticCurveTo(104,120,112,30);x.stroke();for(let k=0;k<5;k++){const y=64+k*28;E(x,93,y,9,20,-.55);E(x,129,y-6,9,20,.55)}E(x,112,34,8,18,0);x.beginPath();x.moveTo(112,16);x.lineTo(108,4);x.moveTo(98,24);x.lineTo(88,10);x.moveTo(124,24);x.lineTo(134,10);x.stroke()});
 shapes.whisk=st(x=>{x.beginPath();x.roundRect?x.roundRect(100,140,20,74,10):x.rect(100,140,20,74);x.stroke();[14,30,46].forEach(rx=>{x.beginPath();x.moveTo(104,142);x.bezierCurveTo(110-rx*2.2,40,110+rx*2.2,40,116,142);x.stroke()})});
 shapes.cupcake=st(x=>{x.beginPath();x.moveTo(58,124);x.lineTo(162,124);x.lineTo(146,206);x.lineTo(74,206);x.closePath();x.stroke();[86,110,134].forEach(v=>{x.beginPath();x.moveTo(v,128);x.lineTo(v+(v-110)*.2,202);x.stroke()});E(x,110,112,58,16);E(x,110,88,44,15);E(x,110,66,28,12);x.beginPath();x.arc(112,44,9,0,7);x.fill();x.beginPath();x.moveTo(114,36);x.quadraticCurveTo(122,20,134,16);x.stroke()});
 shapes.cookie=st(x=>{x.beginPath();x.arc(110,110,86,.3,6.0);x.stroke();x.beginPath();x.arc(196,98,14,2.2,4.4);x.stroke();[[80,80],[132,70],[110,118],[70,140],[150,140],[118,168],[160,104]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,9,0,7);x.fill()})});
 shapes.croissant=st(x=>{x.beginPath();x.moveTo(24,150);x.quadraticCurveTo(40,60,110,56);x.quadraticCurveTo(180,60,196,150);x.quadraticCurveTo(160,120,150,150);x.quadraticCurveTo(130,110,110,150);x.quadraticCurveTo(90,110,70,150);x.quadraticCurveTo(60,120,24,150);x.stroke();[[70,150,80,72],[110,150,110,58],[150,150,140,72]].forEach(([a,b,c,d])=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()})});
 makeText();document.fonts&&document.fonts.ready.then(()=>{makeText();if(cur)setScene(cur,true)});
 const R=new Float32Array(N);for(let i=0;i<N;i++)R[i]=Math.random();
 const S=new Float32Array(N*3);for(let i=0;i<N;i++){const th=Math.random()*6.283,ph=Math.acos(2*Math.random()-1),r=1.6+Math.random()*2.4;S.set([r*Math.sin(ph)*Math.cos(th),r*Math.sin(ph)*Math.sin(th)-1.2,r*Math.cos(ph)],i*3)}
 let asp=1;
 // where each chapter's shape sits: [cx (in screen-half-heights), cy, height, alpha]
 // where each chapter's shape sits: parts of [shape, cx, cy (screen half-heights), height, share]; plus alpha
 const lay=sc=>{const w=asp>=1,a=asp;switch(sc){
  case "hib":return w?{al:1,parts:[["hib",0,.4,.66,.48],["wheat",-a*.6,.3,.62,.11],["whisk",a*.6,.36,.56,.1],["cupcake",-a*.8,-.38,.42,.1],["cookie",a*.8,-.34,.36,.1],["croissant",-a*.36,.78,.24,.05],["croissant",a*.34,-.85,.2,.06]]}
              :{al:1,parts:[["hib",0,.32,.5,.52],["wheat",-a*.72,.74,.28,.12],["whisk",a*.72,.76,.26,.12],["cupcake",-a*.74,.06,.2,.12],["cookie",a*.74,.04,.18,.12]]};
  case "chitta":return w?{al:.8,parts:[["hib",a*.56,.28,.4,.45],["mind",a*.56,-.22,.24,.55]]}:{al:.65,parts:[["hib",-a*.45,.66,.2,.45],["mind",a*.22,.64,.12,.55]]};
  case "y2020":case "y2023":case "n13":{if(!w)return {al:.42,parts:[]};const H=innerHeight,hp=Math.max(64,Math.min(150,H-640))*(sc==="n13"?1.35:1),top=H>800?226:206,cy=1-2*(top+hp*.55+8)/H;return {al:.85,parts:[[sc==="n13"?"y13":sc,-a*.5,cy,2*hp/H,1]]}}
  case "hib2":return {al:w?.6:.5,parts:[["hib",w?a*.6:0,w?.15:.5,w?1.1:.55,1]]};
  default:return {al:.42,parts:[]}}};
 const target=sc=>{const T=new Float32Array(N*3);const L=lay(sc);
  if(!L.parts.length){for(let i=0;i<N;i++)T.set([(Math.random()*2-1)*asp*1.05,Math.random()*2.1-1.05,Math.random()-.5],i*3);return T}
  let acc=0;const cum=L.parts.map(p=>acc+=p[4]);
  for(let i=0;i<N;i++){const u=Math.random()*acc;let k=0;while(cum[k]<u)k++;const [nm,cx,cy,h]=L.parts[k];const sh=shapes[nm]||hib,p=sh.p,n=p.length/2;
   const j=(Math.random()*n|0)*2,x=p[j]*h,y=p[j+1]*h,rr=(p[j]*p[j]+p[j+1]*p[j+1]);T.set([cx+x+(Math.random()-.5)*.006,cy+y+(Math.random()-.5)*.006,-.25*rr*h+(Math.random()-.5)*.04],i*3)}return T};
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
  const L=lay(sc),P0=L.parts[0];O=P0?[P0[1],P0[2],0]:[0,0,0];alT=L.al;drT=P0?0:1;mStart=cur===null?-1e9:now;cur=sc}
 onScene=(sc,dark)=>{colT=dark?[.984,.965,.933]:[.56,.11,.11];setScene(sc)};
 let rsT=0;new ResizeObserver(()=>{size();clearTimeout(rsT);rsT=setTimeout(()=>cur&&setScene(cur,true),200)}).observe(cv);
 let mx=0,my=0,rx=0,ry=0,sS=0;addEventListener("pointermove",e=>{mx=(e.clientX/innerWidth-.5);my=(e.clientY/innerHeight-.5)},{passive:true});
 let raf=0,skip=false;const t0=performance.now();
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!raf)raf=requestAnimationFrame(frame)});
 function frame(now){raf=0;if(document.hidden)return;raf=requestAnimationFrame(frame);
  if(small&&(skip=!skip))return; // phones: 30 fps is plenty for drifting flour
  const t=(now-t0)/1000;rx+=(mx*.6+Math.sin(t*.25)*.16-rx)*.05;ry+=(my*.35-ry)*.05;
  const sT=cur==="hib"?Math.min(1.2,heroP*8):0;sS+=(sT-sS)*.08;
  for(let k=0;k<3;k++)col[k]+=(colT[k]-col[k])*.06;al+=(alT-al)*.05;dr+=(drT-dr)*.03;
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(u.uA,Math.min(1,t/2.4));gl.uniform1f(u.uM,Math.min(1,(now-mStart)/mDur));gl.uniform1f(u.uS,sS);gl.uniform1f(u.uT,t);gl.uniform1f(u.uAsp,asp);
  gl.uniform1f(u.uPx,(small?2.3:2.6)*dpr);gl.uniform1f(u.uAl,al);gl.uniform1f(u.uDr,dr);gl.uniform2f(u.uR,rx,ry);gl.uniform3f(u.uO,O[0],O[1],O[2]);gl.uniform3f(u.uC,col[0],col[1],col[2]);
  gl.drawArrays(gl.POINTS,0,N)}
 setScene("hib");raf=requestAnimationFrame(frame);
}
try{dust()}catch(e){document.body.classList.add("no-gl")}
curEl=null;curSc="";tick();
}
