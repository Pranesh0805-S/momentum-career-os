'use strict';

const START = '2026-12-19';
const WEEK_TARGET = 32;
const DSA_TARGET = 24;
const WEEK1 = '2026-12-21';
const PLAN_VERSION = 4;
const PROGRAMME_DAYS = 58;
const defaults = {
 tasks:[],solved:[],jobs:[],reflections:[],learning:[],
 topics:LAYERS.map(l=>[l[0].replace(/^\d+ · /,''),l[2]]),
 projects:[
  ...FLAGSHIPS.map(f=>({name:f[0],repo:f[0].replace(/ \(v2\)$/,'').replace('Envoy agent','Envoy').replace('Serving layer','rag-assistant').replace(/ /g,'-'),priority:'Flagship',when:f[1],detail:f[2],next:f[3]})),
  {name:'Agent-Guard',repo:'Agent-Guard',priority:'Pinned',when:'Document',detail:'Guard against prompt injection in tool-using agents.',next:'Document attack-block rates in the README.'},
  {name:'Ouroboros',repo:'Ouroboros',priority:'Pinned',when:'Document',detail:'Self-healing CI/CD pipeline.',next:'Add the 5-part README and a results table.'},
  {name:'DevMate-finetuning',repo:'DevMate-finetuning',priority:'Pinned',when:'Week 8',detail:'Fine-tuning project with LoRA.',next:'Document training setup and evaluation results.'}
 ],
 problems:[{id:'dsa-two-sum',name:'Two Sum',pattern:'Hash map / arrays',difficulty:'Easy',status:'Not started',url:'https://leetcode.com/problems/two-sum/'}],
 prs:[],missed:[],checkins:[],
 learnHarness:{lastSyncAt:null,sessions:[],concepts:[],chains:[],sourceVersion:1,planImportedAt:null,plan:null}
};
const todayISO = () => {const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const addDays = (iso,n) => {const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const formatDate = iso => new Intl.DateTimeFormat('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(iso+'T12:00:00'));
const programmeDay = iso => Math.max(1,Math.floor((new Date(iso+'T12:00:00')-new Date(START+'T12:00:00'))/86400000)+1);
const uid = prefix => prefix+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);

// ---- Task durations (no fixed clock times: each task has a length, and must be finished that day) ----
const clampMin = v => Math.min(480,Math.max(5,Math.round(Number(v)||45)));
const mins = t => clampMin(t&&t.minutes);
const fmtMins = m => m<60?m+' min':Math.floor(m/60)+'h'+(m%60?' '+(m%60)+'m':'');
const parseClock = s => {const m=String(s||'').match(/(\d{1,2}):(\d{2})/);return m?Number(m[1])*60+Number(m[2]):null};
const nextOrder = (tasks,date) => tasks.filter(t=>t.date===date).reduce((m,t)=>Math.max(m,Number(t.order)||0),0)+1;
function migrateTaskDurations(tasks){
 const byDate=new Map();
 tasks.forEach(t=>{if(!byDate.has(t.date))byDate.set(t.date,[]);byDate.get(t.date).push(t)});
 byDate.forEach(list=>{
  if(!list.some(t=>!Number.isFinite(t.minutes)||!Number.isFinite(t.order)))return;
  const key=t=>Number.isFinite(t.order)?t.order:(parseClock(t.time)??1e6);
  const sorted=list.slice().sort((a,b)=>key(a)-key(b));
  sorted.forEach((t,i)=>{
   if(!Number.isFinite(t.order))t.order=i+1;
   if(!Number.isFinite(t.minutes)){
    const range=String(t.time||'').match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
    let m=null;
    if(range)m=Math.min(180,(Number(range[3])*60+Number(range[4]))-(Number(range[1])*60+Number(range[2])));
    else{const st=parseClock(t.time),nx=sorted[i+1]?parseClock(sorted[i+1].time):null;if(st!=null&&nx!=null)m=Math.min(60,nx-st);else if(st!=null)m=30}
    t.minutes=clampMin(m>0?m:45);
   }
   t.time='';
  });
 });
}

// ---- Programme plan: AI/ML engineer roadmap (19 Dec 2026). Durations only, no clock times. ----
const shortDate = iso => new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric'}).format(new Date(iso+'T12:00:00'));
const roadmap = CURRICULUM.map((w,i)=>{const a=addDays(WEEK1,i*7),b=addDays(a,6),sm=shortDate(a).split(' ')[0],em=shortDate(b).split(' ')[0],range=sm+' '+a.slice(8).replace(/^0/,'')+'–'+(sm===em?'':em+' ')+b.slice(8).replace(/^0/,'');return ['WEEK 0'+w.n,range,w.theme,w.days.map(d=>d.topic),w.ship]});
const LC_PLAN = [['Arrays & Hashing','Arrays & Hashing','Arrays & Hashing'],['Arrays & Hashing','Two Pointers','Two Pointers'],['Two Pointers','Two Pointers','Sliding Window'],['Binary Search','Binary Search','Sliding Window'],['Binary Search','Stack','Sliding Window'],['Arrays & Hashing','Two Pointers','Binary Search'],['Stack','Sliding Window','mix'],['mix','mix','mix']];
const weekOf = iso => iso<WEEK1?0:Math.min(8,Math.floor((new Date(iso+'T12:00:00')-new Date(WEEK1+'T12:00:00'))/604800000)+1);
const buildTitle=t=>{const f=t.split(/(?<=\.)\s/)[0].replace(/\.$/,'');return f.length<=72?f:f.slice(0,72).replace(/\s+\S*$/,'')+'…'};
function teachPrompt(w,day){
 const names=day.res.map(r=>r.t).join('; ');
 return 'I am in week '+w.n+' of my AI/ML engineer roadmap ("'+w.theme+'"). Today\'s topic: '+day.topic+'.\n\nTeach it to me in segments:\n1. A 5-minute intuition with one worked example.\n2. Three quick checks for understanding, one at a time, waiting for my answer each time.\n3. Then ask me to teach it back in 90 seconds and grade my explanation honestly.\n4. Finish by asking these interview questions, one at a time: '+day.q.join(' | ')+'\n\nResources I am using: '+names+'.\nWeek deliverable: '+w.ship+(w.math?'\nMath note: '+w.math:'');
}
function buildProgrammePlan(){
 const used=new Set(['two-sum']),out=[];
 const rank={Easy:0,Medium:1,Hard:2};
 const take=(topic,wi)=>{
  let pool=DSA_LIBRARY.filter(r=>!used.has(r[0])&&r[3]!=='Hard'&&(topic==='mix'?r[3]==='Medium':r[2]===topic));
  if(!pool.length)pool=DSA_LIBRARY.filter(r=>!used.has(r[0])&&r[3]!=='Hard');
  pool.sort((a,b)=>wi<3?rank[a[3]]-rank[b[3]]:rank[b[3]]-rank[a[3]]);
  const r=pool[0];used.add(r[0]);return r;
 };
 const mk=(iso,list)=>(title,description,category,minutes,url,extra)=>list.push({id:'plan-'+iso+'-'+(list.length+1),date:iso,title,description,category,minutes,order:list.length+1,done:false,auto:true,...(url?{url}:{}),...(extra||{})});
 // Set-up days: Sat 19 and Sun 20 Dec, before Week 1 starts on Monday 21 Dec
 [[START,[0,1]],[addDays(START,1),[2,3,4]]].forEach(([iso,idx])=>{const list=[],add=mk(iso,list);idx.forEach(i=>{const k=KICKOFF[i];add(k[0],k[3],k[1],k[2],k[1]==='Aptitude'?L.ibix.u:'',{week:0})});out.push(...list)});
 for(let wi=0;wi<8;wi++){
  const w=CURRICULUM[wi],jobs=w.n>=6;let lcN=0;
  for(let d=0;d<7;d++){
   const iso=addDays(WEEK1,wi*7+d),list=[],add=mk(iso,list);
   if(d<5){
    const day=w.days[d],coding=d%2===0;
    add('Learn: '+day.topic,'Work through the linked resources, then teach it back aloud in 90 seconds. Commit your notes.','Course',80,day.res[0].u,{week:w.n,resources:day.res,teach:teachPrompt(w,day),questions:day.q,segment:true});
    add('Build: '+buildTitle(day.build),day.build+' Commit before you stop.','Projects',coding?70:100,'',{week:w.n});
    if(coding){const r=take(LC_PLAN[wi][lcN++],wi);add('Coding: '+r[1]+' ('+r[3]+')','Topic: '+r[2]+'. 30 minutes in Python. Talk through the approach before typing. Taken from the Build block on coding days.','DSA',30,dsaUrl(r[0]),{week:w.n})}
    add('Aptitude: '+aptitudeTopic(w.n,d),'Timed 30-minute set. Redo every wrong answer tomorrow.','Aptitude',30,L.ibix.u,{week:w.n,resources:L.ibix&&APT_PRACTICE});
    add('Interview: 5 questions aloud','Answer each in 90 seconds, then check it. Log misses in interview-bank.md and redo them in 3 days.\n'+day.q.map((q,i)=>(i+1)+'. '+q).join('\n'),'Interview',30,'',{week:w.n,questions:day.q});
    if(jobs){add('Career: apply to 5 roles','Career pages, LinkedIn Jobs, Wellfound, Internshala, campus portal. Log each one in Job pipeline.','Career',45,'',{week:w.n});if(d===1||d===3)add('Career: send 3 cold messages','Who you are, one project with a number, one thing you liked about their product, and a 15-minute ask.','Career',30,'',{week:w.n})}
   } else if(d===5){
    add('Build the week '+w.n+' deliverable','Ship by Sunday: '+w.ship,'Projects',240,'',{week:w.n});
    add('Open source: '+w.oss,'Read CONTRIBUTING.md first. Comment on the issue before you start.','Open source',120,OSS_SEARCH,{week:w.n});
    if(jobs)add('Career: follow up on applications older than 7 days','Short, polite follow-up with the link to your best project.','Career',30,'',{week:w.n});
   } else {
    add('Finish the week '+w.n+' deliverable','Sunday gate: '+w.ship,'Projects',165,'',{week:w.n});
    add('README and push','Five parts: the problem, an architecture picture, a results table, a run-it block and what you would improve next.','Projects',60,'',{week:w.n});
    add('Aptitude mock: 30 questions in 30 minutes','Log your score in the weekly check-in. Redo wrong answers tomorrow.','Aptitude',45,L.ibix.u,{week:w.n});
    add('Mock interview','Ask yourself 5 questions from this week, no notes. '+w.interviewPrep,'Interview',60,'',{week:w.n});
    add('Weekly check-in','Fill in the check-in in Weekly review. If the deliverable is missing, repeat it before any new topic.','Review',30,'',{week:w.n});
    if(jobs)add('Career: update the tracker','List which interviews are coming.','Career',20,'',{week:w.n});
   }
   out.push(...list);
  }
 }
 return out;
}
function normalizeState(raw){
 const s={...structuredClone(defaults),...(raw&&typeof raw==='object'?raw:{})};
 ['tasks','solved','jobs','reflections','learning','topics','projects','problems','prs','missed','checkins'].forEach(k=>{if(!Array.isArray(s[k]))s[k]=structuredClone(defaults[k])});
 if(!s.learnHarness||typeof s.learnHarness!=='object')s.learnHarness=structuredClone(defaults.learnHarness);
 ['sessions','concepts','chains'].forEach(k=>{if(!Array.isArray(s.learnHarness[k]))s.learnHarness[k]=[]});
 s.tasks=s.tasks.map((t,i)=>({...t,id:String(t.id||uid('task')),date:t.date||START,time:String(t.time||''),title:String(t.title||'Untitled task'),description:String(t.description||''),category:String(t.category||'Planning'),done:Boolean(t.done)}));
 migrateTaskDurations(s.tasks);
 if((s.planVersion||0)<PLAN_VERSION){/* AI/ML roadmap: drop the old plan (auto tasks and anything dated before the new start), keep tasks added by hand from the start date on */s.tasks=s.tasks.filter(t=>!t.auto&&t.date>=START);s.tasks.push(...buildProgrammePlan());s.learning=[];s.topics=structuredClone(defaults.topics);s.projects=structuredClone(defaults.projects);s.planVersion=PLAN_VERSION}
 s.problems=s.problems.map((p,i)=>({...p,id:String(p.id||uid('dsa')),status:p.status||'Not started',lastPracticed:String(p.lastPracticed||''),revisits:Number(p.revisits)||0}));
 if((s.libraryVersion||0)<1){const known=new Set(s.problems.map(p=>String(p.name).trim().toLowerCase()));DSA_LIBRARY.forEach(row=>{if(!known.has(row[1].toLowerCase()))s.problems.push(dsaProblem(row))});s.libraryVersion=1}
 s.problems.forEach(p=>{if(p.id==='dsa-two-sum'&&p.pattern==='Hash map / arrays'){p.pattern='Arrays & Hashing';p.builtIn=true}});
 s.learning=s.learning.map(l=>({...l,id:l.id||uid('learn')}));
 s.jobs=s.jobs.map(j=>({...j,id:j.id||uid('job')}));
 s.reflections=s.reflections.map(r=>{let isoDate=r.isoDate||'';if(!isoDate){const m=String(r.date||'').match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);if(m)isoDate=m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0')}return {...r,isoDate,hours:Math.max(0,Number(r.hours)||0),text:String(r.text||'')}});
 return s;
}
function loadState(){try{return normalizeState(JSON.parse(localStorage.getItem('momentum-data')||'{}'))}catch{return normalizeState(structuredClone(defaults))}}
let state=loadState();
try{localStorage.setItem('momentum-data',JSON.stringify(state))}catch{}
let selectedDate=state.selectedDate|| (todayISO()<START?START:todayISO());
function save(){state.selectedDate=selectedDate;try{localStorage.setItem('momentum-data',JSON.stringify(state));renderAll()}catch{toast('Storage is full or unavailable. Export a backup before continuing.')}}
function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600)}
function solvedNames(){return [...new Set([...state.solved,...state.problems.filter(p=>p.status==='Solved').map(p=>p.name)].map(n=>String(n).trim().toLowerCase()).filter(Boolean))]}
function weekStart(iso){const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function weeklyHours(){const start=weekStart(selectedDate),end=addDays(start,6);return state.reflections.reduce((sum,r)=>r.isoDate&&r.isoDate>=start&&r.isoDate<=end?sum+(Number(r.hours)||0):sum,0)}
function dayTasks(){return state.tasks.filter(t=>t.date===selectedDate).sort((a,b)=>(Number(a.order)||0)-(Number(b.order)||0))}
function dayLabel(iso){return new Intl.DateTimeFormat('en-IN',{weekday:'short',day:'numeric',month:'short'}).format(new Date(iso+'T12:00:00'))}
function view(name){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));document.querySelectorAll('.nav-item[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));closeSidebar();window.scrollTo({top:0,behavior:'smooth'})}
function openSidebar(){document.getElementById('sidebar').classList.add('open');document.getElementById('sidebarBackdrop').classList.add('show');document.body.classList.add('nav-open')}
function closeSidebar(){document.getElementById('sidebar').classList.remove('open');document.getElementById('sidebarBackdrop').classList.remove('show');document.body.classList.remove('nav-open')}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.view)));
document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.goto)));
document.getElementById('sidebarBackdrop').addEventListener('click',closeSidebar);
document.getElementById('todayLabel').textContent=dayLabel(todayISO());
function setSelectedDate(iso){if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return;selectedDate=iso;save()}
function renderDateLabels(){
 const day=programmeDay(selectedDate),label=formatDate(selectedDate);
 document.getElementById('overviewDateLabel').textContent='DAY '+String(day).padStart(2,'0')+' · '+label.toUpperCase();
 document.getElementById('plannerDateLabel').textContent='DAY '+String(day).padStart(2,'0')+' · '+label.toUpperCase();
 document.getElementById('selectedDate').value=selectedDate;
 document.getElementById('selectedDateText').textContent=label;
 const w=selectedDate<WEEK1?0:Math.min(8,Math.floor((new Date(selectedDate+'T12:00:00')-new Date(WEEK1+'T12:00:00'))/604800000)+1);
 document.getElementById('weekChip').innerHTML=w?'<span class="chip-dot"></span> WEEK '+String(w).padStart(2,'0')+' <strong>'+esc(WEEK_SHORT[w-1].toUpperCase())+'</strong>':'<span class="chip-dot"></span> GETTING STARTED <strong>SET-UP DAYS</strong>';
}
const WEEK_SHORT=['Python and data','Classical ML','Deep learning','Transformers','RAG','Evals','Agents and MCP','Serving and MLOps'];
const KIND_ICON={video:'▶',course:'◆',doc:'≡',practice:'✎'};
const plain=s=>String(s||'').replace(/`/g,'');
const resLink=r=>'<a class="res-link" target="_blank" rel="noreferrer" href="'+esc(r.u)+'" title="'+(r.c?'Confirmed by a web search while this plan was built':'Official page, not opened while this plan was built')+'"><span class="res-kind">'+(KIND_ICON[r.k]||'↗')+'</span><span>'+esc(r.t)+'</span>'+(r.c?'<em>✓</em>':'')+'</a>';
const resList=res=>res&&res.length?'<div class="res-list">'+res.map(resLink).join('')+'</div>':'';
function copyText(text,msg){
 const done=()=>toast(msg||'Copied.');
 const fallback=()=>{const ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch{toast('Could not copy. Select the text manually.')}ta.remove()};
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(done,fallback);else fallback();
}
function weekDoneHours(){const a=weekStart(selectedDate),b=addDays(a,6);return state.tasks.filter(t=>t.done&&t.date>=a&&t.date<=b).reduce((n,t)=>n+mins(t),0)/60}
const fmtH=h=>(Math.round(h*10)/10).toString();
const openWeeks=new Set();
function taskExtras(t){
 return (t.category==='Course'?'':'')+resList(t.resources)+(t.teach?'<button class="text-button" data-copy-teach="'+esc(t.id)+'">Copy LearnHarness teach prompt</button>':'');
}
function taskLinkLabel(t){return t.category==='DSA'?'Open problem ↗':t.category==='Aptitude'?'Practice sets ↗':t.category==='Open source'?'Find issues ↗':'Open link ↗'}
function renderOverview(){
 const tasks=dayTasks(),done=tasks.filter(t=>t.done).length,solved=solvedNames().length,applied=state.jobs.filter(j=>j.status==='Applied').length,hrs=weekDoneHours();
 document.getElementById('tasksStat').innerHTML=done+' <small>/ '+tasks.length+'</small>';
 document.getElementById('tasksBar').style.width=(tasks.length?done/tasks.length*100:0)+'%';
 document.getElementById('hoursStat').innerHTML=fmtH(hrs)+'h <small>/ '+WEEK_TARGET+'h</small>';
 document.getElementById('hoursBar').style.width=Math.min(100,hrs/WEEK_TARGET*100)+'%';
 document.getElementById('dsaStat').innerHTML=solved+' <small>problems</small>';
 document.getElementById('dsaBar').style.width=Math.min(100,solved/DSA_TARGET*100)+'%';
 document.getElementById('jobsStat').innerHTML=applied+' <small>submitted</small>';
 document.getElementById('jobsBar').style.width=Math.min(100,applied/30*100)+'%';
 document.getElementById('todayTasks').innerHTML=tasks.map(t=>'<div class="task-row"><input class="task-check" type="checkbox" data-task="'+esc(t.id)+'" '+(t.done?'checked':'')+' aria-label="Complete '+esc(t.title)+'"><span class="task-time">'+esc(fmtMins(mins(t)))+'</span><span class="task-name '+(t.done?'done':'')+'">'+esc(t.title)+'</span><span class="task-tag">'+esc(t.category)+'</span></div>').join('')||'<div class="empty-state"><span class="empty-icon">✦</span><strong>A little room to focus.</strong><p>No tasks planned for this day yet.</p><button class="text-button" data-goto="planner">Add your first task →</button></div>';
 const w=weekOf(selectedDate),c=CURRICULUM[Math.max(1,w)-1];
 document.getElementById('focusSymbol').textContent=w?'W'+w:'GO';
 document.getElementById('focusName').textContent=w?WEEK_SHORT[w-1]:'Set-up days';
 document.getElementById('focusSub').textContent=w?c.interviewPrep:'Repo, tools, clean-up and an aptitude baseline';
 document.getElementById('focusCopy').textContent=w?'Sunday gate: '+plain(c.ship):'Create the ml-foundations repo and make your first commit before Monday. One commit a day is the proof you worked.';
 document.getElementById('focusFooter').innerHTML=w?'<span>Open-source action</span><strong>'+esc(c.oss)+'</strong>':'<span>Next milestone</span><strong>Week 1 starts Mon 21 Dec</strong>';
 document.getElementById('weekRhythm').innerHTML=[['MON','Learn · build'],['TUE','Learn · build'],['WED','Learn · build'],['THU','Learn · build'],['FRI','Learn · build'],['SAT','Ship · OSS'],['SUN','Gate · mock']].map((d,i)=>'<div class="day-cell '+(i===((new Date(selectedDate+'T12:00:00').getDay()+6)%7)?'current':'')+'"><strong>'+d[0]+'</strong><small>'+d[1]+'</small><i></i></div>').join('');
}
function renderPlanner(){
 const tasks=dayTasks(),done=tasks.filter(t=>t.done).length;
 document.getElementById('plannedTaskCount').textContent=tasks.length;document.getElementById('selectedTaskSummary').textContent=tasks.length+' planned · '+done+' completed · '+fmtMins(tasks.reduce((n,t)=>n+mins(t),0))+' of focus';document.getElementById('scheduleList').innerHTML=carryOverBanner()+'<div class="planner-progress"><strong>'+done+' of '+tasks.length+' tasks completed</strong><span>'+ (tasks.length?Math.round(done/tasks.length*100):0)+'%</span></div>'+tasks.map(t=>'<article class="schedule-item '+(t.done?'is-done':'')+'"><span class="schedule-time">'+esc(fmtMins(mins(t)))+'</span><i class="timeline-dot"></i><div class="schedule-body"><div class="schedule-title-row"><strong>'+esc(t.title)+'</strong><span class="schedule-actions"><button class="text-button" data-edit-task="'+esc(t.id)+'">Edit</button><button class="text-button task-delete" data-delete-task="'+esc(t.id)+'" aria-label="Delete task">Delete</button></span></div><p>'+esc(t.description)+'</p>'+taskExtras(t)+'<small>'+esc(t.category)+(/^https:\/\//.test(t.url||'')&&!t.resources?' · <a class="table-link" target="_blank" rel="noreferrer" href="'+esc(t.url)+'">'+taskLinkLabel(t)+'</a>':'')+'</small></div></article>').join('')||'<div class="empty-state"><span class="empty-icon">＋</span><strong>No tasks for this date</strong><p>Add a task or move to another day.</p></div>';
 const w=weekOf(selectedDate),c=CURRICULUM[Math.max(1,w)-1];
 document.getElementById('outcomesPanel').innerHTML=w?'<span class="eyebrow">WEEK '+w+' · SUNDAY GATE</span><h2>What must be true by Sunday</h2><ol><li><b>Ship:</b> '+esc(plain(c.ship))+'</li><li><b>Interview:</b> '+esc(c.interviewPrep)+'</li><li><b>Open source:</b> '+esc(c.oss)+'</li><li><b>Aptitude:</b> 30-question mock, score logged.</li><li><b>Check-in:</b> filled in Weekly review.</li></ol><div class="note-box">If the deliverable is missing, repeat it before any new topic.</div>':'<span class="eyebrow">SET-UP DAYS</span><h2>Before Monday</h2><ol><li>ml-foundations repo created, first commit pushed.</li><li>Python 3.12, Git, Bash and GitHub CLI working.</li><li>Six repos pinned.</li><li>Aptitude baseline score logged.</li></ol><div class="note-box">Week 1 starts on Monday 21 Dec.</div>';
 renderProgrammeCalendar();
}
function renderRoadmap(){
 const cur=weekOf(selectedDate);
 document.getElementById('roadmapList').innerHTML=roadmap.map((w,i)=>{
  const c=CURRICULUM[i],learn=state.tasks.filter(t=>t.week===c.n&&t.segment),ld=learn.filter(t=>t.done).length,all=state.tasks.filter(t=>t.week===c.n&&!t.optional),ad=all.filter(t=>t.done).length;
  return '<article class="roadmap-card'+(cur===c.n?' is-current':'')+'"><div class="roadmap-week">'+w[0]+'<small>'+w[1]+'</small>'+(cur===c.n?'<span class="status-tag">THIS WEEK</span>':'')+'</div><div><h3>'+esc(w[2])+'</h3><ul>'+w[3].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><div class="week-meta"><span><b>Interview</b>'+esc(c.interviewPrep)+'</span><span><b>Open source</b>'+esc(c.oss)+'</span></div>'+(c.math?'<p class="muted tiny">'+esc(c.math)+'</p>':'')+'<div class="progress-track"><i style="width:'+(all.length?Math.round(ad/all.length*100):0)+'%"></i></div><small class="muted">'+ld+'/'+Math.max(5,learn.length)+' learn blocks · '+ad+'/'+all.length+' tasks done · <button class="text-button" data-goto="learning">Open learning links</button></small></div><div class="roadmap-outcome"><strong>SHIP BY SUNDAY</strong>'+esc(plain(c.ship))+'</div></article>';
 }).join('');
}
function segmentCard(t){
 return '<article class="segment-card"><div class="segment-head"><span class="task-tag">Week '+t.week+' · '+esc(fmtMins(mins(t)))+'</span><label class="segment-done"><input type="checkbox" data-task="'+esc(t.id)+'" '+(t.done?'checked':'')+'> Done</label></div><h3>'+esc(t.title.replace(/^Learn: /,''))+'</h3>'+resList(t.resources)+'<details class="prompt-box"><summary>See the teach prompt</summary><pre>'+esc(t.teach||'')+'</pre></details><button class="primary-button" data-copy-teach="'+esc(t.id)+'">Copy teach prompt for LearnHarness</button></article>';
}
function renderLearning(){
 const segs=state.tasks.filter(t=>t.date===selectedDate&&t.segment);
 const nextSeg=segs.length?null:state.tasks.filter(t=>t.segment&&t.date>selectedDate&&!t.done).sort((x,y)=>x.date.localeCompare(y.date))[0];
 document.getElementById('segmentLabel').textContent=segs.length?"TODAY'S LEARN SEGMENT":(nextSeg?'NEXT LEARN SEGMENT · '+dayLabel(nextSeg.date).toUpperCase():"TODAY'S LEARN SEGMENT");
 document.getElementById('todaySegments').innerHTML=(segs.length?segs:nextSeg?[nextSeg]:[]).map(segmentCard).join('')||'<div class="empty-state"><span class="empty-icon">✦</span><strong>No learn block on this day</strong><p>Learn blocks run Monday to Friday. Weekends are for shipping the deliverable and open-source work. Pick a weekday in the planner, or open any week below.</p></div>';
 const cur=weekOf(selectedDate);
 document.getElementById('curriculumList').innerHTML=CURRICULUM.map((c,wi)=>{
  const learn=state.tasks.filter(t=>t.week===c.n&&t.segment),ld=learn.filter(t=>t.done).length,isOpen=openWeeks.has(c.n)||(cur===c.n&&!openWeeks.has(-c.n));
  const days=c.days.map((d,di)=>{const iso=addDays(WEEK1,wi*7+di),t=state.tasks.find(x=>x.date===iso&&x.segment);
   return '<div class="cur-day"><div class="cur-day-head"><span class="cur-dow">'+['Mon','Tue','Wed','Thu','Fri'][di]+' · '+esc(shortDate(iso))+'</span>'+(t?'<label class="segment-done"><input type="checkbox" data-task="'+esc(t.id)+'" '+(t.done?'checked':'')+'> Done</label>':'')+'</div><strong>'+esc(d.topic)+'</strong>'+resList(d.res)+'<p class="muted tiny"><b>Build:</b> '+esc(d.build)+'</p><button class="text-button" data-teach-week="'+wi+'" data-teach-day="'+di+'">Copy LearnHarness teach prompt</button></div>';}).join('');
  return '<details class="cur-week" data-week="'+c.n+'"'+(isOpen?' open':'')+'><summary><span class="cur-week-label">WEEK '+c.n+'<small>'+esc(roadmap[wi][1])+'</small></span><span class="cur-week-title">'+esc(c.theme)+'</span><span class="cur-week-prog">'+ld+'/5</span></summary><div class="cur-days">'+days+'</div></details>';
 }).join('');
 document.getElementById('learningGrid').innerHTML=state.learning.map(l=>'<article class="learning-card"><div class="learning-card-head"><span class="task-tag">'+esc(l.type)+'</span><span class="muted">'+esc(l.status)+'</span></div><h3>'+esc(l.name)+'</h3><p>'+esc(l.detail)+'</p><div class="progress-track"><i style="width:'+Math.max(0,Math.min(100,Number(l.progress)||0))+'%"></i></div><div class="learning-card-foot"><small>'+Number(l.progress||0)+'% complete</small><button class="text-button" data-edit-learning="'+esc(l.id)+'">Update ↗</button></div></article>').join('');
 document.getElementById('customLearning').hidden=!state.learning.length;
 document.getElementById('topicQueue').innerHTML=LAYERS.map(l=>'<div class="topic-row layer-row"><strong>'+esc(l[0])+'</strong><span class="layer-what">'+esc(l[1])+'</span><span class="depth depth-'+l[2].toLowerCase()+'">'+esc(l[2])+'</span></div>').join('');
 renderLearnHarness();
}
function buildMomentumLearningPlan(){
 const wk=Math.max(1,weekOf(selectedDate)),c=CURRICULUM[wk-1];
 const tasks=state.tasks.filter(t=>t.date===selectedDate&&['Course','Research','Practice'].includes(t.category)).map(t=>({title:t.title,description:t.description,category:t.category,time:fmtMins(mins(t)),minutes:mins(t),done:t.done}));
 const segments=state.tasks.filter(t=>t.segment&&t.week===wk).sort((a,b)=>a.date.localeCompare(b.date)).map(t=>({id:t.id,date:t.date,week:t.week,title:t.title.replace(/^Learn: /,''),minutes:mins(t),done:t.done,resources:(t.resources||[]).map(r=>({title:r.t,url:r.u,kind:r.k})),prompt:t.teach||'',questions:t.questions||[]}));
 return {schema:'momentum-learning-plan',version:1,exportedAt:new Date().toISOString(),programme:{name:'AI/ML engineer roadmap · 8 weeks',startDate:START,selectedDate,week:wk,theme:c.theme,ship:plain(c.ship),interviewPrep:c.interviewPrep},focus:tasks,segments,learning:state.learning.map(({id,name,type,progress,status,detail})=>({id,name,type,progress,status,detail})),topics:state.topics.map(t=>({name:t[0],week:t[1]}))};
}
function renderProjects(){
 document.getElementById('projectGrid').innerHTML=state.projects.map(p=>'<article class="project-card"><div class="project-card-top"><span class="task-tag">'+esc(p.repo)+'</span><span class="priority '+(p.priority==='Flagship'?'':'medium')+'">'+esc(p.priority)+(p.when?' · '+esc(p.when):'')+'</span></div><h3>'+esc(p.name)+'</h3><p>'+esc(p.detail)+'</p><div class="milestone"><small>DONE WHEN</small><strong>'+esc(p.next)+'</strong></div><div class="project-link"><a class="table-link" target="_blank" rel="noreferrer" href="https://github.com/Pranesh0805-S/'+encodeURIComponent(p.repo)+'">Open repository ↗</a></div></article>').join('');
 document.getElementById('readmeParts').innerHTML=README_PARTS.map(x=>'<li>'+esc(x)+'</li>').join('');
 document.getElementById('pinnedRepos').innerHTML=PINNED.map(x=>'<span class="task-tag">'+esc(x)+'</span>').join('');
}
function renderJobs(){const statuses=['Applied','Shortlisted','Interview','Pending','Rejected'];document.getElementById('jobRows').innerHTML=state.jobs.map(j=>'<tr><td><strong>'+esc(j.role)+'</strong><br><span class="muted">'+esc(j.company)+(j.dateApplied?' · applied '+esc(shortDate(j.dateApplied)):'')+'</span></td><td>'+esc(j.location||'—')+'</td><td>'+esc(j.fit||'To assess')+'</td><td><select data-job-status="'+esc(j.id)+'">'+statuses.map(s=>'<option '+(j.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select></td><td>'+(j.next?esc(j.next)+'<br>':'')+(j.url?'<a class="table-link" target="_blank" rel="noreferrer" href="'+esc(j.url)+'">Original link ↗</a>':(j.next?'':'—'))+'</td><td><button class="text-button" data-edit-job="'+esc(j.id)+'">Edit</button> <button class="text-button task-delete" data-delete-job="'+esc(j.id)+'">Delete</button></td></tr>').join('')||'<tr><td colspan="6" class="muted">No opportunities logged yet. Add a verified opening when you find one.</td></tr>';document.getElementById('jobStats').innerHTML=[['SCREENED',state.jobs.length],['APPLIED',state.jobs.filter(j=>j.status==='Applied').length],['SHORTLISTED',state.jobs.filter(j=>j.status==='Shortlisted'||j.status==='Interview').length],['PENDING',state.jobs.filter(j=>j.status==='Pending').length]].map(x=>'<div class="job-stat"><small>'+x[0]+'</small><strong>'+x[1]+'</strong></div>').join('')}
function checkinFor(n){return state.checkins.find(c=>c.week===n)}
let reviewWeek=0;
function checkinText(c){return ['WEEK #: '+c.week,'Hours studied (target 32): '+c.hours,'Deliverable shipped? (link or "no"): '+c.shipped,'Commits this week: '+c.commits,'Open-source action (link, status): '+c.oss,'Aptitude mock score (/30): '+c.apt,'Interview questions I missed: '+c.missed,'Biggest blocker: '+c.blocker].join('\n')}
function renderCheckin(){
 const sel=document.getElementById('ciWeek');
 if(!sel.options.length)sel.innerHTML=CURRICULUM.map(c=>'<option value="'+c.n+'">Week '+c.n+'</option>').join('');
 if(!reviewWeek)reviewWeek=Math.max(1,weekOf(selectedDate));
 sel.value=String(reviewWeek);
 const ex=checkinFor(reviewWeek),autoH=fmtH(state.tasks.filter(t=>t.done&&t.week===reviewWeek).reduce((n,t)=>n+mins(t),0)/60);
 const set=(id,v)=>{document.getElementById(id).value=v};
 set('ciHours',ex?ex.hours:'');set('ciShipped',ex?ex.shipped:'');set('ciCommits',ex?ex.commits:'');set('ciOss',ex?ex.oss:'');set('ciApt',ex?ex.apt:'');set('ciMissed',ex?ex.missed:'');set('ciBlocker',ex?ex.blocker:'');
 document.getElementById('ciHint').textContent='Completed tasks this week add up to '+autoH+'h. The target is 32h.';
 document.getElementById('checkinHistory').innerHTML=state.checkins.slice().sort((a,b)=>b.week-a.week).map(c=>'<article class="history-item"><strong>Week '+c.week+' · '+esc(c.hours)+'h · mock '+esc(c.apt)+'/30</strong><p>Shipped: '+esc(c.shipped)+' · Commits: '+esc(c.commits)+' · Open source: '+esc(c.oss)+'<br>Missed questions: '+esc(c.missed)+' · Blocker: '+esc(c.blocker)+'</p></article>').join('')||'<p class="muted">Your weekly check-ins will appear here.</p>';
}
function renderOpenSource(){
 document.getElementById('ossLadder').innerHTML=OSS_LADDER.map((l,i)=>'<div class="ladder-step"><span class="ladder-n">'+(i+1)+'</span><div><strong>'+esc(l[1])+'</strong><small>'+esc(l[0])+'</small><p class="muted">'+esc(l[2])+'</p></div></div>').join('');
 document.getElementById('ossRepos').innerHTML=OSS_REPOS.map(r=>'<tr><td><a class="table-link" target="_blank" rel="noreferrer" href="'+esc(r[2])+'">'+esc(r[0])+' ↗</a></td><td>'+esc(r[1])+'</td></tr>').join('');
 document.getElementById('ossRules').innerHTML=OSS_RULES.map(x=>'<li>'+esc(x)+'</li>').join('');
 document.getElementById('ossFlow').textContent=OSS_GH.join('\n');
 document.getElementById('ossSearch').href=OSS_SEARCH;
 const merged=state.prs.filter(p=>p.status==='Merged').length,st=['Planned','Opened','In review','Merged','Closed'];
 document.getElementById('prStat').innerHTML='<strong>'+merged+'</strong> <small>of 3 merged</small>';
 document.getElementById('prBar').style.width=Math.min(100,merged/3*100)+'%';
 document.getElementById('prRows').innerHTML=state.prs.map(p=>'<tr><td><strong>'+esc(p.repo)+'</strong><br>'+(/^https:\/\//.test(p.url||'')?'<a class="table-link" target="_blank" rel="noreferrer" href="'+esc(p.url)+'">'+esc(p.title)+' ↗</a>':'<span class="muted">'+esc(p.title)+'</span>')+'</td><td>'+esc(p.kind)+'</td><td><select data-pr-status="'+esc(p.id)+'">'+st.map(s=>'<option '+(p.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select></td><td><button class="text-button task-delete" data-delete-pr="'+esc(p.id)+'">Remove</button></td></tr>').join('')||'<tr><td colspan="4" class="muted">No pull requests or issues logged yet. Your first target is a docs fix in week 2.</td></tr>';
}
function renderInterview(){
 document.getElementById('interviewApt').innerHTML=APTITUDE.map(a=>'<tr><td>Weeks '+a.weeks.join('–')+'</td><td>'+a.days.map((d,i)=>'<span class="apt-day"><b>'+['Mon','Tue','Wed','Thu','Fri'][i]+'</b> '+esc(d)+'</span>').join('')+'</td></tr>').join('');
 document.getElementById('aptLinks').innerHTML=resList(APT_PRACTICE);
 document.getElementById('interviewBank').innerHTML=QUESTION_BANK.map(q=>'<div class="topic-row layer-row"><strong>'+esc(q[0])+'</strong><span class="layer-what">'+esc(q[1])+'</span></div>').join('');
 document.getElementById('interviewDesign').innerHTML=SYSTEM_DESIGN.map(x=>'<li>'+esc(x)+'</li>').join('');
 document.getElementById('interviewRounds').innerHTML=INTERVIEW_ROUNDS.map((r,i)=>'<span class="round"><b>'+(i+1)+'</b>'+esc(r)+'</span>').join('');
 const today=todayISO();
 document.getElementById('missedList').innerHTML=state.missed.slice().sort((a,b)=>a.redoOn.localeCompare(b.redoOn)).map(m=>'<article class="lh-record missed-item'+(m.redoOn<=today?' is-due':'')+'"><strong>'+esc(m.q)+'</strong><small>'+esc(m.topic||'No topic')+' · redo on '+esc(shortDate(m.redoOn))+(m.redoOn<=today?' · due':'')+'</small><span class="missed-actions"><button class="text-button" data-missed-done="'+esc(m.id)+'">Answered well</button><button class="text-button task-delete" data-missed-del="'+esc(m.id)+'">Delete</button></span></article>').join('')||'<p class="muted tiny">Questions you miss are logged here and come back after 3 days.</p>';
 const scores=state.checkins.filter(c=>c.apt!=='').sort((a,b)=>a.week-b.week);
 document.getElementById('aptScores').innerHTML=scores.map(c=>'<div class="lh-metric"><small>WEEK '+c.week+'</small><strong>'+esc(c.apt)+'<small>/30</small></strong></div>').join('')||'<p class="muted tiny">Log your Sunday mock score in the weekly check-in.</p>';
}
function renderAll(){renderDateLabels();renderOverview();renderPlanner();renderRoadmap();renderLearning();renderProjects();renderProblems();renderJobs();renderReview();renderOpenSource();renderInterview()}
function renderLearnHarness(){
 const lh=state.learnHarness||defaults.learnHarness;
 const synced=Boolean(lh.lastSyncAt);
 document.getElementById('lhSyncStatus').textContent=synced?'SYNCED · '+new Date(lh.lastSyncAt).toLocaleDateString('en-IN'):'AWAITING FIRST IMPORT';
 document.getElementById('learnHarnessMetrics').innerHTML=[['Sessions imported',lh.sessions.length],['Concepts captured',lh.concepts.length],['Reasoning chains',lh.chains.length]].map(x=>'<div class="lh-metric"><small>'+x[0]+'</small><strong>'+x[1]+'</strong></div>').join('');
 document.getElementById('learnHarnessSessions').innerHTML=lh.sessions.slice().sort((a,b)=>(b.updatedAt||'').localeCompare(a.updatedAt||'')).slice(0,5).map(s=>'<article class="lh-record"><strong>'+esc(s.title||'Untitled session')+'</strong><small>'+esc(s.kind||'teaching')+' · '+esc(s.updatedAt?new Date(s.updatedAt).toLocaleDateString('en-IN'):'Date unavailable')+' · '+Number(s.messageCount||0)+' messages</small></article>').join('')||'<p class="muted tiny">No LearnHarness sessions imported yet.</p>';
 document.getElementById('learnHarnessConcepts').innerHTML=lh.concepts.slice(0,8).map(n=>'<article class="lh-record"><strong>'+esc(n.name||'Concept')+'</strong><small>'+esc(n.statement||'')+'</small></article>').join('')||'<p class="muted tiny">Your imported knowledge graph concepts will appear here.</p>';
 window.momentumBridge?.paint?.();
}
function exportMomentumLearningPlan(){
 downloadJson(buildMomentumLearningPlan(),'momentum-learning-plan-'+selectedDate+'.json');
 toast('Learning plan exported for LearnHarness.');
}
function importLearnHarnessBundle(raw,opts={}){
 if(!raw||raw.schema!=='momentum-learnharness-progress'||raw.version!==1||!Array.isArray(raw.sessions)||!Array.isArray(raw.concepts)||!Array.isArray(raw.chains))throw new Error('This is not a supported LearnHarness progress export.');
 const old=state.learnHarness||structuredClone(defaults.learnHarness);
 const sessions=new Map(old.sessions.map(x=>[x.id,x]));raw.sessions.forEach(x=>{if(x&&typeof x.id==='string')sessions.set(x.id,x)});
 const concepts=new Map(old.concepts.map(x=>[x.id,x]));raw.concepts.forEach(x=>{if(x&&typeof x.id==='string')concepts.set(x.id,x)});
 const chains=new Map(old.chains.map(x=>[x.id,x]));raw.chains.forEach(x=>{if(x&&typeof x.id==='string')chains.set(x.id,x)});
 state.learnHarness={...old,lastSyncAt:raw.exportedAt||new Date().toISOString(),sourceVersion:raw.version,sessions:[...sessions.values()],concepts:[...concepts.values()],chains:[...chains.values()]};
 save();if(!opts.quiet)toast('LearnHarness progress imported. Existing course progress was preserved.');
 return {sessions:state.learnHarness.sessions.length,concepts:state.learnHarness.concepts.length,chains:state.learnHarness.chains.length};
}
function downloadJson(data,filename){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function renderProblems(){
 const solved=solvedNames().length;
 const fmt=iso=>iso?new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short'}).format(new Date(iso+'T12:00:00')):'—';
 document.getElementById('problemRows').innerHTML=state.problems.map(p=>'<tr><td><strong>'+esc(p.name)+'</strong></td><td>'+esc(p.pattern||'—')+'</td><td><span class="difficulty">'+esc(p.difficulty||'—')+'</span></td><td><select data-problem-status="'+esc(p.id)+'" aria-label="Status for '+esc(p.name)+'">'+['Not started','Attempted','Solved','Revisit'].map(x=>'<option '+(p.status===x?'selected':'')+'>'+x+'</option>').join('')+'</select></td><td class="muted">'+fmt(p.lastPracticed)+(p.revisits?' · revisited ×'+p.revisits:'')+'</td><td>'+(/^https:\/\//.test(p.url||'')?'<a class="table-link" target="_blank" rel="noreferrer" href="'+esc(p.url)+'">Open ↗</a>':'—')+'</td><td><button class="text-button task-delete" data-delete-problem="'+esc(p.id)+'">Remove</button></td></tr>').join('')||'<tr><td colspan="7" class="muted">No problems logged yet.</td></tr>';
 document.getElementById('dsaCountLarge').textContent=solved;document.getElementById('dsaLargeBar').style.width=Math.min(100,solved/DSA_TARGET*100)+'%';document.getElementById('dsaPercent').textContent=Math.round(Math.min(100,solved/DSA_TARGET*100))+'% of target';
 window.applyProblemFilter?.();
}
function renderReview(){const tasks=dayTasks(),done=tasks.filter(t=>t.done).length;document.getElementById('reviewMetrics').innerHTML=[['Tasks completed today',done+' / '+tasks.length],['Focused hours this week',weeklyHours().toFixed(1)+'h'],['DSA solved',solvedNames().length],['Applications logged',state.jobs.length]].map(x=>'<div class="setting-row"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join('');document.getElementById('reflectionHistory').innerHTML=state.reflections.slice().sort((a,b)=>(b.isoDate||'').localeCompare(a.isoDate||'')).map(r=>'<article class="history-item"><strong>'+esc(r.isoDate?formatDate(r.isoDate):r.date)+' · '+esc(r.hours)+' focused hours</strong><p>'+esc(r.text)+'</p></article>').join('')||'<p class="muted">Your check-ins will appear here.</p>';const existing=state.reflections.find(r=>r.isoDate===selectedDate);const savedText=existing?existing.text:'';const moodMatch=savedText.match(/^Mood: ([^\n]+)\n\n/),winsMatch=savedText.match(/Wins \/ blockers: ([\s\S]*?)(?:\n\n|$)/);document.getElementById('reviewMood').value=moodMatch?moodMatch[1]:'';document.getElementById('reviewWins').value=winsMatch?winsMatch[1]:'';document.getElementById('reflection').value=savedText.replace(/^Mood: [^\n]+\n\n/,'').replace(/^Wins \/ blockers: [\s\S]*?(?:\n\n|$)/,'');document.getElementById('hoursInput').value=existing?existing.hours:'';document.getElementById('savedNote').textContent=existing?'Check-in saved for '+formatDate(selectedDate):'No check-in saved for this date yet.';renderCheckin()}
function openDialog(title,fields,handler){const d=document.getElementById('itemDialog'),f=document.getElementById('dialogFields');document.getElementById('dialogTitle').textContent=title;f.className='dialog-fields';f.innerHTML=fields;d.showModal();document.getElementById('dialogSave').onclick=e=>{e.preventDefault();const values={};f.querySelectorAll('[name]').forEach(x=>values[x.name]=x.value);if(handler(values)){d.close();save()}}}
function taskFields(t){return '<div class="field"><label>Task name</label><input name="title" value="'+esc(t.title||'')+'" required maxlength="100"></div><div class="field"><label>Date</label><input name="date" type="date" value="'+esc(t.date||selectedDate)+'" required></div><div class="field"><label>How long will it take? (minutes)</label><input name="minutes" type="number" min="5" max="480" step="5" value="'+esc(String(t.minutes||45))+'" required></div><div class="field"><label>What does done look like?</label><textarea name="description" rows="3">'+esc(t.description||'')+'</textarea></div><div class="field"><label>Category</label><select name="category">'+['Planning','Course','DSA','Projects','Career','Research','Practice','Review','Aptitude','Interview','Open source'].map(c=>'<option '+((t.category||'Planning')===c?'selected':'')+'>'+c+'</option>').join('')+'</select></div>'}
function addTask(){openDialog('Add a task',taskFields({date:selectedDate}),v=>{if(!v.title.trim())return false;state.tasks.push({id:uid('task'),...v,minutes:clampMin(v.minutes),order:nextOrder(state.tasks,v.date),done:false});return true})}
document.getElementById('addTaskBtn').onclick=addTask;
document.getElementById('quickAdd').onclick=()=>{view('planner');addTask()};
document.getElementById('datePrev').onclick=()=>setSelectedDate(addDays(selectedDate,-1));
document.getElementById('dateNext').onclick=()=>setSelectedDate(addDays(selectedDate,1));
document.getElementById('dateToday').onclick=()=>setSelectedDate(todayISO()<START?START:todayISO());
document.getElementById('selectedDate').onchange=e=>setSelectedDate(e.target.value);
document.getElementById('addLearningBtn').onclick=()=>openDialog('Add learning item','<div class="field"><label>Name</label><input name="name" required maxlength="100"></div><div class="field"><label>Type</label><select name="type"><option>Course</option><option>Research</option><option>Practice</option></select></div><div class="field"><label>Details / next exercise</label><textarea name="detail" rows="3"></textarea></div>',v=>{if(!v.name.trim())return false;state.learning.push({id:uid('learn'),...v,progress:0,status:'Not started'});return true});
document.getElementById('exportLearningPlan').onclick=exportMomentumLearningPlan;
document.getElementById('importLearnHarness').onclick=()=>document.getElementById('learnHarnessFile').click();
document.getElementById('learnHarnessFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{importLearnHarnessBundle(JSON.parse(await file.text()))}catch(err){toast(err.message||'Could not import LearnHarness progress.')}e.target.value=''};
document.getElementById('addProblemBtn').onclick=()=>openDialog('Log a DSA problem','<div class="field"><label>Problem name</label><input name="name" required maxlength="100"></div><div class="field"><label>Topic</label><input name="pattern" list="dsaTopics" placeholder="Choose or type a topic">'+dsaTopicDatalist()+'</div><div class="field"><label>Difficulty</label><select name="difficulty"><option>Easy</option><option>Medium</option><option>Hard</option></select></div><div class="field"><label>Status</label><select name="status"><option>Not started</option><option>Attempted</option><option>Revisit</option><option>Solved</option></select></div><div class="field"><label>LeetCode URL</label><input name="url" type="url" placeholder="https://leetcode.com/problems/..."></div>',v=>{if(!v.name.trim())return false;if(state.problems.some(p=>p.name.trim().toLowerCase()===v.name.trim().toLowerCase())){toast('That problem is already logged.');return false}const p={id:uid('dsa'),...v,builtIn:false,lastPracticed:'',revisits:0};state.problems.push(p);if(p.status==='Solved')state.solved.push(p.name);return true});
document.getElementById('addJobBtn').onclick=()=>openDialog('Add opportunity','<div class="field"><label>Job title</label><input name="role" required></div><div class="field"><label>Company</label><input name="company" required></div><div class="field"><label>Location</label><input name="location"></div><div class="field"><label>Fit assessment</label><select name="fit"><option>Strong</option><option>Possible</option><option>Stretch</option><option>Not suitable</option></select></div><div class="field"><label>Status</label><select name="status"><option>Pending</option><option>Applied</option><option>Shortlisted</option><option>Interview</option><option>Rejected</option></select></div><div class="field"><label>Date applied</label><input name="dateApplied" type="date"></div><div class="field"><label>Original job URL</label><input name="url" type="url"></div><div class="field"><label>Next action / missing skills</label><textarea name="next" rows="2"></textarea></div>',v=>{if(!v.role.trim()||!v.company.trim())return false;state.jobs.push({id:uid('job'),...v,dateApplied:v.dateApplied||(v.status==='Applied'?todayISO():'')});return true});
document.addEventListener('change',e=>{
 if(e.target.matches('[data-task]')){const t=state.tasks.find(x=>x.id===e.target.dataset.task);if(t){t.done=e.target.checked;save()}}
 if(e.target.matches('[data-job-status]')){const j=state.jobs.find(x=>x.id===e.target.dataset.jobStatus);if(j){j.status=e.target.value;if(j.status==='Applied'&&!j.dateApplied)j.dateApplied=todayISO();save()}}
 if(e.target.matches('[data-problem-status]')){const p=state.problems.find(x=>x.id===e.target.dataset.problemStatus);if(p){p.status=e.target.value;if(['Attempted','Solved','Revisit'].includes(p.status))p.lastPracticed=todayISO();if(p.status==='Revisit')p.revisits=(p.revisits||0)+1;if(p.status==='Solved'&&!state.solved.some(n=>String(n).toLowerCase()===p.name.toLowerCase()))state.solved.push(p.name);if(p.status!=='Solved')state.solved=state.solved.filter(n=>String(n).toLowerCase()!==p.name.toLowerCase());save()}}
});
document.addEventListener('click',e=>{
 const goto=e.target.closest('[data-goto]');if(goto)view(goto.dataset.goto);
 const editTask=e.target.closest('[data-edit-task]');if(editTask){const t=state.tasks.find(x=>x.id===editTask.dataset.editTask);if(t)openDialog('Edit task',taskFields(t),v=>{if(!v.title.trim())return false;const moved=v.date!==t.date;Object.assign(t,v,{minutes:clampMin(v.minutes)});if(moved)t.order=nextOrder(state.tasks.filter(x=>x!==t),v.date);return true})}
 const deleteTask=e.target.closest('[data-delete-task]');if(deleteTask){const t=state.tasks.find(x=>x.id===deleteTask.dataset.deleteTask);if(t&&confirm('Delete “'+t.title+'”?')){state.tasks=state.tasks.filter(x=>x.id!==t.id);save();toast('Task deleted.')}}
 const editLearning=e.target.closest('[data-edit-learning]');if(editLearning){const l=state.learning.find(x=>x.id===editLearning.dataset.editLearning);if(l)openDialog('Update learning progress','<div class="field"><label>Progress (0–100)</label><input name="progress" type="number" min="0" max="100" value="'+Number(l.progress||0)+'"></div><div class="field"><label>Status</label><select name="status">'+['Not started','In progress','Completed','Blocked'].map(s=>'<option '+(l.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div><div class="field"><label>What did you learn / next exercise?</label><textarea name="detail" rows="3">'+esc(l.detail)+'</textarea></div>',v=>{l.progress=Math.max(0,Math.min(100,Number(v.progress)||0));l.status=v.status;l.detail=v.detail;return true})}
 const editJob=e.target.closest('[data-edit-job]');if(editJob){const j=state.jobs.find(x=>x.id===editJob.dataset.editJob);if(j)openDialog('Edit opportunity','<div class="field"><label>Role</label><input name="role" value="'+esc(j.role)+'" required></div><div class="field"><label>Company</label><input name="company" value="'+esc(j.company)+'" required></div><div class="field"><label>Location</label><input name="location" value="'+esc(j.location||'')+'"></div><div class="field"><label>Fit</label><input name="fit" value="'+esc(j.fit||'')+'"></div><div class="field"><label>Status</label><select name="status">'+['Pending','Applied','Shortlisted','Interview','Rejected'].map(s=>'<option '+(j.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div><div class="field"><label>Date applied</label><input name="dateApplied" type="date" value="'+esc(j.dateApplied||'')+'"></div><div class="field"><label>Original URL</label><input name="url" type="url" value="'+esc(j.url||'')+'"></div><div class="field"><label>Next action</label><textarea name="next">'+esc(j.next||'')+'</textarea></div>',v=>{if(!v.role.trim()||!v.company.trim())return false;Object.assign(j,v);if(j.status==='Applied'&&!j.dateApplied)j.dateApplied=todayISO();return true})}
 const deleteJob=e.target.closest('[data-delete-job]');if(deleteJob){const j=state.jobs.find(x=>x.id===deleteJob.dataset.deleteJob);if(j&&confirm('Delete this opportunity?')){state.jobs=state.jobs.filter(x=>x.id!==j.id);save()}}
 const deleteProblem=e.target.closest('[data-delete-problem]');if(deleteProblem){const p=state.problems.find(x=>x.id===deleteProblem.dataset.deleteProblem);if(p&&confirm('Remove '+p.name+' from the problem log?')){state.problems=state.problems.filter(x=>x.id!==p.id);state.solved=state.solved.filter(n=>String(n).toLowerCase()!==p.name.toLowerCase());save()}}
});
document.getElementById('saveReflection').onclick=()=>{
 const reflection=document.getElementById('reflection').value.trim(),mood=document.getElementById('reviewMood')?.value||'',wins=document.getElementById('reviewWins')?.value.trim()||'',hours=Number(document.getElementById('hoursInput').value);
 const text=[mood?'Mood: '+mood:'',wins?'Wins / blockers: '+wins:'',reflection].filter(Boolean).join('\n\n');
 if(!text){toast('Add a short reflection first.');return}
 if(!Number.isFinite(hours)||hours<0||hours>16){toast('Enter focused hours between 0 and 16.');return}
 const old=state.reflections.find(r=>r.isoDate===selectedDate);
 if(old){old.text=text;old.hours=hours;old.date=formatDate(selectedDate)}else state.reflections.push({isoDate:selectedDate,date:formatDate(selectedDate),hours,text});
 save();document.getElementById('savedNote').textContent='Saved locally for '+formatDate(selectedDate)+'.';toast('Check-in saved on this device.')
};
document.getElementById('exportData').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='momentum-backup-'+todayISO()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Backup exported.')};
document.getElementById('importData').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const raw=JSON.parse(await file.text());if(!raw||typeof raw!=='object'||!Array.isArray(raw.tasks)||!Array.isArray(raw.projects))throw Error('Invalid backup');state=normalizeState(raw);selectedDate=state.selectedDate||selectedDate;save();toast('Backup restored on this device.')}catch{toast('Backup is invalid. Your current data was kept.')}e.target.value=''};
document.getElementById('resetData').onclick=()=>{const confirmation=prompt('This permanently resets local progress. Type RESET to continue:');if(confirmation==='RESET'){state=normalizeState(structuredClone(defaults));selectedDate=todayISO()<START?START:todayISO();save();toast('Local progress reset.')}else if(confirmation!==null)toast('Reset cancelled. Type RESET exactly to confirm.')};
document.getElementById('loadDemoData')?.addEventListener('click',()=>{if(confirm('Replace the current workspace with the built-in sample plan? Export a backup first if you want to keep this data.')){state=normalizeState(structuredClone(defaults));selectedDate=START;save();toast('Sample workspace loaded.')}});
document.getElementById('resetData').setAttribute('aria-describedby','resetWarning');
const dsaTopicDatalist=()=>'<datalist id="dsaTopics">'+DSA_TOPICS.map(t=>'<option value="'+esc(t)+'">').join('')+'</datalist>';
function overdueTasks(){const today=todayISO();return state.tasks.filter(t=>!t.done&&!t.optional&&t.date<today&&t.date>=START)}
function carryOverBanner(){
 const late=overdueTasks();if(!late.length)return '';
 return '<div class="carry-banner" role="status"><span><strong>'+late.length+' unfinished task'+(late.length===1?'':'s')+' from earlier days</strong> · '+fmtMins(late.reduce((n,t)=>n+mins(t),0))+'. Each task should be finished on its own day, so move them to today or tick them off.</span><button class="secondary-button" data-move-overdue>Move to today</button></div>';
}
function moveOverdueToToday(){
 const late=overdueTasks();if(!late.length)return;
 const today=todayISO()<START?START:todayISO();
 late.forEach(t=>{t.date=today;t.order=nextOrder(state.tasks.filter(x=>x!==t),today)});
 selectedDate=today;save();toast(late.length+' task'+(late.length===1?'':'s')+' moved to today.');
}
let calCollapsed=false;try{calCollapsed=localStorage.getItem('momentum-cal-collapsed')==='1'}catch{}
function renderProgrammeCalendar(){
 const el=document.getElementById('programmeCalendar');if(!el)return;
 const today=todayISO(),byDate=new Map();
 state.tasks.forEach(t=>{const e=byDate.get(t.date)||{n:0,d:0,r:0};e.n++;if(t.done)e.d++;else if(!t.optional)e.r++;byDate.set(t.date,e)});
 const long=iso=>new Intl.DateTimeFormat('en-IN',{weekday:'long',day:'numeric',month:'long'}).format(new Date(iso+'T12:00:00'));
 const short=iso=>new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short'}).format(new Date(iso+'T12:00:00'));
 // rows start on Monday: a set-up row (Sat 19 and Sun 20 Dec only) and then the 8 programme weeks
 const rows=[{label:'Start',sub:short(START)+'–'+short(addDays(START,1)),first:addDays(WEEK1,-7),from:5}].concat(roadmap.map((w,wi)=>({label:'Week '+(wi+1),sub:w[1],first:addDays(WEEK1,wi*7),from:0})));
 const html=rows.map((row,ri)=>{
  const days=Array.from({length:7},(_,d)=>d<row.from?null:addDays(row.first,d));
  const hasSel=days.includes(selectedDate);
  if(calCollapsed&&!hasSel)return '';
  let wn=0,wd=0;
  const cells=days.map(iso=>{
   if(!iso)return '<span class="cal-blank"></span>';
   const e=byDate.get(iso)||{n:0,d:0,r:0};wn+=e.n;wd+=e.d;
   const cls=(iso===selectedDate?' is-selected':'')+(iso===today?' is-today':'')+(e.n&&e.d===e.n?' is-complete':'')+(iso<today&&e.r>0?' is-missed':'')+(e.n===0?' is-empty':'');
   return '<button class="cal-day'+cls+'" data-cal-date="'+iso+'" title="'+esc(long(iso)+' · '+e.d+'/'+e.n+' done')+'" aria-label="'+esc(long(iso))+': '+e.d+' of '+e.n+' tasks done"'+(iso===selectedDate?' aria-current="date"':'')+'><strong>'+Number(iso.slice(8))+'</strong><i class="cal-bar"><b style="width:'+(e.n?Math.round(e.d/e.n*100):0)+'%"></b></i></button>';
  }).join('');
  return '<div class="cal-week"><div class="cal-week-label"><strong>'+(ri===0?'Start':'W'+ri)+'</strong><small>'+esc(row.sub)+'</small></div><div class="cal-days">'+cells+'</div><span class="cal-count">'+wd+'/'+wn+'</span></div>';
 }).join('');
 el.innerHTML='<div class="panel-heading"><div><span class="eyebrow">SET-UP DAYS + 8 WEEKS</span><h2>Programme calendar</h2></div><button class="text-button" data-cal-toggle aria-expanded="'+(!calCollapsed)+'">'+(calCollapsed?'Show all weeks':'Show this week only')+'</button></div><div class="cal-head" aria-hidden="true"><span></span><div class="cal-days">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>'<span>'+x+'</span>').join('')+'</div><span></span></div><div class="cal-grid">'+html+'</div>';
}
document.addEventListener('click',e=>{
 const cal=e.target.closest('[data-cal-date]');if(cal){setSelectedDate(cal.dataset.calDate);return}
 if(e.target.closest('[data-move-overdue]'))moveOverdueToToday();
 if(e.target.closest('[data-cal-toggle]')){calCollapsed=!calCollapsed;try{localStorage.setItem('momentum-cal-collapsed',calCollapsed?'1':'0')}catch{}renderProgrammeCalendar()}
});
// ---- Open source, interview log, weekly check-in and LearnHarness prompts ----
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.matches&&d.matches('details.cur-week')){const n=Number(d.dataset.week);if(d.open){openWeeks.add(n);openWeeks.delete(-n)}else{openWeeks.delete(n);openWeeks.add(-n)}}},true);
document.addEventListener('click',e=>{
 const ct=e.target.closest('[data-copy-teach]');if(ct){const t=state.tasks.find(x=>x.id===ct.dataset.copyTeach);if(t&&t.teach)copyText(t.teach,'Teach prompt copied. Paste it into LearnHarness.')}
 const tw=e.target.closest('[data-teach-week]');if(tw){const c=CURRICULUM[Number(tw.dataset.teachWeek)],d=c&&c.days[Number(tw.dataset.teachDay)];if(d)copyText(teachPrompt(c,d),'Teach prompt copied. Paste it into LearnHarness.')}
 const dp=e.target.closest('[data-delete-pr]');if(dp&&confirm('Remove this entry?')){state.prs=state.prs.filter(p=>p.id!==dp.dataset.deletePr);save()}
 const md=e.target.closest('[data-missed-done]');if(md){state.missed=state.missed.filter(m=>m.id!==md.dataset.missedDone);save();toast('Nice. Removed from the redo list.')}
 const mx=e.target.closest('[data-missed-del]');if(mx){state.missed=state.missed.filter(m=>m.id!==mx.dataset.missedDel);save()}
});
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('[data-pr-status]');if(s){const p=state.prs.find(x=>x.id===s.dataset.prStatus);if(p){p.status=s.value;save()}}});
document.getElementById('jobRoles').innerHTML=JOB_ROLES.map(x=>'<span class="task-tag">'+esc(x)+'</span>').join('');document.getElementById('jobRounds').innerHTML=INTERVIEW_ROUNDS.map((r,i)=>'<span class="round"><b>'+(i+1)+'</b>'+esc(r)+'</span>').join('');document.getElementById('groundRules').innerHTML=GROUND_RULES.map(x=>'<li>'+esc(x)+'</li>').join('');
document.getElementById('addPrBtn').onclick=()=>openDialog('Log a pull request or issue','<div class="field"><label>Repository</label><input name="repo" placeholder="run-llama/llama_index" required maxlength="100"></div><div class="field"><label>Title</label><input name="title" required maxlength="140"></div><div class="field"><label>Link</label><input name="url" type="url" placeholder="https://github.com/..."></div><div class="field"><label>Type</label><select name="kind"><option>Docs fix</option><option>Issue</option><option>Code or test</option><option>Example</option></select></div><div class="field"><label>Status</label><select name="status"><option>Planned</option><option>Opened</option><option>In review</option><option>Merged</option><option>Closed</option></select></div>',v=>{if(!v.repo.trim()||!v.title.trim())return false;state.prs.push({id:uid('pr'),...v});return true});
document.getElementById('addMissedBtn').onclick=()=>openDialog('Log a missed question','<div class="field"><label>Question</label><textarea name="q" rows="3" required maxlength="300"></textarea></div><div class="field"><label>Topic</label><select name="topic">'+QUESTION_BANK.map(q=>'<option>'+esc(q[0])+'</option>').join('')+'<option>Aptitude</option><option>Coding</option></select></div>',v=>{if(!v.q.trim())return false;const d=todayISO();state.missed.push({id:uid('q'),q:v.q.trim(),topic:v.topic,date:d,redoOn:addDays(d,3)});return true});
document.getElementById('ciWeek').onchange=e=>{reviewWeek=Number(e.target.value);renderCheckin()};
function readCheckin(){
 const g=id=>document.getElementById(id).value.trim(),num=id=>g(id)===''?'':Number(g(id));
 const hours=num('ciHours'),apt=num('ciApt'),commits=num('ciCommits');
 if(hours===''||!Number.isFinite(hours)||hours<0||hours>80){toast('Enter hours studied between 0 and 80.');return null}
 if(apt!==''&&(!Number.isFinite(apt)||apt<0||apt>30)){toast('Mock score must be between 0 and 30.');return null}
 if(commits!==''&&(!Number.isFinite(commits)||commits<0)){toast('Commits must be a number.');return null}
 return {week:reviewWeek,hours,shipped:g('ciShipped')||'no',commits:commits===''?0:commits,oss:g('ciOss')||'none',apt,missed:g('ciMissed')||'none',blocker:g('ciBlocker')||'none'};
}
document.getElementById('saveCheckin').onclick=()=>{const c=readCheckin();if(!c)return;const i=state.checkins.findIndex(x=>x.week===c.week);if(i>=0)state.checkins[i]=c;else state.checkins.push(c);save();toast('Week '+c.week+' check-in saved.')};
document.getElementById('copyCheckin').onclick=()=>{const c=readCheckin();if(c)copyText(checkinText(c),'Check-in copied. Paste it into your Sunday chat.')};

renderAll();
