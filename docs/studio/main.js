import {queue} from './review.js'
import * as bridge from './bridge.js'
import {load,entries,keep,drop,flush} from './logbook.js'
const $=s=>document.querySelector(s), root=$('#odscreen'), params=()=>new URLSearchParams(location.search)
const host=location.hostname, native=['app.oridrug.local','appassets.androidplatform.net'].includes(host)
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const sections={
 note:['随身科研','记下组会讨论，整理待办和周报','M16 4h4v17H4V4h4 M9 2h6v4H9z M8 11h8 M8 16h5'],
 evidence:['医学证据','从一句话查到论文，核对适用人群','M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6 M7 10l2 2 4-4'],
 class:['药学课堂','创建课堂或扫码加入，提交自己的判断','M2 8l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 8v8'],
 cabinet:['家庭药箱','拍下包装，核对成分和有效期','M3 7h18v14H3z M8 7V3h8v4 M9 14h6 M12 11v6'],
 explore:['研究探索','转动三维结构，比较证据，复盘推理','M12 2l9 5v10l-9 5-9-5V7z M12 12l9-5 M12 12L3 7 M12 12v10']}
const shortNames={home:'首页',note:'记录',evidence:'核查',class:'课堂',cabinet:'药箱',explore:'探索'}
const labels={home:'首页',...Object.fromEntries(Object.entries(sections).map(([k,v])=>[k,v[0]])),archive:'我的档案',settings:'模型连接',round:'证据推演'}
let who,projs=[],cleanup,timer,token=0,tab,shown,ready=false
function toast(msg){let t=$('#odtoast');t.textContent=String(msg);t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,4200)}
function url(t){let u=new URL(native?'https://leisuper2006-collab.github.io/oridrug/studio/index.html':location.href);u.hash='';u.search='';u.searchParams.set('tab',t);return u.href}
async function openProject(){await flush();location.assign(new URL('../index.html',location.href))}
async function ask(system,user){
 if(user===undefined){user=system;system='你是药学资料助教。请按所给公开资料作答，注明出处和未知项，尊重原文的适用范围。'}
 if(!bridge.connectedProviderLabel())throw Error('请先从“模型连接”选择服务并连接。')
 return bridge.completeWithConnectedProvider(system,user)
}
function go(t){if(!labels[t])return;const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('tab',t);history.pushState({},'',u);return render()}
const ctx={entries,save:keep,go,url,openProject,ask,toast,flush,projects:()=>projs.map(({id,title,question})=>({id,title,question}))}
const date=x=>new Date(x).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
const local=()=>who?esc(who.title)+' · 当前账户的本机档案':'访客档案保存在这台设备上'
function rows(list){
 return list.map(e=>'<button class="oddoc" data-record="'+esc(e.id)+'"><span>'+esc(labels[e.type]||({'review':'复核','job':'任务','week':'周报','medicine':'药箱','lesson':'课堂'}[e.type]||'档案'))+'</span><b>'+esc(e.title)+'</b><time>'+date(e.createdAt)+'</time></button>').join('')||'<p class="odfine">从一条语音笔记、一篇论文或一次课堂练习开始，保存后可以在这里找回。</p>'
}
function home(){
 root.innerHTML='<section class="odhero"><div class="odflag">'+new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})+'</div><h1>今天发现了什么？</h1><p>记下组会讨论，核对资料出处，把下一步安排带回课题。</p><button class="odprimary" data-go="note">记一条研究笔记</button></section><section class="odsection"><div class="odtop"><h2>开始工作</h2><small>'+local()+'</small></div><div class="odgrid">'+Object.entries(sections).map(([id,[name,desc,icon]])=>'<button data-go="'+id+'"><svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="'+icon+'"/></svg><b>'+name+'</b><span>'+desc+'</span></button>').join('')+'</div></section><section class="odsection"><div class="odtop"><h2>最近保存</h2><button class="odlink" data-go="archive">复核与传送 ›</button></div>'+rows(entries().slice(0,4))+'</section>'
 let done=[]
 try{const ds=JSON.parse(localStorage.getItem('ori.field.'+ctx.ownerId+'.done')||'[]');if(Array.isArray(ds))done=ds}catch{}
 const q=queue(entries(),done)
 const focus=document.createElement('section');focus.className='od-focus'
 focus.innerHTML='<div><strong>今天的复核</strong><p>'+q.tasks+' 项待办　'+q.missing+' 份笔记待补出处　'+q.judgments+' 条论断待核</p></div><button data-go="note">整理组会</button><button data-go="round" class="odprimary">证据推演'+(q.practice?' · '+q.practice+' 次':'')+'</button>'
 root.querySelector('.odsection').after(focus)
}
function readable(data,depth=0){
 if(data?.format==='oridrug.evidence-round/1')return String(data.detail||'')+'\n我的解释　'+String(data.reflection||'')
 if(data==null||depth>7)return ''
 if(typeof data==='string')return data.startsWith('data:')?'附件保存在原记录中':data.slice(0,15000)
 if(typeof data!=='object')return String(data)
 const cn={verification:'查证方式',why:'理由',ref:'资料出处',quote:'原文摘录',detail:'判断过程',reflection:'我的解释',code:'练习码',retained:'保留项',direct:'来源',error:'找错',format:'格式',original:'原文',refs:'出处',follow:'后续安排',claims:'论断',risks:'待核项',papers:'文献',term:'检索词',journal:'期刊',year:'年份',abstract:'摘要',title:'标题',question:'问题',source:'来源',url:'链接',content:'内容',date:'日期',text:'文字',author:'作者',summary:'摘要',answer:'回答',result:'结果',stage:'阶段',comment:'复核意见',decision:'处理',project:'课题',tasks:'待办',notes:'笔记',report:'报告',record:'原记录',score:'得分',createdAt:'保存时间',name:'名称',expiry:'有效期',evidence:'证据',claim:'说法',query:'检索词',type:'类型',support:'支持程度',status:'状态'}
 return Object.entries(data).filter(([k,v])=>v!==''&&v!=null&&!['base64','image','audio','id'].includes(k)).slice(0,80).map(([k,v])=>(Array.isArray(data)?(Number(k)+1)+'. ':(cn[k]||k)+'　')+readable(v,depth+1)).join('\n')
}
async function exportData(list){
 await flush()
 list=list.filter(r=>!['medicine','cabinet'].includes(r.type));if(!list.length)return toast('尚无记录可导出')
 let raw=JSON.stringify({format:'oridrug.studio/1',entries:list},null,2),name='OriDrug-'+new Date().toISOString().slice(0,10)+'.json'
 if(raw.length>18000000)return toast('档案较大，请逐条导出')
 if(native&&window.OriDrugAndroid)return window.OriDrugAndroid.saveText(name,'application/json',raw)
 const blob=new Blob([raw],{type:'application/json'})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
function detail(id){
 let r=entries().find(x=>x.id===id);if(!r)return
 shown=id;root.innerHTML='<section class="odbox"><button class="odlink" id="odback">‹ 全部档案</button><h2>'+esc(r.title)+'</h2><small>'+date(r.createdAt)+'</small><pre>'+esc(readable(r.data).slice(0,35000))+'</pre><div class="odact"><button id="odone">导出此条</button><button id="oddelete" class="oddanger">删除</button></div><h3>复核记录</h3><label>处理意见<select id="odresult"><option>采纳</option><option>补充资料</option><option>暂缓</option></select></label><label>理由与下一步<textarea id="odcomment" maxlength="1500" rows="3" placeholder="写下判断的依据和要补的材料"></textarea></label><div class="odact"><button id="odreview" class="odprimary">保存复核意见</button></div><div id="odsend"></div></section>'
 $('#odback').onclick=archive;$('#odone').onclick=()=>exportData([r])
 $('#oddelete').onclick=async()=>{if(confirm('从本机档案删除这条记录？')){await drop(id);archive()}}
 $('#odreview').onclick=async()=>{const comment=$('#odcomment').value.trim();if(!comment)return toast('请填写理由与下一步');keep('review','复核 · '+r.title,{record:r.title,origin:id,decision:$('#odresult').value,comment});await flush();archive();toast('复核意见已保存')}
 if(projs.length&&!['medicine','cabinet'].includes(r.type)){
 $('#odsend').innerHTML='<h3>写入科研工作台</h3><label>目标课题<select id="odtarget">'+projs.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.title)+'</option>').join('')+'</select></label><label>研究阶段<select id="odstage">'+Array.from({length:18},(_,i)=>'<option value="'+(i+1)+'">第 '+(i+1)+' 阶段</option>').join('')+'</select></label><label>随课题保存的内容<textarea id="odwrite" rows="5" maxlength="10000"></textarea></label><button id="odattach">确认写入课题</button>'
 $('#odwrite').value=readable(r.data).slice(0,10000);$('#odstage').value=projs[0].focus||1;$('#odtarget').onchange=()=>$('#odstage').value=projs.find(p=>p.id===$('#odtarget').value).focus||1
 $('#odattach').onclick=async()=>{try{await bridge.attach($('#odtarget').value,Number($('#odstage').value),r.title,$('#odwrite').value);toast('记录已写入选定课题');$('#odattach').disabled=true}catch(e){toast(e.message)}}
 }
 window.scrollTo(0,0)
}
async function incoming(f){
 if(!f||f.size>24000000)return toast('请选择小于 24 MB 的档案文件')
 let data=JSON.parse(await f.text(),(k,v)=>{if(['__proto__','prototype','constructor'].includes(k))throw Error('档案字段有误');return v})
 if(data.format!=='oridrug.studio/1'||!Array.isArray(data.entries)||data.entries.length>2000||!data.entries.every(r=>r&&['note','citation','week','class','lesson','explore','evidence','job','review','report'].includes(r.type)&&r.data&&typeof r.data==='object'&&typeof r==='object'&&typeof r.title==='string'&&typeof r.type==='string'&&typeof r.id==='string'&&/^[0-9a-f-]{36}$/i.test(r.id)&&Number.isFinite(Date.parse(r.createdAt))&&r.data!==undefined))throw Error('请使用随身工作台导出的 JSON 档案')
 if(!confirm('将 '+data.entries.length+' 条档案导入当前设备？重复记录会自动跳过。'))return
 let count=0;for(const r of data.entries.reverse())if(keep(r.type,r.title,r.data,r.id,r.createdAt))count++
 await flush();archive();toast('已导入 '+count+' 条，跳过 '+(data.entries.length-count)+' 条重复记录')
}
function archive(){
 shown=null;root.innerHTML='<section class="odbox"><div class="odtop"><h1 class="odh1">我的档案</h1><small>'+local()+'</small></div><p>打开记录可以写复核意见。换设备时，导出选定的记录，再到另一台设备上导入。文件含原始内容，请妥善保管。</p><div class="odact"><button id="odimport" class="odprimary">导入档案</button><input hidden id="odfile" type="file" accept=".json,application/json" style="display:none"><button id="odexport">导出全部</button><button id="odrefresh">查看课题任务</button><button id="odnotify">开启完成提醒</button></div><div id="odjobs"></div><label>查找记录<input id="odsearch" type="search" placeholder="输入标题或关键词"></label><div id="odlist">'+rows(entries())+'</div></section>'
 $('#odsearch').oninput=e=>{$('#odlist').innerHTML=rows(entries().filter(r=>(r.title+' '+readable(r.data)).toLowerCase().includes(e.target.value.trim().toLowerCase())))}
 $('#odexport').onclick=()=>exportData(entries());$('#odimport').onclick=()=>$('#odfile').click()
 $('#odfile').onchange=e=>incoming(e.target.files[0]).catch(e=>toast('无法导入。'+e.message))
 $('#odrefresh').onclick=()=>syncJobs(true);$('#odnotify').onclick=async()=>{try{if(window.OriDrugAndroid?.enableNotifications){window.OriDrugAndroid.enableNotifications();return}if(window.Notification&&await Notification.requestPermission()==='granted'){toast('工作台打开时会提醒新完成的任务');return}}catch{}toast('当前设备使用应用内完成提醒')}
}
async function syncJobs(manual=false){
 if(!who){if(manual)toast('先登录科研工作台，在同一窗口打开随身工作台。');return}
 try{
 projs=await bridge.projects(manual)
 const jobs=projs.flatMap(p=>p.jobs.map(j=>({...j,project:p.title,uid:p.id})))
 for(const j of jobs.filter(j=>j.state==='done')){
 let key=j.uid+':'+j.stage+':'+j.request+':'+(j.run||'')
 if(entries().some(e=>e.type==='job'&&e.data.taskKey===key))continue
 let title=j.project+' · 第 '+j.stage+' 阶段任务完成'
 keep('job',title,{taskKey:key,project:j.project,stage:j.stage,summary:j.message,report:j.report||''})
 toast('有新完成的任务，请到档案复核')
 try{if(window.OriDrugAndroid?.notifyDone)window.OriDrugAndroid.notifyDone();else if(window.Notification?.permission==='granted'){const reg=await navigator.serviceWorker?.getRegistration();if(reg)await reg.showNotification('OriDrug 有一项任务完成');else new Notification('OriDrug 有一项任务完成')}}catch{}
 }
 if($('#odjobs'))$('#odjobs').innerHTML='<p>共 '+projs.length+' 个课题，'+jobs.length+' 项计算任务，'+jobs.filter(x=>x.state==='done').length+' 项完成。</p>'
 if($('#odlist')&&!$('#odsearch').value)$('#odlist').innerHTML=rows(entries())
 }catch(e){if(manual)toast('同步失败，保留本机记录。'+e.message)}
}
function settings(){
 root.innerHTML='<section class="odbox"><h1 class="odh1">模型连接</h1><p id="odmodelinfo"></p><p>检索公开论文可以直接使用。选择模型后，主动发起的提问会发送给所选服务。请先删去个人信息。</p><div class="odact"><button id="odworkspace">打开科研工作台</button><button id="oddisconnect">断开模型</button></div><form id="odmodel"><label>服务<select id="odprovider"><option value="deepseek">DeepSeek</option><option value="custom">兼容接口</option></select></label><label>模型名<input required id="odname" value="deepseek-flash"></label><label id="odaddrrow" hidden>服务地址<input id="odaddr" placeholder="https://.../v1/chat/completions"></label><label>服务密钥<input type="password" autocomplete="off" id="odkey"></label><button type="submit" class="odprimary">测试并连接</button></form></section>'
 const status=()=>{$('#odmodelinfo').textContent=bridge.connectedProviderLabel()||'当前未连接模型。登录后可沿用科研工作台的模型设置，访客的连接仅在本次页面中生效。'}
 status();$('#odworkspace').onclick=openProject;$('#oddisconnect').onclick=async()=>{await bridge.clearConnectedProvider();status()}
 $('#odprovider').onchange=()=>{$('#odaddrrow').hidden=$('#odprovider').value!=='custom';$('#odkey').value=''}
 $('#odmodel').onsubmit=async e=>{e.preventDefault();let b=e.target.querySelector('button');b.disabled=true;b.textContent='正在测试…';try{await bridge.connectProvider({provider:$('#odprovider').value,model:$('#odname').value,key:$('#odkey').value,address:$('#odaddr').value});$('#odkey').value='';status();toast('模型连接成功')}catch(e){toast(e.message)}finally{b.disabled=false;b.textContent='测试并连接'}}
}
async function render(){
 const n=++token;cleanup?.();cleanup=null;shown=null
 tab=params().get('tab')||((params().get('text')||params().get('url'))?'evidence':'home');if(!Object.hasOwn(labels,tab))tab='home'
 document.title=labels[tab]+' · OriDrug 随身工作台'
 $('#odnav').innerHTML=Object.entries(labels).slice(0,6).map(([k,v])=>'<button data-go="'+k+'" '+(tab===k?'aria-current="page"':'')+'>'+'<span class="od-long">'+v+'</span><span class="od-short" aria-label="'+v+'">'+shortNames[k]+'</span></button>').join('')
 $('#odnav [aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'});window.scrollTo(0,0)
 const slot=document.createElement('div');root.replaceChildren(slot)
 try{
 if(tab==='round'){const {mountRound}=await import('./round.js');if(n===token)mountRound(slot,ctx)}else if(tab==='home')home();else if(tab==='archive')archive();else if(tab==='settings')settings();else{
 const mount=['class','explore'].includes(tab)?(await import('./lesson.js')).mountLesson:(await import('./field.js')).mountField
 if(token!==n)return
 const release=await mount(slot,tab,ctx);if(typeof release==='function'){if(token===n)cleanup=release;else release()}
 }
 }catch(e){console.error(e);slot.innerHTML='<p>页面未能加载，请检查网络后重试。</p><button data-go="'+tab+'">重新打开</button>'}
}
window.addEventListener('oridrug-back',e=>{if(shown){e.preventDefault();archive()}else if(tab!=='home'){e.preventDefault();history.replaceState({},'','./index.html');render()}else{e.preventDefault();openProject()}})
document.addEventListener('click',e=>{let btn=e.target.closest('[data-go],[data-record]');if(!btn||!ready)return;e.preventDefault();if(btn.dataset.go)go(btn.dataset.go);else detail(btn.dataset.record)})
$('#odopen').onclick=openProject
window.addEventListener('popstate',()=>{if(ready)render()})
window.addEventListener('bookerror',()=>toast('保存失败，请检查本机剩余空间并重新保存。'))
window.oridrugReceive=async(text,b64,mime)=>{if(!ready){setTimeout(()=>window.oridrugReceive(text,b64,mime),200);return}await go('evidence');const file=b64?new File([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],'分享图片.'+(mime==='image/png'?'png':mime==='image/webp'?'webp':'jpg'),{type:mime}):undefined;window.dispatchEvent(new CustomEvent('oridrug-share',{detail:{text,file}}))}
async function boot(){
 try{who=await bridge.init()}catch{}
 ctx.ownerId=who?.id||"local";await load(who?.id,bridge.localKey());await syncJobs();ready=true;await render()
 if(who)setInterval(()=>{if(!document.hidden)syncJobs(false)},25000)
 if(!native&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(async()=>{
   const reg=await navigator.serviceWorker.ready
   const warm=()=>reg.active?.postMessage('od-warm')
   warm()
   navigator.serviceWorker.addEventListener('controllerchange',warm)
   window.addEventListener('online',warm)
 }).catch(()=>{})
}
boot().catch(e=>{console.error(e);root.textContent='本机档案无法打开，请允许浏览器保存站点数据后重试。'})


