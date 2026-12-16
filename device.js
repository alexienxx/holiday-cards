'use strict';
const packaged=location.origin==='https://appassets.androidplatform.net';
// Optional, web-only aggregate counts. No draft, URL, cookie, event history or ID.
const totals = (() => {
  const disabled = { record() {} };
  if (packaged || location.origin !== 'https://alexienxx.github.io' ||
      !/^\/holiday-cards\/(?:index\.html)?$/.test(location.pathname) ||
      navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' ||
      window.doNotTrack === '1' || !window.fetch) return disabled;
  const key = 'post-pine-optional-counts-v1';
  const el = id => document.getElementById(id);
  const panel = el('statsChoice'), settings = el('statsSettings');
  if (!panel || !settings) return disabled;
  let choice, counted = false;
  try { choice = localStorage.getItem(key); } catch { return disabled; }
  function record(action, id) {
    try {
      if (choice !== 'yes' || localStorage.getItem(key) !== 'yes' || navigator.onLine === false ||
          navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;
      let code;
      if (action === 'load') {
        if (counted || document.visibilityState === 'hidden') return;
        const ua = navigator.userAgent;
        const tablet = /iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
          || (/Android/i.test(ua) && !/Mobile/i.test(ua));
        code = tablet ? 'load.tablet' : /Mobile|iPhone|iPod/i.test(ua) ? 'load.phone' : 'load.desktop';
        counted = true;
      } else if (action === 'clip' || action === 'share') code = action;
      else if (['png','gif','save','video'].includes(action) && Number.isInteger(id) && id >= 0 && id < 40)
        code = action + '.' + (id < 10 ? '0' : '') + id;
      else return;
      fetch('https://post-pine-counts.aerobridge-cloudflare-relay.workers.dev/count', {
        method: 'POST', mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer',
        redirect: 'error', cache: 'no-store', keepalive: true, body: code
      }).catch(() => {});
    } catch { /* Optional counts must never block saving or sharing. */ }
  }
  function update(open) {
    panel.hidden = !open;
    settings.hidden = false;
    settings.setAttribute('aria-expanded', String(open));
    settings.textContent = 'Privacy · counts ' + (choice === 'yes' ? 'on' : 'off');
    if (!open) panel.querySelector('details').open = false;
  }
  function choose(value) {
    choice = value;
    try { localStorage.setItem(key, value); } catch { choice = 'no'; }
    update(false);
    if (choice === 'yes') record('load');
  }
  settings.onclick = () => {
    update(true);
    panel.querySelector('details').open = true;
    panel.scrollIntoView();
    el('statsNo').focus({preventScroll:true});
  };
  el('statsNo').onclick = () => choose('no');
  el('statsYes').onclick = () => choose('yes');
  el('previews').addEventListener('click', e => {
    if (e.target.closest('a[download]')) record('clip');
  });
  addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    choice = e.newValue;
    update(choice !== 'yes' && choice !== 'no');
  });
  document.addEventListener('visibilitychange', () => record('load'));
  update(choice !== 'yes' && choice !== 'no');
  record('load');
  return {record};
})();
const draftKey='post-pine-draft-v1';
function saveDraft(){
 if(current<0)return;
 try{
   const values=['to','message','from'].map(k=>$(k).value);
   if(!values.some(Boolean)){
     localStorage.removeItem(draftKey);
     $('draftStatus').textContent='Your note is saved on this device. Clear removes the draft.';
     return;
   }
   localStorage.setItem(draftKey,JSON.stringify({
     values,pen,ink,character,id:current,videoMode,
     side:$('position').value,effect:$('effect').value,tune:$('tune').value,
     until:Date.now()+86400000
   }));
   $('draftStatus').textContent='Draft saved on this device for up to 24 hours. Clear removes it.';
 }catch(e){$('draftStatus').textContent='Draft storage is unavailable. Save your card before closing.'}
}
function restoreDraft(){
 try{
   const d=JSON.parse(localStorage.getItem(draftKey));
   if(!d)return;
   if(!(d.until>Date.now())||!order.includes(d.id)||!Array.isArray(d.values)||d.values.length!==3||!d.values.every(v=>typeof v==='string')){
     localStorage.removeItem(draftKey);return;
   }
   const path='#'+(d.videoMode?'video':'card')+'-'+d.id;
   if(location.hash!==path){
     $('resume').hidden=false;
     $('resume').onclick=()=>{location.hash=path;restoreDraft()};
     return;
   }
   $('resume').hidden=true;
   ['to','message','from'].forEach((k,i)=>$(k).value=d.values[i]);
   if(penNames.includes(d.pen))pen=d.pen;
   if(Object.values(inks).includes(d.ink))ink=d.ink;
   if(['','snowman','penguin','bear','duo'].includes(d.character))character=d.character;
   for(const [id,index] of [['fonts',penNames.indexOf(pen)],['inks',Object.values(inks).indexOf(ink)],['friends',['','snowman','penguin','bear','duo'].indexOf(character)]]){
     Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
   }
   for(const [id,value] of [['position',d.side],['effect',d.effect],['tune',d.tune]]){
     if(Array.from($(id).options).some(o=>o.value===value))$(id).value=value;
   }
   $('position').disabled=!character||character==='duo';
   selections.set(d.id,$('tune').value);
   $('draftStatus').textContent='Restored your draft on this device. Clear removes it.';
 }catch(e){$('draftStatus').textContent='Private browsing may prevent local draft recovery.'}
}
function setupDevice(){
 restoreDraft();
 for(const event of ['input','change','click']){
   $('editor').addEventListener(event,e=>{
     if(e.target.closest('#to,#message,#from,#fonts,#inks,#friends,#position,#effect,#tune,#clear')){
       saveDraft();$('resume').hidden=true;
     }
   });
 }
 if(packaged){
   $('install').hidden=true;
   document.querySelectorAll('#previews a').forEach(a=>a.onclick=async e=>{
     e.preventDefault();
     try{await offer(await (await fetch(a.href)).blob(),'mp4',false)}
     catch(e){$('status').textContent='Could not open this clip.'}
   });
 }else if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='127.0.0.1')){
   navigator.serviceWorker.register('./sw.js').catch(()=>{});
 }
}
async function nativeExport(blob,ext,share){
 const output=$('status');
 if(!window.PineFiles){
   output.textContent='Update Android System WebView to save or share cards.';
   return;
 }
 if(blob.size>24*1024*1024){output.textContent='This video is too large. Try a still image.';return}
 $('output').hidden=false;$('openFile').hidden=true;$('shareFile').hidden=false;
 $('shareFile').onclick=()=>nativeExport(blob,ext,true);
 output.textContent='Preparing file…';
 try{
   const reader=new FileReader();
   reader.onerror=()=>{output.textContent='Could not read the file. Try again.'};
   reader.onload=()=>{
     window.PineFiles.onmessage=e=>{output.textContent=e.data};
     window.PineFiles.postMessage((share?'share':'save')+'|'+ext+'|'+reader.result.split(',')[1]);
   };
   reader.readAsDataURL(blob);
 }catch(e){output.textContent='Could not prepare this file.'}
}
