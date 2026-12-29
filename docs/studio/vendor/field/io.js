const base = new URL('.',import.meta.url)
let ocrTask
const owned = (name)=>new URL(name,base).href
export async function ocrImage(source,show=()=>{}) {
  // Keep a single LSTM worker for each batch and release after idle.
  clearTimeout(ocrTask?.timer)
  if(!ocrTask){
    const loader = await import('./tesseract.esm.min.js')
    const progress={show}
    const job=loader.default.createWorker(['chi_sim','eng'],1,{
      workerPath:owned('worker.min.js'),corePath:owned('tesseract-core-lstm.wasm.js'),langPath:owned('').replace(/\/$/,''),
      workerBlobURL:false, logger:({status,progress:p})=>{if(status==='recognizing text')progress.show('识别照片 '+Math.round(p*100)+'%')}
    })
    ocrTask={job,progress}
  }
  const task=ocrTask
  task.progress.show=show
  try{
    const w=await task.job
    const {data}=await w.recognize(source)
    return data.text.replace(/(?<=[\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/gu,m=>m.includes('\n')?'\n':'').trim()
  }catch(e){ocrTask=null;throw Error('文字识别未完成。请重试，或直接输入原文。')}
  finally {task.timer=setTimeout(async()=>{if(ocrTask===task){ocrTask=null;(await task.job.catch(()=>null))?.terminate()}},60000)}
}
export async function readSource(file,show) {
  if(file.size>25*1024*1024)throw Error('请选取 25 MB 以内的文件。')
  if(file.type.startsWith('image/')||/\.(png|jpe?g|webp|bmp)$/i.test(file.name)){
    const image=await createImageBitmap(file)
    const ratio=Math.min(2,1850/Math.max(image.width,image.height))
    const canvas=document.createElement('canvas')
    canvas.width=Math.round(image.width*ratio);canvas.height=Math.round(image.height*ratio)
    const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(image,0,0,canvas.width,canvas.height);image.close()
    return ocrImage(canvas,show)
  }
  if(/\.docx$/i.test(file.name)){
    const {unzipSync,strFromU8}=await import('./browser.js')
    const keys=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:item=>item.name==='word/document.xml'&&item.originalSize<6000000})
    const raw=keys['word/document.xml']
    if(!raw)throw Error('此文件缺少可读取的 Word 正文。')
    const doc=new DOMParser().parseFromString(strFromU8(raw),'text/xml')
    return Array.from(doc.getElementsByTagNameNS('*','p')).map(p=>p.textContent.trim()).filter(Boolean).join('\n')
  }
  if(file.type==='application/pdf'||/\.pdf$/i.test(file.name)){
    const pdf=await import('./pdf.min.mjs')
    pdf.GlobalWorkerOptions.workerSrc=owned('pdf.worker.min.mjs')
    const doc=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,useSystemFonts:true}).promise
    const rows=[]
    try{
      if(doc.numPages>50)throw Error('请选取 50 页以内的文件或导出重点页。')
      for(let i=1;i<=doc.numPages;i++){
        show('正在读第 '+i+' 页，共 '+doc.numPages+' 页')
        const page=await doc.getPage(i), content=await page.getTextContent()
        let s=content.items.map(t=>t.str+(t.hasEOL?'\n':' ')).join('').trim()
        if(!s){
          const initial=page.getViewport({scale:1}),vp=page.getViewport({scale:Math.min(3,1650/Math.max(initial.height,initial.width))})
          const canvas=document.createElement('canvas');canvas.width=vp.width;canvas.height=vp.height
          await page.render({canvas,viewport:vp}).promise
          s=await ocrImage(canvas,show)
        }
        rows.push(s);page.cleanup()
      }
    }finally{await doc.destroy()}
    return rows.join('\n')
  }
  if(/\.(txt|csv|md|tsv|json)$/i.test(file.name)||file.type.startsWith('text/'))return file.text()
  throw Error('请选照片、PDF、DOCX 或文本文件。')
}
const alias=fetch(owned('medicine-terms.json')).then(x=>x.json()).catch(()=>({aliases:{},ingredients:[]}))
export async function suggestTerms(text){
  const raw=(text||'').trim(),low=raw.toLowerCase(),catalog=await alias
  const tags=[]
  const pmid=raw.match(/PMID[：: ]*([0-9]{5,10})/i)
  if(pmid)return pmid[1]
  for(const [drug,syn] of Object.entries(catalog.aliases||{})){
    if([drug,...syn].some(term=>low.includes(term.toLowerCase())))tags.push(drug)
  }
  const words=low.match(/[a-z][a-z0-9-]{2,}/g)||[]
  for(const token of words)if(catalog.ingredients.includes(token)&&!tags.includes(token)) tags.push(token)
  for(const [term,re] of [
    ['chronic myeloid leukemia',/慢性髓|\bCML\b|chronic myeloid/i],['type 2 diabetes',/2\s*型糖尿病|二型糖尿病|Ⅱ型糖尿病|type 2 diabetes/i],['obesity',/肥胖|obesity/i],
    ['hypertension',/高血压|hypertension/i],['BCR-ABL',/BCR.{0,3}ABL/i],['ABL1',/\bABL1\b/i],['EGFR',/EGFR/i],['lung cancer',/肺癌|lung cancer/i],['molecular docking',/分子对接|对接评分|molecular docking/i],
    ['clinical trial',/临床试验|clinical trial/i],['aspirin',/阿司匹林/]
  ])if(re.test(raw)&&!tags.includes(term))tags.push(term)
  return tags.slice(0,5).join(' ') || (raw.match(/^[a-zA-Z0-9-]+(?: [a-zA-Z0-9-]+){0,12}$/)?raw:'')
}
function plain(s){const t=document.createElement('div');t.textContent=String(s||'').replace(/<\/?[a-z0-9]+.*?>/gi,' ');return t.textContent.replace(/\s+/g,' ').trim()}
export async function papers(term,officer){
  const bare=term.trim()
  if(!bare||bare.length>180||/@|https?:\/\/|(?:^|\D)1[3-9]\d{9}(?:\D|$)/i.test(bare))throw Error('请填写公开的药名、研究主题或 PMID。')
  const byID=/^(?:PMID\s*[:：]?\s*)?(\d{5,10})$/i.exec(bare)
  async function get(url){
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12500)
    const stop=()=>ctrl.abort();officer?.addEventListener('abort',stop,{once:true})
    try{const r=await fetch(url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('文献服务繁忙');return await r.json()}
    finally{clearTimeout(timer);officer?.removeEventListener('abort',stop)}
  }
  let empty=false
  try{
    const url=new URL('https://www.ebi.ac.uk/europepmc/webservices/rest/search')
    url.search=new URLSearchParams({query:byID?'EXT_ID:'+byID[1]+' AND SRC:MED':'('+bare+') AND SRC:MED',format:'json',pageSize:'5',resultType:'core'})
    const doc=await get(url)
    const records=doc.resultList.result.filter(d=>/^\d+$/.test(d.pmid)).map(d=>({pmid:d.pmid,title:plain(d.title),year:d.pubYear||'',journal:d.journalInfo?.journal?.title||'',abstract:plain(d.abstractText).slice(0,6300),source:'Europe PMC'}))
    if(records.length)return records;empty=true
  }catch{}
  if(officer?.aborted)throw Error('检索已取消。')
  try{
    const root='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
    const ids=byID?[byID[1]]:(await get(root+'esearch.fcgi?db=pubmed&retmode=json&retmax=5&term='+encodeURIComponent(bare))).esearchresult.idlist
    if(!ids.length)return []
    const {result}=await get(root+'esummary.fcgi?db=pubmed&retmode=json&id='+ids.join(','))
    return ids.filter(i=>result[i]?.title).map(i=>({pmid:i,title:plain(result[i].title),year:String(result[i].pubdate).slice(0,4),journal:result[i].fulljournalname||'',abstract:'',source:'PubMed'}))
  }catch{if(empty)return [];throw Error('公开文献服务暂时无法连接。请检查网络后重试，或保留原文继续查证。')}
}


export async function scanGrid(file,layout,progress){
  const [cols,rows]=layout.split('x').map(Number)
  if(!cols||!rows||cols*rows>9||!file.type.startsWith('image/')||file.size>25*1024*1024)throw Error('请选择 25 MB 以内的药箱照片。')
  const image=await createImageBitmap(file),out=[]
  try{
    const w=image.width/cols,h=image.height/rows
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const canvas=document.createElement('canvas')
      canvas.width=w;canvas.height=h
      canvas.getContext('2d').drawImage(image,w*x,h*y,w,h,0,0,w,h)
      const b=await new Promise(ok=>canvas.toBlob(ok,'image/png'))
      if(!b)throw Error('图片分区失败，请缩小照片后重试。')
      const part=new File([b],file.name+' · 第 '+(y+1)+' 行第 '+(x+1)+' 列.png',{type:b.type})
      const text=await readSource(part,msg=>progress('第 '+(y*cols+x+1)+' / '+(cols*rows)+' 盒 · '+msg))
      if(text)out.push({file:part,text})
    }
  }finally{image.close()}
  return out
}
