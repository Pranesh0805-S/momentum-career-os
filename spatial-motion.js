/* Momentum — cursor-reactive spatial shader + kinetic interface */
(()=>{'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const canvas=document.getElementById('cursorShaderCanvas');
 if(canvas){
  const ctx=canvas.getContext('2d',{alpha:true});let w=0,h=0,dpr=1,raf=0,last=0;
  const pointer={x:.52,y:.42,tx:.52,ty:.42};
  const blobs=[
   {x:.22,y:.25,r:.42,c:[30,58,138],a:.30,s:.00013,p:.2},
   {x:.75,y:.30,r:.34,c:[2,132,199],a:.24,s:.00017,p:2.1},
   {x:.60,y:.82,r:.43,c:[51,65,85],a:.30,s:.00011,p:4.1},
   {x:.12,y:.78,r:.28,c:[14,116,144],a:.16,s:.00015,p:5.2}
  ];
  function resize(){dpr=Math.min(devicePixelRatio||1,1.7);w=innerWidth;h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0)}
  addEventListener('pointermove',e=>{pointer.tx=e.clientX/w;pointer.ty=e.clientY/h},{passive:true});addEventListener('resize',resize,{passive:true});resize();
  function frame(t){
   if(document.hidden){raf=0;return}
   if(!reduce&&t-last<16){raf=requestAnimationFrame(frame);return}last=t;
   pointer.x+=(pointer.tx-pointer.x)*.055;pointer.y+=(pointer.ty-pointer.y)*.055;
   ctx.clearRect(0,0,w,h);ctx.fillStyle='#07080b';ctx.fillRect(0,0,w,h);
   blobs.forEach((b,i)=>{
    const drift=Math.sin(t*b.s+b.p),bx=(b.x+(pointer.x-.5)*(.12+i*.035)+drift*.025)*w,by=(b.y+(pointer.y-.5)*(.1+i*.025)+Math.cos(t*b.s+b.p)*.022)*h;
    const g=ctx.createRadialGradient(bx,by,0,bx,by,Math.max(w,h)*b.r);
    g.addColorStop(0,'rgba('+b.c.join(',')+','+b.a+')');g.addColorStop(.48,'rgba('+b.c.join(',')+','+(b.a*.36)+')');g.addColorStop(1,'rgba('+b.c.join(',')+',0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   });
   const px=pointer.x*w,py=pointer.y*h,cg=ctx.createRadialGradient(px,py,0,px,py,Math.max(w,h)*.34);
   cg.addColorStop(0,'rgba(56,189,248,.13)');cg.addColorStop(.42,'rgba(30,64,175,.055)');cg.addColorStop(1,'rgba(7,8,11,0)');ctx.fillStyle=cg;ctx.fillRect(0,0,w,h);
   raf=requestAnimationFrame(frame);
  }
  if(!reduce)raf=requestAnimationFrame(frame);else frame(0);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else if(!reduce&&!raf)raf=requestAnimationFrame(frame)});
 }
 const spring='cubic-bezier(.18,1.3,.32,1)';
 document.querySelectorAll('.stat-card,.panel,.learning-card,.project-card,.roadmap-card,.job-stat,.target-roles,.command-hero,.planner-summary,.dsa-overview,.project-callout').forEach(el=>el.classList.add('liquid-glass-card'));
 document.addEventListener('pointermove',e=>{const card=e.target.closest('.liquid-glass-card');if(!card)return;const r=card.getBoundingClientRect();card.style.setProperty('--mx',(e.clientX-r.left)+'px');card.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
 document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&!reduce)b.animate([{transform:'scale(1)'},{transform:'scale(.97)'},{transform:'scale(1)'}],{duration:300,easing:spring})},{passive:true});
 function timeKey(s){const m=String(s||'').match(/(\d{1,2}):(\d{2})/);return m?Number(m[1])*60+Number(m[2]):9999}
 function markNextTask(){
  const rows=[...document.querySelectorAll('#todayTasks .task-row')];rows.sort((a,b)=>timeKey(a.querySelector('.task-time')?.textContent)-timeKey(b.querySelector('.task-time')?.textContent));rows.forEach(r=>r.classList.remove('is-next'));
  const now=new Date(),n=now.getHours()*60+now.getMinutes(),pending=rows.filter(r=>!r.querySelector('[data-task]')?.checked);
  (pending.find(r=>timeKey(r.querySelector('.task-time')?.textContent)>=n)||pending[0])?.classList.add('is-next');
 }
 const taskRoot=document.getElementById('todayTasks');
 if(taskRoot){new MutationObserver(markNextTask).observe(taskRoot,{childList:true,subtree:true});document.addEventListener('change',e=>{if(e.target.matches('[data-task]')){const row=e.target.closest('.task-row');if(row&&!reduce){row.animate([{transform:'translateX(0)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:360,easing:spring});const name=row.querySelector('.task-name');if(name)name.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:330,easing:spring})}markNextTask()}});markNextTask()}
 const progress=document.getElementById('programmeProgress'),start=Date.parse('2026-12-11T00:00:00'),end=Date.parse('2027-02-05T00:00:00');
 if(progress){const pct=Math.max(0,Math.min(100,(Date.now()-start)/(end-start)*100));progress.style.width=pct+'%'}
 const oldView=window.view;
 if(typeof oldView==='function')window.view=function(name){oldView(name);const active=document.querySelector('.view.active');if(active&&!reduce){active.animate([{opacity:0,filter:'blur(6px)',transform:'translateY(10px)'},{opacity:1,filter:'blur(0)',transform:'translateY(0)'}],{duration:420,easing:spring});active.querySelectorAll('.panel,.stat-card,.learning-card,.project-card,.roadmap-card,.job-stat').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:350,delay:i*35,easing:spring,fill:'both'}))}};
})();
