// Runs My tasks by itself: everything is kept on this phone, nothing is sent anywhere.
self.STANDALONE=true;
{
const K='mytasks:',subs={},load=c=>{try{return JSON.parse(localStorage.getItem(K+c)||'{}')}catch{return{}}},snap=c=>({metadata:{fromCache:false},docs:Object.entries(load(c)).map(([id,d])=>({id,exists:true,data:()=>d}))}),emit=c=>(subs[c]||[]).forEach(f=>f(snap(c)));
const split=p=>{const i=p.lastIndexOf('/');return[p.slice(0,i),p.slice(i+1)]},write=(c,o)=>{localStorage.setItem(K+c,JSON.stringify(o));emit(c)};
const db={doc:p=>{const[c,id]=split(p);return{set:async d=>{write(c,{...load(c),[id]:JSON.parse(JSON.stringify(d))})},delete:async()=>{const o=load(c);delete o[id];write(c,o)}}},collection:c=>({onSnapshot:f=>{(subs[c]??=[]).push(f);queueMicrotask(()=>f(snap(c)));return()=>{subs[c]=subs[c].filter(x=>x!==f)}}})};
addEventListener('storage',e=>{if(e.key?.startsWith(K))emit(e.key.slice(K.length))});
// files live in IndexedDB on this phone
let DB;const idb=()=>DB??=new Promise((ok,no)=>{const r=indexedDB.open('mytasks-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>{DB=null;no(r.error)}}),tx=async(m,f)=>{const d=await idb();return new Promise((ok,no)=>{const t=d.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error||q.error)})};
const assets={upload:async(b,o={})=>{const id='b'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);const data=await b.arrayBuffer();await tx('readwrite',s=>s.put({type:o.type||b.type,data},id));return{id,sizeBytes:b.size,contentType:o.type||b.type}},delete:async id=>{await tx('readwrite',s=>s.delete(id));return{deleted:true}},blob:async id=>{const r=await tx('readonly',s=>s.get(id));if(!r)throw 0;return new Blob([r.data],{type:r.type})}};
const MIME={ics:'text/calendar',json:'application/json',csv:'text/csv',zip:'application/zip'};
const downloads={save:async({filename,data})=>{const type=MIME[filename.split('.').pop()]||data.type||'text/plain',f=new File([data],filename,{type});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return{status:'saved'}}catch(e){if(e.name==='AbortError')throw{code:'declined'}}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return{status:'saved'}}};
self.claude={use:async n=>({db,downloads,assets,user:{id:async()=>'me'}}[n]||null)};
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
