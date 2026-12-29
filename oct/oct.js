{
const $=id=>document.getElementById(id);
const seg=(el,items,cb,first=0)=>{el.innerHTML=items.map((t,i)=>`<button data-v="${t[0]}" aria-pressed="${i===first}">${t[1]}</button>`).join("");el.onclick=e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));cb(b.dataset.v)}};

// scan and stain
const CL=[["hf","hair follicle"],["seb","sebaceous gland"],["sweat","sweat gland"],["fat","fat"],["hfseb","follicle + gland"],["epi","epidermis"],["bcc","BCC"],["scc","SCC"],["solar","solar elastosis"]];
const showC=c=>{$("wO").src=`art/c_${c}_oct.jpg`;$("wR").src=`art/c_${c}_he.jpg`};
seg($("roi"),CL,showC);showC("hf");
const w=$("wipe");let drag=false;
const set=x=>{const r=w.getBoundingClientRect();w.style.setProperty("--x",Math.min(100,Math.max(0,(x-r.left)/r.width*100))+"%")};
w.addEventListener("pointerdown",e=>{drag=true;w.setPointerCapture(e.pointerId);set(e.clientX)});
w.addEventListener("pointermove",e=>{if(drag||e.pointerType==="mouse")set(e.clientX)});
w.addEventListener("pointerup",()=>drag=false);
w.addEventListener("keydown",e=>{const c=parseFloat(w.style.getPropertyValue("--x"))||50;if(e.key==="ArrowLeft")w.style.setProperty("--x",Math.max(0,c-5)+"%");if(e.key==="ArrowRight")w.style.setProperty("--x",Math.min(100,c+5)+"%")});

// ladder
const R=[["raw","nothing: tiling seams, bubbles and background all go in",.449],["poor mask","a deliberately rough tissue mask",.535],["good mask","a corrected tissue mask",.519],["+ stain norm","H&E stain normalization",.556],["+ OCT contrast","OCT contrast correction",.585]];
const acc=$("acc");
acc.innerHTML=R.map((r,i)=>`<div class="r" data-i="${i}"><span>rung ${i+1}</span><div class="t"><div class="f" style="width:0"></div><span class="ln" style="left:11.1%"></span><span class="ln" style="left:83.9%"></span></div><span>${r[2].toFixed(3)}</span></div>`).join("")+`<div class="r"><span></span><span style="font-size:11px">chance 0.111 · real H&amp;E 0.839</span><span></span></div>`;
const LC=[["seb","sebaceous gland"],["hf","hair follicle"],["sweat","sweat gland"],["fat","fat"],["hfseb","follicle + gland"]];let lc="seb";
const rg=$("rg"),rung=$("rung");
const drawRg=()=>{const k=+rung.value;
 rg.innerHTML=[["oct","OCT"],["real","real H&E"],["r1","rung 1"],["r2","rung 2"],["r3","rung 3"],["r4","rung 4"],["r5","rung 5"]].map(([id,lab])=>{
  const n=id[0]==="r"&&id!=="real"?+id[1]:0,cls=n?(n===k?"on":"dim"):"";
  return `<figure class="${cls}"><img src="art/l_${lc}_${id}.jpg" alt="${lab}"><figcaption>${lab}</figcaption></figure>`}).join("")};
seg($("roi2"),LC,v=>{lc=v;drawRg()});
const lad=()=>{const k=+rung.value;$("lN").textContent=R[k-1][2].toFixed(3);$("lT").textContent=`rung ${k}: ${R[k-1][0]}. adds ${R[k-1][1]}.`;
 acc.querySelectorAll(".r[data-i]").forEach(r=>{const i=+r.dataset.i;r.classList.toggle("on",i===k-1);r.querySelector(".f").style.width=(i<k?R[i][2]*100:0)+"%"});
 $("lO").src=`art/ws${k}_oct.jpg`;$("lH").src=`art/ws${k}_he.jpg`;drawRg()};
rung.oninput=lad;lad();

// reader study: one pie per model generation
const RD=[["earlier models",[6,7,2,6]],["newer models",[6,11,1,3]]];
const RC=[["BCC called BCC","#4a1d63"],["benign called benign","#c25a9c"],["benign called BCC","#ac5402"],["couldn't call","#b4b9db"]];
const pie=(lab,v)=>{const T=v.reduce((a,b)=>a+b,0);let a0=-Math.PI/2,paths="";
 v.forEach((x,i)=>{const a1=a0+x/T*2*Math.PI,l=a1-a0>Math.PI?1:0,p=(a)=>[65+58*Math.cos(a),65+58*Math.sin(a)];const[s0,s1]=p(a0),[e0,e1]=p(a1);
  paths+=`<path d="M65 65 L${s0.toFixed(2)} ${s1.toFixed(2)} A58 58 0 ${l} 1 ${e0.toFixed(2)} ${e1.toFixed(2)} Z" fill="${RC[i][1]}" stroke="var(--bg)" stroke-width="1.5"><title>${RC[i][0]}: ${Math.round(x/T*100)}%</title></path>`;a0=a1});
 return `<figure><svg viewBox="0 0 130 130" role="img" aria-label="${lab}">${paths}</svg><b style="font-size:15px;margin-top:6px">${lab}</b>${v.map((x,i)=>`<span style="display:block;text-align:left;font-size:12px"><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${RC[i][1]};margin-right:6px"></i>${RC[i][0]} ${Math.round(x/T*100)}%</span>`).join("")}</figure>`};
$("pies").innerHTML=RD.map(r=>pie(r[0],r[1])).join("");

// region map pipeline, live on a drawn tile
const PAL=["#8a5a2b","#3f8f5a","#e58fb5","#3b4f9a","#c0392b","#b4b9db","#d4b84a","#2f8f8f"];
const ST=[["1","tile"],["2","patch embeddings"],["3","guided filter"],["4","8 tissue types"],["5","area share"]];
const TX=["A 512 µm tile is resized to 448 px. Each validation ROI is cut into tiles like this one.",
"UNI2 embeds the tile as a 32 × 32 grid, one embedding per 16 µm square. Each embedding is reduced to its first 32 principal components; here the first 3 are shown as color. UNI2 separates tissue types well: same-type regions in different ROIs have cosine similarity 0.77–0.91, different types 0.05–0.15.",
"The coarse grid is upsampled to pixels with a guided filter, using the H&E itself as the guide, so region borders snap to real tissue edges.",
"Each pixel takes the nearest of 8 tissue types. The 8 types were found once by k-means on 100 real tiles and shared by every tile, real or generated, so their areas are comparable. In a real gland: sebocyte foam bounded by a basal rim and epithelium.",
"The metric is the area share of each type in the tile. Averaging it over many tiles, real vs generated, shows what the generator leaves out."];
const cv=$("rm"),N=320,G=32,P=N/G;let px=null,feat=null,up=null,lab=null;
const img=new Image();img.src="art/l_seb_real.jpg";
const pca3=X=>{const n=X.length,d=X[0].length,m=Array(d).fill(0);X.forEach(x=>x.forEach((v,j)=>m[j]+=v/n));
 const C=[...Array(d)].map(()=>Array(d).fill(0));X.forEach(x=>{for(let i=0;i<d;i++)for(let j=0;j<d;j++)C[i][j]+=(x[i]-m[i])*(x[j]-m[j])/n});
 const V=[];for(let k=0;k<3;k++){let v=Array(d).fill(0).map((_,i)=>i===k?1:.3);for(let it=0;it<60;it++){let u=C.map(r=>r.reduce((s,c,j)=>s+c*v[j],0));V.forEach(w=>{const dt=u.reduce((s,x,i)=>s+x*w[i],0);u=u.map((x,i)=>x-dt*w[i])});const nn=Math.hypot(...u)||1;v=u.map(x=>x/nn)}V.push(v)}
 return X.map(x=>V.map(v=>v.reduce((s,c,j)=>s+c*(x[j]-m[j]),0)))};
const box=(a,r)=>{const I=new Float64Array((N+1)*(N+1));for(let y=0;y<N;y++){let s=0;for(let x=0;x<N;x++){s+=a[y*N+x];I[(y+1)*(N+1)+x+1]=I[y*(N+1)+x+1]+s}}
 const o=new Float64Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const y0=Math.max(0,y-r),y1=Math.min(N,y+r+1),x0=Math.max(0,x-r),x1=Math.min(N,x+r+1);o[y*N+x]=(I[y1*(N+1)+x1]-I[y0*(N+1)+x1]-I[y1*(N+1)+x0]+I[y0*(N+1)+x0])/((y1-y0)*(x1-x0))}return o};
const guided=(I,p,r=6,eps=.004)=>{const mI=box(I,r),mp=box(p,r),Ip=I.map((v,i)=>v*p[i]),II=I.map(v=>v*v),cIp=box(Ip,r),cII=box(II,r);
 const a=new Float64Array(N*N),b=new Float64Array(N*N);for(let i=0;i<N*N;i++){const v=cII[i]-mI[i]*mI[i];a[i]=(cIp[i]-mI[i]*mp[i])/(v+eps);b[i]=mp[i]-a[i]*mI[i]}
 const ma=box(a,r),mb=box(b,r);return I.map((v,i)=>ma[i]*v+mb[i])};
const prep=()=>{const o=document.createElement("canvas");o.width=o.height=N;const g=o.getContext("2d");g.drawImage(img,0,0,N,N);px=g.getImageData(0,0,N,N).data;
 const F=[];for(let gy=0;gy<G;gy++)for(let gx=0;gx<G;gx++){const s=[0,0,0],q=[0,0,0];let n=0;for(let y=gy*P;y<gy*P+P;y++)for(let x=gx*P;x<gx*P+P;x++){const i=(y*N+x)*4;for(let c=0;c<3;c++){s[c]+=px[i+c];q[c]+=px[i+c]**2}n++}
  const mu=s.map(v=>v/n);F.push([...mu,...q.map((v,c)=>Math.sqrt(Math.max(0,v/n-mu[c]**2)))].map(v=>v/255))}
 feat=pca3(F);const mn=[0,1,2].map(k=>Math.min(...feat.map(f=>f[k]))),mx=[0,1,2].map(k=>Math.max(...feat.map(f=>f[k])));feat=feat.map(f=>f.map((v,k)=>(v-mn[k])/((mx[k]-mn[k])||1)));
 const gray=new Float64Array(N*N);for(let i=0;i<N*N;i++)gray[i]=(px[i*4]+px[i*4+1]+px[i*4+2])/765;
 up=[0,1,2].map(k=>{const p=new Float64Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)p[y*N+x]=feat[Math.floor(y/P)*G+Math.floor(x/P)][k];return guided(gray,p)});
 // k-means 8 on filtered features + pixel color
 const S=[];for(let i=0;i<N*N;i+=37)S.push([up[0][i],up[1][i],up[2][i]]);
 let C=S.filter((_,i)=>i%Math.floor(S.length/8)===0).slice(0,8);
 for(let it=0;it<15;it++){const acc=C.map(()=>[0,0,0,0]);S.forEach(s=>{let b=0,bd=9;C.forEach((c,k)=>{const d=(s[0]-c[0])**2+(s[1]-c[1])**2+(s[2]-c[2])**2;if(d<bd){bd=d;b=k}});acc[b][0]+=s[0];acc[b][1]+=s[1];acc[b][2]+=s[2];acc[b][3]++});C=C.map((c,k)=>acc[k][3]?acc[k].slice(0,3).map(v=>v/acc[k][3]):c)}
 lab=new Uint8Array(N*N);for(let i=0;i<N*N;i++){let b=0,bd=9;C.forEach((c,k)=>{const d=(up[0][i]-c[0])**2+(up[1][i]-c[1])**2+(up[2][i]-c[2])**2;if(d<bd){bd=d;b=k}});lab[i]=b}};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let step=1;
const show=()=>{if(!px)return;const W=cv.clientWidth||320,d=devicePixelRatio||1;cv.width=cv.height=N;const g=cv.getContext("2d"),im=g.createImageData(N,N),o=im.data;
 for(let i=0;i<N*N;i++){let r,gg,b;
  if(step===1){r=px[i*4];gg=px[i*4+1];b=px[i*4+2]}
  else if(step===2){const y=Math.floor(i/N),x=i%N,f=feat[Math.floor(y/P)*G+Math.floor(x/P)];[r,gg,b]=f.map(v=>v*255)}
  else if(step===3){[r,gg,b]=[0,1,2].map(k=>Math.max(0,Math.min(255,up[k][i]*255)))}
  else{[r,gg,b]=hex(PAL[lab[i]]);if(step===5){r=r*.85+px[i*4]*.15;gg=gg*.85+px[i*4+1]*.15;b=b*.85+px[i*4+2]*.15}}
  o[i*4]=r;o[i*4+1]=gg;o[i*4+2]=b;o[i*4+3]=255}
 g.putImageData(im,0,0);cv.style.imageRendering=step===2?"pixelated":"auto";
 $("sN").textContent=`step ${step}`;$("sT").textContent=TX[step-1];
 let x="";if(step>=4){const cnt=Array(8).fill(0);lab.forEach(v=>cnt[v]++);
  x=step===5?`<div class="bars">${cnt.map((c,k)=>[c,k]).sort((a,b)=>b[0]-a[0]).map(([c,k])=>`<div class="r"><span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${PAL[k]};margin-right:6px"></i>type ${k+1}</span><div class="b"><p><i style="width:${c/N/N*100*2.5}%;background:${PAL[k]}"></i><em>${(c/N/N).toFixed(2)}</em></p></div></div>`).join("")}</div>`:
  `<div class="sw8">${PAL.map((p,k)=>`<span><i style="background:${p}"></i>type ${k+1}</span>`).join("")}</div>`}
 x+=`<p class="lt" style="font-size:12px">On this page, color and texture statistics stand in for UNI2, so the types here are unnamed.</p>`;$("sX").innerHTML=x};
seg($("stp"),ST,v=>{step=+v;show()});
img.onload=()=>{prep();show()};

// region bars (preprint table)
const B=[["sebocyte foam",.29,0],["basal rim",.07,.01],["dense cells",.16,.32],["purple fraction",.67,.53]];
$("bars").innerHTML=B.map(b=>`<div class="r"><span>${b[0]}</span><div class="b"><p><i class="re" data-w="${b[1]}"></i><em>real ${b[1].toFixed(2)}</em></p><p><i class="ge" data-w="${b[2]}"></i><em>generated ${b[2].toFixed(2)}</em></p></div></div>`).join("");
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.querySelectorAll("[data-w]").forEach(d=>d.style.width=Math.max(+d.dataset.w*100,.5)+"%");io.unobserve(e.target)}}),{threshold:.3});
io.observe($("bars"));

// methods strip
const M=window.METHODS||[],F={baseline:"#6d7399",contrastive:"#2848a9",critics:"#ac5402",gland:"#396847",biological:"#a5222f",diffusion:"#6e33ce"};
const mo=["Aug","Sep","Oct","Nov"],st=$("strip");
const by={};M.forEach(m=>{(by[m.mo]=by[m.mo]||[]).push(m)});
st.innerHTML=mo.map((m,i)=>`<span class="mo" style="left:${i*25+1}%">${m.toLowerCase()} 2026</span>`).join("")+
 M.map(m=>{const g=by[m.mo],j=g.indexOf(m),col=mo.indexOf(m.mo),x=col*25+3+(j%4)*5.2,y=16+Math.floor(j/4)*30;
  return `<button data-n="${m.n}" style="left:${x}%;top:${y}px;background:${F[m.f]}" aria-label="method ${m.n}: ${m.m.replace(/"/g,"")}"></button>`}).join("");
const card=n=>{const m=M.find(x=>x.n===+n);st.querySelectorAll("button").forEach(b=>b.classList.toggle("sel",b.dataset.n==n));
 const c=$("mc");c.textContent="";const b=document.createElement("b");b.textContent=`${m.n}. ${m.m}`;const sm=document.createElement("small");sm.textContent=`  ${m.f} · ${m.mo.toLowerCase()} · ${m.who==="AK"?"arshmeet":"teammate"}`;const p=document.createElement("p");p.style.margin="6px 0 0";p.textContent=m.logic;c.append(b,sm,p)};
st.onclick=e=>{const b=e.target.closest("button");if(b)card(b.dataset.n)};
st.onmouseover=e=>{const b=e.target.closest("button");if(b)card(b.dataset.n)};
seg($("fam"),[["all","all"],...Object.keys(F).map(k=>[k,`<span class="k" style="background:${F[k]};margin:0 6px 0 0"></span>${k}`])],v=>st.querySelectorAll("button").forEach(b=>{const m=M.find(x=>x.n===+b.dataset.n);b.classList.toggle("dim",v!=="all"&&m.f!==v)}));
if(M.length)card(1);
}
