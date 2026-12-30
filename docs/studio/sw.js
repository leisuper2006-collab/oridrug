const key='od-studio-b9f074fd63a1b94e', files=["bridge.js","capture.js","cases.js","cover.png","field.css","field.js","index.html","iteration.css","lesson.css","lesson.js","logbook.js","lotus-192.png","lotus-512.png","main.css","main.js","manifest.webmanifest","mark.svg","review.js","round.js","vendor/field/browser.js","vendor/field/chi_sim.traineddata.gz","vendor/field/core.js","vendor/field/eng.traineddata.gz","vendor/field/fflate-LICENSE.txt","vendor/field/io.js","vendor/field/medicine-terms.json","vendor/field/pdf.min.mjs","vendor/field/pdf.worker.min.mjs","vendor/field/pdfjs-dist-LICENSE.txt","vendor/field/tesseract-LICENSE.md","vendor/field/tesseract-core-lstm.wasm.js","vendor/field/tesseract.esm.min.js","vendor/field/tesseract.js-core-LICENSE.txt","vendor/field/tesseract.min.js.LICENSE.txt","vendor/field/worker.min.js","vendor/field/worker.min.js.LICENSE.txt","vendor/lesson/LICENSE-jsQR.txt","vendor/lesson/coordinates.js","vendor/lesson/jsQR.js","vendor/lesson/qrcode.js","vendor/lesson/study.js","vendor/lesson/viewer.js"]
const coreFiles = new Set([
  'index.html','lotus-192.png','manifest.webmanifest','main.css','field.css','iteration.css','lesson.css','main.js','review.js','logbook.js','bridge.js',
  'capture.js','cases.js','round.js','field.js','lesson.js','vendor/lesson/viewer.js','vendor/lesson/coordinates.js',
  'vendor/lesson/study.js','vendor/lesson/qrcode.js','vendor/field/core.js','vendor/field/io.js'
])
const address = path => new URL(path, self.registration.scope).href
async function fetchAndCache(cache,path){
  const url=address(path)
  for(let retry=0;retry<3;retry++){
    const abort=new AbortController()
    const timer=setTimeout(()=>abort.abort(),coreFiles.has(path)?20000:45000)
    try {
      const r=await fetch(url,{cache:'reload',signal:abort.signal})
      if(!r.ok || r.redirected) throw Error('Resource unavailable: '+path)
      await cache.put(url,r)
      return
    } catch(e) {
      if(retry===2) throw e
      await new Promise(resolve=>setTimeout(resolve,400*(retry+1)))
    } finally { clearTimeout(timer) }
  }
}
self.addEventListener('install',ev=>ev.waitUntil((async()=>{
  const cache=await caches.open(key)
  await Promise.all([...coreFiles].map(path=>fetchAndCache(cache,path)))
  await self.skipWaiting()
})()))
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
  for(const name of await caches.keys()) if(name.startsWith('od-studio-')&&name!==key)await caches.delete(name)
  await self.clients.claim()
})()))
let warming
async function warm(){
  const c=await caches.open(key)
  const optional=files.filter(name=>!coreFiles.has(name)&&!/(license|\.md$)/i.test(name))
  async function take(){
    while(optional.length){
      const path=optional.shift()
      if(!await c.match(address(path))) await fetchAndCache(c,path).catch(()=>{})
    }
  }
  await Promise.all([take(),take(),take()])
}
self.addEventListener('message',event=>{
  if(event.data!=='od-warm')return
  if(!warming)warming=warm().finally(()=>{warming=undefined})
  event.waitUntil(warming)
})
self.addEventListener('fetch',ev=>{
  const u=new URL(ev.request.url),scope=new URL(self.registration.scope)
  if(u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||ev.request.method!=='GET')return
  const path=u.pathname.slice(scope.pathname.length)||'index.html'
  if(!files.includes(path))return
  ev.respondWith((async()=>{
    const c=await caches.open(key),url=address(path)
    const cached=await c.match(url)
    if(cached)return cached
    const response=await fetch(url)
    if(response.ok&&!response.redirected)await c.put(url,response.clone()).catch(()=>{})
    return response
  })())
})
