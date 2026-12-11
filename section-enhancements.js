/* Section-level product polish: planner week strip, filters, views and checklist. */
(()=>{'use strict';
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 const icons=()=>window.lucide?.createIcons?.({attrs:{'stroke-width':1.75}});
 // Planner: a compact Monday–Sunday date strip layered over the existing date input.
 const toolbar=$('.date-toolbar'),dateInput=$('#selectedDate');
 if(toolbar&&dateInput){
  const strip=document.createElement('div');strip.className='week-strip';strip.setAttribute('aria-label','Choose a day this week');toolbar.after(strip);
  function localISO(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
  function drawWeek(){
   const selected=new Date((dateInput.value||new Date().toISOString().slice(0,10))+'T12:00:00'),monday=new Date(selected);monday.setDate(selected.getDate()-(selected.getDay()+6)%7);
   strip.innerHTML=Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setDate(monday.getDate()+i);const iso=localISO(d),today=localISO(new Date())===iso;return '<button class="week-day '+(iso===dateInput.value?'selected':'')+(today?' today':'')+'" data-date="'+iso+'"><small>'+d.toLocaleDateString('en',{weekday:'short'})+'</small><strong>'+d.getDate()+'</strong></button>'}).join('');
  }
  strip.addEventListener('click',e=>{const b=e.target.closest('[data-date]');if(!b)return;dateInput.value=b.dataset.date;dateInput.dispatchEvent(new Event('change',{bubbles:true}));drawWeek()});
  dateInput.addEventListener('change',drawWeek);$('#datePrev')?.addEventListener('click',()=>setTimeout(drawWeek));$('#dateNext')?.addEventListener('click',()=>setTimeout(drawWeek));$('#dateToday')?.addEventListener('click',()=>setTimeout(drawWeek));drawWeek();
 }
 // Checklist with local persistence and an at-a-glance completion ring.
 const outcome=$('.outcomes-panel');
 if(outcome){
  const list=outcome.querySelector('ol');
  if(list){
   const items=[...list.querySelectorAll('li')],key='momentum-weekly-outputs';
   let done=[];try{done=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
   const head=document.createElement('div');head.className='output-progress';head.innerHTML='<div><strong>Weekly outputs</strong><small id="outputCount"></small></div><span class="output-ring"><b id="outputPercent">0%</b></span>';
   list.before(head);list.className='output-checklist';
   items.forEach((li,i)=>{const label=document.createElement('label');label.className='output-item';label.innerHTML='<input type="checkbox" data-output="'+i+'" '+(done.includes(i)?'checked':'')+'><span>'+li.innerHTML+'</span>';li.replaceWith(label)});
   function update(){const checks=$$('[data-output]'),n=checks.filter(c=>c.checked).length;$('#outputCount').textContent=n+' of '+checks.length+' complete';$('#outputPercent').textContent=Math.round(n/checks.length*100)+'%';head.style.setProperty('--progress',(n/checks.length*100)+'%')}
   outcome.addEventListener('change',e=>{if(e.target.matches('[data-output]')){done=$$('[data-output]:checked').map(c=>Number(c.dataset.output));localStorage.setItem(key,JSON.stringify(done));update()}});update();
  }
 }
 // DSA search + difficulty filter; original status editing remains delegated to app.js.
 const problemTable=$('#problemRows');
 if(problemTable){
  const bar=document.createElement('div');bar.className='table-tools';
  const topicOptions=(typeof DSA_TOPICS!=='undefined'?DSA_TOPICS:[]).map(t=>'<option>'+t.replace(/&/g,'&amp;')+'</option>').join('');
  bar.innerHTML='<label class="search-field"><i data-lucide="search"></i><input id="problemSearch" placeholder="Search problems or topics" aria-label="Search problems"></label>'+
   '<select id="topicFilter" aria-label="Filter by topic"><option value="">All topics</option>'+topicOptions+'</select>'+
   '<select id="difficultyFilter" aria-label="Filter by difficulty"><option value="">All difficulties</option><option>Easy</option><option>Medium</option><option>Hard</option></select>'+
   '<select id="statusFilter" aria-label="Filter by status"><option value="">All statuses</option><option>Not started</option><option>Attempted</option><option>Solved</option><option>Revisit</option></select>'+
   '<span class="muted tiny" id="problemCount" aria-live="polite"></span>';
  problemTable.closest('.panel')?.querySelector('.panel-heading')?.after(bar);
  function filterProblems(){
   const q=$('#problemSearch').value.toLowerCase(),d=$('#difficultyFilter').value,t=$('#topicFilter').value,st=$('#statusFilter').value;
   let shown=0,total=0;
   $$('#problemRows tr').forEach(tr=>{
    if(tr.children.length<4){return}
    total+=1;
    const text=tr.textContent.toLowerCase(),diff=tr.children[2]?.textContent.trim(),topic=tr.children[1]?.textContent.trim(),status=tr.querySelector('select')?.value;
    const ok=text.includes(q)&&(!d||diff===d)&&(!t||topic===t)&&(!st||status===st);
    tr.hidden=!ok;if(ok)shown+=1;
   });
   const c=$('#problemCount');if(c)c.textContent=total?('Showing '+shown+' of '+total):'';
  }
  window.applyProblemFilter=filterProblems;
  bar.addEventListener('input',filterProblems);bar.addEventListener('change',filterProblems);
 }
 // Job pipeline: switch between the existing table and a Kanban projection.
 const jobsTable=$('#jobRows');
 if(jobsTable){
  const panel=jobsTable.closest('.panel'),head=panel?.querySelector('.panel-heading');
  if(head){
   const toggle=document.createElement('div');toggle.className='view-toggle';toggle.innerHTML='<button class="active" data-jobs-view="table">Table</button><button data-jobs-view="board">Board</button>';head.append(toggle);
   const wrap=jobsTable.closest('.table-wrap'),board=document.createElement('div');board.className='jobs-board';board.hidden=true;wrap.after(board);
   function renderBoard(){
    const rows=$$('#jobRows tr').filter(r=>r.querySelector('[data-job-status]'));
    const columns=[['Pending','Saved'],['Applied','Applied'],['Shortlisted','Interview'],['Interview','Interview'],['Rejected','Rejected']];
    board.innerHTML=[['Pending','Saved'],['Applied','Applied'],['Interview','Interview'],['Rejected','Rejected']].map(([status,title])=>{
     const cards=rows.filter(r=>{const s=r.querySelector('[data-job-status]')?.value;return status==='Interview'?['Shortlisted','Interview'].includes(s):s===status});
     return '<section class="kanban-column"><header><strong>'+title+'</strong><span>'+cards.length+'</span></header>'+cards.map(r=>'<article class="kanban-card">'+r.children[0].innerHTML+'<small>'+r.children[1].textContent+'</small><div>'+r.querySelector('[data-job-status]')?.outerHTML+'</div></article>').join('')+'</section>'
    }).join('');
   }
   toggle.addEventListener('click',e=>{const b=e.target.closest('[data-jobs-view]');if(!b)return;toggle.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));const isBoard=b.dataset.jobsView==='board';wrap.hidden=isBoard;board.hidden=!isBoard;if(isBoard)renderBoard()});
   jobsTable.addEventListener('change',e=>{if(e.target.matches('[data-job-status]'))renderBoard()});
   new MutationObserver(()=>{if(!board.hidden)renderBoard()}).observe(jobsTable,{childList:true,subtree:true});
  }
 }
 // Project grid/list density toggle.
 const projectGrid=$('#projectGrid');
 if(projectGrid){
  const head=$('#view-projects .page-heading');const toggle=document.createElement('div');toggle.className='view-toggle project-view-toggle';toggle.innerHTML='<button class="active" data-project-view="grid">Grid</button><button data-project-view="list">List</button>';head?.append(toggle);
  toggle.addEventListener('click',e=>{const b=e.target.closest('[data-project-view]');if(!b)return;toggle.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));projectGrid.classList.toggle('list-view',b.dataset.projectView==='list')});
 }
 // Progress roadmap: visually distinguish the first/current week and show overall completion context.
 const roadmap=$('#roadmapList');
 if(roadmap){const cards=$$('.roadmap-card');cards.forEach((card,i)=>{card.dataset.week=i+1;card.classList.toggle('current-week',i===0);const label=document.createElement('span');label.className='roadmap-state';label.textContent=i===0?'Current week':'Upcoming';card.querySelector('.roadmap-week')?.append(label)})}
 // Responsive tables expose their column names to assistive technology and mobile cards.
 $$('.table-wrap table').forEach(table=>{
  const labels=[...table.querySelectorAll('thead th')].map(th=>th.textContent.trim()||'Actions');
  table.querySelectorAll('tbody tr').forEach(row=>[...row.children].forEach((cell,i)=>{if(labels[i])cell.dataset.label=labels[i]}));
 });
 // Difficulty badges use semantic colors without changing source values.
 $$('.difficulty').forEach(el=>{const d=el.textContent.trim().toLowerCase();el.classList.add('difficulty-'+d)});
 // Label the dynamic DSA actions column and improve empty-state semantics.
 const dsaHead=$('#view-leetcode thead tr');if(dsaHead&&dsaHead.lastElementChild?.textContent.trim()==='')dsaHead.lastElementChild.textContent='Actions';


 // Roadmap: expandable weekly cards and a compact programme completion header.
 if(roadmap){
  const summary=document.createElement('section');summary.className='roadmap-summary';summary.innerHTML='<div><strong>Programme progress</strong><small id="roadmapProgressText">Day 1 of 56 · 2%</small></div><div class="roadmap-progress-track"><i id="roadmapProgressBar"></i></div>';
  roadmap.before(summary);
  const day=Number(document.getElementById('dayCount')?.textContent||1),pct=Math.max(0,Math.min(100,day/56*100));
  $('#roadmapProgressText').textContent='Day '+day+' of 56 · '+Math.round(pct)+'%';$('#roadmapProgressBar').style.width=pct+'%';
  const roadmapCards=$$('.roadmap-card');roadmapCards.forEach((card,i)=>{card.classList.toggle('collapsed',i!==0);card.setAttribute('aria-expanded',i===0?'true':'false');card.tabIndex=0;card.addEventListener('click',e=>{if(e.target.closest('a,button,input,select'))return;const open=card.classList.toggle('collapsed')===false;card.setAttribute('aria-expanded',String(open))});card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click()}})});
 }
 // Job role tracks double as lightweight filters for the existing opportunity table.
 const roleTracks=$('.target-roles');
 if(roleTracks&&jobsTable){
  const tabs=document.createElement('div');tabs.className='role-filter-tabs';tabs.innerHTML='<button class="active" data-role-filter="all">All roles</button><button data-role-filter="software">Software</button><button data-role-filter="ai">AI & data</button><button data-role-filter="quality">Quality</button>';roleTracks.before(tabs);
  tabs.addEventListener('click',e=>{const b=e.target.closest('[data-role-filter]');if(!b)return;tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));const f=b.dataset.roleFilter;$$('#jobRows tr').forEach(row=>{const t=row.textContent.toLowerCase();row.hidden=f==='software'?!/(software|backend|full.?stack|developer)/.test(t):f==='ai'?!/(ai|data|python|machine learning|llm)/.test(t):f==='quality'?!/(qa|test|quality)/.test(t):false})});
 }
 // DSA difficulty breakdown reflects the currently rendered problem log.
 if(problemTable){
  const panel=problemTable.closest('.panel'),breakdown=document.createElement('div');breakdown.className='difficulty-breakdown';panel?.before(breakdown);
  const updateBreakdown=()=>{const rows=$$('#problemRows tr').filter(r=>r.children.length>2&&r.querySelector('.difficulty'));const counts=['Easy','Medium','Hard'].map(d=>[d,rows.filter(r=>r.children[2].textContent.trim().toLowerCase()===d.toLowerCase()).length]);breakdown.innerHTML=counts.map(([d,n])=>'<span class="difficulty-'+d.toLowerCase()+'"><b>'+n+'</b> '+d+'</span>').join('')};
  updateBreakdown();new MutationObserver(updateBreakdown).observe(problemTable,{childList:true,subtree:true});
 }

 // LearnHarness connection affordance and compact import/export menu.
 const lhStatus=$('#lhSyncStatus');
 if(lhStatus){
  lhStatus.classList.add('connection-status');
  const connect=document.createElement('button');connect.className='secondary-button lh-connect';connect.id='lhConnectBtn';connect.textContent='Connect';
  lhStatus.after(connect);
  const actions=$('.lh-bridge-actions');
  if(actions){const menu=document.createElement('details');menu.className='learning-actions-menu';menu.innerHTML='<summary>Manage learning data</summary><div class="learning-actions-popover"></div>';const pop=menu.querySelector('.learning-actions-popover');[...actions.children].forEach(el=>pop.append(el));actions.replaceWith(menu)}
 }
 // The existing recent-session records are presented as a timeline; concepts become tags.
 $('#learnHarnessSessions')?.classList.add('session-timeline');
 $('#learnHarnessConcepts')?.classList.add('concept-tags');
 // Better mobile data labels for dynamic table rows as they are rendered.
 ['#problemRows','#jobRows'].forEach(sel=>{const body=$(sel);if(!body)return;const table=body.closest('table'),labels=[...table.querySelectorAll('thead th')].map(th=>th.textContent.trim()||'Actions');const apply=()=>body.querySelectorAll('tr').forEach(row=>[...row.children].forEach((cell,i)=>{if(labels[i])cell.dataset.label=labels[i]}));apply();new MutationObserver(apply).observe(body,{childList:true,subtree:true})});

 icons();
})();