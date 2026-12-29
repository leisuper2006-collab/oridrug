export const stages='疾病与研发目标|文献与现有药物|生物数据收集与整理|靶点发现与优选|靶点验证与风险|蛋白结构获取与预测|结合口袋识别与准备|分子库与数据准备|AI 分子生成与设计|虚拟筛选与候选排序|分子对接与结合模式|分子动力学与结合分析|命中分子确认|先导优化与构效关系|成药性与安全性评价|实验验证与记录|临床前开发|临床与上市后'.split('|')
export const clean=t=>String(t||'').replace(/\r/g,'').trim()
export const sources=t=>[...new Set(t.match(/(?:https?:\/\/[^\s，。；]+|PMID[:： ]*\d{5,10}|10\.\d{4,9}\/[-._;()/:A-Z0-9]+|\bNCT\d{8}\b|(?:PDB[:： ]*)?\b\d[A-Z][0-9A-Z]{2}\b)/ig)||[])]
const detectors=[/研发目标|疾病机制/,/论文|文献|资料|摘要|综述/,/数据清洗|数据整理/,/靶点发现|候选靶点/,/靶点验证/,/结构来源|晶体|结构预测|蛋白结构|\bPDB\b/i,/口袋|残基/,/分子库/,/分子生成/,/筛选|排序/,/分子对接/,/分子动力学/,/命中分子/,/构效|先导优化/,/成药性|毒性/,/实验记录|实验报告/,/临床前/,/上市后|临床试验/]
export function organize(t,projects=[]){
  const names=t.match(/伊马替尼|阿司匹林|二甲双胍|替尔泊肽|司美格鲁肽|(?:[A-Z]{2,6}[0-9]{1,3})|imatinib|tirzepatide/i)
  const match=projects.find(p=>p&&(t.includes(p)||names&&p.toLowerCase().includes(names[0].toLowerCase())))
  const stage=detectors.reduce((best,r,i)=>r.test(t)?i:best,-1)
  const lines=t.split(/[，。!？；;、\n]+|同时|并且|另外/).map(clean).filter(Boolean)
  const follow=lines.find(s=>/汇报|下周|下次|截止|周[一二三四五六日]/.test(s))||''
  const tasks=lines.filter(x=>/核对|比对|查找|补充|整理|检索|复查|比较|准备|查阅|确认|跟进|需要|收集|撰写|检查|待办/.test(x)&&x!==follow).map(x=>x.replace(/^(?:今天|老师|建议|需要|请|重新|我们|要|再|待办[：: ]*)+/,''))
  const refs=sources(t)
  return {project:match||(names?names[0]+'研究项目':''),stage:stages[stage]||'',title:/依据.{0,7}不充分|依据完整/.test(t)?'研究依据完整性':(lines[0]||'').slice(0,38),source:/组会|老师|课题组/.test(t)?'课题组会议':/论文|文献|摘要/.test(t)?'资料阅读':'日常记录',refs:refs.join('\n'),tasks:[...new Set(tasks)].join('\n'),follow}
}
export function splitClaims(text){
  return clean(text).split(/[。！；!?\n]+|(?<=\.)\s+(?=[A-Z])/).map(clean).filter(Boolean).map(t=>{
    const risks=[]
    if(/因此|因而|导致|造成|所以|证明|说明|因果|causes?/i.test(t))risks.push('因果关系')
    if(/全部|所有|人人|必然|根治|完全|绝对|均有效|百分之百|100%|保证|一定/.test(t))risks.push('适用范围')
    if(/动物|小鼠|细胞|模型|预测|评分|对接|计算/.test(t)&&/治愈|治疗|疗效|临床|患者|人体|治病/.test(t))risks.push('证据层级')
    if(!sources(t).length)risks.push('缺少出处')
    const question=risks.includes('证据层级')?'原研究测量的是计算结果、实验结果，还是患者结局？':risks.includes('因果关系')?'研究设计能否排除其他解释？':risks.includes('适用范围')?'研究纳入的人群能覆盖这句话涉及的人群吗？':'原研究涉及哪些人群、对照条件和结局？'
    return {text:t,risks,question}
  })
}
export function dateOf(s){
  const fields=s.normalize('NFKC').split(/(?:有效期(?:至|到|截止)?|失效日期|到期(?:日)?|\bexp(?:iry(?: date)?)?)[\s至:：.]*/i).slice(1)
  if(!fields.length)return ''
  const dates=new Set()
  for(const field of fields){
    const part=field.split(/[\n，。;；]|生产日期|批号|生产企业/)[0].trim()
    const m=/^(20\d{2})(?:[年.\/\- ]+)(\d{1,2})(?:[月.\/\- ]+(\d{1,2}))?月?日?$/.exec(part)||/^(20\d{2})(\d{2})(\d{2})?$/.exec(part)
    if(!m)return ''
    const y=Number(m[1]),mo=Number(m[2]),end=new Date(y,mo,0).getDate(),day=m[3]?Number(m[3]):end
    if(mo<1||mo>12||day<1||day>end)return ''
    dates.add([y,String(mo).padStart(2,'0'),String(day).padStart(2,'0')].join('-'))
  }
  return dates.size===1?[...dates][0]:''
}
export function parsePacks(raw) {
  const txt=clean(raw).replace(/[【】\[\]]/g,'').replace(/(?<=[\u4e00-\u9fa5])[ \t]+(?=[\u4e00-\u9fa5])/g,'')
  const chunks=txt.split(/\n\s*[-—=]{3,}\s*\n|\n(?=药品名称\s*[:：])/g).filter(Boolean)
  return chunks.flatMap(chunk=>{
    const rows=chunk.split(/\n+/)
    const starts=rows.flatMap((s,i)=>/^\s*(?:通用名(?:称)?|Generic name)[:： ]/i.test(s)?[i]:[])
    const sets=starts.length>1?starts.map((p,i)=>rows.slice(i===0?0:p,starts[i+1]??rows.length).join('\n')):[chunk]
    return sets.map(notes=>{
      const read=re=>clean(notes.match(re)?.[1]||'').slice(0,110)
      const generic=read(/(?:通用名(?:称)?|Generic name)\s*[:： ]?\s*([^\n，；]+)/i)
      const name=read(/(?:商品名(?:称)?|药品名称|品名|Brand name)[：: ]*\s*([^\n，；]+)/i)||generic||notes.split('\n')[0].trim().slice(0,50)
      return {name,generic,spec:read(/(?:规格|剂型规格|Strength)[：: ]*\s*([^\n，；]+)/i)||read(/(\d+(?:\.\d+)?\s*(?:mg|g|ml|μg|毫克|毫升|微克|克)(?:\s*[/×*x]\s*\d*\s*(?:片|粒|袋|瓶))?)/i),
        date:dateOf(notes),manufacturer:read(/(?:生产企业|生产厂家|制造商|上市许可持有人)[：: ]*\s*([^\n，；]+)/)||read(/([^\n，；:：]{2,32}有限公司)/),
        approval:read(/((?:国药准字|国药试字)\s*[A-Z]{1,3}\s*\d{8})/i),ingredient:read(/(?:活性成份|活性成分|主要成份|主要成分|成分|成份)[：: ]*\s*([^\n；。]+)/),notes}
    })
  })
}
export function daysTo(date){let d=new Date();return date? Math.round((Date.parse(date+'T00:00:00Z')-Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/86400000):Infinity}
const ingredients=p=>clean(p.ingredient).toLowerCase().split(/[、，,;；+\/\n]/).map(x=>x.replace(/\s*\d+(\.\d+)?\s*(mg|g|毫克|克)$/i,'').trim()).filter(Boolean)
export function dupPairs(items){
  const out=[]
  items.forEach((a,i)=>items.slice(i+1).forEach(b=>{
    const shared=ingredients(a).filter(x=>ingredients(b).includes(x)),matched=[]
    if(a.generic&&a.generic===b.generic)matched.push('通用名相同')
    if(a.name===b.name)matched.push('药名相同')
    else if(a.name.length>=3&&(a.name.slice(0,3)===b.name.slice(0,3)||a.name.slice(-3)===b.name.slice(-3)))matched.push('药名相近')
    if(a.signature&&b.signature&&a.signature.reduce((n,v,j)=>n+Math.abs(v-b.signature[j]),0)/a.signature.length<20)matched.push('包装色块相近')
    if(shared.length||matched.length)out.push({a,b,shared,matched})
  }))
  return out
}

export function paperExcerpts(paper){
  const sentences=(paper.abstract||'').split(/(?<=[.!?])\s+(?=[A-Z])/)
  const excerpt=re=>sentences.find(t=>re.test(t))?.slice(0,500)||'摘要未明确列出，请核对原文。'
  return [
    ['研究对象',excerpt(/patients?|volunteers?|participants?|mice|rats|adults?|cohort|sample|cell lines?|children|individuals?\b/i)],
    ['研究条件',excerpt(/randomi[sz]|design|placebo|compar|prospective|retrospective|intervention|allocated|methods/i)],
    ['观察结局',excerpt(/end ?point|outcome|results?|conclusions?|difference|associated|incidence/i)]
  ]
}
