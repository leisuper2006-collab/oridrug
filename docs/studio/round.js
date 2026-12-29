import {exercises,pieces,assess,parseChallenge,challengeCode,reviewNote} from './cases.js'
import qrcode from './vendor/lesson/qrcode.js'
const h=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function mountRound(root,ctx) {
  const prev=ctx.entries().filter(e=>e.data?.format==='oridrug.evidence-round/1')
  const seed=new URL(location.href).searchParams.get('code')
  let current=parseChallenge(seed||'')||{exercise:exercises[0],removed:'A'}
  let chosen=[],phase=0,direct,error,note='',busy=false,saved=false
  const box=document.createElement('section')
  box.className='od-round';root.append(box)
  const code=()=>challengeCode(current)
  function redraw(){
    const {exercise:e,removed:r}=current
    const keep=pieces.filter(id=>id!==r)
    const history=prev.filter(x=>x.data.code===code())
    const stage=phase===0?'选择案例':phase===1?'找出错误':phase===2?'撤去资料 '+r:'我的复盘'
    box.innerHTML='<div class="odtop"><button class="odlink" data-go="explore">‹ 研究探索</button><small>证据推演　/　'+stage+'</small></div>'+
      '<h1>'+(phase===0?'少一条证据，哪些判断仍然成立？':h(e.title))+'</h1>'+
      (phase===0?'<p>先查报告，再撤掉一份材料。每个案例有三种变化，可以把同一道题发给全班。</p>':'<p>'+h(e.topic)+'　'+code()+'</p>')
    if(!phase){
      const url=new URL(ctx.url('round'));url.searchParams.set('code',code())
      const qr=qrcode(0,'M');qr.addData(url.href);qr.make()
      box.innerHTML+='<div class="od-layout"><section><h2>选择研究问题</h2>'+
        exercises.map(ex=>'<button class="pick" data-case="'+ex.id+'" aria-pressed="'+(ex.id===e.id)+'">'+h(ex.title)+'<small>'+h(ex.topic)+'</small></button>').join('')+
        '<h2>第二轮撤去哪份材料？</h2><div class="odact">'+pieces.map(k=>'<button data-remove="'+k+'" aria-pressed="'+(k===r)+'">资料 '+k+'</button>').join('')+'</div>'+
        '<p class="odfine">'+h(e.fragments[r].text)+'</p><button class="odprimary" data-action="start">开始推演</button></section>'+
        '<section><h2>分享题目</h2><div class="od-qrcode" aria-label="练习二维码">'+qr.createSvgTag({cellSize:4,margin:16,scalable:true})+'</div><b>练习码　'+code()+'</b><p class="odfine">扫码或输入练习码，答案保留在各自的设备上。</p>'+
        '<button data-action="copy">复制题目链接</button><form><label>输入练习码<input name="join" maxlength="12" placeholder="OD1-1A" required></label><button>按码选题</button></form></section></div>'+
        '<h2>这道题的记录</h2>'+(history.length?history.slice(0,5).map(x=>'<button class="pick" data-record="'+h(x.id)+'">'+h(x.title)+'<small>'+h(new Date(x.createdAt).toLocaleString('zh-CN'))+'</small></button>').join(''):'<p class="odfine">完成后保存复盘，下次可从这里回看。</p>')
      box.querySelector('form').onsubmit=ev=>{ev.preventDefault();const v=parseChallenge(new FormData(ev.target).get('join')||'');if(!v)return ctx.toast('练习码有误，请核对题号和字母。');current=v;redraw()}
      box.querySelector('[data-action=copy]').onclick=async()=>{try{await navigator.clipboard.writeText(url.href);ctx.toast('题目链接已复制')}catch{const a=document.createElement('input');a.readOnly=true;a.value=url.href;box.querySelector('form').before(a);a.select()}}
    }else{
      const refs=(phase===2?keep:pieces).map(k=>'<section><b>资料 '+k+'</b><p>'+h(e.fragments[k].text)+'</p><a href="'+h(e.fragments[k].url)+'" target="_blank" rel="noopener noreferrer">'+h(e.fragments[k].source)+' ↗</a></section>').join('')
      const result=phase===3?assess(current,{direct,error,retained:chosen}):null
      const primary=(name,t)=>'<button class="odprimary" data-action="'+name+'">'+t+'</button>'
      const pick=(k,v,sel,t)=>'<button class="pick" data-'+k+'="'+v+'" aria-pressed="'+sel+'">'+(sel?'✓　':'')+h(t)+'</button>'
      box.innerHTML+='<div class="od-layout"><aside>'+refs+'</aside><section>'+
      (phase===1?'<h2>'+h(e.evidenceQuestion)+'</h2><div class="odact">'+pieces.map(k=>'<button data-direct="'+k+'" aria-pressed="'+(direct===k)+'">资料 '+k+'</button>').join('')+'</div><h2>模拟报告中，哪句话缺乏依据？</h2>'+
        e.report.map((t,i)=>pick('error',i,error===i,t)).join('')+primary('next','撤去资料 '+r+'，再判断'):
       phase===2?'<h2>只凭 '+keep.join(' 和 ')+'，还能保留哪些判断？</h2><p>可多选。再次点按即可取消。</p>'+
        e.claims.map((c,i)=>pick('keep',i,chosen.includes(i),c.text)).join('')+
        '<div class="odact"><button data-action="back">上一步</button>'+primary('score','核对答案')+'</div>':
        '<h2>答对 '+result.score+' / '+result.total+' 项</h2><p>'+h(e.rationale)+'</p><p>'+h(e.correction)+'</p>'+
        result.statements.map(s=>'<p class="od-verdict" data-ok="'+s.correct+'"><b>'+s.label+'</b>　'+h(s.text)+'<small>需要资料 '+s.needs.join('、')+'</small></p>').join('')+
        '<label>'+h(e.followUp)+'<textarea name="reflection" rows="3" maxlength="800" placeholder="用自己的话解释判断的理由">'+h(note)+'</textarea></label>'+
        '<details><summary>查看讲解</summary>'+h(e.explanation)+'</details><div class="odact">'+(saved?'<strong>已存入我的档案</strong>':primary('save','保存复盘'))+'<button data-action="reset">换一份资料再试</button></div>')+'</section></div>'
      const field=box.querySelector('textarea');if(field){field.disabled=saved;field.oninput=()=>note=field.value}
    }
  }
  box.onclick=async event=>{
    const b=event.target.closest('button');if(!b||busy)return
    const d=b.dataset
    if(d.case)current={...current,exercise:exercises.find(x=>x.id===Number(d.case))}
    else if(d.remove)current={...current,removed:d.remove}
    else if(d.direct)direct=d.direct
    else if(d.error!=null)error=Number(d.error)
    else if(d.keep!=null){const n=Number(d.keep);chosen=chosen.includes(n)?chosen.filter(v=>v!==n):[...chosen,n]}
    else if(d.action==='next'&&(!direct||error==null))return ctx.toast('请先选出资料和需要修改的句子。')
    else if(d.action==='score'&&!chosen.length)return ctx.toast('请先选择有依据的判断。')
    else if(['start','next','score'].includes(d.action))phase++
    else if(d.action==='back')phase--
    else if(d.action==='reset'){
      if(!saved&&!confirm('离开本轮将放弃未保存的复盘，继续吗？'))return
      phase=0;chosen=[];direct=error=undefined;note='';saved=false
      current.removed=pieces[(pieces.indexOf(current.removed)+1)%3]
    }else if(d.action==='save'&&phase===3&&!saved){
      const answer={direct,error,retained:chosen},a=assess(current,answer),detail=reviewNote('',current,answer).change.entry.detail
      busy=true;b.disabled=true
      try{
        const record=ctx.save('explore',current.exercise.title+'　'+a.score+'/'+a.total,{format:'oridrug.evidence-round/1',code:code(),answer,detail,reflection:note.trim(),score:a.score})
        await ctx.flush();if(!record)throw Error();prev.unshift(record);saved=true
      }catch{b.disabled=false;return ctx.toast('保存失败，请检查本机空间。')}finally{busy=false}
    }else return
    const top=window.scrollY
    redraw()
    if(d.action&&d.action!=='save')window.scrollTo(0,0);else window.scrollTo(0,top)
    if(!d.action){const k=Object.keys(d)[0];box.querySelector('[data-'+k+'="'+d[k]+'"]')?.focus({preventScroll:true})}
  }
  redraw()
}
