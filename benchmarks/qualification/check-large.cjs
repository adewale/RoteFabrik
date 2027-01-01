// Publish only a successful audited run, then verify the portable evidence.
// collect-large reopens the closed databases and never launches either application.
// A failed run remains available in its raw directory for diagnosis.
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const {readFileSync,statSync,mkdirSync,writeFileSync} = require('node:fs')
const {join,basename} = require('node:path')
const {checkPairs,matrixProfiles} = require('./check-pairs.cjs')
const file = name=>readFileSync(name,'utf8')
const reader = dir=>name=>file(join(dir,name))
const sha = data=>createHash('sha256').update(data).digest('hex')
const tables = ['samples.csv','databases.csv','deltas.csv','evidence.json']
const reference = 'ca5ffd26b09b4ad006852ac87ab82192a3d041ae'
const matrixReference = '5466be6e710a17036e8c592317b383c2b4fb9643'
const args=process.argv.slice(2)
const matrix=args[0]==='--matrix'
if(matrix)args.shift()
const profiles=matrix?matrixProfiles:matrixProfiles.slice(-1)
const blockNames=profiles.flatMap(({notes,first})=>
  [first,first==='gf'?'rf':'gf',first].map((engine,i)=>[notes,i+1,engine,'audited'].join('-')))

// Each generated vault is a path prefix of the 10k corpus. Count and hash
// the corresponding ordered rows in the archived GF lexical index. Group
// digests come from independent partitions on GF vectors (docs/clusters.md).
const expectations={
  128:{lexical:[353,3611,4000],burst:null,
    digest:'445758303920b61dfe06e8aee488686e9a66c521d92c29d70249afc4cf8e75c2',
    partition:'4ff3c66269375dce623116dfd62ba872f9bad49521aa15749d835778b534362c'},
  1024:{lexical:[428,29319,32701],burst:null,
    digest:'72babef6f8bc713b1d9f781ccd3bb24447c43f3fc31ffe99204ae30351605d34',
    partition:'58d9525cc50b54e7bcbdbc0f41ea3fa539efa626240f808d66879ec0f9a8e921'},
  4096:{lexical:[428,117370,130989],burst:'2025-09-11',
    digest:'4dbe5f09e495081cfd17255f6712f2f79f608f0dd81dd492f30b54994927bafb',
    partition:'d7704851d691ce98bfbf2c950066b98ef9e593bf4e6fe5575ed8e0999b01d53d'},
  5001:{lexical:[428,143332,159973],burst:'2023-08-07',
    digest:'067367eb50dfabf63fec9f840ed4f09b7de6e637ef8bed8151b1ad9bf3b2ce54',
    partition:'db39fc67c67479e7e09fc93519b7068bf832a48acb5d52061406abd53f25a0ef'},
  10000:{lexical:[428,286646,319954],burst:'2024-04-20',
    digest:'f7e31f4b6c708534636e1c2323a7923a04c5927960cbbbe239c3245122b082a1',
    partition:'d6ddc8e1b2db511a3189277eabb5c6251c1ccd96409af3170819de3155272819'}
}

function checkBurst(notes,burst,date){
  if(date===null)return assert.equal(burst,null,'Unexpected creation burst')
  assert.equal(burst.date,date)
  // scale-vault cycles through three years of 12 months of 28 days.
  const [year,month,day]=date.split('-').map(Number)
  const first=((year-2023)*12+month-1)*28+day
  const titles=[]
  for(let n=first;n<=notes;n+=3*12*28)titles.push('Field '+String(n).padStart(5,'0'))
  // Legacy replays use directory order, checked against the retained files
  // by check-preview.cjs. The matrix requires path order even after export.
  assert.deepEqual(matrix?burst.titles:[...burst.titles].sort(),titles)
}

function verify(read) {
  const result=checkPairs(read,true,matrix)
  assert(result.equal,'Incompatible run, inspect check-pairs.cjs '+(matrix?'--matrix':'--large'))
  const json=name=>JSON.parse(read(name+'.json'))
  const status=json('status')
  assert.deepEqual(Object.keys(status).sort(),
    ['command','elapsed_ms','exit_code','finished_at','signal','started_at','state'])
  for(const time of [status.started_at,status.finished_at])
    assert.match(time,/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/)
  assert.deepEqual([status.command,status.state,status.exit_code,status.signal],['paired','exited',0,null])
  const elapsed=read('samples.csv').trimEnd().split('\n').slice(1)
    .reduce((ms,row)=>ms+Number(row.split(',')[6]),0)
  assert(Number.isFinite(status.elapsed_ms) && status.elapsed_ms>=elapsed,'Missing timed work in receipt')
  const clock=Date.parse(status.finished_at)-Date.parse(status.started_at)
  assert(Math.abs(clock-status.elapsed_ms)<2000,'Unexpected clock change during benchmark')
  const evidence=json('evidence'),preview=json('preview')
  assert.equal(preview.length,evidence.length)
  for(const [i,b] of evidence.entries()){
    const p=preview[i],s=p.postTiming
    assert.deepEqual([p.notes,p.rep,p.first,p.input,p.equal],[b.notes,b.rep,b.first,b.input,true])
    const baseline=preview[i-b.rep+1]
    const expected=expectations[b.notes]
    assert.deepEqual(p.discovery,baseline.discovery,'Directory order changed between runs')
    assert.match(p.discovery.namesSha256,/^[a-f0-9]{64}$/)
    checkBurst(b.notes,p.discovery.creationBurst,expected.burst)
    assert.deepEqual(s,p.postAudit,'Explanation changed stored state')
    assert.deepEqual(s,baseline.postTiming,'Preview state changed across repetitions')
    const labels=profiles.find(profile=>profile.notes===b.notes).groups
    const collisions=b.notes===10000?[{label:'museum log, records, group, field',sizes:[6,72],
      smaller:[[159,1011,3147,8139,8535,8835]]}]:[]
    assert.deepEqual(s.rfLayout,{groups:labels+collisions.length,labels,collisions,
      partition:expected.partition},'Unexpected partition behind the stored labels')
    assert(Number.isSafeInteger(s.exactSemantic) && s.exactSemantic>=0 && s.exactSemantic<=s.vectors)
    assert.deepEqual([s.notes,s.vectors,s.sessions,s.disabled,s.failures,s.suggestionsSaved],
      [b.notes,b.notes,1,0,0,0])
    assert.deepEqual([s.terms,s.termDocuments,s.occurrences],expected.lexical)
    assert.deepEqual([s.gfStatuses,s.rfStatuses,s.rfAttempts],[0,1,1])
    assert.equal(s.digest,expected.digest)
  }
  const build=json('build')
  assert.equal(build.geistfabrik,matrix?matrixReference:reference)
  assert.deepEqual(Object.keys(build.sha256),['launcher','cli','weights','tokenizer','density',
    'contradictor.yaml','hub_explorer.yaml','what_if.yaml','referenceSources'])
  for(const digest of Object.values(build.sha256))assert.match(digest,/^[a-f0-9]{64}$/)
  assert.equal(build.sha256.weights,'1377e9af0ca0b016a9f2aa584d6fc71ab3ea6804fae21ef9fb1416e2944057ac')
  assert.equal(build.sha256.tokenizer,'4084ce5afffa730ba5697e3e81ec5707e14b13ad1bace0cc43bb0bdb411cfdcf')
  return result
}

function collect(dir,statusFile,dest,replay) {
  const read=reader(dir)
  const blocks=blockNames.map(name=>join(dir,name))
  const data=Object.fromEntries(tables.map(name=>[name,read(name)]))
  const receipt=JSON.parse(file(statusFile))
  data['status.json']=JSON.stringify(receipt,null,2)+'\n'
  // Use the original files with their creation times intact. This guards
  // against mixing neighboring runs, without claiming a signed attestation.
  function withinRun(path) {
    const {mtimeMs}=statSync(path)
    assert(mtimeMs>=Date.parse(receipt.started_at) && mtimeMs<Date.parse(receipt.finished_at)+1000,
      'Capture outside the paired process time window: '+basename(path))
  }
  for(const name of [...tables,'binaries','reference.commit']) withinRun(join(dir,name))
  const evidence=reader(replay)('evidence.json')
  assert.equal(evidence,data['evidence.json'],'Replayed comparison changed')
  const all=JSON.parse(evidence)
  let samples='',db='sample,rep,first,gf_bytes,rf_bytes\n'
  for(const [i,block] of blocks.entries()){
    const local=reader(block),b=all[i]
    for(const name of ['run.csv','comparison.status','comparison.json']) withinRun(join(block,name))
    for(const e of ['gf','rf']){
      withinRun(join(block,e+'-post-timing.db'))
      for(const phase of Object.keys(b.phases)){
        for(const ext of ['info','ms','txt']) withinRun(join(block,e+'-'+phase+'.'+ext))
      }
    }
    assert.equal(local('comparison.status'),'0\n')
    assert.deepEqual(JSON.parse(local('comparison.json')),[b])
    const rows=local('run.csv')
    samples+=i===0 ? rows : rows.slice(rows.indexOf('\n')+1)
    const bytes=e=>statSync(join(block,e+'-post-timing.db')).size
    db+=[b.sample,b.rep,b.first,bytes('gf'),bytes('rf')].join(',')+'\n'
  }
  assert.equal(samples,data['samples.csv'])
  assert.equal(db,data['databases.csv'])
  assert.equal(reader(replay)('deltas.csv'),data['deltas.csv'])
  data['preview.json']=reader(replay)('preview.json')
  // Strip host paths. The last entries cover the editable reference checkout
  // in git ls-files order, with names retained in the aggregate hash.
  const sums=read('binaries').trimEnd().split('\n').map(line=>{
    const [,digest,path]=line.match(/^([0-9a-f]{64})  (.+)$/)
    return {path,digest}
  })
  const sources=read('reference.files').split('\0')
  assert.equal(sources.pop(),'')
  assert(sources.length>0 && sums.length===sources.length+8)
  const labels=['launcher','cli','weights','tokenizer','density']
  const sha256=Object.fromEntries(labels.map((name,i)=>[name,sums[i].digest]))
  for(const f of sums.slice(5,8)) sha256[basename(f.path)]=f.digest
  sha256.referenceSources=sha(sources.map((name,i)=>{
    const f=sums[i+8]
    assert(name.startsWith('src/') && f.path.endsWith('/'+name))
    return f.digest+'  '+name+'\n'
  }).join(''))
  data['build.json']=JSON.stringify({geistfabrik:read('reference.commit').trim(),sha256},null,2)+'\n'
  verify(name=>data[name])
  mkdirSync(dest)
  for(const [name,text] of Object.entries(data)) writeFileSync(join(dest,name),text,{flag:'wx'})
}

function selfTest(read) {
  verify(read)
  const allSnapshots=edit=>p=>p.forEach(b=>[b.postTiming,b.postAudit].forEach(edit))
  const cases=[
    ['status',s=>s.exit_code=1],['status',s=>s.command='other'],
    ['status',s=>s.signal=15],['status',s=>s.elapsed_ms=1],
    ['status',s=>s.argv=['private-path']],
    ['preview',p=>p.pop()],['preview',p=>p[0].postAudit.suggestionsSaved=1],
    ['preview',p=>p.at(-2).discovery.creationBurst.titles.reverse()],
    ['preview',allSnapshots(s=>{if(s.notes===10000)s.rfLayout.collisions[0].smaller[0][0]++})],
    ['preview',allSnapshots(s=>s.rfLayout.partition='a'.repeat(64))],
    ['preview',allSnapshots(s=>s.termDocuments--)],
    ['preview',p=>p.reverse()],['build',b=>b.sha256.weights='0'.repeat(64)]
  ]
  if(matrix)cases.push(
    ['evidence',records=>records.forEach(b=>{
      // Swap two productive generators across all repetitions, preserving
      // the total suggestions and the numbers of productive and empty IDs.
      const counts=b.registry.counts
      counts[2]--
      counts[3]++
    })],
    ['preview',p=>p.forEach(b=>b.discovery.creationBurst?.titles.reverse())],
    ['preview',p=>p.forEach(b=>{if(b.notes===128)b.discovery.creationBurst={}})],
    ['preview',allSnapshots(s=>s.rfAttempts++)],
    ['preview',allSnapshots(s=>{if(s.notes===5001)s.digest='0'.repeat(64)})],
    ['build',b=>b.geistfabrik=reference])
  for(const [file,change] of cases){
    const name=file+'.json',value=JSON.parse(read(name))
    change(value)
    assert.throws(()=>verify(n=>n===name ? JSON.stringify(value) : read(n)))
  }
  console.log('Rejected',cases.length,'corrupted receipt, preview and build records.')
}

try {
  if(args[0]==='--list-blocks' && args.length===1){
    console.log(blockNames.join('\n'))
    return
  }
  if(args[0]==='--collect' && args.length===5) collect(...args.slice(1))
  else {
    const test=args[0]==='--self-test'
    if(test)args.shift()
    assert(args.length<=1 && !args[0]?.startsWith('-'),
      'Usage: check-large.cjs [--matrix] [--self-test] [PUBLISHED_DIR]')
    const read=reader(args[0]||join(__dirname,matrix?'matrix':'large'))
    if(test)selfTest(read)
    else verify(read)
  }
  console.log('Verified paired exit, measurements, registry, build records and preview state.')
} catch(err) {
  console.error(err.message)
  process.exitCode=2
}
