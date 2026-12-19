const $=id=>document.getElementById(id),labels=['','Significant','Upregulated','Downregulated','Below cutoff'],colors=['#6346dc','#6346dc','#df4778','#1989ba','#aab6ca']
let data,visible,page,key='p',order=1,P,F,request=0
const num=n=>n.toLocaleString('en-US'),prob=n=>String(+n.toPrecision(3)),fold=n=>String(+n.toPrecision(4))
function load(rows,title,demo,skipped=0){
 data=rows;$('source').textContent=title;$('comparison').textContent=demo?'Tumor vs normal tissue':'Local file · Verify group order in GEO2R'
 $('demo').hidden=demo;$('notice').textContent=skipped?'Skipped '+num(skipped)+' rows with missing or invalid fields. See README for checks.':''
 key='p';order=1;reset()
}
function reset(){
 for(const [id,v] of Object.entries({query:'',p:0.05,fc:1}))$(id).value=v
 $('show').selectedIndex=0;update()
}
function update(){
 for(const id of ['p','fc']){
 const el=$(id);el.required=true
 if(!el.checkValidity()){el.reportValidity();return}
 }
 P=+$('p').value;F=+$('fc').value
 const counts=[data.length,0,0,0,0],s=$('show').selectedIndex,q=$('query').value.toLowerCase().trim()
 visible=data.filter(r=>{
 r.c=classify(r,P,F);counts[r.c]++;if(r.c!==4)counts[1]++
 return (!s||s===r.c||s===1&&r.c!==4)&&(!q||[r.gene,r.name,r.id].some(v=>v.toLowerCase().includes(q)))
 })
 $('stats').innerHTML=['Total rows',...labels.slice(1,4)].map((label,i)=>'<div><em style="color:'+colors[i]+';background:'+colors[i]+'15">'+['▤','◎','↗','↘'][i]+'</em><span>'+label+'<b>'+num(counts[i])+'</b></span></div>').join('')
 page=0;sortRows();draw()
}
const fields={gene:'Gene',id:'ID',name:'Name',x:'log₂ FC',p:'Adjusted p',c:'Status'}
function sortRows(){
 visible.sort((a,b)=>order*(typeof a[key]==='number'?a[key]-b[key]:a[key].localeCompare(b[key])))
 table()
}
function table(){
 const head=document.querySelector('thead tr'),body=document.querySelector('tbody')
 head.replaceChildren();body.replaceChildren()
 const columns=Object.keys(fields).filter(k=>!['id','name'].includes(k)||data.some(r=>r[k]))
 for(const k of columns){
 const cell=document.createElement('th'),btn=document.createElement('button')
 btn.textContent=fields[k]+(key===k?order===1?' ↑':' ↓':' ↕')
 btn.onclick=()=>{order=k===key?-order:1;key=k;page=0;sortRows()}
 cell.append(btn);head.append(cell)
 }
 for(const r of visible.slice(page*15,page*15+15)){
 const tr=body.insertRow()
 for(const k of columns){
 const td=tr.insertCell()
 td.textContent=k==='x'?fold(r.x):k==='p'?prob(r.p):k==='c'?labels[r.c]:r[k]||'—'
 if(k==='c')td.style.color=r.c===4?'#63728a':colors[r.c]
 if(k==='x'||k==='p')td.title=String(r[k])
 }
 }
 $('count').textContent=num(visible.length)+' of '+num(data.length)+' rows'
 $('prev').disabled=!page;$('next').disabled=(page+1)*15>=visible.length
 $('page').textContent=visible.length?'Page '+(page+1)+' of '+num(Math.ceil(visible.length/15)):'No matches · Try Reset'
}
function draw(){
 $('tip').hidden=true
 const top=visible.slice().sort((a,b)=>Math.abs(b.x)-Math.abs(a.x)).slice(0,10)
 for(const id of ['volcano','bars']){
 const el=$(id),w=el.clientWidth,h=el.clientHeight,d=devicePixelRatio||1,ctx=el.getContext('2d'),marks=[]
 el.width=w*d;el.height=h*d;ctx.scale(d,d);ctx.font='12px Segoe UI, sans-serif'
 function label(t,x,y,a='center',max=w){ctx.textAlign=a;ctx.fillStyle='#59667f';ctx.fillText(t,x,y,max)}
 function line(x,y,X,Y,dash=false){ctx.beginPath();ctx.strokeStyle=dash?'#9186ba':'#e7eaf2';ctx.setLineDash(dash?[4,4]:[]);ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
 el.onpointermove=el.onpointerdown=e=>{
 const tip=$('tip'),m=marks.findLast(([x,y,X,Y])=>e.offsetX>=x&&e.offsetX<=X&&e.offsetY>=y&&e.offsetY<=Y)
 tip.hidden=!m;if(!m)return
 const r=m[4];tip.textContent=r.gene+' · log₂ FC '+fold(r.x)+' · adjusted p '+prob(r.p)
 tip.style.left=Math.max(0,Math.min(innerWidth-235,e.clientX+10))+'px';tip.style.top=Math.max(0,e.clientY-tip.offsetHeight-10)+'px'
 }
 el.onpointerleave=()=>$('tip').hidden=true
 if(!top.length){label('No matches. Try resetting filters.',w/2,h/2);continue}
 const M=Math.max(1,Math.ceil(Math.abs(top[0].x)*1.04))
 if(id==='bars'){
 const center=(w+76)/2,scale=(w-96)/2/M
 for(const v of [-M,0,M]){const x=center+v*scale;line(x,4,x,266);label(v,x,285)}
 top.forEach((r,i)=>{
 const y=16+i*26
 label(r.gene,0,y+4,'left',68);ctx.fillStyle=colors[r.c];ctx.fillRect(center,y-8,r.x*scale,16)
 marks.push([0,y-12,w,y+12,r])
 })
 }else{
 const score=p=>-Math.log10(Math.max(p,1e-300)),H=visible.reduce((v,r)=>Math.max(v,score(r.p)),1),max=Math.ceil(H*1.06/4)*4
 const X=v=>52+(v/M+1)*(w-70)/2,Y=v=>255-v/max*242
 for(let i=0;i<=4;i++){
 const v=i*max/4,t=(i-2)*M/2
 line(52,Y(v),w-18,Y(v));label(v,44,Y(v)+4,'right');label(t,X(t),272)
 }
 if(F<=M)for(const v of [-F,F])line(X(v),13,X(v),255,true)
 if(P&&score(P)<=max)line(52,Y(score(P)),w-18,Y(score(P)),true)
 label('log₂ fold change',X(0),296);ctx.save();ctx.translate(13,134);ctx.rotate(-Math.PI/2);label('−log₁₀ adjusted p',0,0);ctx.restore()
 for(const r of visible){
 const x=X(r.x),y=Y(score(r.p));ctx.fillStyle=colors[r.c]+'be';ctx.beginPath();ctx.arc(x,y,r.c===4?2.25:3,0,Math.PI*2);ctx.fill();marks.push([x-4,y-4,x+4,y+4,r])
 }
 }
 }
}
$('upload').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 const token=++request;e.target.value=''
 try{
 if(file.size>25*1024*1024)throw Error('Choose a text file up to 25 MiB.')
 const result=parseResults(await file.text())
 if(token===request)load(result.rows,file.name,false,result.skipped)
 }catch(err){if(token===request)$('notice').textContent='File not loaded. '+err.message+' Previous results remain displayed.'}
}
$('prev').onclick=()=>{page--;table()}
$('next').onclick=()=>{page++;table()}
$('reset').onclick=reset
$('guide').onclick=()=>document.querySelector('dialog').showModal()
document.querySelector('.filters').oninput=update
window.onresize=draw
$('demo').onclick=()=>{request++;load(simulated(),'Simulated demo',true)}
$('demo').onclick()
