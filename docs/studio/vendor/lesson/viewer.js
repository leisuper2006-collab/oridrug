import PDB from './coordinates.js';
const minus=(a,b)=>a.map((v,i)=>v-b[i]),plus=(a,b)=>a.map((v,i)=>v+b[i]),scale=(a,k)=>a.map(v=>v*k);
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),unit=a=>scale(a,1/(Math.hypot(...a)||1));
const cross=(a,b)=>a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3]);
export function measure(ch){
 const {ile,lig}=PDB.chains[ch],o=ile.find(a=>a[0]==='O').slice(2),n=lig.find(a=>a[0]==='N51').slice(2);
 return {o,n,d:Math.hypot(...minus(o,n)).toFixed(3)};
}
export function viewer(canvas,s,onChange){
 const pen=canvas.getContext('2d'),pointers=new Map();
 let pitch=0,yaw=0,roll=0,zoom=1,frame=0;
 function segment(a,b,c,size){
  pen.beginPath();pen.strokeStyle=c;pen.lineWidth=size;pen.lineCap='round';pen.moveTo(a[0],a[1]);pen.lineTo(b[0],b[1]);pen.stroke();
 }
 function sphere(x,y,r,c){
  const fill=pen.createRadialGradient(x-r*.32,y-r*.44,.1,x,y,r);
  fill.addColorStop(0,'#fff');fill.addColorStop(.33,c);fill.addColorStop(.8,c);fill.addColorStop(1,'#183e42');
  pen.fillStyle=fill;pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fill();
 }
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,k=Math.min(devicePixelRatio||1,2.5);
  if(w<2||h<2)return;
  if(canvas.width!==Math.round(w*k)||canvas.height!==Math.round(h*k)){canvas.width=Math.round(w*k);canvas.height=Math.round(h*k)}
  pen.setTransform(k,0,0,k,0,0);pen.clearRect(0,0,w,h);
  const {ile,lig,trace}=PDB.chains[s.chain], {o,n,d}=measure(s.chain);
  const center=scale(lig.reduce((a,x)=>plus(a,x.slice(2)),[0,0,0]),1/lig.length);
  const ex=unit(minus(center,n)),ez=unit(cross(ex,minus(o,n))),ey=cross(ez,ex);
  const wide=s.mode==='all',close=s.mode==='contact',base=wide?scale(trace.reduce((a,x)=>plus(a,x.slice(1)),[0,0,0]),1/trace.length):close?scale(plus(o,n),.5):scale(plus(scale(center,3),o),.25);
  const u=zoom*Math.min(w/(wide?74:close?14:29),h/(wide?74:close?13:21));
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
  const project=v=>{
   const b=minus(v,base),x=dot(b,ex),y=dot(b,ey),z=dot(b,ez);
   const xx=ca*x-sa*z,zz=sa*x+ca*z,yy=cb*y-sb*zz;
   return [w/2+(xx*cr-yy*sr)*u,h/2+(xx*sr+yy*cr)*u,sb*y+cb*zz];
  };
  const mapped=trace.map(t=>project(t.slice(1))),shapes=[];
  for(let i=1;i<trace.length;i++){
   if(trace[i][0]-trace[i-1][0]!==1)continue;
   let a=mapped[i-1],b=mapped[i],z=(a[2]+b[2])/2;
   shapes.push([z,()=>{
    const fade=wide?.56+.26*Math.tanh(z/20):close?.035:.115;
    segment(a,b,'rgba(27,115,107,'+fade+')',Math.max(2,u*(wide?1.14:.74)));
    if(wide)segment([a[0]-1,a[1]-1],[b[0]-1,b[1]-1],'rgba(175,224,212,.54)',Math.max(1,u*.4));
   }]);
  }
  shapes.sort((a,b)=>a[0]-b[0]).forEach(x=>x[1]());shapes.length=0;
  function molecule(list,bonds,carbon){
   const pts=list.map(n=>project(n.slice(2))),colors=list.map(r=>({N:'#356cda',O:'#e65d48',C:carbon})[r[1]]||carbon);
   for(const [i,j] of bonds){
    const a=pts[i],b=pts[j],m=scale(plus(a,b),.5);
    for(const l of [i,j])shapes.push([(pts[l][2]+m[2])/2,()=>segment(pts[l],m,colors[l],Math.max(1.7,.20*u))]);
   }
   pts.forEach((p,i)=>shapes.push([p[2]+.07,()=>sphere(p[0],p[1],Math.max(2,.292*u),colors[i])]));
  }
  molecule(lig,PDB.bond,'#198577');
  const ic=Object.fromEntries(ile.map((a,i)=>[a[0],i]));
  molecule(ile,[['N','CA'],['CA','C'],['C','O'],['CA','CB'],['CB','CG1'],['CB','CG2'],['CG1','CD1']].map(r=>r.map(a=>ic[a])),'#bb8034');
  shapes.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
  const ao=project(o),an=project(n);
  if(!wide){
   pen.setLineDash([3,4]);segment(ao,an,'#4c4940',1.8);pen.setLineDash([]);
   if(close){
    [[ao,'O · ILE 360','#b24b3b',1],[an,'N51 · STI','#2146a7',-1]].forEach(([p,t,c,sign])=>{
     const lx=Math.max(53,Math.min(w-53,p[0]+sign*45)),ly=Math.max(18,Math.min(h-20,p[1]+sign*1.05*u));
     segment(p,[lx,ly],c,1);pen.font='600 12px Segoe UI, sans-serif';pen.textAlign='center';pen.textBaseline='middle';
     pen.fillStyle='rgba(255,255,255,.96)';pen.fillRect(lx-43,ly-11,86,22);pen.fillStyle=c;pen.fillText(t,lx,ly);
    });
   }
  }
  canvas.setAttribute('aria-label','2HYY '+s.chain+' 链。ILE 360 的 O 与 STI 600 的 N51 相距 '+d+' 埃。方向键旋转，加减键缩放，0 复位。');
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
 function touch(){if(!s.looked){s.looked=true;onChange()}}
 function reset(){pitch=0;yaw=0;roll=-.32;zoom=1;schedule()}
 function magnify(v){zoom=Math.max(.36,Math.min(5,zoom*v));schedule();touch()}
 const pos=e=>[e.clientX,e.clientY],vec=()=>{const a=Array.from(pointers.values());return minus(a[1],a[0])};
 canvas.onpointerdown=e=>{pointers.set(e.pointerId,pos(e));canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  const p=pos(e),q=pointers.get(e.pointerId);
  if(pointers.size>1){
   const a=vec();pointers.set(e.pointerId,p);const b=vec();
   roll+=Math.atan2(b[1],b[0])-Math.atan2(a[1],a[0]);magnify(Math.hypot(...b)/Math.max(1,Math.hypot(...a)));
  }else{pointers.set(e.pointerId,p);yaw+=(p[0]-q[0])*.012;pitch+=(p[1]-q[1])*.012;touch();schedule()}
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
 canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))};
 canvas.onkeydown=e=>{
  if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','+','=','-','0'].includes(e.key))return;
  e.preventDefault();touch();
  if(e.key==='0')reset();else if(['+','=','-'].includes(e.key))magnify(e.key==='-'?.8:1.25);
  else{yaw+=e.key==='ArrowRight'?.16:e.key==='ArrowLeft'?-.16:0;pitch+=e.key==='ArrowUp'?-.16:e.key==='ArrowDown'?.16:0;schedule()}
 };
 canvas.ondblclick=reset;
 const ob=new ResizeObserver(schedule);ob.observe(canvas);reset();
 return {reset,magnify,destroy(){ob.disconnect();cancelAnimationFrame(frame);pointers.clear()}};
}
