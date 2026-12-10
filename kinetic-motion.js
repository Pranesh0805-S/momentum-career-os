/* MOMENTUM — shared kinetic primitives for the vanilla app */
(() => {
 'use strict';
 const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const spring = { stiffness:380, damping:28, mass:.8 };
 const ease = 'cubic-bezier(.2,1.25,.35,1)';
 const animate = (el, keyframes, options={}) => {
   if (!el || reduceMotion) return;
   el.animate(keyframes,{duration:options.duration||480,easing:options.easing||ease,fill:'both',...options});
 };
 class LiquidCard {
   constructor(element){this.element=element;element.classList.add('liquid-card');}
 }
 class GlassDock {
   constructor(root){
     this.root=root;this.indicator=document.createElement('span');this.indicator.className='dock-indicator';this.indicator.setAttribute('aria-hidden','true');root.prepend(this.indicator);
     this.sync();
     window.addEventListener('resize',()=>this.sync(),{passive:true});
   }
   sync(){
     const active=this.root.querySelector('.nav-item.active');if(!active)return;
     const rootRect=this.root.getBoundingClientRect(),rect=active.getBoundingClientRect();
     this.indicator.style.height=rect.height+'px';
     this.indicator.style.transform='translate3d(0,'+(rect.top-rootRect.top)+'px,0)';
   }
 }
 class KineticText {
   constructor(element){this.element=element;element.classList.add('kinetic-text');}
   pop(){animate(this.element,[{transform:'translateY(5px) scale(.98)',opacity:.5},{transform:'translateY(0) scale(1)',opacity:1}],{duration:420});}
 }
 window.MomentumMotion={spring,animate,LiquidCard,GlassDock,KineticText};
 const nav=document.querySelector('.nav-list');
 const dock=nav?new GlassDock(nav):null;
 document.querySelectorAll('.stat-card,.panel,.learning-card,.project-card,.roadmap-card,.job-stat,.target-roles,.welcome-strip,.planner-summary,.dsa-overview,.project-callout,.lh-metric,.lh-record').forEach(el=>new LiquidCard(el));
 document.querySelectorAll('.stat-card>strong,.dsa-overview strong,.summary-hours strong').forEach(el=>new KineticText(el));
 function updateDock(){if(dock)dock.sync();}
 const originalView=window.view;
 if(typeof originalView==='function'){
   window.view=function(name){
     const previous=document.querySelector('.view.active');
     if(previous&&!reduceMotion)animate(previous,[{opacity:1,filter:'blur(0px)',transform:'translateY(0)'},{opacity:0,filter:'blur(5px)',transform:'translateY(-5px)'}],{duration:130,easing:'ease-in',fill:'none'});
     originalView(name);
     const current=document.querySelector('.view.active');
     if(current)animate(current,[{opacity:0,filter:'blur(8px)',transform:'translate3d(0,12px,0)'},{opacity:1,filter:'blur(0px)',transform:'translate3d(0,0,0)'}],{duration:470,easing:ease});
     requestAnimationFrame(()=>{updateDock();if(current)choreographRows(current)});
     current?.querySelectorAll('.panel,.stat-card,.learning-card,.project-card,.roadmap-card,.job-stat').forEach((el,i)=>{if(!reduceMotion)el.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:430,delay:40*i,easing:ease,fill:'both'});});
   };
 }
 document.querySelectorAll('.nav-item[data-view]').forEach(button=>button.addEventListener('click',()=>requestAnimationFrame(updateDock)));
 document.addEventListener('pointermove',event=>{
   const card=event.target.closest('.liquid-card');if(!card)return;
   const r=card.getBoundingClientRect();card.style.setProperty('--mouse-x',(event.clientX-r.left)+'px');card.style.setProperty('--mouse-y',(event.clientY-r.top)+'px');
 },{passive:true});
 document.addEventListener('change',event=>{
   if(!event.target.matches('[data-task]'))return;
   const row=event.target.closest('.task-row');if(!row)return;
   row.classList.remove('is-completing');void row.offsetWidth;row.classList.add('is-completing');
   animate(event.target,[{transform:'scale(.75)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:440});
   const label=row.querySelector('.task-name');if(label)animate(label,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:380});
 });
 function refreshGauges(){
   document.querySelectorAll('.stat-card').forEach(card=>{
     const track=card.querySelector('.progress-track i');if(!track)return;
     const match=(track.getAttribute('style')||'').match(/width\s*:\s*([\d.]+)%/i);
     const percent=match?Math.min(100,Math.max(0,Number(match[1]))):0;
     let gauge=card.querySelector('.stat-gauge');if(!gauge){gauge=document.createElement('span');gauge.className='stat-gauge';gauge.setAttribute('aria-hidden','true');card.append(gauge);}
     gauge.style.setProperty('--gauge',percent+'%');
   });
 }
 const observer=new MutationObserver(refreshGauges);observer.observe(document.querySelector('.stat-grid')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
 refreshGauges();
 document.querySelectorAll('button,.task-tag,.week-chip').forEach(el=>el.addEventListener('pointerdown',()=>{if(!reduceMotion)el.animate([{transform:'scale(1)'},{transform:'scale(.96)'},{transform:'scale(1)'}],{duration:360,easing:ease});},{passive:true}));
 window.addEventListener('load',()=>{refreshGauges();updateDock();choreographRows(document.querySelector('.view.active')||document);});

 // Reusable primitives are applied to both static and dynamically rendered page content.
 const surfaceSelector='.stat-card,.panel,.learning-card,.project-card,.roadmap-card,.job-stat,.target-roles,.welcome-strip,.planner-summary,.dsa-overview,.project-callout,.lh-metric,.lh-record';
 function decorate(root=document){
   root.querySelectorAll?.(surfaceSelector).forEach(el=>{if(!el.classList.contains('liquid-card'))new LiquidCard(el)});
   root.querySelectorAll?.('.task-check').forEach(input=>{
     if(input.nextElementSibling?.classList.contains('task-checkmark'))return;
     const mark=document.createElement('span');mark.className='task-checkmark';mark.setAttribute('aria-hidden','true');
     mark.innerHTML='<svg viewBox="0 0 18 18" width="17" height="17"><path d="M3.5 9.2 7.1 12.5 14.5 5.5"/></svg>';
     input.insertAdjacentElement('afterend',mark);
   });
   root.querySelectorAll?.('.stat-card>strong,.dsa-overview strong,.summary-hours strong').forEach(el=>el.classList.add('kinetic-text'));
 }
 decorate();
 const pageObserver=new MutationObserver(records=>{
   let added=[];
   records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)added.push(node)}));
   added.forEach(node=>decorate(node));
   refreshGauges();
 });
 pageObserver.observe(document.querySelector('.main')||document.body,{childList:true,subtree:true});
 const metricObserver=new MutationObserver(()=>{
   document.querySelectorAll('.stat-card>strong,.dsa-overview strong,.summary-hours strong').forEach(el=>{
     const value=el.textContent.trim();if(el.dataset.lastMetric!==value){el.dataset.lastMetric=value;new KineticText(el).pop();}
   });
 });
 const metricRoot=document.querySelector('.stat-grid');if(metricRoot)metricObserver.observe(metricRoot,{childList:true,subtree:true,characterData:true});
 // Stagger visible content rows on each route without animating layout geometry.
 function choreographRows(root){
   if(reduceMotion)return;
   root.querySelectorAll('.task-row,.schedule-item,tbody tr,.topic-row,.history-item,.setting-row,.day-cell').forEach((el,i)=>{
     el.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:360,delay:Math.min(i,12)*40,easing:ease,fill:'both'});
   });
 }

})();
