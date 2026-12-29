const request=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})
let store,key,owner,rows=[],pending=Promise.resolve()
const utf=new TextEncoder()
export async function load(ownerId,secret){
 owner=ownerId||'local';key=secret
 let db=indexedDB.open('oridrug.studio.v1',1)
 db.onupgradeneeded=()=>db.result.createObjectStore('books',{keyPath:'id'}).createIndex('owner','owner')
 store=await request(db)
 let all=await request(store.transaction('books').objectStore('books').index('owner').getAll(owner))
 rows=await Promise.all(all.map(async row=>{
  if(!key)return row.payload
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv,additionalData:utf.encode(row.id)},key,row.payload)))
 }))
 rows.sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt))
}
export const entries=()=>rows.slice()
export function keep(type,title,data,id=crypto.randomUUID(),createdAt=new Date().toISOString()){
 let r={type:String(type),title:String(title).slice(0,230),data:JSON.parse(JSON.stringify(data)),id,createdAt}
 if(rows.some(x=>x.id===id))return null
 rows.unshift(r)
 pending=pending.catch(()=>{}).then(async()=>{
 const uid=owner+':'+id,iv=crypto.getRandomValues(new Uint8Array(12))
 const payload=key?await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:utf.encode(uid)},key,utf.encode(JSON.stringify(r))):r
 let tx=store.transaction('books','readwrite');tx.objectStore('books').put({id:uid,owner,iv,payload})
 await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error)})
 }).catch(e=>{rows=rows.filter(x=>x.id!==id);window.dispatchEvent(new CustomEvent('bookerror'));throw e})
 pending.catch(()=>{})
 return r
}
export const flush=()=>pending
export async function drop(id){
 await pending.catch(()=>{});await request(store.transaction('books','readwrite').objectStore('books').delete(owner+':'+id))
 rows=rows.filter(x=>x.id!==id)
}