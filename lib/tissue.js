// Procedural, illustrative tissue drawings (no patient data). window.Tissue.he(ctx,w,h,opt) / .ihc(ctx,w,h,opt)
(function(){
 const rng=seed=>{let s=seed%2147483647||7;return()=>(s=s*16807%2147483647)/2147483647};
 const hsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`;
 function cells(w,h,n,seed){const r=rng(seed),c=[];for(let i=0;i<n;i++)c.push({x:r()*w,y:r()*h,rx:3+r()*3,ry:2.5+r()*2.5,a:r()*3.14,v:r()});return c}
 function fibers(ctx,w,h,r,col,n){ctx.strokeStyle=col;for(let i=0;i<n;i++){const x=r()*w,y=r()*h,l=20+r()*60,a=r()*.8-.4;ctx.lineWidth=1+r()*2.2;ctx.globalAlpha=.25+r()*.35;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+l/2,y+Math.sin(a)*l/2+(r()-.5)*14,x+l,y+Math.sin(a)*l);ctx.stroke()}ctx.globalAlpha=1}
 // opt: hue shift (deg), sat (mult), density (mult), seed
 function he(ctx,w,h,o={}){const r=rng(o.seed||3),dh=o.hue||0,sm=o.sat??1,dm=o.density??1;
  ctx.fillStyle=hsl(330+dh,55*sm,88);ctx.fillRect(0,0,w,h);
  fibers(ctx,w,h,r,hsl(332+dh,60*sm,70),Math.round(w*h/700));
  const n=Math.round(w*h/260*dm);cells(w,h,n,(o.seed||3)+1).forEach(c=>{ctx.fillStyle=hsl(275+dh,45*sm,28+c.v*14,.85);ctx.beginPath();ctx.ellipse(c.x,c.y,c.rx,c.ry,c.a,0,7);ctx.fill()})}
 // opt: membrane (0..1 DAB intensity), density, seed
 function ihc(ctx,w,h,o={}){const r=rng(o.seed||5),m=o.membrane??.7,dm=o.density??1;
  ctx.fillStyle="#f3efe9";ctx.fillRect(0,0,w,h);fibers(ctx,w,h,r,"#c9c0d6",Math.round(w*h/1100));
  const n=Math.round(w*h/420*dm);cells(w,h,n,(o.seed||5)+1).forEach(c=>{const pos=c.v<.6;
   if(pos&&m>0){ctx.strokeStyle=`rgba(${120+40*(1-m)},${70+40*(1-m)},${30},${.25+.7*m})`;ctx.lineWidth=2+2*m;ctx.beginPath();ctx.ellipse(c.x,c.y,c.rx*1.6,c.ry*1.6,c.a,0,7);ctx.stroke()}
   ctx.fillStyle=hsl(225,35,38+c.v*12,.85);ctx.beginPath();ctx.ellipse(c.x,c.y,c.rx,c.ry,c.a,0,7);ctx.fill()})}
 window.Tissue={he,ihc,rng};
})();
