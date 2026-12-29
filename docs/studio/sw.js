const key='od-studio-a396cb8a055a7af6', files=["bridge.js", "capture.js", "cases.js", "cover.png", "field.css", "field.js", "index.html", "iteration.css", "lesson.css", "lesson.js", "logbook.js", "main.css", "main.js", "manifest.webmanifest", "mark.svg", "review.js", "round.js", "vendor/field/browser.js", "vendor/field/chi_sim.traineddata.gz", "vendor/field/core.js", "vendor/field/eng.traineddata.gz", "vendor/field/fflate-LICENSE.txt", "vendor/field/io.js", "vendor/field/medicine-terms.json", "vendor/field/pdf.min.mjs", "vendor/field/pdf.worker.min.mjs", "vendor/field/pdfjs-dist-LICENSE.txt", "vendor/field/tesseract-LICENSE.md", "vendor/field/tesseract-core-lstm.wasm.js", "vendor/field/tesseract.esm.min.js", "vendor/field/tesseract.js-core-LICENSE.txt", "vendor/field/tesseract.min.js.LICENSE.txt", "vendor/field/worker.min.js", "vendor/field/worker.min.js.LICENSE.txt", "vendor/lesson/LICENSE-jsQR.txt", "vendor/lesson/coordinates.js", "vendor/lesson/jsQR.js", "vendor/lesson/qrcode.js", "vendor/lesson/study.js", "vendor/lesson/viewer.js"]
self.addEventListener('install',ev=>ev.waitUntil((async()=>{const c=await caches.open(key);await c.addAll(files.map(x=>new Request(x,{cache:'reload'})));await self.skipWaiting()})()))
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{for(let n of await caches.keys())if(n.startsWith('od-studio-')&&n!==key)await caches.delete(n);await self.clients.claim()})()))
self.addEventListener('fetch',ev=>{
 const u=new URL(ev.request.url),scope=new URL(self.registration.scope)
 if(u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||ev.request.method!=='GET')return
 const p=u.pathname.slice(scope.pathname.length)||'index.html'
 if(!files.includes(p))return
 ev.respondWith((async()=>{const c=await caches.open(key);return await c.match(new URL(p,scope).href)||fetch(ev.request)})())
})
