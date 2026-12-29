'use strict'
const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('')
for(const [id,pack] of Object.entries(oriCampusPackages)){
 const parent=document.getElementById(id), button=parent.querySelector('button'),save=parent.querySelector('a'),status=parent.querySelector('.status'),prog=parent.querySelector('progress')
 parent.querySelector('code').textContent=pack.check
 button.onclick=async()=>{
  if(button.disabled)return
  button.disabled=true;prog.value=0;prog.max=pack.size;prog.hidden=false
  status.textContent='正在准备，请保持本页打开。'
  const bytes=new Uint8Array(pack.size)
  let next=0,done=0,stop=false
  const get=async part=>{
    for(let i=0;i<3;i++){
      if(stop)return
      const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),95000)
      try{
        const res=await fetch(part.url,{signal:abort.signal,cache:i?'reload':'default'})
        if(!res.ok)throw Error('加载安装包时遇到网络问题')
        const data=await res.arrayBuffer()
        if(data.byteLength!==part.size||await digest(data)!==part.check)throw Error('分段校验未通过')
        if(stop)return
        bytes.set(new Uint8Array(data),part.offset);done+=part.size
        prog.value=done;status.textContent='已读取 '+Math.floor(done/pack.size*100)+'%　正在校验文件'
        return
      }catch(e){if(i===2)throw e;await new Promise(ok=>setTimeout(ok,600*(i+1)))}
      finally{clearTimeout(timer)}
    }
  }
  const work=async()=>{while(!stop&&next<pack.parts.length)await get(pack.parts[next++])}
  try{
    if(!globalThis.crypto?.subtle)throw Error('请使用支持安全校验的新版浏览器')
    await Promise.all([work(),work()])
    if(await digest(bytes)!==pack.check)throw Error('文件校验未通过')
    save.href=URL.createObjectURL(new Blob([bytes],{type:pack.mime}));save.download=pack.name
    save.hidden=false;button.hidden=true;status.textContent='文件校验通过，请点击保存。';save.focus({preventScroll:true})
    window.addEventListener('pagehide',e=>{if(!e.persisted)URL.revokeObjectURL(save.href)},{once:true})
  }catch(e){
    stop=true;button.disabled=false;button.textContent='重试';prog.hidden=true
    status.textContent='未保存文件。请检查网络并重试。'+(e.message.includes('校验')?e.message+'。':'')
  }
 }
}
