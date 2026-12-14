'use strict';
const packaged=location.origin==='https://appassets.androidplatform.net';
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
