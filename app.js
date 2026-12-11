'use strict';

const START = '2026-12-11';
const WEEK_TARGET = 35;
const DSA_TARGET = 40;
const WEEK1 = '2026-12-14';
const roadmap = [
 ['WEEK 01','Dec 14–20','Setup & baseline',['Python basics, collections, NumPy and Pandas intro','Audit Momentum and the main projects','Git/GitHub workflow and documentation','Resume and job-pipeline cleanup'],'Python/NumPy/Pandas recap · one small DevMate or Agent Guard deliverable · first mock interview'],
 ['WEEK 02','Dec 21–27','Data analysis & SQL',['Pandas filtering, groupby, merge and aggregation','Data visualisation fundamentals','SQL: SELECT, joins and subqueries','Agent Guard evaluation workflow and DevMate docs'],'One analysis notebook · a polished repository · SQL and Python interview practice'],
 ['WEEK 03','Dec 28–Jan 3','Machine learning foundations',['ML workflow, features, labels and train/test split','Regression and classification metrics','Feature engineering and preprocessing','Banking Loan Risk and Agent Guard experiments'],'A baseline ML model · evaluation report · updated README'],
 ['WEEK 04','Jan 4–10','LLMs, Hugging Face & RAG',['Transformer and LLM concepts','Hugging Face Hub, datasets and model loading','Embeddings, vector search and retrieval','rag-assistant ingestion and retrieval pipeline'],'An end-to-end RAG mini demo'],
 ['WEEK 05','Jan 11–17','Backend & software engineering',['Node.js, Express, HTTP, REST and API design','MongoDB schema design and queries','JWT, authentication and security basics','Testing and debugging fundamentals'],'One finished backend feature · cleaned-up repos with READMEs'],
 ['WEEK 06','Jan 18–24','DSA consolidation',['Arrays, strings, hash maps, two pointers, sliding window','Binary search and sorting','Stacks, queues and linked lists','Recursion and tree fundamentals'],'A timed mixed DSA assessment · strongest project improved and documented'],
 ['WEEK 07','Jan 25–31','Portfolio & interviews',['Tailor the resume and target roles','Backend, data/ML and LLM/RAG interview revision','Aptitude and HR interview practice','Polish the 2–3 strongest project demos'],'A full technical mock interview · 2–3 polished demos'],
 ['WEEK 08','Feb 1–7','Consolidation & delivery',['Python, SQL, backend, ML and RAG revision','Finish the priority portfolio deliverables','Full interview simulation','Review outcomes and plan the next 4 weeks'],'Final skills reassessment · published updates · next-cycle plan']
];
const seedTasks = [
 ['09:00','Workspace setup & planning','Create folders, central tracker and record baseline.','Planning'],
 ['09:30','Data Analytics Masters 2026','Inspect curriculum, start the first lesson and note five concepts.','Course'],
 ['11:00','C++ DSA foundations','Revise Big-O, arrays and loops; attempt Two Sum.','DSA'],
 ['12:00','GitHub portfolio assessment','Review DevMate, Agent Guard and docrot; write next milestones.','Projects'],
 ['14:00','Job search & career management','Review two fresher opportunities and record fit, gaps and original links.','Career'],
 ['15:30','DevMate V3 planning','Plan a base-model versus fine-tuned evaluation and define metrics.','Projects'],
 ['16:30','Python practical revision','Write a program for average, maximum and minimum values.','Practice'],
 ['17:15','Daily review','Update course, DSA, projects, job pipeline and blockers.','Review']
];
const defaults = {
 tasks: seedTasks.map((x,i)=>({id:'task-'+i,date:START,time:x[0],title:x[1],description:x[2],category:x[3],done:false})),
 solved:[],hours:0,jobs:[],reflections:[],
 learning:[
  {id:'learn-1',name:'Data Analytics Masters 2026',type:'Course',progress:0,status:'Not started',detail:'Start with the course curriculum and introductory modules.'},
  {id:'learn-2',name:'Claude courses',type:'Course',progress:35,status:'In progress',detail:'Claude 101 completed; select the next course after reviewing gaps.'},
  {id:'learn-3',name:'C++ DSA foundations',type:'Practice',progress:0,status:'Starting',detail:'Complexity, arrays, loops and basic problem-solving.'},
  {id:'learn-4',name:'LLM & Hugging Face foundations',type:'Research',progress:0,status:'Queued',detail:'Begin after Python and data foundations.'}
 ],
 topics:[['Python for data analysis','Week 1–2'],['NumPy and Pandas','Week 2–3'],['Neural networks','Week 3'],['LLM / Transformers','Week 4'],['Hugging Face & LoRA','Week 4'],['RAG evaluation','Week 5'],['AI agents & tool use','Week 6'],['Multi-agent systems','Week 6–7']],
 projects:[
  {name:'DevMate V3',repo:'DevMate-finetuning',priority:'High',detail:'Qwen3-0.6B fine-tuning with LoRA; Python client, FastAPI, Docker and CI.',next:'Create a reproducible base-vs-adapter evaluation set.'},
  {name:'Agent Guard',repo:'Agent-Guard',priority:'High',detail:'Three-layer guard against prompt injection in tool-using agents.',next:'Complete independent evaluation; report attack and harmless-task outcomes.'},
  {name:'docrot',repo:'docrot',priority:'High',detail:'Audits published npm README code examples for confirmed breakage.',next:'Expand tests for ESM/CommonJS, exports and edge cases.'},
  {name:'DocuMind / RAG Assistant',repo:'rag-assistant',priority:'Medium',detail:'Multi-document RAG with page-level citations and user data isolation.',next:'Complete evaluation results, screenshots and API deployment documentation.'},
  {name:'JobAlert Bot',repo:'JobAlert-Bot',priority:'Medium',detail:'WhatsApp Business Cloud API job extraction and relevance matching.',next:'Plan multi-listing extraction and production onboarding.'},
  {name:'Envoy',repo:'Envoy',priority:'Medium',detail:'AI Gmail workbench with approval-gated inbox actions.',next:'Add screenshots and tests for the approval queue.'}
 ],
 problems:[{id:'dsa-two-sum',name:'Two Sum',pattern:'Hash map / arrays',difficulty:'Easy',status:'Not started',url:'https://leetcode.com/problems/two-sum/'}],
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

// ---- Programme plan: the user's own 8-week plan, Monday-Saturday (Sunday is rest). Days carry durations, not clock times. ----
// Each day: [main learning topic, project block, job/interview activity]
const PLAN_DAYS = [
 [['Python basics: syntax, loops, functions','Momentum audit and priority list','Resume and job pipeline cleanup'],['Python collections: lists, dicts, sets','DevMate V3: inspect model, data and evaluation','Apply to 1–2 suitable roles'],['NumPy fundamentals and exercises','Agent Guard: define evaluation cases','Python/project interview practice'],['Pandas basics and data cleaning','docrot: inspect issues and README','Apply and track applications'],['Git/GitHub workflow and documentation','JobAlert-Bot: inspect and choose next feature','Aptitude and communication practice'],['Python/NumPy/Pandas recap','Complete one small DevMate or Agent Guard deliverable','Mock interview and weekly review']],
 [['Python functions, modules and exceptions','Pandas filtering, sorting and grouping','Job applications'],['Pandas groupby, merge and aggregation','Agent Guard: implement first evaluation workflow','Explain one project aloud'],['Data visualization fundamentals','DevMate V3: improve evaluation script/docs','Apply to relevant roles'],['SQL SELECT, WHERE, GROUP BY','docrot: implement/fix one scoped issue','SQL and Python interview questions'],['SQL joins and subqueries','JobAlert-Bot: implement one useful feature','Applications and follow-ups'],['Python/Pandas/SQL recap','Build a small analysis notebook and polish a repo','Mock interview and weekly review']],
 [['ML workflow, datasets, features and labels','Banking Loan Risk: explore and clean data','Job applications'],['Train/test split, leakage and evaluation','Build a baseline ML model','ML interview fundamentals'],['Regression concepts and metrics','Agent Guard: test cases and evaluation report','Apply to roles'],['Classification, confusion matrix, precision/recall','Banking Loan Risk: classification experiment','Explain model metrics'],['Feature engineering and preprocessing','DevMate V3: run evaluation and record results','Applications and interview prep'],['ML recap and notebook improvement','Integrate project findings and update README','Mock technical interview']],
 [['Transformer and LLM concepts','DevMate V3: inference and model-card review','Job applications'],['Hugging Face Hub, datasets and model loading','DevMate V3: usage examples and tests','LLM interview questions'],['Embeddings and semantic similarity','rag-assistant: document ingestion and chunking','Apply to roles'],['Vector search and retrieval','rag-assistant: retrieval pipeline','Explain RAG architecture'],['RAG evaluation, grounding and citations','Envoy Mail: inspect architecture and milestone','Applications and follow-ups'],['LLM/RAG recap','Build an end-to-end RAG mini demo and polish','Mock interview']],
 [['Node.js and Express revision','Momentum: fix highest-priority usability issue','Job applications'],['HTTP, REST, status codes and API design','docrot: tests, error handling or package quality','Backend interview questions'],['MongoDB schema design and queries','JobAlert-Bot: improve backend/data flow','Apply to roles'],['JWT, authentication and security basics','Agent Guard: improve test coverage/report','Explain one backend project'],['Testing fundamentals and debugging','Envoy Mail or rag-assistant: finish one feature','Applications and interview prep'],['Backend recap and API practice','GitHub cleanup, README, screenshots and setup','Mock interview']],
 [['Arrays, strings and hash-map patterns','Finish one high-priority project feature','Tailor resume and apply'],['Two pointers and sliding window','Project tests and bug fixes','DSA explanation practice'],['Binary search and sorting','Project deployment/documentation','Applications and follow-ups'],['Stacks, queues and linked-list basics','Project integration and quality checks','Technical interview practice'],['Recursion and tree fundamentals','Improve strongest portfolio project','Applications and interview prep'],['Mixed DSA timed mini-assessment','Portfolio review and project demo practice','Mock interview and weekly review']],
 [['Review target roles and tailor resume','Polish DevMate V3 presentation','Apply to 2 well-matched roles'],['Backend/full-stack interview revision','Polish Agent Guard demo and documentation','Apply to 2 roles'],['Python/data/ML interview revision','Polish Banking Loan Risk project','Follow up on applications'],['LLM/RAG interview revision','Polish rag-assistant or Envoy Mail','Apply to 2 roles'],['Aptitude and verbal reasoning','Portfolio website and GitHub cleanup','Mock HR interview'],['Full technical mock interview','Finalize 2–3 strongest project demos','Job pipeline audit']],
 [['Python, SQL and data revision','Finish highest-priority portfolio deliverable','Apply to suitable roles'],['Backend, API and database revision','Final project tests and bug fixes','Interview preparation'],['ML, LLM and RAG revision','Finalize project READMEs and demos','Apply and follow up'],['Mixed DSA pattern revision and timed assessment','Portfolio and GitHub audit','Mock technical interview'],['Full technical interview simulation','Momentum: review outcomes and set next-cycle goals','Job pipeline and follow-ups'],['Final skills reassessment','Publish project updates and plan next 4 weeks','Close 8-week cycle']]
];
// LeetCode topic for each day (null = timed re-attempt of an earlier problem; 'mix' = a medium from topics already covered)
const LC_TOPICS = [
 ['Arrays & Hashing','Arrays & Hashing','Arrays & Hashing','Arrays & Hashing','Arrays & Hashing','Arrays & Hashing'],
 ['Arrays & Hashing','Two Pointers','Two Pointers','Arrays & Hashing','Two Pointers','Arrays & Hashing'],
 ['Two Pointers','Sliding Window','Two Pointers','Sliding Window','Arrays & Hashing','Sliding Window'],
 ['Binary Search','Binary Search','Stack','Stack','Binary Search','Stack'],
 ['Linked List','Stack','Linked List','Stack','Linked List','Linked List'],
 ['Arrays & Hashing','Sliding Window','Binary Search','Stack','Trees','mix'],
 ['Trees','Graphs','Heap / Priority Queue','Backtracking','1-D DP',null],
 ['Trees','Graphs','Linked List','mix',null,null]
];
function buildProgrammePlan(){
 const rank={Easy:0,Medium:1,Hard:2},used=new Set(['two-sum']),twoSum=DSA_LIBRARY.find(r=>r[0]==='two-sum'),seq=[],out=[];
 const take=(topic,wi)=>{
  let pool=DSA_LIBRARY.filter(r=>!used.has(r[0])&&r[3]!=='Hard'&&(topic==='mix'?r[3]==='Medium':r[2]===topic));
  if(wi<2&&topic!=='mix'&&!pool.some(r=>r[3]==='Easy'))pool=DSA_LIBRARY.filter(r=>!used.has(r[0])&&r[3]==='Easy');
  if(!pool.length)pool=DSA_LIBRARY.filter(r=>!used.has(r[0])&&r[3]!=='Hard');
  pool.sort((a,b)=>wi<4?rank[a[3]]-rank[b[3]]:rank[b[3]]-rank[a[3]]);
  const r=pool[0];used.add(r[0]);return r;
 };
 const mk=(iso,list)=>(title,description,category,minutes,url,extra)=>list.push({id:'plan-'+iso+'-'+(list.length+1),date:iso,title,description,category,minutes,order:list.length+1,done:false,auto:true,...(url?{url}:{}),...(extra||{})});
 // Lead-in: Fri 11 keeps the hand-written seed tasks; Sat 12 is a light set-up day; Sun 13 is rest.
 {
  const iso=addDays(START,1),list=[],add=mk(iso,list);
  add('Set up your tools','Check Python, VS Code, Git and a C++ compiler all run. Fix anything that does not.','Practice',45);
  add('Revisit: Two Sum','Solve it again in C++ without notes, then say the approach out loud.','DSA',30,dsaUrl('two-sum'));
  add('Plan Week 1 and review progress','Read next week\'s plan and pick the first task for Monday.','Planning',30);
  out.push(...list);
  const rest=[];mk(addDays(START,2),rest)('Rest day','Optional: 30–45 minutes of light revision only. Rest properly.','Review',40,'',{optional:true});out.push(...rest);
 }
 for(let wi=0;wi<8;wi++){
  const rows=PLAN_DAYS[wi];
  for(let d=0;d<7;d++){
   const iso=addDays(WEEK1,wi*7+d),list=[],add=mk(iso,list),k=wi*6+d;
   if(d===6){add('Rest day','Optional: 30–45 minutes of light revision only. Rest properly.','Review',40,'',{optional:true});out.push(...list);continue}
   const [topic,project,job]=rows[d];
   let lc;const t=LC_TOPICS[wi][d];
   if(t===null){const earlier=seq.slice(0,k).filter(Boolean);lc={r:earlier[Math.max(0,earlier.length-1-(wi===6?6:3))]||twoSum,review:true}}
   else lc={r:take(t,wi),review:false};
   seq[k]=lc.r;
   const back=d===5?k-6:k-2,rev=(back>=0&&seq[back])?seq[back]:twoSum;
   add('Plan the day and review yesterday','Look at yesterday\'s unfinished tasks, then choose the one thing that matters most today.','Planning',30);
   add('Learn: '+topic,'Main learning block. Write three lines on what you can now explain.','Course',90);
   add('Hands-on practice: '+topic,'Practise the morning topic: type it out, run it and change it until it makes sense.','Practice',75);
   add((lc.review?'LeetCode (timed re-attempt): ':'LeetCode: ')+lc.r[1]+' ('+lc.r[3]+')','Topic: '+lc.r[2]+'. 30 minutes in C++. If stuck, study the concept, close the solution, then code it yourself.','DSA',30,dsaUrl(lc.r[0]));
   add('Project: '+project,'Make one small, committed step. Note what is left.','Projects',90);
   add('DSA revision: '+rev[1],'Re-solve from scratch (the '+(d===5?'1-week':'2-day')+' repeat). Note the pattern, approach, time/space complexity and mistakes.','DSA',45,dsaUrl(rev[0]));
   add('Career: '+job,'Quality over quantity: record fit, gaps and original links in Job pipeline.','Career',60);
   add('Review, GitHub update and tomorrow\'s plan','Tick what is done, push your work and write tomorrow\'s first task.','Review',30);
   out.push(...list);
  }
 }
 return out;
}
function normalizeState(raw){
 const s={...structuredClone(defaults),...(raw&&typeof raw==='object'?raw:{})};
 ['tasks','solved','jobs','reflections','learning','topics','projects','problems'].forEach(k=>{if(!Array.isArray(s[k]))s[k]=structuredClone(defaults[k])});
 if(!s.learnHarness||typeof s.learnHarness!=='object')s.learnHarness=structuredClone(defaults.learnHarness);
 ['sessions','concepts','chains'].forEach(k=>{if(!Array.isArray(s.learnHarness[k]))s.learnHarness[k]=[]});
 s.tasks=s.tasks.map((t,i)=>({...t,id:String(t.id||uid('task')),date:t.date||START,time:String(t.time||''),title:String(t.title||'Untitled task'),description:String(t.description||''),category:String(t.category||'Planning'),done:Boolean(t.done)}));
 migrateTaskDurations(s.tasks);
 if((s.planVersion||0)<3){s.tasks=s.tasks.filter(t=>!(t.auto&&!t.done));const keep=new Set(s.tasks.filter(t=>t.auto).map(t=>t.date));buildProgrammePlan().forEach(t=>{if(t.date!==START&&!keep.has(t.date))s.tasks.push(t)});s.planVersion=3}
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
let selectedDate=state.selectedDate|| (todayISO()<START?START:todayISO());
function save(){state.selectedDate=selectedDate;try{localStorage.setItem('momentum-data',JSON.stringify(state));renderAll()}catch{toast('Storage is full or unavailable. Export a backup before continuing.')}}
function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600)}
function solvedNames(){return [...new Set([...state.solved,...state.problems.filter(p=>p.status==='Solved').map(p=>p.name)].map(n=>String(n).trim().toLowerCase()).filter(Boolean))]}
function weekStart(iso){const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function weeklyHours(){const start=weekStart(selectedDate),end=addDays(start,6);return state.reflections.reduce((sum,r)=>r.isoDate&&r.isoDate>=start&&r.isoDate<=end?sum+(Number(r.hours)||0):sum,0)}
function dayTasks(){return state.tasks.filter(t=>t.date===selectedDate).sort((a,b)=>(Number(a.order)||0)-(Number(b.order)||0))}
function dayLabel(iso){return new Intl.DateTimeFormat('en-IN',{weekday:'short',day:'numeric',month:'short'}).format(new Date(iso+'T12:00:00'))}
function view(name){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));document.querySelectorAll('.nav-item[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));const names={overview:'Overview',planner:'Daily planner',roadmap:'8-week roadmap',learning:'Learning tracker',projects:'Projects & GitHub',leetcode:'DSA practice',jobs:'Job pipeline',review:'Weekly review',settings:'Settings & backup'};document.getElementById('crumb').textContent=names[name]||'Overview';closeSidebar();window.scrollTo({top:0,behavior:'smooth'})}
function openSidebar(){document.getElementById('sidebar').classList.add('open');document.getElementById('sidebarBackdrop').classList.add('show');document.body.classList.add('nav-open')}
function closeSidebar(){document.getElementById('sidebar').classList.remove('open');document.getElementById('sidebarBackdrop').classList.remove('show');document.body.classList.remove('nav-open')}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.view)));
document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.goto)));
document.getElementById('mobileMenu')?.addEventListener('click',()=>document.getElementById('sidebar').classList.contains('open')?closeSidebar():openSidebar());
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
 document.getElementById('weekChip').innerHTML=w?'<span class="chip-dot"></span> WEEK '+String(w).padStart(2,'0')+' <strong>'+esc(roadmap[w-1][2].toUpperCase())+'</strong>':'<span class="chip-dot"></span> GETTING STARTED <strong>SET-UP DAYS</strong>';
}
function renderOverview(){
 const tasks=dayTasks(),done=tasks.filter(t=>t.done).length,solved=solvedNames().length,applied=state.jobs.filter(j=>j.status==='Applied').length;
 document.getElementById('tasksStat').innerHTML=done+' <small>/ '+tasks.length+'</small>';
 document.getElementById('tasksBar').style.width=(tasks.length?done/tasks.length*100:0)+'%';
 document.getElementById('hoursStat').innerHTML=weeklyHours().toFixed(1).replace(/\.0$/,'')+'h <small>/ '+WEEK_TARGET+'h</small>';
 document.getElementById('hoursBar').style.width=Math.min(100,weeklyHours()/WEEK_TARGET*100)+'%';
 document.getElementById('dsaStat').innerHTML=solved+' <small>problems</small>';
 document.getElementById('dsaBar').style.width=Math.min(100,solved/DSA_TARGET*100)+'%';
 document.getElementById('jobsStat').innerHTML=applied+' <small>submitted</small>';
 document.getElementById('jobsBar').style.width=Math.min(100,applied/8*100)+'%';
 document.getElementById('todayTasks').innerHTML=tasks.map(t=>'<div class="task-row"><input class="task-check" type="checkbox" data-task="'+esc(t.id)+'" '+(t.done?'checked':'')+' aria-label="Complete '+esc(t.title)+'"><span class="task-time">'+esc(fmtMins(mins(t)))+'</span><span class="task-name '+(t.done?'done':'')+'">'+esc(t.title)+'</span><span class="task-tag">'+esc(t.category)+'</span></div>').join('')||'<div class="empty-state"><span class="empty-icon">✦</span><strong>A little room to focus.</strong><p>No tasks planned for this day yet.</p><button class="text-button" data-goto="planner">Add your first task →</button></div>';
 document.getElementById('weekRhythm').innerHTML=[['MON','Learn + build'],['TUE','Learn + build'],['WED','Learn + build'],['THU','Learn + build'],['FRI','Learn + build'],['SAT','Recap + mock'],['SUN','Rest']].map((d,i)=>'<div class="day-cell '+(i===((new Date(selectedDate+'T12:00:00').getDay()+6)%7)?'current':'')+'"><strong>'+d[0]+'</strong><small>'+d[1]+'</small><i></i></div>').join('');
}
function renderPlanner(){
 const tasks=dayTasks(),done=tasks.filter(t=>t.done).length;
 document.getElementById('plannedTaskCount').textContent=tasks.length;document.getElementById('selectedTaskSummary').textContent=tasks.length+' planned · '+done+' completed · '+fmtMins(tasks.reduce((n,t)=>n+mins(t),0))+' of focus';document.getElementById('scheduleList').innerHTML=carryOverBanner()+'<div class="planner-progress"><strong>'+done+' of '+tasks.length+' tasks completed</strong><span>'+ (tasks.length?Math.round(done/tasks.length*100):0)+'%</span></div>'+tasks.map(t=>'<article class="schedule-item '+(t.done?'is-done':'')+'"><span class="schedule-time">'+esc(fmtMins(mins(t)))+'</span><i class="timeline-dot"></i><div class="schedule-body"><div class="schedule-title-row"><strong>'+esc(t.title)+'</strong><span class="schedule-actions"><button class="text-button" data-edit-task="'+esc(t.id)+'">Edit</button><button class="text-button task-delete" data-delete-task="'+esc(t.id)+'" aria-label="Delete task">Delete</button></span></div><p>'+esc(t.description)+'</p><small>'+esc(t.category)+(/^https:\/\//.test(t.url||'')?' · <a class="table-link" target="_blank" rel="noreferrer" href="'+esc(t.url)+'">Open problem ↗</a>':'')+'</small></div></article>').join('')||'<div class="empty-state"><span class="empty-icon">＋</span><strong>No tasks for this date</strong><p>Add a task or move to another day.</p></div>';
 renderProgrammeCalendar();
}
function renderRoadmap(){document.getElementById('roadmapList').innerHTML=roadmap.map((w,i)=>'<article class="roadmap-card"><div class="roadmap-week">'+w[0]+'<small>'+w[1]+'</small></div><div><h3>'+esc(w[2])+'</h3><p>'+(i===0?'Your starting point':'Build progressively on the previous week.')+'</p><ul>'+w[3].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div><div class="roadmap-outcome"><strong>WEEKLY OUTPUT</strong>'+esc(w[4])+'</div></article>').join('')}
function renderLearning(){document.getElementById('learningGrid').innerHTML=state.learning.map(l=>'<article class="learning-card"><div class="learning-card-head"><span class="task-tag">'+esc(l.type)+'</span><span class="muted">'+esc(l.status)+'</span></div><h3>'+esc(l.name)+'</h3><p>'+esc(l.detail)+'</p><div class="progress-track"><i style="width:'+Math.max(0,Math.min(100,Number(l.progress)||0))+'%"></i></div><div class="learning-card-foot"><small>'+Number(l.progress||0)+'% complete</small><button class="text-button" data-edit-learning="'+esc(l.id)+'">Update ↗</button></div></article>').join('')||'<div class="empty-state">No learning items yet.</div>';document.getElementById('topicQueue').innerHTML=state.topics.map(t=>'<div class="topic-row"><strong>'+esc(t[0])+'</strong><span>'+esc(t[1])+'</span></div>').join('');renderLearnHarness()}
function renderLearnHarness(){
 const lh=state.learnHarness||defaults.learnHarness;
 const synced=Boolean(lh.lastSyncAt);
 document.getElementById('lhSyncStatus').textContent=synced?'SYNCED · '+new Date(lh.lastSyncAt).toLocaleDateString('en-IN'):'AWAITING FIRST IMPORT';
 document.getElementById('learnHarnessMetrics').innerHTML=[['Sessions imported',lh.sessions.length],['Concepts captured',lh.concepts.length],['Reasoning chains',lh.chains.length]].map(x=>'<div class="lh-metric"><small>'+x[0]+'</small><strong>'+x[1]+'</strong></div>').join('');
 document.getElementById('learnHarnessSessions').innerHTML=lh.sessions.slice().sort((a,b)=>(b.updatedAt||'').localeCompare(a.updatedAt||'')).slice(0,5).map(s=>'<article class="lh-record"><strong>'+esc(s.title||'Untitled session')+'</strong><small>'+esc(s.kind||'teaching')+' · '+esc(s.updatedAt?new Date(s.updatedAt).toLocaleDateString('en-IN'):'Date unavailable')+' · '+Number(s.messageCount||0)+' messages</small></article>').join('')||'<p class="muted tiny">No LearnHarness sessions imported yet.</p>';
 document.getElementById('learnHarnessConcepts').innerHTML=lh.concepts.slice(0,8).map(n=>'<article class="lh-record"><strong>'+esc(n.name||'Concept')+'</strong><small>'+esc(n.statement||'')+'</small></article>').join('')||'<p class="muted tiny">Your imported knowledge graph concepts will appear here.</p>';
 window.momentumBridge?.paint?.();
}
function buildMomentumLearningPlan(){
 const tasks=state.tasks.filter(t=>t.date===selectedDate&&['Course','Research','Practice'].includes(t.category)).map(t=>({title:t.title,description:t.description,category:t.category,time:fmtMins(mins(t)),minutes:mins(t),done:t.done}));
 return {schema:'momentum-learning-plan',version:1,exportedAt:new Date().toISOString(),programme:{name:'Momentum 8-week learning programme',startDate:START,selectedDate},focus:tasks,learning:state.learning.map(({id,name,type,progress,status,detail})=>({id,name,type,progress,status,detail})),topics:state.topics.map(t=>({name:t[0],week:t[1]}))};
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
function renderProjects(){document.getElementById('projectGrid').innerHTML=state.projects.map(p=>'<article class="project-card"><div class="project-card-top"><span class="task-tag">'+esc(p.repo)+'</span><span class="priority '+(p.priority==='Medium'?'medium':'')+'">'+esc(p.priority)+' priority</span></div><h3>'+esc(p.name)+'</h3><p>'+esc(p.detail)+'</p><div class="milestone"><small>NEXT MILESTONE</small><strong>'+esc(p.next)+'</strong></div><div class="project-link"><a class="table-link" target="_blank" rel="noreferrer" href="https://github.com/Pranesh0805-S/'+encodeURIComponent(p.repo)+'">Open repository ↗</a></div></article>').join('')}
function renderProblems(){
 const solved=solvedNames().length;
 const fmt=iso=>iso?new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short'}).format(new Date(iso+'T12:00:00')):'—';
 document.getElementById('problemRows').innerHTML=state.problems.map(p=>'<tr><td><strong>'+esc(p.name)+'</strong></td><td>'+esc(p.pattern||'—')+'</td><td><span class="difficulty">'+esc(p.difficulty||'—')+'</span></td><td><select data-problem-status="'+esc(p.id)+'" aria-label="Status for '+esc(p.name)+'">'+['Not started','Attempted','Solved','Revisit'].map(x=>'<option '+(p.status===x?'selected':'')+'>'+x+'</option>').join('')+'</select></td><td class="muted">'+fmt(p.lastPracticed)+(p.revisits?' · revisited ×'+p.revisits:'')+'</td><td>'+(/^https:\/\//.test(p.url||'')?'<a class="table-link" target="_blank" rel="noreferrer" href="'+esc(p.url)+'">Open ↗</a>':'—')+'</td><td><button class="text-button task-delete" data-delete-problem="'+esc(p.id)+'">Remove</button></td></tr>').join('')||'<tr><td colspan="7" class="muted">No problems logged yet.</td></tr>';
 document.getElementById('dsaCountLarge').textContent=solved;document.getElementById('dsaLargeBar').style.width=Math.min(100,solved/DSA_TARGET*100)+'%';document.getElementById('dsaPercent').textContent=Math.round(Math.min(100,solved/DSA_TARGET*100))+'% of target';
 window.applyProblemFilter?.();
}
function renderJobs(){const statuses=['Applied','Shortlisted','Interview','Pending','Rejected'];document.getElementById('jobRows').innerHTML=state.jobs.map(j=>'<tr><td><strong>'+esc(j.role)+'</strong><br><span class="muted">'+esc(j.company)+'</span></td><td>'+esc(j.location||'—')+'</td><td>'+esc(j.fit||'To assess')+'</td><td><select data-job-status="'+esc(j.id)+'">'+statuses.map(s=>'<option '+(j.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select></td><td>'+(j.url?'<a class="table-link" target="_blank" rel="noreferrer" href="'+esc(j.url)+'">Original link ↗</a>':'—')+'</td><td><button class="text-button" data-edit-job="'+esc(j.id)+'">Edit</button> <button class="text-button task-delete" data-delete-job="'+esc(j.id)+'">Delete</button></td></tr>').join('')||'<tr><td colspan="6" class="muted">No opportunities logged yet. Add a verified opening when you find one.</td></tr>';document.getElementById('jobStats').innerHTML=[['SCREENED',state.jobs.length],['APPLIED',state.jobs.filter(j=>j.status==='Applied').length],['SHORTLISTED',state.jobs.filter(j=>j.status==='Shortlisted'||j.status==='Interview').length],['PENDING',state.jobs.filter(j=>j.status==='Pending').length]].map(x=>'<div class="job-stat"><small>'+x[0]+'</small><strong>'+x[1]+'</strong></div>').join('')}
function renderReview(){const tasks=dayTasks(),done=tasks.filter(t=>t.done).length;document.getElementById('reviewMetrics').innerHTML=[['Tasks completed today',done+' / '+tasks.length],['Focused hours this week',weeklyHours().toFixed(1)+'h'],['DSA solved',solvedNames().length],['Applications logged',state.jobs.length]].map(x=>'<div class="setting-row"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join('');document.getElementById('reflectionHistory').innerHTML=state.reflections.slice().sort((a,b)=>(b.isoDate||'').localeCompare(a.isoDate||'')).map(r=>'<article class="history-item"><strong>'+esc(r.isoDate?formatDate(r.isoDate):r.date)+' · '+esc(r.hours)+' focused hours</strong><p>'+esc(r.text)+'</p></article>').join('')||'<p class="muted">Your check-ins will appear here.</p>';const existing=state.reflections.find(r=>r.isoDate===selectedDate);const savedText=existing?existing.text:'';const moodMatch=savedText.match(/^Mood: ([^\n]+)\n\n/),winsMatch=savedText.match(/Wins \/ blockers: ([\s\S]*?)(?:\n\n|$)/);document.getElementById('reviewMood').value=moodMatch?moodMatch[1]:'';document.getElementById('reviewWins').value=winsMatch?winsMatch[1]:'';document.getElementById('reflection').value=savedText.replace(/^Mood: [^\n]+\n\n/,'').replace(/^Wins \/ blockers: [\s\S]*?(?:\n\n|$)/,'');document.getElementById('hoursInput').value=existing?existing.hours:'';document.getElementById('savedNote').textContent=existing?'Check-in saved for '+formatDate(selectedDate):'No check-in saved for this date yet.'}
function renderAll(){renderDateLabels();renderOverview();renderPlanner();renderRoadmap();renderLearning();renderProjects();renderProblems();renderJobs();renderReview()}
function openDialog(title,fields,handler){const d=document.getElementById('itemDialog'),f=document.getElementById('dialogFields');document.getElementById('dialogTitle').textContent=title;f.className='dialog-fields';f.innerHTML=fields;d.showModal();document.getElementById('dialogSave').onclick=e=>{e.preventDefault();const values={};f.querySelectorAll('[name]').forEach(x=>values[x.name]=x.value);if(handler(values)){d.close();save()}}}
function taskFields(t){return '<div class="field"><label>Task name</label><input name="title" value="'+esc(t.title||'')+'" required maxlength="100"></div><div class="field"><label>Date</label><input name="date" type="date" value="'+esc(t.date||selectedDate)+'" required></div><div class="field"><label>How long will it take? (minutes)</label><input name="minutes" type="number" min="5" max="480" step="5" value="'+esc(String(t.minutes||45))+'" required></div><div class="field"><label>What does done look like?</label><textarea name="description" rows="3">'+esc(t.description||'')+'</textarea></div><div class="field"><label>Category</label><select name="category">'+['Planning','Course','DSA','Projects','Career','Research','Practice','Review'].map(c=>'<option '+((t.category||'Planning')===c?'selected':'')+'>'+c+'</option>').join('')+'</select></div>'}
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
document.getElementById('addJobBtn').onclick=()=>openDialog('Add opportunity','<div class="field"><label>Job title</label><input name="role" required></div><div class="field"><label>Company</label><input name="company" required></div><div class="field"><label>Location</label><input name="location"></div><div class="field"><label>Fit assessment</label><select name="fit"><option>Strong</option><option>Possible</option><option>Stretch</option><option>Not suitable</option></select></div><div class="field"><label>Status</label><select name="status"><option>Pending</option><option>Applied</option><option>Shortlisted</option><option>Interview</option><option>Rejected</option></select></div><div class="field"><label>Original job URL</label><input name="url" type="url"></div><div class="field"><label>Next action / missing skills</label><textarea name="next" rows="2"></textarea></div>',v=>{if(!v.role.trim()||!v.company.trim())return false;state.jobs.push({id:uid('job'),...v});return true});
document.addEventListener('change',e=>{
 if(e.target.matches('[data-task]')){const t=state.tasks.find(x=>x.id===e.target.dataset.task);if(t){t.done=e.target.checked;save()}}
 if(e.target.matches('[data-job-status]')){const j=state.jobs.find(x=>x.id===e.target.dataset.jobStatus);if(j){j.status=e.target.value;save()}}
 if(e.target.matches('[data-problem-status]')){const p=state.problems.find(x=>x.id===e.target.dataset.problemStatus);if(p){p.status=e.target.value;if(['Attempted','Solved','Revisit'].includes(p.status))p.lastPracticed=todayISO();if(p.status==='Revisit')p.revisits=(p.revisits||0)+1;if(p.status==='Solved'&&!state.solved.some(n=>String(n).toLowerCase()===p.name.toLowerCase()))state.solved.push(p.name);if(p.status!=='Solved')state.solved=state.solved.filter(n=>String(n).toLowerCase()!==p.name.toLowerCase());save()}}
});
document.addEventListener('click',e=>{
 const goto=e.target.closest('[data-goto]');if(goto)view(goto.dataset.goto);
 const editTask=e.target.closest('[data-edit-task]');if(editTask){const t=state.tasks.find(x=>x.id===editTask.dataset.editTask);if(t)openDialog('Edit task',taskFields(t),v=>{if(!v.title.trim())return false;const moved=v.date!==t.date;Object.assign(t,v,{minutes:clampMin(v.minutes)});if(moved)t.order=nextOrder(state.tasks.filter(x=>x!==t),v.date);return true})}
 const deleteTask=e.target.closest('[data-delete-task]');if(deleteTask){const t=state.tasks.find(x=>x.id===deleteTask.dataset.deleteTask);if(t&&confirm('Delete “'+t.title+'”?')){state.tasks=state.tasks.filter(x=>x.id!==t.id);save();toast('Task deleted.')}}
 const editLearning=e.target.closest('[data-edit-learning]');if(editLearning){const l=state.learning.find(x=>x.id===editLearning.dataset.editLearning);if(l)openDialog('Update learning progress','<div class="field"><label>Progress (0–100)</label><input name="progress" type="number" min="0" max="100" value="'+Number(l.progress||0)+'"></div><div class="field"><label>Status</label><select name="status">'+['Not started','In progress','Completed','Blocked'].map(s=>'<option '+(l.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div><div class="field"><label>What did you learn / next exercise?</label><textarea name="detail" rows="3">'+esc(l.detail)+'</textarea></div>',v=>{l.progress=Math.max(0,Math.min(100,Number(v.progress)||0));l.status=v.status;l.detail=v.detail;return true})}
 const editJob=e.target.closest('[data-edit-job]');if(editJob){const j=state.jobs.find(x=>x.id===editJob.dataset.editJob);if(j)openDialog('Edit opportunity','<div class="field"><label>Role</label><input name="role" value="'+esc(j.role)+'" required></div><div class="field"><label>Company</label><input name="company" value="'+esc(j.company)+'" required></div><div class="field"><label>Location</label><input name="location" value="'+esc(j.location||'')+'"></div><div class="field"><label>Fit</label><input name="fit" value="'+esc(j.fit||'')+'"></div><div class="field"><label>Status</label><select name="status">'+['Pending','Applied','Shortlisted','Interview','Rejected'].map(s=>'<option '+(j.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div><div class="field"><label>Original URL</label><input name="url" type="url" value="'+esc(j.url||'')+'"></div><div class="field"><label>Next action</label><textarea name="next">'+esc(j.next||'')+'</textarea></div>',v=>{if(!v.role.trim()||!v.company.trim())return false;Object.assign(j,v);return true})}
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
 // rows start on Monday: a lead-in row (Dec 7 week, only Fri 11 onward used) and then the 8 programme weeks
 const rows=[{label:'Start',sub:short(START)+'–'+short(addDays(START,2)),first:addDays(WEEK1,-7),from:4}].concat(roadmap.map((w,wi)=>({label:'Week '+(wi+1),sub:w[1],first:addDays(WEEK1,wi*7),from:0})));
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
 el.innerHTML='<div class="panel-heading"><div><span class="eyebrow">ALL 8 WEEKS</span><h2>Programme calendar</h2></div><button class="text-button" data-cal-toggle aria-expanded="'+(!calCollapsed)+'">'+(calCollapsed?'Show all weeks':'Show this week only')+'</button></div><div class="cal-head" aria-hidden="true"><span></span><div class="cal-days">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>'<span>'+x+'</span>').join('')+'</div><span></span></div><div class="cal-grid">'+html+'</div>';
}
document.addEventListener('click',e=>{
 const cal=e.target.closest('[data-cal-date]');if(cal){setSelectedDate(cal.dataset.calDate);return}
 if(e.target.closest('[data-move-overdue]'))moveOverdueToToday();
 if(e.target.closest('[data-cal-toggle]')){calCollapsed=!calCollapsed;try{localStorage.setItem('momentum-cal-collapsed',calCollapsed?'1':'0')}catch{}renderProgrammeCalendar()}
});
renderAll();
