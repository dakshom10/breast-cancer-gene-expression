const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const nodes={}
function element(){
 return {style:{},clientWidth:500,clientHeight:300,append(){},replaceChildren(){},insertRow:element,insertCell:element,checkValidity:()=>true,getContext:()=>new Proxy({},{get:()=>()=>{}})}
}
const get=id=>nodes[id]??=element()
const context=vm.createContext({window:{},devicePixelRatio:1,document:{getElementById:get,querySelector:get,createElement:element}})
const run=source=>vm.runInContext(source,context)
run(read('data.js'))
const {parseResults,classify}=context
const csv='\uFEFFID,Gene.symbol,Gene.title,logFC,adj.P.Val\r\n1,A,"one, ""two""",1,5e-2\r\n2,,x,-1,0\n3,C,,NA,1\n4,D,,1,1.1\n5,E,,1,'
const {rows,skipped}=parseResults(csv)
assert.equal(skipped,3)
assert.equal(rows[0].name,'one, "two"')
assert.equal(rows[1].gene,'2')
assert.equal(classify(rows[0],.05,1),2)
assert.equal(classify(rows[1],0,1),3)
assert.equal(classify(rows[1],1,2),4)
assert.equal(parseResults('GeneID\tlog2FoldChange\tpadj\n123\t-2\t.02').rows[0].p,.02)
for(const bad of ['', 'ID,logFC,P.Value\nx,1,.01',csv+'\n"oops','ID,logFC,padj\nx,1,NA'])assert.throws(()=>parseResults(bad))
run(read('app.js'))
assert.equal(run('visible.length'),1800)
get('next').onclick()
assert.equal(run('page'),1)
get('query').value='brca'
run('update()')
assert.equal(run('visible.length'),2)
async function upload(text){await get('file').onchange({target:{files:[{name:'example.csv',text:async()=>text}]}})}
;(async()=>{
 await upload(csv)
 assert.equal(run('visible[0].gene'),'2')
 get('show').selectedIndex=2
 run('update()')
 assert.equal(run('visible.length'),1)
 await upload('bad')
 assert.match(get('notice').textContent,/not loaded/)
 assert.equal(run('data.length'),2)
 get('demo').onclick()
 assert.equal(run('data.length'),1800)
 console.log('Parser, classification and simulated UI checks passed')
})()
