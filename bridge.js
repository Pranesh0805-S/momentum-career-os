/* Momentum ↔ LearnHarness live local sync.
   Talks to the "Momentum Learning Bridge" plugin over http://127.0.0.1 (this computer only).
   - Pair once with the 6-digit code shown in the plugin; a revocable token is kept in this browser.
   - "Sync now" pulls learning progress from LearnHarness and pushes today's learning plan back.
   Manual JSON import/export in "Manage learning data" keeps working without the plugin. */
(()=>{'use strict';
 const KEY='momentum-lh-bridge',PORTS=Array.from({length:10},(_,i)=>47821+i),SYNC_EVERY=5*60*1000,MIN_GAP=60*1000;
 const $=s=>document.querySelector(s);
 let cfg=null,online=null,syncing=false,lastAttempt=0,busy=false;
 try{cfg=JSON.parse(localStorage.getItem(KEY)||'null')}catch{cfg=null}
 if(cfg&&(typeof cfg.token!=='string'||!Number.isInteger(cfg.port)))cfg=null;
 const persist=()=>{try{cfg?localStorage.setItem(KEY,JSON.stringify(cfg)):localStorage.removeItem(KEY)}catch{}};
 const say=m=>{try{toast(m)}catch{}};

 async function api(port,path,{method='GET',token,body,timeout=2500}={}){
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),timeout);
  try{
   const res=await fetch('http://127.0.0.1:'+port+path,{method,mode:'cors',cache:'no-store',signal:ctl.signal,targetAddressSpace:'loopback',
    headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{})},body:body!==undefined?JSON.stringify(body):undefined});
   let data=null;try{data=await res.json()}catch{}
   if(!res.ok){const e=new Error((data&&data.error)||('Request failed ('+res.status+')'));e.status=res.status;e.data=data;throw e}
   return data;
  }finally{clearTimeout(timer)}
 }

 // Find the port the plugin is listening on (it tries 47821 first, then the next free one).
 async function findPort(preferred){
  const order=[...new Set([preferred,...PORTS].filter(Number.isInteger))];
  for(const port of order){
   try{const s=await api(port,'/v1/status',{timeout:900});if(s&&s.app==='momentum-bridge')return port}catch{}
  }
  return null;
 }

 function paint(){
  const pill=$('#lhSyncStatus'),btn=$('#lhConnectBtn'),lh=(typeof state!=='undefined'&&state.learnHarness)||{};
  const when=lh.lastSyncAt?new Date(lh.lastSyncAt).toLocaleDateString('en-IN'):'';
  if(pill&&cfg){
   pill.textContent=syncing?'SYNCING…':online===false?'PLUGIN OFFLINE':(when?'CONNECTED · SYNCED '+when:'CONNECTED');
   pill.classList.toggle('is-live',Boolean(online)&&!syncing);
  }else if(pill){pill.classList.remove('is-live');pill.textContent=when?'SYNCED · '+when:'AWAITING FIRST IMPORT'}
  if(btn)btn.textContent=!cfg?'Connect':syncing?'Syncing…':online===false?'Retry':'Sync now';
  if(btn)btn.disabled=syncing;
  const off=$('#lhDisconnect');if(off)off.hidden=!cfg;
 }

 async function sync({silent=false}={}){
  if(!cfg||syncing)return;
  syncing=true;lastAttempt=Date.now();paint();
  try{
   let port=await findPort(cfg.port);
   if(!port){online=false;if(!silent)say('LearnHarness is not reachable. Open LearnHarness with the Momentum plugin enabled, then try again.');return}
   if(port!==cfg.port){cfg.port=port;persist()}
   const progress=await api(port,'/v1/progress',{token:cfg.token,timeout:8000});
   const counts=importLearnHarnessBundle(progress,{quiet:true});
   await api(port,'/v1/plan',{method:'PUT',token:cfg.token,body:buildMomentumLearningPlan(),timeout:8000});
   online=true;
   if(!silent)say('Synced with LearnHarness: '+counts.sessions+' sessions, '+counts.concepts+' concepts. Plan sent.');
  }catch(err){
   if(err.status===401){cfg=null;persist();online=null;say('Pairing expired or was removed in the plugin. Connect again with a new code.')}
   else{online=false;if(!silent)say(err.name==='AbortError'?'LearnHarness took too long to respond.':(err.message||'Sync failed.'))}
  }finally{syncing=false;paint()}
 }

 /* ---------- Pairing dialog ---------- */
 function dialog(){
  let d=document.getElementById('bridgeDialog');if(d)return d;
  d=document.createElement('dialog');d.id='bridgeDialog';
  d.innerHTML='<form method="dialog"><div class="dialog-head"><div><span class="eyebrow">LEARNHARNESS</span><h2>Connect the plugin</h2></div><button class="close-dialog" value="cancel" aria-label="Close">✕</button></div>'+
   '<ol class="bridge-steps"><li>Open <strong>LearnHarness</strong> and click <strong>Momentum</strong> in its sidebar.</li><li>Type the 6-digit code shown under “Connect Momentum”.</li></ol>'+
   '<div class="field"><label for="bridgeCode">Pairing code</label><input id="bridgeCode" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="123 456"></div>'+
   '<p class="muted tiny" id="bridgeMsg" role="status">Everything stays on this computer. Your browser may ask to allow access to devices on your local network — choose Allow.</p>'+
   '<div class="dialog-actions"><button class="secondary-button" value="cancel">Cancel</button><button class="primary-button" id="bridgePair" value="default">Connect</button></div></form>';
  document.body.append(d);
  const input=d.querySelector('#bridgeCode'),msg=d.querySelector('#bridgeMsg'),go=d.querySelector('#bridgePair');
  input.addEventListener('input',()=>{const v=input.value.replace(/\D/g,'').slice(0,6);input.value=v.length>3?v.slice(0,3)+' '+v.slice(3):v});
  go.addEventListener('click',async e=>{
   e.preventDefault();if(busy)return;
   const code=input.value.replace(/\D/g,'');
   if(code.length!==6){msg.textContent='Enter the 6-digit code from the plugin.';return}
   busy=true;go.disabled=true;msg.textContent='Looking for LearnHarness…';
   try{
    const port=await findPort();
    if(!port){msg.textContent='Could not reach the plugin. Make sure LearnHarness is open, Momentum Learning Bridge v1.1 is enabled, and you restarted LearnHarness after updating it.';return}
    const res=await api(port,'/v1/pair',{method:'POST',body:{code}});
    cfg={port,token:res.token,pairedAt:new Date().toISOString()};persist();online=true;d.close();input.value='';
    say('Connected to LearnHarness.');paint();await sync();
   }catch(err){
    msg.textContent=err.status===403?'That code is not correct'+(err.data?.attemptsLeft!=null?' ('+err.data.attemptsLeft+' tries left).':'.'):err.status===429?(err.message||'Too many attempts.'):(err.name==='AbortError'?'The plugin did not answer in time.':(err.message||'Could not connect.'));
   }finally{busy=false;go.disabled=false}
  });
  return d;
 }

 async function disconnect(){
  if(!cfg)return;
  try{await api(cfg.port,'/v1/pair',{method:'DELETE',token:cfg.token,timeout:1500})}catch{}
  cfg=null;online=null;persist();paint();say('Disconnected from LearnHarness.');
 }

 function boot(){
  const btn=$('#lhConnectBtn');if(!btn)return;
  btn.addEventListener('click',()=>{if(!cfg){const d=dialog();d.showModal();d.querySelector('#bridgeCode').focus()}else sync()});
  const pop=$('.learning-actions-popover');
  if(pop&&!$('#lhDisconnect')){const b=document.createElement('button');b.id='lhDisconnect';b.type='button';b.className='secondary-button';b.textContent='Disconnect LearnHarness';b.hidden=!cfg;b.addEventListener('click',disconnect);pop.prepend(b)}
  paint();
  if(cfg){setTimeout(()=>sync({silent:true}),1200)}
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&cfg&&Date.now()-lastAttempt>MIN_GAP)sync({silent:true})});
  setInterval(()=>{if(document.visibilityState==='visible'&&cfg)sync({silent:true})},SYNC_EVERY);
 }
 window.momentumBridge={paint,sync,disconnect};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
