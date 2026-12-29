{
const $=id=>document.getElementById(id);
const seg=(el,cb)=>{el.onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));cb(b.dataset.v)}};
// synthetic core
let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;
const T=[["tumor B cell","#6e33ce"],["T cell","#2848a9"],["macrophage","#ac5402"],["stroma","#6d7399"]];
$("leg").innerHTML=T.map(t=>`<span class="k" style="background:${t[1]}"></span>${t[0]}`).join(" ");
const N=320,cells=[],seeds=[...Array(6)].map(()=>({x:.2+r()*.6,y:.2+r()*.6}));
while(cells.length<N){const x=r(),y=r();if((x-.5)**2+(y-.5)**2>.21)continue;
 const d=Math.min(...seeds.map(q=>Math.hypot(q.x-x,q.y-y)));const u=r();
 const t=d<.12?(u<.75?0:u<.9?1:2):u<.3?1:u<.5?2:u<.85?3:0;cells.push({x,y,t,sx:x,sy:y})}
const shuffled=cells.map(c=>c).sort(()=>r()-.5);
cells.forEach((c,i)=>{c.xx=shuffled[i].sx;c.xy=shuffled[i].sy});
const edges=[];cells.forEach((a,i)=>{cells.map((b,j)=>[j,Math.hypot(a.sx-b.sx,a.sy-b.sy)]).sort((p,q)=>p[1]-q[1]).slice(1,5).forEach(([j])=>{if(i<j)edges.push([i,j])})});
const nb=cells.map(()=>[]);edges.forEach(([a,b])=>{nb[a].push(b);nb[b].push(a)});
cells.forEach(c=>c.m=r()<.15);
let mode="s",mask=false,src=-1,t0=0,raf=0,pos=0;
const cv=$("g"),cx=cv.getContext("2d");
const hopsFrom=i=>{const h=Array(N).fill(9);h[i]=0;let f=[i];for(let k=1;k<=3;k++){const n=[];f.forEach(a=>nb[a].forEach(b=>{if(h[b]>k){h[b]=k;n.push(b)}}));f=n}return h};
let H=Array(N).fill(9);
const draw=now=>{const W=cv.clientWidth,d=devicePixelRatio||1;cv.width=W*d;cv.height=W*d;cx.setTransform(d,0,0,d,0,0);
 const tgt=mode==="x"?1:0;pos+=(tgt-pos)*.12;if(Math.abs(tgt-pos)<.002)pos=tgt;
 const X=c=>(c.sx+(c.xx-c.sx)*pos)*W,Y=c=>(c.sy+(c.xy-c.sy)*pos)*W;
 const el=src<0?0:Math.min(3.99,(now-t0)/700);
 const ink=getComputedStyle(document.body).color;
 cx.lineWidth=1;edges.forEach(([a,b])=>{const A=cells[a],B=cells[b];const on=src>=0&&Math.max(H[a],H[b])<=el&&Math.min(H[a],H[b])<el;
  cx.strokeStyle=on?"#2848a9":ink;cx.globalAlpha=on?.8:.12*(1-pos)+.02;cx.beginPath();cx.moveTo(X(A),Y(A));cx.lineTo(X(B),Y(B));cx.stroke()});
 cx.globalAlpha=1;
 cells.forEach((c,i)=>{const lit=src>=0&&H[i]<=el;const rad=lit?4.6:3.4;cx.beginPath();cx.arc(X(c),Y(c),rad,0,7);
  if(mask&&c.m){cx.strokeStyle=T[c.t][1];cx.lineWidth=1.5;cx.stroke()}else{cx.fillStyle=T[c.t][1];cx.globalAlpha=src>=0&&!lit?.35:1;cx.fill();cx.globalAlpha=1}
  if(i===src){cx.strokeStyle=ink;cx.lineWidth=2;cx.beginPath();cx.arc(X(c),Y(c),8,0,7);cx.stroke()}});
 if(src>=0){const k=Math.floor(el);$("hop").textContent=k<1?"round 0":`round ${Math.min(k,3)}`;$("hop").title=""}
 raf=(pos!==tgt||(src>=0&&el<3.99))?requestAnimationFrame(draw):0};
const kick=()=>{if(!raf)raf=requestAnimationFrame(draw)};
cv.onclick=e=>{const b=cv.getBoundingClientRect(),W=b.width,x=(e.clientX-b.left)/W,y=(e.clientY-b.top)/W;let best=-1,bd=1;
 cells.forEach((c,i)=>{const cxp=c.sx+(c.xx-c.sx)*pos,cyp=c.sy+(c.xy-c.sy)*pos,dd=Math.hypot(cxp-x,cyp-y);if(dd<bd){bd=dd;best=i}});
 if(bd<.05){src=best;H=hopsFrom(best);t0=performance.now();
  const n=H.filter(h=>h<=3).length;$("hopT").textContent=`A ${T[cells[best].t][0]}. After three rounds its embedding draws on ${n} cells`+(mode==="x"?", but in a scrambled core those neighbours are arbitrary.":", all from its physical neighbourhood.");kick()}};
seg($("lay"),v=>{mode=v;kick()});seg($("msk"),v=>{mask=v==="1";$("hopT").textContent=mask?"Pretraining hides 15% of cells' gene features (hollow) and asks the network to rebuild them from neighbours. It helped the pathway models a little and the flat model not at all.":$("hopT").textContent;kick()});
new ResizeObserver(()=>kick()).observe(cv);

// models
const M=[["flat GNN · 6K genes · one phase","flat",[.813,.802,.87,.906,.63],.804,.095],
["flat GNN · 1,935 genes · one phase","flat",[.8,.719,.75,.844,.708],.764,.051],
["flat GNN · 6K genes · two phases","flat2",[.64,.682,.75,.833,.662],.714,.07],
["flat GNN · 2,776 genes · two phases","flat2",[.813,.635,.4,.802,.636],.705,.086],
["pathway GNN · 6 GO modules","go",[.733,.562,.67,.917,.565],.69,.131],
["flat GNN · 1,935 genes · two phases","flat2",[.587,.594,.64,.823,.636],.656,.086],
["pathway GNN · 6 random modules","rand",[.56,.531,.7,.917,.558],.653,.144],
["pathway GNN · 72 GO modules","go",[.64,.474,.68,.823,.643],.652,.125],
["pathway GNN · 72 random modules","rand",[.6,.552,.69,.875,.532],.65,.125],
["non-spatial logistic regression","ns",[],.531,.1],
["non-spatial MLP","ns",[],.519,.144],
["majority class","ns",[],.5,0]];
const C={flat:"#2848a9",flat2:"#287980",go:"#396847",rand:"#ac5402",ns:"#6d7399"};
const lo=.35,hi=1,X=v=>(v-lo)/(hi-lo)*100;
$("sc").innerHTML=[.4,.5,.6,.7,.8,.9,1].map(v=>`<span style="left:${X(v)}%">${v.toFixed(1)}</span>`).join("");
$("mods").innerHTML=M.map(m=>`<div class="r" data-g="${m[1]}" style="--c:${C[m[1]]}"><span>${m[0]}</span><div class="t"><span class="ax"></span><span class="sd" style="left:${X(m[3]-m[4])}%;width:${X(m[3]+m[4])-X(m[3]-m[4])}%"></span>${m[2].map(f=>`<span class="fd" style="left:${X(f)}%"></span>`).join("")}<span class="mn" style="left:${X(m[3])}%"></span></div><span>${m[3].toFixed(3)}${m[4]?" ± "+m[4].toFixed(2):""}</span></div>`).join("");
seg($("fv"),v=>$("mods").classList.toggle("folds",v==="1"));
seg($("hl"),v=>$("mods").querySelectorAll(".r").forEach(r=>{const g=r.dataset.g;r.classList.toggle("dim",v==="go"?!(g==="go"||g==="rand"):v==="ph"?!(g==="flat"||g==="flat2"):false)}));
}
