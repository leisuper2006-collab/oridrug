// Shared by the web app, Windows WebView2 and the Android WebView.
const normalized = text => String(text || '').normalize('NFKC').replace(/\s+/gu,' ').trim()
export function bindClaim(row,selected) {
  const strong=['直接支持','部分支持','结论不一致'].includes(row.support)
  const quote=normalized(row.quote), ref=normalized(row.ref), why=normalized(row.why)
  const pmid=/^(?:PMID\s*[: ]?\s*)?(\d{5,10})$/i.exec(ref)?.[1]
  const paper=pmid && selected.find(p=>String(p.pmid)===pmid)
  if(strong && (!ref || quote.length<4 || !why))throw Error('请逐句填写出处、原文摘录和判断理由，再保存核查结果。')
  if(paper && quote && !normalized(paper.abstract).includes(quote))throw Error('摘录与已勾选的 PMID '+pmid+' 摘要不符，请从摘要复制原句或标为待核对。')
  if(strong && !paper && !/^(?:https:\/\/[^\s/]+\/\S+|10\.\d{4,9}\/\S+|(?:PDB\s*)?\d[A-Z][\dA-Z]{2}|(?:PMID\s*[: ]?\s*)?\d{5,10}|(?:GSE|NCT)\d{4,10}|.{2,90}第?\s*\d+\s*页)$/i.test(ref))throw Error('请注明每条判断的 PMID、DOI、PDB 编号、资料名与页码或完整 HTTPS 链接。')
  return {...row,ref,quote,why,verification:paper&&quote?'摘要原句已定位':quote&&ref?'人工摘录':'待补材料'}
}

export function recent(notes,project,now=Date.now()) {
  return notes.filter(e=>{
    const age=now-Date.parse(e.createdAt)
    return age>=0 && age<=7*86400000 && (project===null||String(e.data?.project||'')===project)
  })
}

export function packGroup(date,days) {
  if(!date || !Number.isFinite(days))return '未填日期'
  return days<0?'已过期':days<=30?'30 天内到期':'其余药品'
}

export function filterPacks(root,packs,daysTo) {
  if(!packs.length)return
  const form=document.createElement('div')
  form.className='od-filter'
  form.innerHTML='<label>查找药盒<input type="search" maxlength="100" placeholder="名称、规格或成分"></label><label>盘点范围<select><option>全部</option><option>30 天内到期</option><option>已过期</option><option>未填日期</option><option>其余药品</option></select></label><small role="status"></small>'
  const list=Array.from(root.querySelectorAll('.of-item'))
  if(!list.length)return
  list[0].before(form)
  function show(){
    let found=0
    const term=normalized(form.querySelector('input').value).toLowerCase(),group=form.querySelector('select').value
    list.forEach((item,i)=>{
      const p=packs[i]
      const blob=[p.name,p.generic,p.ingredient,p.spec,p.approval,p.manufacturer].map(normalized).join(' ').toLowerCase()
      item.hidden=!(blob.includes(term)&&(group==='全部'||packGroup(p.date,daysTo(p.date))===group))
      if(!item.hidden)found++
    })
    form.querySelector('small').textContent=found?'显示 '+found+' / '+packs.length+' 盒':'没有匹配的药盒，请调整范围或关键词。'
  }
  form.oninput=show;form.onchange=show;show()
}

const actions=['请学生把判断和对应原句放在一起，说明材料回答了哪个问题。','请两组同学核对链号与原子编号，再比较读数。','请逐句圈出依据不足的表述，并写下修改理由。','请学生说出当前判断还需要哪一类资料。']
export function reteach(gaps,count) {
  if(!count)return ''
  const sorted=gaps.map((g,i)=>({...g,i})).filter(g=>g.misses>0).sort((a,b)=>b.misses-a.misses)
  return sorted.length?sorted.filter(g=>g.misses===sorted[0].misses).map(g=>g.label+'（'+g.misses+'/'+count+'）　'+actions[g.i]).join('\n'):'本组各项均获满分。试着撤去一条资料，再让学生独立判断。'
}
export function queue(entries,done) {
  const cited=new Set(entries.filter(r=>r.type==='citation'&&normalized(r.data?.refs)).map(r=>r.data.related))
  let tasks=0,missing=0,judgments=0,practice=0
  for(const e of entries){
    if(e.type==='note'){
      if(!normalized(e.data?.refs)&&!cited.has(e.id))missing++
      normalizedLines(e.data?.tasks).forEach((_,i)=>{if(!done.includes(e.id+'_'+i))tasks++})
    }
    if(e.type==='evidence'&&Array.isArray(e.data?.claims))judgments+=e.data.claims.filter(c=>['待核对','资料不足'].includes(c?.support)).length
    if(e.data?.format==='oridrug.evidence-round/1')practice++
  }
  return {tasks,missing,judgments,practice}
}
function normalizedLines(s){return String(s||'').trim().split(/\n+/).filter(Boolean)}
