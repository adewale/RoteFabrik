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
reject(b=>{b.database.index.gf.links=b.database.index.rf.links=0})
reject(b=>{b.database.index.gf.tags=b.database.index.rf.tags=0})
reject(b=>{b.database.groups.rfAssigned=0})
reject(b=>{b.database.groups.gfAssigned--;b.database.groups.rfAssigned--})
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

// A synthetic control for the six-phase profile. Every RF observation is
// deliberately slower and uses more memory. This is valid timing evidence
// and must not be mistaken for a compatibility failure or filtered out.
function largeControl(){
  const notes=10000,bytes=2066823
  // Use the observed registry inventory from the failed run in this
  // synthetic report. Its reference and transcripts were valid.
  const {registry}=JSON.parse(readFileSync(join(__dirname,'large-v2/evidence.json'),'utf8'))[0]
  const {raw}=registry
  const heads=name=>[original[name].split('\n')[0]]
  const samples=heads('samples.csv'),sizes=heads('databases.csv'),deltas=heads('deltas.csv')
  const rows={cold:5,repeat:5,raw,full:registry.filtered,graph:3}
  const phases=['init',...Object.keys(rows)]
  const blocks=JSON.parse(original['evidence.json']).slice(0,3)
  for(const b of blocks){
    Object.assign(b,{sample:String(notes),notes,bytes,registry,
      input:'fd6dc1b31c60b5eef3e1aff4a546d57ff21d19a75c9b4bc35111615a0c63cc7e'})
    const {index,vectors,groups}=b.database
    Object.assign(groups,{gf:290,rf:290,gfAssigned:7599,rfAssigned:7599,
      sameMembers:290,sameMembersAndLabel:290})
    index.gf.notes=index.rf.notes=notes
    index.gf.tags=index.rf.tags=notes
    index.gf.links=index.rf.links=18654
    index.sharedPaths=index.fields=index.orderedLinks=index.orderedTags=notes
    vectors.gf=vectors.rf=vectors.semantic=vectors.calendar=vectors.shared=notes
    b.phases={}
    for(const name of phases) {
      const m=b.phases[name]={gf:{ms:10,rssKiB:500},rf:{ms:20,rssKiB:700},speedup:0.5,elapsedPct:100,rssPct:40}
      if(name==='init') continue
      const n=rows[name], hash=String(name==='repeat'?1:phases.indexOf(name)).repeat(64)
      m.rows={gf:n,rf:n,matched:n,differingGeists:[],mismatches:[],gfDigest:hash,rfDigest:hash}
    }
    for(const engine of b.first==='gf'?['gf','rf']:['rf','gf']) for(const name of phases){
      const {ms,rssKiB}=b.phases[name][engine]
      samples.push([notes,notes,b.rep,b.first,engine,name,ms,rssKiB,'0.01','0.00','0'].join(','))
    }
    sizes.push([notes,b.rep,b.first,33554432,67108864].join(','))
  }
  for(const name of ['init','cold','init+cold','repeat','raw','full','graph-after-full']){
    const ms=name==='init+cold'?20:10
    deltas.push([notes,notes,bytes,'registry',name,3,name==='init'?'':3,ms,2*ms,ms,100,0.5,500,700,40,0].join(','))
  }
  return {'evidence.json':JSON.stringify(blocks),'samples.csv':samples.join('\n')+'\n',
    'databases.csv':sizes.join('\n')+'\n','deltas.csv':deltas.join('\n')+'\n'}
}
const large=largeControl()
const slower=load(large,true)
assert.equal(slower.equal,true)
assert.equal(slower.metrics.length,7)
assert(slower.metrics.every(m=>m.wins===0 && m.memWins===0 && m.timePct===100))
// Matching cardinalities with unequal rows are a compatibility failure.
const different=changed((_,d,all)=>{
  for(const b of all){
    b.equal=false
    const r=b.phases.full.rows
    r.rfDigest='a'.repeat(64)
    r.matched--
    const id=b.registry.ids[1]
    r.differingGeists=[id]
    r.mismatches=[{position:1,gf:id,rf:id}]
  }
  cell(d,'deltas.csv',6,6,'0')
},large)
const failed=load(different,true)
assert.equal(failed.equal,false)
assert.equal(failed.differences.length,3)
reject(b=>{b.phases.full.rows.mismatches[0].position=0},different,true)
reject(b=>{b.equal=true},different,true)
reject(b=>Object.assign(b.phases.repeat.rows,{gf:0,rf:0,matched:0}),large,true)
reject((b,d)=>cell(d,'databases.csv',1,4,'512'),large,true)
reject((b,d,all)=>all.forEach(a=>Object.assign(a.database.groups,
  {gf:0,rf:0,gfAssigned:0,rfAssigned:0,sameMembers:0,sameMembersAndLabel:0})),large,true)
reject((b,d,all)=>all.forEach(a=>{
  a.registry.graph=0
  Object.assign(a.phases.graph.rows,{gf:0,rf:0,matched:0})
}),large,true)
reject(b=>{delete b.registry},large,true)
reject(b=>{b.registry.ids.pop()},large,true)
reject(b=>{b.registry.counts[1]++},large,true)
reject(b=>{b.registry.stages[2].output++},large,true)
reject(b=>{delete b.phases.full},large,true)
reject(b=>{b.phases.full.rows.matched--},large,true)
reject(b=>{b.bytes--},large,true)
reject((b,d)=>cell(d,'deltas.csv',3,7,'30'),large,true)
reject((b,d)=>cell(d,'samples.csv',5,5,'raw'),large,true)
// Coordinated mutations must fail even when all three repetitions agree.
reject((_,d,all)=>all.forEach(b=>Object.assign(b.database.groups,
  {gf:289,rf:289,sameMembers:289,sameMembersAndLabel:289})),large,true)
reject((_,d,all)=>all.forEach(b=>Object.assign(b.database.groups,
  {gfAssigned:7598,rfAssigned:7598})),large,true)
reject((_,d,all)=>all.forEach(b=>{
  b.registry.filtered--
  const last=b.registry.stages.at(-1)
  last.output--
  last.rejected++
  Object.assign(b.phases.full.rows,{gf:31,rf:31,matched:31})
}),large,true)
reject((_,d,all)=>all.forEach(b=>{
  b.registry.counts[2]++
  b.registry.raw++
  b.registry.stages[0].input++
  b.registry.stages[0].rejected++
  Object.assign(b.phases.raw.rows,{gf:51,rf:51,matched:51})
}),large,true)
reject((_,d,all)=>all.forEach(b=>{
  const counts=b.registry.counts
  const saved=counts[0]
  counts[0]=counts[2]
  counts[2]=saved
}),large,true)
assert.throws(()=>load(large))
assert.throws(()=>load(original,true))
console.log('Both profiles verified. Kept slow samples and rejected '+controls+' damaged reports in total.')
