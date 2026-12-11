/* DSA "Study lessons" tab: shows the Algo Lab lessons inside Momentum and keeps the last lesson you opened. */
(()=>{'use strict';
 const HOST='byte-sized-algorithms.vercel.app',KEY='momentum-algolab-url',DEFAULT='https://byte-sized-algorithms.vercel.app/#/big-o/1';
 const $=s=>document.querySelector(s);
 const valid=u=>{try{const x=new URL(u);return x.protocol==='https:'&&x.hostname===HOST?x.href:null}catch{return null}};
 const saved=()=>{try{return valid(localStorage.getItem(KEY))||DEFAULT}catch{return DEFAULT}};
 let loaded=false;
 function openLesson(url){
  const frame=$('#algoFrame');if(!frame)return;
  const target=valid(url)||saved();
  if(!loaded||url){frame.src=target;loaded=true}
  const link=$('#algoOpen');if(link)link.href=target;
  const box=$('#algoLink');if(box&&url)box.value='';
  try{localStorage.setItem(KEY,target)}catch{}
 }
 function setTab(name){
  document.querySelectorAll('[data-dsa-tab]').forEach(b=>{const on=b.dataset.dsaTab===name;b.classList.toggle('is-active',on);b.setAttribute('aria-selected',String(on))});
  document.querySelectorAll('[data-dsa-pane]').forEach(p=>{p.hidden=p.dataset.dsaPane!==name});
  if(name==='study')openLesson();
 }
 document.addEventListener('click',e=>{
  const tab=e.target.closest('[data-dsa-tab]');if(tab){setTab(tab.dataset.dsaTab);return}
  const lesson=e.target.closest('[data-study-url]');
  if(lesson){document.querySelector('.nav-item[data-view="leetcode"]')?.click();setTab('study');openLesson(lesson.dataset.studyUrl);return}
  if(e.target.closest('#algoGo')){
   const url=valid(($('#algoLink')?.value||'').trim());
   if(!url){try{toast('Paste a lesson link from byte-sized-algorithms.vercel.app')}catch{}return}
   openLesson(url);
  }
 });
 $('#algoLink')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#algoGo')?.click()}});
})();
