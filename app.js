'use strict';
/* Momentum: a week-by-week AI/ML course with a job tracker. Local-first: no login, no accounts, data stays in this browser. */
const START = '2026-12-19';
const WEEK_TARGET = 32;
const WEEK1 = '2026-12-21';
const PLAN_VERSION = 6;
const defaults = {
 tasks:[],jobs:[],reflections:[],learning:[],
 topics:LAYERS.map(l=>[l[0].replace(/^\d+ · /,''),l[2]]),
 prs:[],missed:[],checkins:[],track:{academy:{},n8n:{}},
 learnHarness:{lastSyncAt:null,sessions:[],concepts:[],chains:[],sourceVersion:1,planImportedAt:null,plan:null}
};
const todayISO = () => {const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const addDays = (iso,n) => {const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const uid = prefix => prefix+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
const today = () => todayISO()<START?START:todayISO();
const clampMin = v => Math.min(480,Math.max(5,Math.round(Number(v)||45)));
const mins = t => clampMin(t&&t.minutes);
const fmtMins = m => m<60?m+' min':Math.floor(m/60)+'h'+(m%60?' '+(m%60)+'m':'');
const parseClock = s => {const m=String(s||'').match(/(\d{1,2}):(\d{2})/);return m?Number(m[1])*60+Number(m[2]):null};
const nextOrder = (tasks,date) => tasks.filter(t=>t.date===date).reduce((m,t)=>Math.max(m,Number(t.order)||0),0)+1;
const shortDate = iso => new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric'}).format(new Date(iso+'T12:00:00'));
const longDate = iso => new Intl.DateTimeFormat('en-IN',{weekday:'long',day:'numeric',month:'long'}).format(new Date(iso+'T12:00:00'));
const dowDate = iso => new Intl.DateTimeFormat('en-IN',{weekday:'short',day:'numeric',month:'short'}).format(new Date(iso+'T12:00:00'));
const plain = s => String(s||'').replace(/`/g,'');
const $ = id => document.getElementById(id);
function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600)}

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

// ---- The plan: AI/ML engineer roadmap (19 Dec 2026). Durations only, no clock times. ----
const roadmap = CURRICULUM.map((w,i)=>{const a=addDays(WEEK1,i*7),b=addDays(a,6),sm=shortDate(a).split(' ')[0],em=shortDate(b).split(' ')[0];return ['WEEK 0'+w.n,sm+' '+Number(a.slice(8))+'–'+(sm===em?'':em+' ')+Number(b.slice(8)),w.theme,w.days.map(d=>d.topic),w.ship]});
const WEEK_SHORT=['Python and data','Classical ML','Deep learning','Transformers','RAG','Evals','Agents and MCP','Serving and MLOps'];
const SHIP_SHORT=['ml-foundations notebook','Tabular model with a results table','NumPy net and a CIFAR-10 CNN','Sentiment fine-tune and a mini GPT','rag-assistant v2 on Qdrant','Eval report with numbers','Envoy as a LangGraph and MCP agent','Dockerized service, CI and a live demo'];
const PHASES=[[1,'Foundations','Python, data and classical ML'],[3,'Deep learning and transformers','PyTorch, attention and Hugging Face'],[5,'LLM applications','RAG, evals and agents'],[8,'Ship it','Serving, Docker and CI']];
const LC_PLAN = [['hash','hash','hash'],['hash','two','two'],['two','two','window'],['search','search','window'],['search','stack','window'],['hash','two','search'],['stack','window','mix'],['mix','mix','mix']];
const LC_TOPIC = {hash:['Arrays and hash maps','https://leetcode.com/tag/hash-table/'],two:['Two pointers','https://leetcode.com/tag/two-pointers/'],window:['Sliding window','https://leetcode.com/tag/sliding-window/'],search:['Binary search','https://leetcode.com/tag/binary-search/'],stack:['Stacks','https://leetcode.com/tag/stack/'],mix:['Mixed topics','https://leetcode.com/problemset/']};
const weekOf = iso => iso<WEEK1?0:Math.min(8,Math.floor((new Date(iso+'T12:00:00')-new Date(WEEK1+'T12:00:00'))/604800000)+1);
const buildTitle=t=>{const f=t.split(/(?<=\.)\s/)[0].replace(/\.$/,'');return f.length<=72?f:f.slice(0,72).replace(/\s+\S*$/,'')+'…'};
function teachPrompt(w,day){
 const names=day.res.map(r=>r.t).join('; ');
 return 'I am in week '+w.n+' of my AI/ML engineer roadmap ("'+w.theme+'"). Today\'s topic: '+day.topic+'.\n\nTeach it to me in segments:\n1. A 5-minute intuition with one worked example.\n2. Three quick checks for understanding, one at a time, waiting for my answer each time.\n3. Then ask me to teach it back in 90 seconds and grade my explanation honestly.\n4. Finish by asking these interview questions, one at a time: '+day.q.join(' | ')+'\n\nResources I am using: '+names+'.\nWeek deliverable: '+w.ship+(w.math?'\nMath note: '+w.math:'');
}
function buildProgrammePlan(){
 const out=[];
 const mk=(iso,list)=>(title,description,category,minutes,url,extra)=>list.push({id:'plan-'+iso+'-'+(list.length+1),date:iso,title,description,category,minutes,order:list.length+1,done:false,auto:true,...(url?{url}:{}),...(extra||{})});
 [[START,[0,1]],[addDays(START,1),[2,3,4]]].forEach(([iso,idx])=>{const list=[],add=mk(iso,list);idx.forEach(i=>{const k=KICKOFF[i];add(k[0],k[3],k[1],k[2],k[1]==='Aptitude'?L.ibix.u:'',{week:0})});out.push(...list)});
 for(let wi=0;wi<8;wi++){
  const w=CURRICULUM[wi],jobs=w.n>=6;let lcN=0;
  for(let d=0;d<7;d++){
   const iso=addDays(WEEK1,wi*7+d),list=[],add=mk(iso,list);
   if(d<5){
    const day=w.days[d],coding=d%2===0;
    add('Learn: '+day.topic,'Work through the linked resources, then teach it back aloud in 90 seconds. Commit your notes.','Course',80,day.res[0].u,{week:w.n,resources:day.res,teach:teachPrompt(w,day),questions:day.q,segment:true});
    add('Build: '+buildTitle(day.build),day.build+' Commit before you stop.','Projects',coding?70:100,'',{week:w.n});
    if(coding){const lc=LC_TOPIC[LC_PLAN[wi][lcN++]];add('Coding: one '+(wi<3?'easy':'easy or medium')+' problem · '+lc[0],'Pick an unsolved problem from the LeetCode topic list. 30 minutes in Python. Talk through the approach before typing. Taken from the Build block on coding days.','Coding',30,lc[1],{week:w.n})}
    add('Aptitude: '+aptitudeTopic(w.n,d),'Timed 30-minute set. Redo every wrong answer tomorrow.','Aptitude',30,L.ibix.u,{week:w.n});
    add('Interview: 5 questions aloud','Answer each in 90 seconds, then check it. Log misses in interview-bank.md and redo them in 3 days.','Interview',30,'',{week:w.n,questions:day.q});
    if(jobs){add('Career: apply to 5 roles','Career pages, LinkedIn Jobs, Wellfound, Internshala, campus portal. Log each one in the job tracker.','Career',45,'',{week:w.n});if(d===1||d===3)add('Career: send 3 cold messages','Who you are, one project with a number, one thing you liked about their product, and a 15-minute ask.','Career',30,'',{week:w.n})}
   } else if(d===5){
    add('Build the week '+w.n+' deliverable','Ship by Sunday: '+plain(w.ship),'Projects',w.n%2===0?195:240,'',{week:w.n});
    add('Open source: '+w.oss,'Read CONTRIBUTING.md first. Comment on the issue before you start.','Open source',120,OSS_SEARCH,{week:w.n});
    if(jobs)add('Career: follow up on applications older than 7 days','Short, polite follow-up with the link to your best project.','Career',30,'',{week:w.n});
    if(w.n%2===0)add('DSA mock round: 2 problems in 45 minutes','Timed, in Python, no hints. Say your approach and complexity aloud before you code. Pick two unsolved problems from the topics you practised this fortnight. Taken from the Saturday Build block.','Coding',45,'https://leetcode.com/problemset/',{week:w.n});
   } else {
    add('Finish the week '+w.n+' deliverable','Sunday gate: '+plain(w.ship),'Projects',165,'',{week:w.n});
    add('README and push','Five parts: the problem, an architecture picture, a results table, a run-it block and what you would improve next.','Projects',60,'',{week:w.n});
    add('Aptitude mock: 30 questions in 30 minutes','Log your score in the weekly check-in. Redo wrong answers tomorrow.','Aptitude',45,L.ibix.u,{week:w.n});
    add('Mock interview','Ask yourself 5 questions from this week, no notes. '+w.interviewPrep+(w.n>=5?' Also practise two system-design prompts: "Design a RAG chatbot for company documents" and "How would you evaluate and monitor an LLM feature in production?"':''),'Interview',60,'',{week:w.n});
    add('Weekly check-in','Fill in the check-in. If the deliverable is missing, repeat it before any new topic.','Review',30,'',{week:w.n});
    if(jobs)add('Career: update the tracker','List which interviews are coming.','Career',20,'',{week:w.n});
   }
   out.push(...list);
  }
 }
 return out;
}
const JOB_STATUSES=['Pending','Applied','Shortlisted','Interview','Rejected'],JOB_FITS=['Strong','Possible','Stretch','Not suitable'];
const str=(v,n=300)=>String(v==null?'':v).slice(0,n);
const isoOrEmpty=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v||''))?String(v):'';
const safeUrl=v=>{try{const u=new URL(String(v||''));return u.protocol==='https:'||u.protocol==='http:'?u.href:''}catch{return''}};
function cleanJob(j){return {id:str(j.id||uid('job'),60),role:str(j.role,160),company:str(j.company,160),location:str(j.location,120),fit:JOB_FITS.includes(j.fit)?j.fit:'Possible',status:JOB_STATUSES.includes(j.status)?j.status:'Pending',dateApplied:isoOrEmpty(j.dateApplied),followUp:isoOrEmpty(j.followUp),contact:str(j.contact,160),resume:str(j.resume,80),url:safeUrl(j.url),next:str(j.next,600)}}
function validateBackup(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('This file is not a Momentum backup.');
 if(!Array.isArray(raw.tasks)||raw.tasks.length>6000||!raw.tasks.every(t=>t&&typeof t==='object'))throw Error('The task list in this backup is not valid.');
 if(raw.jobs!==undefined&&(!Array.isArray(raw.jobs)||raw.jobs.length>3000||!raw.jobs.every(j=>j&&typeof j==='object')))throw Error('The job list in this backup is not valid.');
 if(raw.checkins!==undefined&&!Array.isArray(raw.checkins))throw Error('The check-ins in this backup are not valid.');
 return raw;
}
function normalizeState(raw){
 const s={...structuredClone(defaults),...(raw&&typeof raw==='object'?raw:{})};
 ['tasks','jobs','reflections','learning','topics','prs','missed','checkins'].forEach(k=>{if(!Array.isArray(s[k]))s[k]=structuredClone(defaults[k])});
 if(!s.track||typeof s.track!=='object')s.track={};['academy','n8n'].forEach(k=>{if(!s.track[k]||typeof s.track[k]!=='object'||Array.isArray(s.track[k]))s.track[k]={}});
 if(!s.learnHarness||typeof s.learnHarness!=='object')s.learnHarness=structuredClone(defaults.learnHarness);
 ['sessions','concepts','chains'].forEach(k=>{if(!Array.isArray(s.learnHarness[k]))s.learnHarness[k]=[]});
 s.tasks=s.tasks.map(t=>({...t,id:String(t.id||uid('task')),date:t.date||START,time:String(t.time||''),title:String(t.title||'Untitled task'),description:String(t.description||''),category:String(t.category||'Planning'),done:Boolean(t.done)}));
 migrateTaskDurations(s.tasks);
 if((s.planVersion||0)<PLAN_VERSION){
  const doneIds=new Set(s.tasks.filter(t=>t.auto&&t.done).map(t=>t.id));
  s.tasks=s.tasks.filter(t=>!t.auto&&t.date>=START);
  buildProgrammePlan().forEach(t=>{if(doneIds.has(t.id))t.done=true;s.tasks.push(t)});
  s.learning=[];s.topics=structuredClone(defaults.topics);s.planVersion=PLAN_VERSION;
 }
 s.jobs=s.jobs.filter(j=>j&&typeof j==='object').map(cleanJob);
 return s;
}
function loadState(){try{return normalizeState(JSON.parse(localStorage.getItem('momentum-data')||'{}'))}catch{return normalizeState(structuredClone(defaults))}}
let state=loadState();
try{localStorage.setItem('momentum-data',JSON.stringify(state))}catch{}
function save(){try{localStorage.setItem('momentum-data',JSON.stringify(state));renderAll()}catch{toast('Storage is full or unavailable. Export a backup before continuing.')}}
function weekStart(iso){const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return addDays(iso,-((d.getDay()+6)%7))}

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
// ---- Shared bits ----
const KIND_ICON={video:'▶',course:'◆',doc:'≡',practice:'✎'};
const resLink=r=>'<a class="res-link" target="_blank" rel="noreferrer" href="'+esc(r.u)+'" title="'+(r.c?'Confirmed by a web search while this plan was built':'Official page, not opened while this plan was built')+'"><span class="res-kind" aria-hidden="true">'+(KIND_ICON[r.k]||'↗')+'</span><span>'+esc(r.t)+'</span>'+(r.c?'<em title="Link confirmed">✓</em>':'')+'</a>';
const resList=res=>res&&res.length?'<div class="res-list">'+res.map(resLink).join('')+'</div>':'';
function copyText(text,msg){
 const done=()=>toast(msg||'Copied.');
 const fallback=()=>{const ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch{toast('Could not copy. Select the text manually.')}ta.remove()};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done,fallback);else fallback();
}
const catLabel=c=>c==='Course'?'Learn':c==='Projects'?'Build':c;
const curWeek=()=>Math.max(1,weekOf(todayISO()));
const weekLessons=n=>state.tasks.filter(t=>t.week===n&&t.segment);
const dayTasks=iso=>state.tasks.filter(t=>t.date===iso).sort((a,b)=>(Number(a.order)||0)-(Number(b.order)||0));
const openKeys=new Set();
let weekView=1,jobView='table',jobQuery='',reviewWeek=0;
const set=(id,v)=>{const el=$(id);if(el)el.innerHTML=v};

function taskRow(t,dayIdx){
 const showDesc=!t.segment&&!t.questions&&!(t.category==='Projects'&&dayIdx>=0&&dayIdx<5);
 return '<li class="task'+(t.done?' is-done':'')+'"><label class="task-main"><input class="task-check" type="checkbox" data-task="'+esc(t.id)+'" '+(t.done?'checked':'')+'><span><span class="t-title">'+esc(t.title)+'</span>'+(showDesc&&t.description?'<small class="t-desc">'+esc(t.description)+'</small>':'')+'</span></label><span class="t-meta"><span class="t-cat">'+esc(catLabel(t.category))+'</span><span class="t-min">'+esc(fmtMins(mins(t)))+'</span>'+(/^https:\/\//.test(t.url||'')&&!t.resources?'<a class="t-link" target="_blank" rel="noreferrer" href="'+esc(t.url)+'">Open ↗</a>':'')+'<button class="icon-text" data-edit-task="'+esc(t.id)+'" aria-label="Edit '+esc(t.title)+'">Edit</button></span></li>';
}
function taskList(iso,dayIdx){
 const list=dayTasks(iso);
 return '<ul class="task-list">'+(list.map(t=>taskRow(t,dayIdx)).join('')||'<li class="task muted">Nothing planned.</li>')+'</ul>';
}

// ---- Home ----
function renderHome(){
 const w=curWeek(),c=CURRICULUM[w-1],ld=weekLessons(w).filter(t=>t.done).length;
 const total=state.tasks.filter(t=>t.segment).length,done=state.tasks.filter(t=>t.segment&&t.done).length;
 const ci=state.checkins.find(x=>x.week===w),shipped=ci&&String(ci.shipped).toLowerCase()!=='no';
 const started=done>0||todayISO()>=WEEK1;
 $('heroCta').textContent=started?'Continue Week '+w:'Start Week 1';$('heroCta').href='#/week/'+(started?w:1);
 const code=['# this_week.py','week = '+w,'theme = "'+WEEK_SHORT[w-1]+'"','ship_by_sunday = "'+SHIP_SHORT[w-1]+'"','lessons_done = '+ld+'  # of 5','','assert shipped, "Repeat the deliverable first."'];
 set('heroCode',code.map((l,i)=>'<div class="code-line"><span class="ln">'+(i+1)+'</span><span class="lc">'+esc(l)+'</span></div>').join(''));
 set('heroOut','<div class="out-cmd">$ python this_week.py</div><div>Week '+w+' of 8 · '+ld+'/5 lessons done</div><div class="'+(shipped?'out-ok':'out-warn')+'">Sunday gate: '+(shipped?'passed':'open')+'</div>');
 $('heroCaption').textContent='Your real week, from your own progress. Tick lessons off and this panel updates.';
 $('pathCount').textContent=done+' of '+total+' daily lessons complete';
 $('pathBar').style.width=(total?done/total*100:0)+'%';
 let out='';
 roadmap.forEach((r,i)=>{
  const ph=PHASES.find(p=>p[0]===i+1);if(ph)out+='<h3 class="phase"><span>'+esc(ph[1])+'</span><small>'+esc(ph[2])+'</small></h3>';
  const cc=CURRICULUM[i],l=weekLessons(cc.n).filter(t=>t.done).length;
  out+='<a class="lesson-row'+(cc.n===w?' is-current':'')+(l===5?' is-complete':'')+'" href="#/week/'+cc.n+'"><span class="lesson-n">Week '+cc.n+'<small>'+esc(r[1])+'</small></span><span class="lesson-main"><strong>'+esc(cc.theme)+'</strong><span>Ship: '+esc(plain(cc.ship))+'</span></span><span class="lesson-meta"><span class="count">'+l+'/5</span><span class="open">Open week →</span></span></a>';
 });
 set('pathList',out);
 const td=today(),tl=dayTasks(td);
 $('todayLabel').textContent=longDate(td);
 set('todayList','<ul class="task-list">'+(tl.map(t=>taskRow(t,-1)).join('')||'<li class="task muted">Nothing planned today.</li>')+'</ul>');
 $('todayWeek').href='#/week/'+Math.max(1,weekOf(td));
 set('shipGrid',FLAGSHIPS.map(f=>'<article class="card"><span class="eyebrow">'+esc(f[1])+'</span><h3>'+esc(f[0])+'</h3><p>'+esc(plain(f[2]))+'</p><p class="done-when"><b>Done when</b> '+esc(plain(f[3]))+'</p></article>').join(''));
 set('groundRules',GROUND_RULES.map(x=>'<li>'+esc(x)+'</li>').join(''));
 const ap=state.jobs.filter(j=>j.status==='Applied').length,iv=state.jobs.filter(j=>j.status==='Shortlisted'||j.status==='Interview').length;
 $('jobTeaser').innerHTML='<strong>'+state.jobs.length+'</strong> saved · <strong>'+ap+'</strong> applied · <strong>'+iv+'</strong> interviewing';
}

// ---- Week page ----
function renderWeek(){
 const n=weekView,c=CURRICULUM[n-1],r=roadmap[n-1];if(!c)return;
 const ls=weekLessons(n),ld=ls.filter(t=>t.done).length,td=todayISO();
 $('weekEyebrow').textContent='Week '+n+' of 8 · '+r[1];
 $('weekTitle').textContent=c.theme;
 set('weekLane',weekLane(n));
 $('weekShip').innerHTML='<b>Ship by Sunday:</b> '+esc(plain(c.ship));
 $('weekMeta').innerHTML='<span><b>Interview prep</b>'+esc(c.interviewPrep)+'</span><span><b>Open source</b>'+esc(c.oss)+'</span><span><b>Progress</b>'+ld+' of 5 lessons</span>'+(c.math?'<span><b>Note</b>'+esc(c.math)+'</span>':'');
 $('weekPrev').hidden=n===1;$('weekPrev').href='#/week/'+(n-1);$('weekNext').hidden=n===8;$('weekNext').href='#/week/'+(n+1);
 let out='';
 for(let d=0;d<7;d++){
  const iso=addDays(WEEK1,(n-1)*7+d),isToday=iso===td;
  if(d<5){
   const day=c.days[d],t=state.tasks.find(x=>x.date===iso&&x.segment);
   out+='<article class="day-card'+(isToday?' is-today':'')+(t&&t.done?' is-done':'')+'" id="day-'+iso+'"><header class="day-head"><span class="day-tag">Lesson '+(d+1)+' of 5</span><span class="day-date">'+esc(dowDate(iso))+(isToday?' · today':'')+'</span></header><h3>'+esc(day.topic)+'</h3>'+resList(day.res)+'<div class="build-box"><b>Build today</b><p>'+esc(day.build)+'</p></div>'+taskList(iso,d)+'<details data-key="q-'+n+'-'+d+'"'+(openKeys.has('q-'+n+'-'+d)?' open':'')+'><summary>5 interview questions to answer aloud</summary><ol>'+day.q.map(q=>'<li>'+esc(q)+'</li>').join('')+'</ol></details><div class="day-actions"><button class="btn primary" data-teach-week="'+(n-1)+'" data-teach-day="'+d+'">Copy LearnHarness prompt</button><button class="btn" data-add-task="'+iso+'">Add a task</button></div></article>';
  } else {
   const sat=d===5;
   out+='<article class="day-card weekend'+(isToday?' is-today':'')+'" id="day-'+iso+'"><header class="day-head"><span class="day-tag">'+(sat?'Saturday':'Sunday gate')+'</span><span class="day-date">'+esc(dowDate(iso))+(isToday?' · today':'')+'</span></header><h3>'+(sat?'Build the deliverable and do the open-source action':'Ship it, take the mock, check in')+'</h3><p class="muted">'+(sat?'6 hours. Ship target: '+esc(plain(c.ship)):'6 hours. If it is not shipped, next week\'s new topic waits.')+'</p>'+taskList(iso,d)+'<div class="day-actions">'+(sat?'<a class="btn" target="_blank" rel="noreferrer" href="'+esc(OSS_SEARCH)+'">Find good first issues ↗</a>':'<a class="btn primary" href="#/checkin">Open the weekly check-in</a>')+'<button class="btn" data-add-task="'+iso+'">Add a task</button></div></article>';
  }
 }
 set('weekDays',out);
}

// ---- Job tracker ----
const dueJobs=()=>state.jobs.filter(j=>j.followUp&&j.followUp<=todayISO()&&j.status!=='Rejected').sort((a,b)=>a.followUp.localeCompare(b.followUp));
function jobMatches(j){const q=jobQuery.trim().toLowerCase();return !q||[j.role,j.company,j.location,j.status,j.next].join(' ').toLowerCase().includes(q)}
function renderJobs(){
 const statuses=['Pending','Applied','Shortlisted','Interview','Rejected'];
 set('jobStats',[['SAVED',state.jobs.length],['APPLIED',state.jobs.filter(j=>j.status==='Applied').length],['INTERVIEWING',state.jobs.filter(j=>j.status==='Shortlisted'||j.status==='Interview').length],['FOLLOW-UPS DUE',dueJobs().length]].map(x=>'<div class="stat"><small>'+x[0]+'</small><strong>'+x[1]+'</strong></div>').join(''));
 const list=state.jobs.filter(jobMatches);
 const sel=j=>'<select data-job-status="'+esc(j.id)+'" aria-label="Status for '+esc(j.role)+'">'+statuses.map(s=>'<option value="'+s+'" '+(j.status===s?'selected':'')+'>'+(s==='Pending'?'Saved':s)+'</option>').join('')+'</select>';
 const acts=j=>'<button class="icon-text" data-edit-job="'+esc(j.id)+'">Edit</button><button class="icon-text danger" data-delete-job="'+esc(j.id)+'">Delete</button>';
 const meta=j=>esc(j.company)+(j.dateApplied?' · applied '+esc(shortDate(j.dateApplied)):'')+(j.contact?' · '+esc(j.contact):'');
 const fu=j=>j.followUp?'<span class="fu'+(j.followUp<=todayISO()&&j.status!=='Rejected'?' due':'')+'">Follow up '+esc(shortDate(j.followUp))+'</span> ':'';
 $('jobTable').hidden=jobView!=='table';$('jobBoard').hidden=jobView!=='board';
 document.querySelectorAll('[data-job-view]').forEach(b=>{b.classList.toggle('active',b.dataset.jobView===jobView);b.setAttribute('aria-pressed',String(b.dataset.jobView===jobView))});
 set('jobRows',list.map(j=>'<tr><td data-label="Role"><strong>'+esc(j.role)+'</strong><br><span class="muted">'+meta(j)+'</span></td><td data-label="Location">'+esc(j.location||'—')+'</td><td data-label="Fit">'+esc(j.fit||'To assess')+'</td><td data-label="Status">'+sel(j)+'</td><td data-label="Next step">'+fu(j)+(j.next?esc(j.next)+'<br>':'')+(j.resume?'<span class="muted tiny">Resume: '+esc(j.resume)+'</span><br>':'')+(j.url?'<a class="t-link" target="_blank" rel="noreferrer" href="'+esc(j.url)+'">Original link ↗</a>':(j.next?'':'—'))+'</td><td class="row-actions">'+acts(j)+'</td></tr>').join('')||'<tr><td colspan="6" class="muted empty">'+(state.jobs.length?'No matches.':'No opportunities yet. Add a verified opening when you find one.')+'</td></tr>');
 const cols=[['Pending','Saved'],['Applied','Applied'],['Interview','Interviewing'],['Rejected','Rejected']];
 set('jobBoard',cols.map(([s,title])=>{const cards=list.filter(j=>s==='Interview'?['Shortlisted','Interview'].includes(j.status):j.status===s);return '<section class="kanban-col"><header><strong>'+title+'</strong><span>'+cards.length+'</span></header>'+cards.map(j=>'<article class="kanban-card"><strong>'+esc(j.role)+'</strong><small>'+meta(j)+(j.location?' · '+esc(j.location):'')+'</small>'+fu(j)+sel(j)+'<div class="row-actions">'+acts(j)+'</div></article>').join('')+'</section>'}).join(''));
}

// ---- LearnHarness ----
function renderLearnHarness(){
 const lh=state.learnHarness||defaults.learnHarness,synced=Boolean(lh.lastSyncAt);
 $('lhSyncStatus').textContent=synced?'SYNCED · '+new Date(lh.lastSyncAt).toLocaleDateString('en-IN'):'AWAITING FIRST IMPORT';
 set('learnHarnessMetrics',[['Sessions imported',lh.sessions.length],['Concepts captured',lh.concepts.length],['Reasoning chains',lh.chains.length]].map(x=>'<div class="stat"><small>'+x[0]+'</small><strong>'+x[1]+'</strong></div>').join(''));
 set('learnHarnessSessions',lh.sessions.slice().sort((a,b)=>(b.updatedAt||'').localeCompare(a.updatedAt||'')).slice(0,5).map(s=>'<article class="record"><strong>'+esc(s.title||'Untitled session')+'</strong><small>'+esc(s.kind||'teaching')+' · '+esc(s.updatedAt?new Date(s.updatedAt).toLocaleDateString('en-IN'):'Date unavailable')+' · '+Number(s.messageCount||0)+' messages</small></article>').join('')||'<p class="muted tiny">No sessions imported yet.</p>');
 set('learnHarnessConcepts',lh.concepts.slice(0,8).map(n=>'<article class="record"><strong>'+esc(n.name||'Concept')+'</strong><small>'+esc(n.statement||'')+'</small></article>').join('')||'<p class="muted tiny">Concepts from your knowledge graph appear here.</p>');
 const w=curWeek(),c=CURRICULUM[w-1];
 $('lhWeekTitle').textContent='Week '+w+' segments · '+WEEK_SHORT[w-1];
 set('lhSegments',c.days.map((d,i)=>{const t=state.tasks.find(x=>x.date===addDays(WEEK1,(w-1)*7+i)&&x.segment);return '<article class="seg-row'+(t&&t.done?' is-done':'')+'"><div><span class="day-tag">'+['Mon','Tue','Wed','Thu','Fri'][i]+' · '+esc(shortDate(addDays(WEEK1,(w-1)*7+i)))+'</span><strong>'+esc(d.topic)+'</strong></div><button class="btn" data-teach-week="'+(w-1)+'" data-teach-day="'+i+'">Copy prompt</button></article>'}).join(''));
 if(window.momentumBridge&&window.momentumBridge.paint)window.momentumBridge.paint();
}
function buildMomentumLearningPlan(){
 const wk=curWeek(),c=CURRICULUM[wk-1],td=today();
 const focus=state.tasks.filter(t=>t.date===td&&['Course','Research','Practice'].includes(t.category)).map(t=>({title:t.title,description:t.description,category:t.category,time:fmtMins(mins(t)),minutes:mins(t),done:t.done}));
 const segments=state.tasks.filter(t=>t.segment&&t.week===wk).sort((a,b)=>a.date.localeCompare(b.date)).map(t=>({id:t.id,date:t.date,week:t.week,title:t.title.replace(/^Learn: /,''),minutes:mins(t),done:t.done,resources:(t.resources||[]).map(r=>({title:r.t,url:r.u,kind:r.k})),prompt:t.teach||'',questions:t.questions||[]}));
 return {schema:'momentum-learning-plan',version:1,exportedAt:new Date().toISOString(),programme:{name:'AI/ML engineer roadmap · 8 weeks',startDate:START,selectedDate:td,week:wk,theme:c.theme,ship:plain(c.ship),interviewPrep:c.interviewPrep},focus,segments,learning:state.learning.map(({id,name,type,progress,status,detail})=>({id,name,type,progress,status,detail})),topics:state.topics.map(t=>({name:t[0],week:t[1]}))};
}
function exportMomentumLearningPlan(){downloadJson(buildMomentumLearningPlan(),'momentum-learning-plan-'+today()+'.json');toast('Learning plan exported for LearnHarness.')}

// ---- Weekly check-in ----
function checkinFor(n){return state.checkins.find(c=>c.week===n)}
function checkinText(c){return ['WEEK #: '+c.week,'Hours studied (target 32): '+c.hours,'Deliverable shipped? (link or "no"): '+c.shipped,'Commits this week: '+c.commits,'Open-source action (link, status): '+c.oss,'Aptitude mock score (/30): '+c.apt,'Interview questions I missed: '+c.missed,'Biggest blocker: '+c.blocker].join('\n')}
function renderCheckin(){
 const sel=$('ciWeek');
 if(!sel.options.length)sel.innerHTML=CURRICULUM.map(c=>'<option value="'+c.n+'">Week '+c.n+' · '+esc(roadmap[c.n-1][1])+'</option>').join('');
 if(!reviewWeek)reviewWeek=curWeek();
 sel.value=String(reviewWeek);
 const ex=checkinFor(reviewWeek),autoH=Math.round(state.tasks.filter(t=>t.done&&t.week===reviewWeek).reduce((n,t)=>n+mins(t),0)/6)/10;
 const setv=(id,v)=>{$(id).value=v};
 if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#view-checkin .form-grid')){}else{
  setv('ciHours',ex?ex.hours:'');setv('ciShipped',ex?ex.shipped:'');setv('ciCommits',ex?ex.commits:'');setv('ciOss',ex?ex.oss:'');setv('ciApt',ex?ex.apt:'');setv('ciMissed',ex?ex.missed:'');setv('ciBlocker',ex?ex.blocker:'');
 }
 $('ciHint').textContent='Ticked tasks this week add up to '+autoH+' h. The target is 32 h.';
 set('checkinHistory',state.checkins.slice().sort((a,b)=>b.week-a.week).map(c=>'<article class="record"><strong>Week '+c.week+' · '+esc(c.hours)+' h · mock '+esc(c.apt===''?'—':c.apt)+'/30</strong><small>Shipped: '+esc(c.shipped)+' · Commits: '+esc(c.commits)+' · Open source: '+esc(c.oss)+'</small><small>Missed: '+esc(c.missed)+' · Blocker: '+esc(c.blocker)+'</small></article>').join('')||'<p class="muted">Your weekly check-ins will appear here.</p>');
}
function readCheckin(){
 const g=id=>$(id).value.trim(),num=id=>g(id)===''?'':Number(g(id));
 const hours=num('ciHours'),apt=num('ciApt'),commits=num('ciCommits');
 if(hours===''||!Number.isFinite(hours)||hours<0||hours>80){toast('Enter hours studied between 0 and 80.');return null}
 if(apt!==''&&(!Number.isFinite(apt)||apt<0||apt>30)){toast('Mock score must be between 0 and 30.');return null}
 if(commits!==''&&(!Number.isFinite(commits)||commits<0)){toast('Commits must be a number.');return null}
 return {week:reviewWeek,hours,shipped:g('ciShipped')||'no',commits:commits===''?0:commits,oss:g('ciOss')||'none',apt,missed:g('ciMissed')||'none',blocker:g('ciBlocker')||'none'};
}

// ---- Rendering and routing ----
function renderAll(){renderHome();renderWeek();renderTrack();renderJobs();renderLearnHarness();renderCheckin()}
const ROUTES=['track','jobs','learnharness','checkin','data'];
function route(scroll){
 const parts=location.hash.replace(/^#\/?/,'').split('/'),p=parts[0];
 let name='home';
 if(p==='week'){name='week';weekView=Math.min(8,Math.max(1,Number(parts[1])||curWeek()))}
 else if(ROUTES.includes(p))name=p;
 document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));
 const navKey=name==='week'?'home':name;
 document.querySelectorAll('[data-nav]').forEach(a=>{const on=a.dataset.nav===navKey;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const titles={home:'AI/ML engineer roadmap',week:'Week '+weekView,track:'Claude Academy and n8n',jobs:'Job tracker',learnharness:'LearnHarness',checkin:'Weekly check-in',data:'Backup and reset'};
 document.title=titles[name]+' · Momentum';
 renderAll();
 if(scroll)window.scrollTo(0,0);
}
window.addEventListener('hashchange',()=>route(true));

// ---- Dialogs ----
function openDialog(title,fields,handler){const d=$('itemDialog'),f=$('dialogFields');$('dialogTitle').textContent=title;f.innerHTML=fields;d.showModal();$('dialogSave').onclick=e=>{e.preventDefault();const values={};f.querySelectorAll('[name]').forEach(x=>values[x.name]=x.value);if(handler(values)){d.close();save()}}}
const CATS=['Planning','Course','Projects','Coding','Aptitude','Interview','Open source','Career','Review','Practice'];
function taskFields(t){return '<div class="field"><label>Task name</label><input name="title" value="'+esc(t.title||'')+'" required maxlength="100"></div><div class="field"><label>Date</label><input name="date" type="date" value="'+esc(t.date||today())+'" required></div><div class="field"><label>Minutes</label><input name="minutes" type="number" min="5" max="480" step="5" value="'+esc(String(t.minutes||45))+'" required></div><div class="field"><label>What does done look like?</label><textarea name="description" rows="3">'+esc(t.description||'')+'</textarea></div><div class="field"><label>Category</label><select name="category">'+CATS.map(c=>'<option value="'+c+'" '+((t.category||'Planning')===c?'selected':'')+'>'+catLabel(c)+'</option>').join('')+'</select></div>'}
const jobFields=j=>'<div class="field"><label>Job title</label><input name="role" value="'+esc(j.role||'')+'" required></div><div class="field"><label>Company</label><input name="company" value="'+esc(j.company||'')+'" required></div><div class="field"><label>Location</label><input name="location" value="'+esc(j.location||'')+'"></div><div class="field"><label>Fit</label><select name="fit">'+['Strong','Possible','Stretch','Not suitable'].map(x=>'<option '+((j.fit||'Possible')===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div><div class="field"><label>Status</label><select name="status">'+[['Pending','Saved'],['Applied','Applied'],['Shortlisted','Shortlisted'],['Interview','Interview'],['Rejected','Rejected']].map(x=>'<option value="'+x[0]+'" '+((j.status||'Pending')===x[0]?'selected':'')+'>'+x[1]+'</option>').join('')+'</select></div><div class="field"><label>Date applied</label><input name="dateApplied" type="date" value="'+esc(j.dateApplied||'')+'"></div><div class="field"><label>Original link</label><input name="url" type="url" value="'+esc(j.url||'')+'"></div><div class="field"><label>Follow up on</label><input name="followUp" type="date" value="'+esc(j.followUp||'')+'"></div><div class="field"><label>Contact</label><input name="contact" value="'+esc(j.contact||'')+'" placeholder="Recruiter or referrer"></div><div class="field"><label>Resume version</label><input name="resume" value="'+esc(j.resume||'')+'" placeholder="e.g. ai-engineer-v3"></div><div class="field wide"><label>Next step</label><textarea name="next" rows="2">'+esc(j.next||'')+'</textarea></div>';
function stampApplied(j){if(j.status==='Applied'&&!j.dateApplied)j.dateApplied=todayISO();if(j.status==='Applied'&&!j.followUp)j.followUp=addDays(j.dateApplied,7)}

// ---- Events ----
document.addEventListener('change',e=>{
 const tk=e.target.closest&&e.target.closest('[data-task]');if(tk){const t=state.tasks.find(x=>x.id===tk.dataset.task);if(t){t.done=tk.checked;save()}return}
 const js=e.target.closest&&e.target.closest('[data-job-status]');if(js){const j=state.jobs.find(x=>x.id===js.dataset.jobStatus);if(j){j.status=js.value;stampApplied(j);save()}}
});
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.matches&&d.matches('details[data-key]')){if(d.open)openKeys.add(d.dataset.key);else openKeys.delete(d.dataset.key)}},true);
document.addEventListener('click',e=>{
 const q=s=>e.target.closest(s);
 let el;
 if((el=q('[data-teach-week]'))){const c=CURRICULUM[Number(el.dataset.teachWeek)],d=c&&c.days[Number(el.dataset.teachDay)];if(d)copyText(teachPrompt(c,d),'Prompt copied. Paste it into a LearnHarness Teach session.')}
 if((el=q('[data-add-task]'))){const iso=el.dataset.addTask;openDialog('Add a task',taskFields({date:iso}),v=>{if(!v.title.trim())return false;state.tasks.push({id:uid('task'),...v,minutes:clampMin(v.minutes),week:weekOf(v.date),order:nextOrder(state.tasks,v.date),done:false});return true})}
 if((el=q('[data-edit-task]'))){const t=state.tasks.find(x=>x.id===el.dataset.editTask);if(t){
  const html=taskFields(t)+'<div class="field"><button type="button" class="btn danger" id="dialogDelete">Delete this task</button></div>';
  openDialog('Edit task',html,v=>{if(!v.title.trim())return false;const moved=v.date!==t.date;Object.assign(t,v,{minutes:clampMin(v.minutes)});if(moved){t.week=weekOf(v.date);t.order=nextOrder(state.tasks.filter(x=>x!==t),v.date)}return true});
  const del=$('dialogDelete');if(del)del.onclick=()=>{if(confirm('Delete “'+t.title+'”?')){state.tasks=state.tasks.filter(x=>x.id!==t.id);$('itemDialog').close();save();toast('Task deleted.')}}}}
 if((el=q('[data-edit-job]'))){const j=state.jobs.find(x=>x.id===el.dataset.editJob);if(j)openDialog('Edit opportunity',jobFields(j),v=>{if(!v.role.trim()||!v.company.trim())return false;Object.assign(j,cleanJob({...j,...v}));stampApplied(j);return true})}
 if((el=q('[data-delete-job]'))){const j=state.jobs.find(x=>x.id===el.dataset.deleteJob);if(j&&confirm('Delete this opportunity?')){state.jobs=state.jobs.filter(x=>x.id!==j.id);save()}}
 if((el=q('[data-job-view]'))){jobView=el.dataset.jobView;renderJobs()}
 if((el=q('button[data-size]'))){setSize(el.dataset.size)}
});
$('addJobBtn').onclick=()=>openDialog('Add opportunity',jobFields({}),v=>{if(!v.role.trim()||!v.company.trim())return false;const j=cleanJob({id:uid('job'),...v});stampApplied(j);state.jobs.push(j);return true});
$('jobSearch').oninput=e=>{jobQuery=e.target.value;renderJobs()};
$('exportLearningPlan').onclick=exportMomentumLearningPlan;
$('importLearnHarness').onclick=()=>$('learnHarnessFile').click();
$('learnHarnessFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{importLearnHarnessBundle(JSON.parse(await file.text()))}catch(err){toast(err.message||'Could not import LearnHarness progress.')}e.target.value=''};
$('ciWeek').onchange=e=>{reviewWeek=Number(e.target.value);renderCheckin()};
$('saveCheckin').onclick=()=>{const c=readCheckin();if(!c)return;const i=state.checkins.findIndex(x=>x.week===c.week);if(i>=0)state.checkins[i]=c;else state.checkins.push(c);save();toast('Week '+c.week+' check-in saved.');if(hookUrl())sendHook({event:'checkin',...c}).then(ok=>toast(ok?'Week '+c.week+' saved and sent to your n8n webhook.':'Saved here, but the n8n webhook call failed.'))};
$('copyCheckin').onclick=()=>{const c=readCheckin();if(c)copyText(checkinText(c),'Check-in copied. Paste it into your Sunday chat.')};
function exportBackup(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='momentum-backup-'+todayISO()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);try{localStorage.setItem('momentum-last-export',todayISO())}catch{}paintBackup();checkBanner();toast('Backup exported.')}
$('exportData').onclick=exportBackup;
$('importData').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>5e6)throw Error('This file is too large to be a Momentum backup.');const raw=validateBackup(JSON.parse(await file.text()));state=normalizeState(raw);save();toast('Backup restored on this device.')}catch(err){toast((err&&err.message?err.message+' ':'')+'Your current data was kept.')}e.target.value=''};
$('resetData').onclick=()=>{const c=prompt('This permanently resets local progress. Type RESET to continue:');if(c==='RESET'){state=normalizeState(structuredClone(defaults));save();toast('Local progress reset.')}else if(c!==null)toast('Reset cancelled. Type RESET exactly to confirm.')};
function paintBackup(){let d='never';try{d=localStorage.getItem('momentum-last-export')||'never'}catch{}$('backupReminder').textContent='Last backup: '+d+'. Export one before switching devices.'}


// ---- Skills track (Claude Academy + n8n) ----
const fmtH=h=>h<1?Math.round(h*60)+' min':(Math.round(h*10)/10)+' h';
const wkLabel=ws=>ws.length?(ws.length>1&&ws[ws.length-1]-ws[0]===ws.length-1?'Weeks '+ws[0]+'–'+ws[ws.length-1]:'Week'+(ws.length>1?'s ':' ')+ws.join(', ')):'After week 8';
function renderTrack(){
 if(!$('trackAcademy'))return;
 const ad=state.track.academy,nd=state.track.n8n;
 const aDone=ACADEMY.filter(a=>ad[a.id]).length,nDone=N8N_STAGES.filter(x=>nd[x.n]).length;
 const left=ACADEMY.filter(a=>!ad[a.id]).reduce((t,a)=>t+a.h,0)+N8N_STAGES.filter(x=>!nd[x.n]).reduce((t,x)=>t+x.h,0);
 set('trackStats',[['ACADEMY COURSES',aDone+' of '+ACADEMY.length],['N8N STAGES',nDone+' of '+N8N_STAGES.length],['HOURS LEFT',fmtH(left)]].map(x=>'<div class="stat"><small>'+x[0]+'</small><strong>'+x[1]+'</strong></div>').join(''));
 set('trackAcademy',ACADEMY.map(a=>'<div class="lesson-row track-row'+(ad[a.id]?' is-complete':'')+'"><span class="lesson-n"><input class="task-check" type="checkbox" data-track="academy" data-id="'+esc(a.id)+'" '+(ad[a.id]?'checked':'')+' aria-label="Mark '+esc(a.t)+' complete"><small>'+wkLabel(a.weeks)+'</small></span><span class="lesson-main"><strong>'+esc(a.t)+'</strong><span>'+esc(a.why)+'</span></span><span class="lesson-meta"><span class="count">'+fmtH(a.h)+'</span><a class="open" target="_blank" rel="noreferrer" href="'+esc(a.u)+'" title="'+(a.c?'Confirmed by a web search':'Opens the Academy catalogue; find the course there')+'">'+(a.c?'Open ↗':'Catalogue ↗')+'</a></span></div>').join(''));
 set('trackN8n',N8N_STAGES.map(x=>'<div class="lesson-row track-row'+(nd[x.n]?' is-complete':'')+'"><span class="lesson-n"><input class="task-check" type="checkbox" data-track="n8n" data-id="'+x.n+'" '+(nd[x.n]?'checked':'')+' aria-label="Mark n8n stage '+x.n+' complete"><small>'+wkLabel(x.weeks)+'</small></span><span class="lesson-main"><strong>Stage '+x.n+': '+esc(x.t)+'</strong><span>Build: '+esc(x.build)+'</span></span><span class="lesson-meta"><span class="count">'+fmtH(x.h)+'</span><a class="open" target="_blank" rel="noreferrer" href="'+N8N_DOCS+'">Docs ↗</a></span></div>').join(''));
}
function weekLane(n){
 const a=ACADEMY.filter(x=>x.weeks.includes(n)),k=N8N_STAGES.filter(x=>x.weeks.includes(n));
 if(!a.length&&!k.length)return '';
 const li=[...a.map(x=>'<li><b>Academy</b> '+esc(x.t)+' <span class="muted">('+fmtH(x.h)+(x.weeks.length>1?' in total, spread over '+wkLabel(x.weeks).toLowerCase():'')+')</span></li>'),...k.map(x=>'<li><b>n8n</b> Stage '+x.n+': '+esc(x.build)+'</li>')];
 return '<aside class="lane"><div><p class="eyebrow">Side lane this week</p><ul>'+li.join('')+'</ul><p class="muted tiny">Swap these for one Build block. Do not add hours'+(n>=6?'; weeks 6 to 8 are already over 32 hours, so keep it to one light workflow':'')+'. <a href="#/track">See the whole lane</a></p></div></aside>';
}

// ---- Backup banner ----
function hasProgress(){return state.jobs.length>0||state.checkins.length>0||state.tasks.some(t=>t.done)||state.reflections.length>0}
function checkBanner(){
 const el=$('backupBanner');if(!el)return;
 let last='',dismissed=false;try{last=localStorage.getItem('momentum-last-export')||'';dismissed=sessionStorage.getItem('momentum-banner-off')==='1'}catch{}
 const age=last?Math.floor((new Date(todayISO()+'T12:00:00')-new Date(last+'T12:00:00'))/864e5):null;
 const need=hasProgress()&&(age===null||age>=7)&&!dismissed;
 el.hidden=!need;
 if(need)$('backupBannerText').textContent=age===null?'Your progress lives only in this browser and has never been backed up.':'Your last backup was '+age+' days ago. Progress lives only in this browser.';
}
$('bannerBackup').onclick=exportBackup;
$('bannerDismiss').onclick=()=>{try{sessionStorage.setItem('momentum-banner-off','1')}catch{}checkBanner()};

// ---- Job CSV ----
const CSV_COLS=['role','company','location','fit','status','dateApplied','followUp','contact','resume','url','next'];
const csvCell=v=>{v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
function jobsToCsv(){return [CSV_COLS.join(','),...state.jobs.map(j=>CSV_COLS.map(c=>csvCell(j[c])).join(','))].join('\r\n')}
function parseCsv(text){
 const rows=[];let row=[],cell='',q=false;
 for(let i=0;i<text.length;i++){const ch=text[i];
  if(q){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=ch}
  else if(ch==='"')q=true;
  else if(ch===','){row.push(cell);cell=''}
  else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cell);cell='';rows.push(row);row=[]}
  else cell+=ch}
 if(cell!==''||row.length){row.push(cell);rows.push(row)}
 return rows.filter(r=>r.some(c=>c.trim()!==''));
}
function importJobsCsv(text){
 const rows=parseCsv(text.replace(/^\uFEFF/,''));if(rows.length<2)throw Error('The CSV has no rows.');
 const head=rows[0].map(h=>h.trim().toLowerCase()),idx=c=>head.indexOf(c.toLowerCase());
 if(idx('role')<0||idx('company')<0)throw Error('The CSV needs "role" and "company" columns.');
 const key=j=>[j.role,j.company,j.url].join('|').toLowerCase();const seen=new Set(state.jobs.map(key));let added=0,skipped=0;
 rows.slice(1,2001).forEach(r=>{const o={};CSV_COLS.forEach(c=>{const i=idx(c);o[c]=i>=0?String(r[i]||'').replace(/^'(?=[=+\-@])/,'').trim():''});
  if(!o.role||!o.company){skipped++;return}
  const j=cleanJob({...o,id:uid('job')});if(seen.has(key(j))){skipped++;return}seen.add(key(j));state.jobs.push(j);added++});
 save();return {added,skipped};
}
$('jobCsvExport').onclick=()=>{if(!state.jobs.length){toast('No opportunities to export yet.');return}const blob=new Blob([jobsToCsv()],{type:'text/csv'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='momentum-jobs-'+todayISO()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('jobCsvImportBtn').onclick=()=>$('jobCsvFile').click();
$('jobCsvFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>2e6)throw Error('That file is too large.');const r=importJobsCsv(await f.text());toast(r.added+' added, '+r.skipped+' skipped (duplicates or missing role/company).')}catch(err){toast(err.message||'Could not read that CSV.')}e.target.value=''};

// ---- n8n webhook ----
const hookUrl=()=>{try{return localStorage.getItem('momentum-webhook')||''}catch{return''}};
async function sendHook(payload){const u=hookUrl();if(!u)return null;try{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});return r.ok}catch{return false}}
$('webhookUrl').value=hookUrl();
$('saveWebhook').onclick=()=>{const v=$('webhookUrl').value.trim();if(v&&!safeUrl(v)){toast('Enter a full URL starting with https://');return}try{if(v)localStorage.setItem('momentum-webhook',safeUrl(v));else localStorage.removeItem('momentum-webhook')}catch{}toast(v?'Webhook saved in this browser.':'Webhook removed.')};
$('testWebhook').onclick=async()=>{if(!hookUrl()){toast('Save a webhook URL first.');return}const ok=await sendHook({event:'test',sentAt:new Date().toISOString()});toast(ok?'Test sent. Check your n8n executions.':'The request failed. Check the URL and the CORS option on the Webhook node.')};
document.addEventListener('change',e=>{const t=e.target.closest&&e.target.closest('[data-track]');if(t){const k=t.dataset.track,id=t.dataset.id;if(t.checked)state.track[k][id]=true;else delete state.track[k][id];save()}});

// ---- Theme and text size ----
function setSize(s){if(!['sm','md','lg'].includes(s))s='md';document.documentElement.dataset.size=s;try{localStorage.setItem('momentum-size',s)}catch{}document.querySelectorAll('button[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===s)))}
$('themeToggle').onclick=()=>{const r=document.documentElement;r.dataset.theme=r.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('momentum-theme',r.dataset.theme)}catch{}};
let savedSize='md';try{savedSize=localStorage.getItem('momentum-size')||'md'}catch{}
setSize(savedSize);paintBackup();checkBanner();
route(false);
