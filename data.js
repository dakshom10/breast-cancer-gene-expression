function parseResults(input){
 const text=input.replace(/^\uFEFF/,'').replace(/^[\r\n]+/,''),sep=text.split(/\r?\n/,1)[0].includes('\t')?'\t':','
 let row=[],field='',quoted=false,closed=false,cols,skipped=0,rows=[]
 function finish(){
  row.push(field.trim());field='';closed=false
  const r=row;row=[]
  if(!r.some(Boolean))return
  if(!cols){
   const names=r.map(s=>s.toLowerCase().replace(/[ ._-]/g,''))
   cols=['genesymbol|symbol|gene','id|geneid|idref|probeid|ensemblgeneid','genetitle|genename|description|title','logfc|log2foldchange|log2fc','adjpval|padj|adjustedpvalue|adjpvalue'].map(a=>names.findIndex(n=>a.split('|').includes(n)))
   if(Math.max(cols[0],cols[1])<0||cols[3]<0||cols[4]<0)throw Error('Expected Gene.symbol or ID, logFC and adj.P.Val (or log2FoldChange and padj). Check the header and export a two-group results table.')
   cols.push(r.length);return
  }
  const [symbol,id,name,x,y]=cols.map(i=>r[i])
  const valid=s=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)&&Number.isFinite(+s)
  const gene=symbol&&symbol!=='NA'?symbol:id
  if(r.length!==cols[5]||!gene||gene==='NA'||!valid(x)||Math.abs(+x)>10000||!valid(y)||+y<0||+y>1){skipped++;return}
  rows.push({gene,id:id||'',name:name||'',x:+x,p:+y})
 }
 for(let i=0;i<=text.length;i++){
  const c=text[i]??'\n'
  if(quoted){
   if(c!=='"')field+=c
   else if(text[i+1]==='"'){field+='"';i++}
   else{quoted=false;closed=true}
  }else if(c===sep){row.push(field.trim());field='';closed=false}
  else if(c==='\n'||c==='\r')finish()
  else if(c==='"'&&!field&&!closed)quoted=true
  else if(c==='"'||closed&&c.trim())throw Error('Unexpected quotation mark. Check the file format.')
  else if(!closed)field+=c
 }
 if(quoted)throw Error('Unclosed quoted field. Export the file again.')
 if(!rows.length)throw Error('No usable rows. Check identifiers, numeric fold changes and adjusted p-values from 0 to 1.')
 return {rows,skipped}
}
function simulated(){
 let seed=791
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const genes='ESR1 PGR ERBB2 BRCA1 BRCA2 TP53 MKI67 GATA3 FOXA1 EGFR MYC BCL2 KRT5 KRT14 KRT18 KRT19 CDH1 CDH2 VIM PTEN AKT1 PIK3CA CCND1 MMP9 STAT3 CXCL8 BIRC5 TOP2A'.split(' ')
 return Array.from({length:1800},(_,i)=>{
 const id='SIM'+String(i+1).padStart(4,'0'),x=i<10?(i%2?1:-1)*(5.65-i*.13):(rand()+rand()+rand()-1.5)*3.15
 const score=Math.abs(x)**1.6*(.12+rand()*.98)+rand()**4*2
 return {gene:genes[i]||id,id,name:'',x,p:10**-score}
 })
}
function classify(r,p,f){return r.p<=p&&Math.abs(r.x)>=f&&r.x? r.x>0?2:3:4}

