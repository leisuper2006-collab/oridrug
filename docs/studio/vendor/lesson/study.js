import {measure} from './viewer.js';
export const roles=['独立完成','资料核查','结构观察','计算记录','结论复核'];
export const rubric=['查找原始依据','观察三维结构','辨认报告错误','判断与答辩'];
export const makeRoom=()=>({id:Math.random().toString(36).slice(2,9).toUpperCase(),title:'药学实训 · 伊马替尼',task:'一份报告把计算分数写成了治疗效果。请查清研究对象、测量方法和数据来源，再给出判断。',weights:[25,20,30,25]});
export function fresh(){
 return {name:'',role:roles[0],refs:[],seen:[],marks:[],choice:'',why:'',reply:'',question:'',ai:'',saved:false,chain:'A',mode:'pocket',looked:false,observations:[],log:[]};
}
export const literature=[
 {key:'xray',name:'复合物实验结构',source:'RCSB PDB · 2HYY',body:'人 ABL1 激酶结构域与伊马替尼的共晶结构。X 射线衍射分辨率 2.40 Å，可查 A、B、C、D 四条链。',link:'https://www.rcsb.org/structure/2HYY'},
 {key:'vina',name:'构象计算记录',source:'OriDrug · AutoDock Vina 1.2.7',body:'同一受体与配体得到两种构象。构象 1 的评分为 −9.317 kcal/mol，构象 2 为 −8.604 kcal/mol。两行描述同一个分子的两种预测姿势。'},
 {key:'clinical',name:'临床人群与终点',source:'Druker 等 · PMID 11287972',body:'论文报告了慢性髓性白血病患者用药后的观察结果。研究对象、用药安排和疗效终点需要回到原文核对。',link:'https://pubmed.ncbi.nlm.nih.gov/11287972/'},
 {key:'identity',name:'化合物身份',source:'PubChem · CID 5291',body:'PubChem 收录伊马替尼的名称、标识与分子式。可据此辨认化合物，分子式为 C29H31N7O。',link:'https://pubchem.ncbi.nlm.nih.gov/compound/5291'}
];
export const challenge=[
 ['引用','研究证明两种姿势的疗效不同，依据是 PubChem 的分子式。','化合物身份记录与患者的疗效终点回答不同问题。'],
 ['单位','第一种姿势的 Vina 评分为 −9.317 Å。','本次评分单位是 kcal/mol。Å 表示长度。'],
 ['结构','报告使用 2HYY 的 A 链，附表却选了 D 链的接触距离。','回到 A 链，从 ILE 360 的 O 读到 STI 600 的 N51。'],
 ['推断','凭两种构象的分差，就可以断定哪一种能让患者获益更多。','计算给出了预测姿势的排序，患者获益需要临床研究说明。'],
 ['记录','同一次计算保留了两行结果，两行对应同一个分子。','两行共用同一受体和配体。这条描述可以保留。']
];
export const choices=[
 ['clinical','分数更低，患者获益就一定更多。'],
 ['pose','两项数据回答了不同的问题。一个记录空间距离，一个给出构象评分。'],
 ['length','2.723 Å 是两种构象的评分差。']
];
export const nextQ=s=>!s.refs.includes('clinical')?'如果要讨论患者获益，你还需要从哪种研究里找哪些终点？':!s.refs.includes('xray')?'你会去哪里找到这两枚原子的坐标？请说出结构编号和链。':!s.refs.includes('vina')?'能否找出两条评分记录的单位和共同的研究对象？':s.choice==='length'?'如果换成另一条链，哪个数值会跟着改变？为什么？':s.marks.includes(4)?'保留同一分子的两条记录有什么用？':'假如同学问，2.723 Å 和 −9.317 kcal/mol 哪个更好，你会怎样解释？';
export const normRoom=v=>{
 if(!v||!/^([0-9A-Z]{5,16}|open|solo)$/.test(v.id)||typeof v.title!=='string'||!v.title.trim()||v.title.length>42||typeof v.task!=='string'||!v.task.trim()||v.task.length>240||!Array.isArray(v.weights)||v.weights.length!==4||v.weights.some(i=>!Number.isInteger(i)||i<1||i>97)||v.weights.reduce((a,b)=>a+b,0)!==100)throw Error('课程内容不完整。请重新获取教师发布的二维码。');
 return {id:v.id,title:v.title.trim(),task:v.task.trim(),weights:v.weights};
};
export function decodeRoom(encoded){
 if(!encoded||encoded.length>2400)throw Error('没有找到课堂信息。请扫描 OriDrug 课堂码。');
 try{const bytes=Uint8Array.from(atob(encoded.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));return normRoom(JSON.parse(new TextDecoder().decode(bytes)))}catch{throw Error('课堂信息无法读取。请使用完整的课堂链接。')}
}
export function encodeRoom(room){return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(normRoom(room))))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
export function grading(room,s){
 const refKeys=['xray','vina','clinical'],miss=refKeys.filter(id=>!s.refs.includes(id)),mis=[0,1,2,3].filter(x=>!s.marks.includes(x));
 const valid=s.observations.filter(x=>/^[ABCD]$/.test(x.chain)&&x.distance===measure(x.chain).d),a=valid.some(x=>x.chain==='A'),b=valid.some(x=>x.chain!=='A');
 const explain=(s.why+' '+s.reply).replace(/\s/g,'');
 const detail=/2[.]723|ILE|N51|Å|埃|距离|2HYY|A链/i.test(explain);
 const scope=/临床|人群|患者|疗效|终点|治疗|试验|结局|获益/.test(explain);
 const units=/Vina|kcal|评分|对接|构象|9[.]317|姿势/i.test(explain);
 const ratios=[(3-miss.length)/3,(Number(a)*2+Number(b))/3,Math.max(0,(4-mis.length-Number(s.marks.includes(4)))/4),Number(s.choice==='pose')*.4+Number(s.why.trim().length>=8&&detail&&units)*.3+Number(s.reply.trim().length>=5&&scope)*.3];
 const hints=[miss.length?'可补充'+miss.map(id=>literature.find(x=>x.key===id).name).join('、')+'。':'原始坐标、计算和临床研究都纳入了判断。',!a?'先保留 A 链指定原子对的距离。':!b?'再选一条链，记录同一原子对进行对照。':'保留了 A 链和另一条链的坐标读数。',mis.length?'回看'+mis.map(x=>challenge[x][0]).join('、')+'问题。':s.marks.includes(4)?'最后一句描述的是同一分子的两条记录，可以保留。':'四类问题均已找到，正确描述也保留下来。',s.choice!=='pose'?'把实验距离和计算排序分开说明。':!detail||!units?'试着在理由中同时说出距离和构象评分。':!scope||s.reply.trim().length<5?'补充患者终点需要的临床证据。':'理由提到了结构、计算和临床问题。'];
 const points=ratios.map((r,i)=>Math.round(r*room.weights[i]));return {points,total:points.reduce((a,b)=>a+b,0),hints};
}
export function cleanResponse(v,room){
 const s=v?.answer;
 if(v?.format!=='oridrug.lesson-answer.v1'||v.room?.id!==room.id||!s||!Array.isArray(s.refs)||!Array.isArray(s.marks)||!Array.isArray(s.observations)||typeof s.why!=='string'||typeof s.reply!=='string'||!s.why.trim()||!s.reply.trim()||!choices.some(x=>x[0]===s.choice))throw Error('请选择本课堂导出的完整个人答卷。');
 const result=fresh();
 if (Array.isArray(s.log)) result.log=s.log.filter(v=>typeof v?.t==='string'&&typeof v?.time==='string').slice(-72).map(x=>({t:x.t.slice(0,110),time:x.time.slice(0,36)}));
 result.seen=literature.filter(x=>Array.isArray(s.seen)&&s.seen.includes(x.key)).map(x=>x.key);
 result.looked=Boolean(s.looked);
 result.aiQ=Boolean(s.aiQ);
 for(const key of ['name','why','reply','question','ai','choice'])result[key]=String(s[key]??'').slice(0,key==='name'?24:1800);
 result.role=roles.includes(s.role)?s.role:roles[0];result.refs=literature.filter(x=>s.refs.includes(x.key)).map(x=>x.key);result.marks=challenge.map((_,i)=>i).filter(i=>s.marks.includes(i));result.observations=s.observations.filter(x=>typeof x?.chain==='string'&&/^[ABCD]$/.test(x.chain)&&x.distance===measure(x.chain).d).slice(0,4).map(x=>({chain:x.chain,distance:x.distance}));result.saved=true;
 return {id:String(v.id||'').slice(0,76),answer:result,time:String(v.time||'').slice(0,36),format:v.format,room,grade:grading(room,result)};
}