/* Real-time satin: the actual photographic texture stretches under a finger,
   then feeds out into a continuous, constrained ribbon with soft twist and inertia. */
(() => {
 const gate=document.getElementById('invitationGate'),wrap=gate.querySelector('.ribbon-wrap'),button=document.getElementById('unlockInvitation'),bow=document.getElementById('ribbonBow'),canvas=document.getElementById('ribbonCloth');
 const ctx=canvas.getContext('2d');if(!ctx){button.addEventListener('click',()=>gate.dispatchEvent(new Event('ribbon-open')));return}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const texture=new Image();texture.src='ribbon-bow.webp';
 let state='idle',pointerId=null,origin=null,target=null,smooth=null,chain=[],anchor=null,geometry=null,started=0,releaseAt=0,releaseRest=0,releasePoint=null,releaseDir={x:1,y:.4},raf=0,opened=false,last=0,scale=1;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,len=(x,y)=>Math.hypot(x,y);
 const ease=t=>t*t*(3-2*t);
 function bounds(){
  const g=gate.getBoundingClientRect(),r=bow.getBoundingClientRect(),l=wrap.querySelector('.ribbon-band-left').getBoundingClientRect(),rr=wrap.querySelector('.ribbon-band-right').getBoundingClientRect();
  const size=Math.min(r.width,r.height);
  return {left:r.left-g.left+(r.width-size)/2,top:r.top-g.top+(r.height-size)/2,size,cx:r.left-g.left+r.width/2,cy:r.top-g.top+r.height*.34,bandLeft:l.left-g.left,bandRight:rr.right-g.left,bandY:l.top-g.top+l.height/2,bandW:l.height,w:g.width,h:g.height};
 }
 function sizeCanvas(){const g=gate.getBoundingClientRect();scale=Math.min(devicePixelRatio||1,1.8);canvas.width=Math.round(g.width*scale);canvas.height=Math.round(g.height*scale);ctx.setTransform(scale,0,0,scale,0,0)}
 function pt(e){const g=gate.getBoundingClientRect();return{x:e.clientX-g.left,y:e.clientY-g.top}}
 function onRibbon(p,g){return (p.x>=g.bandLeft-8&&p.x<=g.bandRight+8&&Math.abs(p.y-g.bandY)<g.bandW/2+10)||(p.x>=g.left-8&&p.x<=g.left+g.size+8&&p.y>=g.top-8&&p.y<=g.top+g.size+8)}
 function prepare(p){
  geometry=bounds();origin={...p};target={...p};smooth={...p};started=performance.now();opened=false;last=started;sizeCanvas();
  const fromLeft=p.x>=geometry.cx;
  anchor={x:fromLeft?geometry.bandLeft:geometry.bandRight,y:geometry.bandY};
  chain=[];
  const n=29;for(let i=0;i<n;i++){const t=i/(n-1),x=mix(anchor.x,p.x,t),y=mix(anchor.y,p.y,t)+Math.sin(Math.PI*t)*Math.min(30,geometry.bandW*.6);chain.push({x,y,px:x,py:y})}
  gate.classList.add('cloth-active');state='drag';raf=requestAnimationFrame(frame);
 }
 function emitOpen(){if(opened)return;opened=true;gate.dispatchEvent(new Event('ribbon-open'))}
 function startRelease(dx,dy){
  if(state==='release'||state==='done')return;
  if(reduced.matches){state='done';emitOpen();return}
  if(state==='idle'){const g=bounds();prepare({x:g.cx,y:g.cy});}
  const mag=len(dx,dy);releaseDir=mag>9?{x:dx/mag,y:dy/mag}:{x:.8,y:.6};
  releaseAt=performance.now();releasePoint={...target};releaseRest=Math.max(geometry.bandW*.26,len(target.x-anchor.x,target.y-anchor.y)/(chain.length-1)*1.12);state='release';button.setAttribute('aria-label','Opening the invitation');gate.classList.add('cloth-releasing');
 }
 function mouseDown(e){if(!e.isPrimary||e.button!==0||state!=='idle')return;const p=pt(e),g=bounds();if(!onRibbon(p,g))return;
  if(reduced.matches){emitOpen();return}
  e.preventDefault();pointerId=e.pointerId;wrap.setPointerCapture?.(pointerId);prepare(p);
 }
 function mouseMove(e){if(state!=='drag'||e.pointerId!==pointerId)return;target=pt(e)}
 function mouseUp(e){if(state!=='drag'||e.pointerId!==pointerId)return;target=pt(e);pointerId=null;startRelease(target.x-origin.x,target.y-origin.y)}
 function mouseCancel(e){if(state!=='drag'||e.pointerId!==pointerId)return;pointerId=null;startRelease(target.x-origin.x,target.y-origin.y)}
 wrap.addEventListener('pointerdown',mouseDown,{passive:false});wrap.addEventListener('pointermove',mouseMove,{passive:true});wrap.addEventListener('pointerup',mouseUp);wrap.addEventListener('pointercancel',mouseCancel);
 button.addEventListener('click',()=>{if(state==='idle')startRelease(0,0)});
 // Affine textured triangles deform the actual silk pixels rather than moving a cutout.
 function tri(im,s0,s1,s2,d0,d1,d2){
  const den=s0.x*(s1.y-s2.y)+s1.x*(s2.y-s0.y)+s2.x*(s0.y-s1.y);if(Math.abs(den)<.00001)return;
  const a=(d0.x*(s1.y-s2.y)+d1.x*(s2.y-s0.y)+d2.x*(s0.y-s1.y))/den,
  c=(d0.x*(s2.x-s1.x)+d1.x*(s0.x-s2.x)+d2.x*(s1.x-s0.x))/den,
  e=(d0.x*(s1.x*s2.y-s2.x*s1.y)+d1.x*(s2.x*s0.y-s0.x*s2.y)+d2.x*(s0.x*s1.y-s1.x*s0.y))/den,
  b=(d0.y*(s1.y-s2.y)+d1.y*(s2.y-s0.y)+d2.y*(s0.y-s1.y))/den,
  d=(d0.y*(s2.x-s1.x)+d1.y*(s0.x-s2.x)+d2.y*(s1.x-s0.x))/den,
  f=(d0.y*(s1.x*s2.y-s2.x*s1.y)+d1.y*(s2.x*s0.y-s0.x*s2.y)+d2.y*(s0.x*s1.y-s1.x*s0.y))/den;
  ctx.save();ctx.beginPath();ctx.moveTo(d0.x,d0.y);ctx.lineTo(d1.x,d1.y);ctx.lineTo(d2.x,d2.y);ctx.closePath();ctx.clip();ctx.transform(a,b,c,d,e,f);ctx.drawImage(im,0,0);ctx.restore();
 }
 function drawPhoto(alpha,dx,dy,time){
  if(alpha<.015||!texture.complete||!texture.naturalWidth)return;
  const g=geometry,n=8,w=texture.naturalWidth,h=texture.naturalHeight,rad=g.size*.45;
  ctx.save();ctx.globalAlpha=alpha;
  // Wrapped band is also stretched from the grab point, following the same displacement.
  for(let j=0;j<2;j++){
   const a=j?g.cx:g.bandLeft,b=j?g.bandRight:g.cx;
   const edge=j?b:a,other=j?a:b;
   const pts=[{x:edge,y:g.bandY},{x:mix(edge,other,.34),y:g.bandY},{x:mix(edge,other,.72),y:g.bandY},{x:other,y:g.bandY}].map(q=>{
    const weight=Math.exp(-((q.x-origin.x)**2+(q.y-origin.y)**2)/(rad*rad*1.45));return{x:q.x+dx*weight*.72,y:q.y+dy*weight*.72};
   });silk(pts,g.bandW,0,time,1);
  }
  const verts=[];
  for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){
   const u=x/n,v=y/n,px=g.left+u*g.size,py=g.top+v*g.size,dist=(px-origin.x)**2+(py-origin.y)**2;
   const weight=Math.exp(-dist/(rad*rad)),ripple=Math.sin((u*5+v*3)-time*.009)*Math.min(5,len(dx,dy)*.065)*weight;
   verts.push({s:{x:u*w,y:v*h},d:{x:px+dx*weight+ripple,y:py+dy*weight+ripple*.52}});
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=y*(n+1)+x,A=verts[i],B=verts[i+1],C=verts[i+n+1],D=verts[i+n+2];
   tri(texture,A.s,B.s,C.s,A.d,B.d,C.d);tri(texture,B.s,D.s,C.s,B.d,D.d,C.d);
  }
  ctx.restore();
 }
 function smoothPath(points){
  if(points.length<3)return points;const out=[];
  for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];
   for(let k=0;k<3;k++){const t=k/3,t2=t*t,t3=t2*t;
    out.push({x:.5*((2*b.x)+(-a.x+c.x)*t+(2*a.x-5*b.x+4*c.x-d.x)*t2+(-a.x+3*b.x-3*c.x+d.x)*t3),y:.5*((2*b.y)+(-a.y+c.y)*t+(2*a.y-5*b.y+4*c.y-d.y)*t2+(-a.y+3*b.y-3*c.y+d.y)*t3)});
   }
  }out.push(points.at(-1));return out;
 }
 function silk(raw,width,twist,time,alpha){
  let softened=raw.map(p=>({x:p.x,y:p.y}));
  if(twist>0)for(let r=0;r<3;r++)softened=softened.map((p,i)=>i===0||i===softened.length-1?p:{x:softened[i-1].x*.25+p.x*.5+softened[i+1].x*.25,y:softened[i-1].y*.25+p.y*.5+softened[i+1].y*.25});
  const points=smoothPath(softened);if(points.length<2)return;ctx.save();ctx.globalAlpha*=alpha;
  const sides=points.map((p,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,l=len(dx,dy)||1,nx=-dy/l,ny=dx/l;
   const phase=i*.12-time*.0035,fold=twist*Math.sin(phase),half=width*.5*(1-.48*Math.abs(fold));
   const skew=twist*Math.sin(phase*.76)*width*.11;
   return {p,L:{x:p.x+nx*half+dx/l*skew,y:p.y+ny*half+dy/l*skew},R:{x:p.x-nx*half-dx/l*skew,y:p.y-ny*half-dy/l*skew},fold};
  });
  // Soft shadow beneath the whole fabric, then cross-wise satin highlights and folds.
  ctx.beginPath();ctx.moveTo(sides[0].L.x,sides[0].L.y);for(const s of sides)ctx.lineTo(s.L.x,s.L.y);for(let i=sides.length-1;i>=0;i--)ctx.lineTo(sides[i].R.x,sides[i].R.y);ctx.closePath();ctx.shadowColor='#6c304831';ctx.shadowOffsetY=5;ctx.shadowBlur=9;ctx.fillStyle='#b87d88';ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  // Paint continuous longitudinal silk bands rather than tiled segments.
  // A travelling twist displaces the specular stripe but never breaks the material.
  const stops=[[0,[145,81,101]],[.05,[197,132,147]],[.18,[232,173,185]],[.27,[247,203,209]],[.43,[207,146,161]],[.62,[166,104,126]],[.79,[205,142,159]],[.94,[224,169,179]],[1,[143,82,101]]];
  function tone(u){let i=0;while(i<stops.length-2&&u>stops[i+1][0])i++;const a=stops[i],b=stops[i+1],v=clamp((u-a[0])/(b[0]-a[0]),0,1);return 'rgb('+a[1].map((x,j)=>Math.round(mix(x,b[1][j],v))).join(',')+')'}
  function across(s,u){const v=clamp(u+Math.sin(Math.PI*u)*s.fold*.16,0,1);return{x:mix(s.L.x,s.R.x,v),y:mix(s.L.y,s.R.y,v)}}
  const strips=34;
  for(let j=0;j<strips;j++){const u=j/strips,v=Math.min(1,(j+1.26)/strips);let q=across(sides[0],u);
   ctx.beginPath();ctx.moveTo(q.x,q.y);for(const s of sides){q=across(s,u);ctx.lineTo(q.x,q.y)}for(let k=sides.length-1;k>=0;k--){q=across(sides[k],v);ctx.lineTo(q.x,q.y)}ctx.closePath();ctx.fillStyle=tone((j+.5)/strips);ctx.fill();
  }
  ctx.restore();
 }
 function physics(dt,time,progress){
  const n=chain.length,freeAnchor=state==='release'&&progress>.18;
  const distance=len(smooth.x-anchor.x,smooth.y-anchor.y);
  const rest=state==='release'?releaseRest:Math.max(6,distance/(n-1)*1.045,geometry.bandW*.19);
  for(let i=0;i<n;i++){let p=chain[i],vx=(p.x-p.px)*.94,vy=(p.y-p.py)*.94;p.px=p.x;p.py=p.y;const drift=freeAnchor?Math.min(4.5,progress*5)*dt:0;p.x+=vx+Math.sin(time*.003+i*.24)*.12*dt+releaseDir.x*drift;p.y+=vy+.21*dt+releaseDir.y*drift}
  function pin(){if(!freeAnchor){chain[0].x=anchor.x;chain[0].y=anchor.y}chain[n-1].x=smooth.x;chain[n-1].y=smooth.y}
  for(let k=0;k<10;k++){pin();for(let i=0;i<n-1;i++){const a=chain[i],b=chain[i+1],dx=b.x-a.x,dy=b.y-a.y,d=len(dx,dy)||.01,delta=(d-rest)/d*.5;const af=i===0&&!freeAnchor?0:1,bf=i===n-2?0:1;
    a.x+=dx*delta*af;a.y+=dy*delta*af;b.x-=dx*delta*bf;b.y-=dy*delta*bf;
  }}pin();
 }
 function frame(time){
  if(state==='done'||state==='idle')return;const dt=clamp((time-last)/16.67,.3,1.7);last=time;
  let progress=0;
  if(state==='release'){
   progress=clamp((time-releaseAt)/950,0,1);
   const travel=(Math.max(geometry.w,geometry.h)*1.20+180)*ease(progress);
   target={x:releasePoint.x+releaseDir.x*travel,y:releasePoint.y+releaseDir.y*travel};
  }
  const follow=state==='drag'?.43:.23;smooth.x=mix(smooth.x,target.x,follow);smooth.y=mix(smooth.y,target.y,follow);
  const dx=smooth.x-origin.x,dy=smooth.y-origin.y,drag=len(dx,dy),blend=state==='release'?Math.max(ease(clamp((drag-24)/125,0,1)),ease(clamp(progress*3,0,1))):ease(clamp((drag-27)/155,0,1));
  ctx.clearRect(0,0,geometry.w,geometry.h);
  drawPhoto(1-blend,dx,dy,time);
  physics(dt,time,progress);
  if(blend>.01)silk(chain,geometry.bandW*.96,.68,time,blend);
  // Keep the camera on the ribbon until it travels out, then reveal the invitation.
  if(state==='release'&&progress>.73)emitOpen();
  if(state==='release'&&progress>=1){state='done';ctx.clearRect(0,0,geometry.w,geometry.h);emitOpen();return}
  raf=requestAnimationFrame(frame);
 }
 window.addEventListener('resize',()=>{if(state==='drag')startRelease(target.x-origin.x,target.y-origin.y)});
})();
