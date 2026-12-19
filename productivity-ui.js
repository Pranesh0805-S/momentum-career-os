/* Momentum premium interaction layer — keeps the existing local-first app model intact. */
(()=>{'use strict';
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 const root=document.documentElement,sidebar=$('#sidebar'),palette=$('#commandPalette'),input=$('#paletteInput'),results=$('#paletteResults');
 let iconFrame=0;
 function icons(){if(iconFrame)return;iconFrame=requestAnimationFrame(()=>{iconFrame=0;window.lucide?.createIcons?.({attrs:{'stroke-width':1.75}})})}
 function setTheme(){root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';localStorage.setItem('momentum-theme',root.dataset.theme);icons()}
 $('#themeToggle')?.addEventListener('click',setTheme);
 $('#sidebarToggle')?.addEventListener('click',()=>{
  const collapsed=sidebar.classList.toggle('is-collapsed');localStorage.setItem('momentum-sidebar-collapsed',collapsed?'1':'0');
  window.lucide?.setIcon?.($('#sidebarToggle'),collapsed?'panel-left-open':'panel-left-close');$('#sidebarToggle')?.setAttribute('aria-label',collapsed?'Expand sidebar':'Collapse sidebar');icons();
 });
 if(localStorage.getItem('momentum-sidebar-collapsed')==='1'){sidebar?.classList.add('is-collapsed');$('#sidebarToggle i')?.setAttribute('data-lucide','panel-left-open')}
 const pageNames={overview:'Overview',planner:'Daily planner',roadmap:'8-week roadmap',learning:'Learn with LearnHarness',projects:'Portfolio projects',opensource:'Open source',interview:'Interview prep',leetcode:'Coding practice',jobs:'Job pipeline',review:'Weekly review',settings:'Settings & backup'};
 const pageDescriptions={overview:'Your progress, in one place.',planner:'Turn priorities into a realistic day.',roadmap:'A clear path, one week at a time.',learning:'Study the links, then teach it back in LearnHarness.',projects:'Four flagship repos, each with a number.',opensource:'Three merged pull requests by week 8.',interview:'Aptitude, coding and technical questions.',leetcode:'Practice patterns. Track your consistency.',jobs:'Manage opportunities with intention.',review:'Reflect on outcomes and plan the next week.',settings:'Your workspace, your data.'};
 function syncNavigation(){
  const active=$('.view.active')?.id.replace('view-','')||'overview';
  $$('#sidebar [data-view]').forEach(b=>{const on=b.dataset.view===active;b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  $$('.mobile-tabs [data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===active));
  if($('#crumb'))$('#crumb').textContent=pageNames[active]||'Overview';
  if($('#pageSubtitle'))$('#pageSubtitle').textContent=pageDescriptions[active]||'';document.title=(pageNames[active]||'Overview')+' · Momentum';
 }
 const viewObserver=new MutationObserver(syncNavigation);$$('.view').forEach(v=>viewObserver.observe(v,{attributes:true,attributeFilter:['class']}));
 document.addEventListener('click',e=>{
  const nav=e.target.closest('[data-view]');if(nav){$('#moreSheet')?.classList.remove('open');setTimeout(syncNavigation,0)}
 });
 $('#mobileMore')?.addEventListener('click',()=>$('#moreSheet')?.classList.toggle('open'));
 document.addEventListener('click',e=>{if(!e.target.closest('#moreSheet')&&!e.target.closest('#mobileMore'))$('#moreSheet')?.classList.remove('open')});
 $('#profileMenu')?.addEventListener('click',()=>{let menu=$('#profileDropdown');if(menu){menu.remove();return}menu=document.createElement('div');menu.id='profileDropdown';menu.className='profile-dropdown';menu.innerHTML='<button data-view="settings"><i data-lucide="settings"></i> Settings & backup</button><button id="profileTheme"><i data-lucide="sun-moon"></i> Switch appearance</button><span>Saved locally on this device</span>';$('#profileMenu').after(menu);menu.querySelector('#profileTheme').onclick=()=>{setTheme();menu.remove()};menu.querySelector('[data-view]').onclick=()=>{document.querySelector('[data-view="settings"]')?.click();menu.remove()};icons()});
 const commands=[
  ...Object.entries(pageNames).map(([id,label])=>({label,detail:'Go to page',icon:'panel-top',run:()=>document.querySelector('.nav-item[data-view="'+id+'"]')?.click()})),
  {label:'Add a task',detail:'Create a planner item',icon:'plus',run:()=>$('#quickAdd')?.click()},
  {label:'Log a problem',detail:'Add a DSA problem',icon:'braces',run:()=>{document.querySelector('.nav-item[data-view="leetcode"]')?.click();$('#addProblemBtn')?.click()}},
  {label:'Log a pull request',detail:'Track your open-source work',icon:'git-pull-request',run:()=>{document.querySelector('.nav-item[data-view="opensource"]')?.click();$('#addPrBtn')?.click()}},
  {label:'Log a missed question',detail:'Redo it in 3 days',icon:'messages-square',run:()=>{document.querySelector('.nav-item[data-view="interview"]')?.click();$('#addMissedBtn')?.click()}},
  {label:'Add an opportunity',detail:'Update your job pipeline',icon:'briefcase-business',run:()=>{document.querySelector('.nav-item[data-view="jobs"]')?.click();$('#addJobBtn')?.click()}}
 ];
 let selected=0,filtered=commands;
 function drawResults(){
  const q=(input?.value||'').trim().toLowerCase();filtered=commands.filter(c=>(c.label+' '+c.detail).toLowerCase().includes(q));selected=Math.min(selected,Math.max(0,filtered.length-1));
  results.innerHTML=filtered.length?filtered.map((c,i)=>'<button class="palette-option '+(i===selected?'selected':'')+'" data-command="'+i+'"><i data-lucide="'+c.icon+'"></i><span>'+c.label+'</span><small>'+c.detail+'</small></button>').join(''):'<p class="palette-empty">No matching commands</p>';icons();
 }
 function openPalette(){palette.classList.add('open');input.value='';selected=0;drawResults();setTimeout(()=>input.focus(),20)}
 function closePalette(){palette.classList.remove('open')}
 $('#commandTrigger')?.addEventListener('click',openPalette);
 palette?.addEventListener('click',e=>{if(e.target===palette)closePalette();const b=e.target.closest('[data-command]');if(b){const c=filtered[Number(b.dataset.command)];closePalette();c?.run()}});
 input?.addEventListener('input',()=>{selected=0;drawResults()});
 input?.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();selected=Math.min(selected+1,filtered.length-1);drawResults()}if(e.key==='ArrowUp'){e.preventDefault();selected=Math.max(0,selected-1);drawResults()}if(e.key==='Enter'){e.preventDefault();filtered[selected]?.run();closePalette()}});
 document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette()}
  if(e.key==='Escape'){closePalette();$('#moreSheet')?.classList.remove('open');$('#profileDropdown')?.remove()}
  if(e.key.toLowerCase()==='n'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')&&!e.metaKey&&!e.ctrlKey){e.preventDefault();$('#quickAdd')?.click()}
 });
 const quick=$('#quickAdd');quick?.setAttribute('aria-keyshortcuts','N');
 const trigger=$('#commandTrigger');trigger?.setAttribute('aria-keyshortcuts','Control+K Meta+K');
 // Keep the local-save status concise and provide a last-export timestamp without touching app data.
 let backupTime=Number(localStorage.getItem('momentum-last-export')||0);
 $('#exportData')?.addEventListener('click',()=>{backupTime=Date.now();localStorage.setItem('momentum-last-export',String(backupTime));updateBackupStatus()});
 function updateBackupStatus(){const label=$('#backupStatus'),reminder=$('#backupReminder'),value=backupTime?'Last export: '+Math.max(0,Math.floor((Date.now()-backupTime)/86400000))+' days ago':'Last export: never';if(label)label.textContent=value;if(reminder)reminder.textContent=value+'. Export a backup before switching devices.'}
 updateBackupStatus();
 // Route-specific heading copy and compact section titles.
 
 // PWA worker is same-origin only; failure is non-blocking for local file previews.
 if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
 icons();syncNavigation();
 // Convert trailing text arrows in app-rendered controls into the shared Lucide icon set.
 function normalizeArrows(root=document){
  root.querySelectorAll?.('a[target="_blank"],.text-button,.primary-button,.secondary-button').forEach(el=>{
   if(el.dataset.arrowIconized)return;const text=el.textContent.trim(),external=el.matches('a[target="_blank"]'),match=text.match(/[↗→]$/);
   if(!match)return;const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node,last=null;while((node=walker.nextNode()))last=node;
   if(last)last.textContent=last.textContent.replace(/[↗→]$/,'').trimEnd();
   const icon=document.createElement('i');icon.setAttribute('data-lucide',external?'external-link':'arrow-right');el.append(icon);el.dataset.arrowIconized='1';
  });
  icons();
 }
 normalizeArrows();
 if(document.querySelector('.main'))new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1)normalizeArrows(n)}))).observe(document.querySelector('.main'),{childList:true,subtree:true});

})();
 // Overview greeting and single programme-day indicator.
 function refreshGreeting(){
  const hour=new Date().getHours(),greet=hour<12?'Good morning':hour<17?'Good afternoon':'Good evening';
  const greeting=document.getElementById('greetingLine');if(greeting)greeting.textContent=greet+', Pranesh';
  const label=document.getElementById('overviewDateLabel'),count=document.getElementById('dayCount'),ring=document.getElementById('dayRing'),progress=document.getElementById('programmeProgress');
  const match=label?.textContent.match(/DAY\s+(\d+)/i),day=match?Math.max(1,Math.min(58,Number(match[1]))):1;
  if(count)count.textContent=day;if(ring)ring.style.setProperty('--day-progress',(day/58*100)+'%');if(progress)progress.style.width=(day/58*100)+'%';
 }
 refreshGreeting();
 const dateLabel=document.getElementById('overviewDateLabel');if(dateLabel)new MutationObserver(refreshGreeting).observe(dateLabel,{childList:true,characterData:true,subtree:true});
 // Empty metric copy avoids an unexplained 0 / 0.
 function refreshEmptyMetrics(){
  const taskStat=document.getElementById('tasksStat'),hint=document.getElementById('tasksStatHint');
  if(taskStat&&/\/\s*0(?:\s|$)/.test(taskStat.textContent)){taskStat.textContent='No tasks yet';if(hint)hint.textContent='Add your first task in the planner'}
 }
 refreshEmptyMetrics();const statRoot=document.getElementById('tasksStat');if(statRoot)new MutationObserver(refreshEmptyMetrics).observe(statRoot,{childList:true,subtree:true,characterData:true});
 // KPI cards support keyboard activation as well as pointer navigation.
 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.stat-card[data-goto]')){e.preventDefault();document.querySelector('.nav-item[data-view="'+e.target.dataset.goto+'"]')?.click()}});
