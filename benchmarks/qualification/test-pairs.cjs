// Mutation tests use copies in memory. No timer, application or database is run.
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const {checkPairs} = require('./check-pairs.cjs')

const files = ['evidence.json','samples.csv','databases.csv','deltas.csv']
const original = Object.fromEntries(files.map(file=>[file,readFileSync(join(__dirname,'guarded',file),'utf8')]))
function load(data,large=false) {
  return checkPairs(name=>data[name],large)
}
function changed(edit,source=original) {
  const data = {...source}
  const evidence = JSON.parse(data['evidence.json'])
  edit(evidence[0],data,evidence)
  data['evidence.json'] = JSON.stringify(evidence)
  return data
}
function cell(data,file,i,column,value){
  const lines=data[file].split('\n')
  const cells=lines[i].split(',')
  cells[column]=value
  lines[i]=cells.join(',')
  data[file]=lines.join('\n')
}
const check = load(original)
assert.equal(check.equal,true)
let controls=0
function reject(edit,source=original,large=false){
  const corrupt=changed(edit,source)
  assert.throws(()=>load(corrupt,large),undefined,String(edit))
  controls++
}
reject(b=>{b.database.index.fields=0})
reject(b=>{b.database.groups.rfAssigned=0})
reject(b=>{b.database.vectors.maxAbsError=99})
reject(b=>{b.database.vectors.minCosine=0.98})
reject(b=>{b.phases.cold.speedup=900})
reject(b=>{delete b.phases.raw.rows.gfDigest;delete b.phases.raw.rows.rfDigest})
reject(b=>{b.phases.repeat.rows.rfDigest=b.phases.repeat.rows.gfDigest='4'.repeat(64)})
reject(b=>{b.phases.raw.rows.rfDigest=b.phases.raw.rows.gfDigest='3'.repeat(64)})
reject((b,d,all)=>{for(const row of all){delete row.discovery;delete row.input;delete row.after}})
reject((b,d,all)=>{all[1].rep=1})
reject((b,d,all)=>all.pop())
reject((b,d)=>{d['samples.csv']=d['samples.csv'].split('\n').slice(0,-2).join('\n')+'\n'})
reject((b,d)=>{const rows=d['samples.csv'].split('\n');rows[2]=rows[3];d['samples.csv']=rows.join('\n')})
reject((b,d)=>cell(d,'samples.csv',0,0,'wrong'))
reject((b,d)=>cell(d,'samples.csv',1,8,'-1'))
reject((b,d)=>cell(d,'samples.csv',2,9,''))
reject((b,d)=>cell(d,'samples.csv',2,10,'1'))
reject((b,d)=>cell(d,'samples.csv',2,7,'100'))
reject((b,d)=>cell(d,'samples.csv',2,11,'extra'))
reject((b,d)=>cell(d,'databases.csv',1,4,'1'))
reject((b,d)=>cell(d,'deltas.csv',1,7,'1'))
reject((b,d)=>{delete d['deltas.csv']})
// Changing a projected value and the derived flags is an honest mismatch,
// distinct from a report which claims success on inconsistent counters.
const mismatch=changed(b=>{
  b.database.index.fields--
  b.database.index.equal=b.database.equal=b.equal=false
})
assert.equal(load(mismatch).equal,false)
console.log('Verified legacy measurements and rejected '+controls+' damaged reports.')
