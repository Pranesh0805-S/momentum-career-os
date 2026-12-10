/* Momentum spatial layer: WebGL aurora field, shared glass interactions and route choreography. */
(()=>{'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,canvas=document.getElementById('cursorShaderCanvas');
 if(canvas){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
  if(gl){
   const vertex='attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}';
   const fragment='precision highp float;uniform vec2 resolution;uniform vec2 pointer;uniform float clock;'+
   'float blob(vec2 uv,vec2 pos,float radius){float d=length(uv-pos);return exp(-(d*d)/(radius*radius));}'+
   'void main(){vec2 uv=gl_FragCoord.xy/resolution;vec2 cur=vec2(pointer.x,1.0-pointer.y);'+
   'vec3 col=vec3(0.027,0.031,0.043);'+
   'float a=blob(uv,vec2(.18,.72)+vec2(sin(clock*.13)*.025,cos(clock*.11)*.02)+ (cur-.5)*.10,.38);'+
   'float b=blob(uv,vec2(.78,.72)+vec2(cos(clock*.10)*.02,sin(clock*.14)*.025)+(cur-.5)*.075,.31);'+
   'float c=blob(uv,vec2(.58,.18)+vec2(sin(clock*.08)*.03,cos(clock*.09)*.02),.43);'+
   'float d=blob(uv,vec2(.08,.22)+vec2(cos(clock*.12)*.02,sin(clock*.1)*.02),.25);'+
   'col+=vec3(.07,.14,.34)*a*.56;col+=vec3(.008,.28,.48)*b*.48;col+=vec3(.12,.16,.23)*c*.55;col+=vec3(.015,.20,.24)*d*.34;'+
   'float cursor=blob(uv,cur,.30);col+=vec3(.02,.19,.29)*cursor*.34;'+
   'gl_FragColor=vec4(col,1.0);}';
   function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return null}return s}
   const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment),program=gl.createProgram();
   if(vs&&fs){gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(gl.getProgramParameter(program,gl.LINK_STATUS)){
    gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const res=gl.getUniformLocation(program,'resolution'),ptr=gl.getUniformLocation(program,'pointer'),time=gl.getUniformLocation(program,'clock');
    const point={x:.5,y:.5,tx:.5,ty:.5};let raf=0,start=performance.now();
    addEventListener('pointermove',e=>{point.tx=e.clientX/innerWidth;point.ty=e.clientY/innerHeight},{passive:true});
    function resize(){const dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.floor(innerWidth*dpr);canvas.height=Math.floor(innerHeight*dpr);canvas.style.width='100%';canvas.style.height='100%';gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(res,canvas.width,canvas.height)}
    addEventListener('resize',resize,{passive:true});resize();
    function draw(now){if(document.hidden)return;point.x+=(point.tx-point.x)*.055;point.y+=(point.ty-point.y)*.055;gl.uniform2f(ptr,point.x,point.y);gl.uniform1f(time,(now-start)*.001);gl.drawArrays(gl.TRIANGLES,0,6);if(!reduce)raf=requestAnimationFrame(draw)}
    if(!reduce)raf=requestAnimationFrame(draw);else draw(start);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else if(!reduce)raf=requestAnimationFrame(draw)});
   }}
  }else{
   const ctx=canvas.getContext('2d');let w,h,x=.5,y=.5,tx=.5,ty=.5,raf;
   function resize(){w=canvas.width=innerWidth;h=canvas.height=innerHeight}resize();addEventListener('resize',resize);
   addEventListener('pointermove',e=>{tx=e.clientX/w;ty=e.clientY/h},{passive:true});
   function draw(){x+=(tx-x)*.05;y+=(ty-y)*.05;ctx.clearRect(0,0,w,h);ctx.fillStyle='#07080b';ctx.fillRect(0,0,w,h);[[.2,.25,'30,58,138'],[.8,.3,'2,132,199'],[.6,.8,'51,65,85']].forEach(([bx,by,c])=>{const px=(bx+(x-.5)*.12)*w,py=(by+(y-.5)*.1)*h,g=ctx.createRadialGradient(px,py,0,px,py,Math.max(w,h)*.42);g.addColorStop(0,'rgba('+c+',.3)');g.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)});if(!reduce)raf=requestAnimationFrame(draw)}draw();
  }
 }
 const spring='cubic-bezier(.18,1.3,.32,1)';
 document.querySelectorAll('.stat-card,.panel,.learning-card,.project-card,.roadmap-card,.job-stat,.target-roles,.command-hero,.planner-summary,.dsa-overview,.project-callout').forEach(el=>el.classList.add('liquid-glass-card'));
 document.addEventListener('pointermove',e=>{const card=e.target.closest('.liquid-glass-card');if(!card)return;const r=card.getBoundingClientRect();card.style.setProperty('--mx',(e.clientX-r.left)+'px');card.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
 document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&!reduce)b.animate([{transform:'scale(1)'},{transform:'scale(.97)'},{transform:'scale(1)'}],{duration:300,easing:spring})},{passive:true});
 function timeKey(s){const m=String(s||'').match(/(\\d{1,2}):(\\d{2})/);return m?Number(m[1])*60+Number(m[2]):9999}
 function markNextTask(){
  const root=document.getElementById('todayTasks');if(!root)return;
  const current=[...root.querySelectorAll('.task-row')];
  const rows=[...current].sort((a,b)=>timeKey(a.querySelector('.task-time')?.textContent)-timeKey(b.querySelector('.task-time')?.textContent));
  if(rows.some((row,i)=>row!==current[i]))rows.forEach(r=>root.appendChild(r));
  rows.forEach(r=>r.classList.remove('is-next'));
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
