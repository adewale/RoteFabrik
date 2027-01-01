// Offline orchestration and reporting. All generation and execution is Blood.
// Only replay verified upstream snapshots into a *new* dedicated directory.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const {spawn}=require('node:child_process'),{createHash}=require('node:crypto')
const {isDeepStrictEqual:eq}=require('node:util')
const manifest=require('./manifest.cjs')
const [profile,stream,source,oracle,inventory,program,out]=process.argv.slice(2)
const narrative=profile==='dated_cohorts'||profile==='observed_additions'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const report=read(oracle)
const prefix=profile==='large-prefix'
const inventoryProfile=prefix?'large':narrative?'mara':profile
const verified=manifest(inventoryProfile,stream,source,read(inventory).manifest_sha256)
const steps=prefix?verified.slice(0,2):verified
assert.equal(steps.length,report.snapshots.length)
assert.deepEqual(report.errors,[])
if(report.manifest_sha256)assert.equal(report.manifest_sha256,read(inventory).manifest_sha256)
if(report.stable_meaning_changes)assert.deepEqual(report.stable_meaning_changes,[])
if(narrative){assert.equal(report.mode,profile);assert.equal(report.ngram_max,3)}
else {assert.equal(report.initial_notes,({smoke:128,standard:1000,large:10000})[inventoryProfile]);assert.equal(report.ngram_max,profile==='large'?3:2)}
const root=path.join(out,'vault')
fs.mkdirSync(out)
fs.mkdirSync(root)
if(narrative){
  const state=path.join(root,'_rotefabrik')
  fs.mkdirSync(state)
  assert.equal(report.expected_geists.length,45)
  assert.deepEqual(report.config.default_geists,Object.fromEntries(report.expected_geists.map(id=>[id,true])))
  const order='default_geists:\n'+report.expected_geists.map(id=>'  '+id+': true\n').join('')
  fs.writeFileSync(path.join(state,'config.yaml'),order+'lexical_analysis: {ngram_max: 3}\nword_burst: {history_mode: '+profile+'}\n')
}
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const summary={profile,manifest:read(inventory).manifest_sha256,oracle:digest(fs.readFileSync(oracle)),binary:digest(fs.readFileSync(program)),
  days:0,passed:0,compared:0,comparisons:{},failures:[],complete:false}
function project(rows) {
  return rows.map(({geist_id,text,notes})=>{
    assert.equal(typeof geist_id,'string')
    assert.equal(typeof text,'string')
    assert(Array.isArray(notes)&&notes.every(x=>typeof x==='string'))
    return {geist_id,text,notes}
  })
}
function compare(date,id,want,got){
  const stat=summary.comparisons[id]??={calls:0,matched:0,rows:0,exact:0}
  const expected=project(want),actual=project(got)
  stat.calls++
  stat.rows+=Math.max(expected.length,actual.length)
  stat.exact+=expected.filter((r,i)=>eq(r,actual[i])).length
  if(eq(expected,actual))stat.matched++
  else {
    const index=Array.from({length:Math.max(expected.length,actual.length)},(_,i)=>i).find(i=>!eq(expected[i],actual[i]))
    summary.failures.push({date,id,index,expected:expected.length,actual:actual.length})
    fs.writeFileSync(path.join(out,date+'-'+id+'.json'),JSON.stringify({expected,actual},null,2))
  }
}
function run(args,observed) {
  return new Promise((resolve,reject)=>{
    const p=spawn(program,args,{env:{...process.env,RF_OBSERVED_DAY:observed,RF_BENCHMARK_VAULT:root},stdio:['ignore','pipe','pipe']})
    let stdout='',stderr=''
    p.stdout.setEncoding('utf8').on('data',s=>stdout+=s)
    p.stderr.setEncoding('utf8').on('data',s=>stderr+=s)
    p.on('error',reject)
    p.on('close',status=>{
      try{
        assert.equal(status,0,stderr)
        assert(!/failed|error|disabled/i.test(stderr),stderr)
        resolve(JSON.parse(stdout))
      }catch(e){reject(e)}
    })
  })
}
async function replay(){
  for(const [i,{date,changed,removed}] of steps.entries()){
    const expected=report.snapshots[i]
    assert.equal(expected.date,date)
    const stamp=new Date(date+'T12:00:00Z')
    for(const f of removed)fs.unlinkSync(path.join(root,f))
    for(const f of Object.keys(changed).sort()){
      const dst=path.join(root,f)
      fs.mkdirSync(path.dirname(dst),{recursive:true})
      fs.writeFileSync(dst,changed[f])
      fs.utimesSync(dst,stamp,stamp)
    }
    if(narrative){
      assert.equal(expected.exit_code,0)
      assert.deepEqual(expected.execution_log.map(e=>e.geist_id),report.expected_geists)
      assert(expected.execution_log.every(e=>e.status==='success'))
      assert.equal(expected.saved_count,expected.selected.length)
      const invoke=['invoke',root,'--date',date,'--json']
      compare(date,'raw',expected.raw,await run([...invoke,'--no-filter'],date))
      compare(date,'filtered',expected.filtered,await run([...invoke,'--full'],date))
      const emit=await run([...invoke,'--write'],date)
      compare(date,'selected',expected.selected,emit)
      const saved=await run(['session',root,'--date',date,'--json'],date)
      assert.equal(saved.length,expected.saved_count)
      compare(date,'saved',expected.selected,saved)
      assert.deepEqual(emit,saved)
      assert.equal(fs.existsSync(path.join(root,'geist journal',date+'.md')),expected.journal_written)
    }else{
      assert.equal(report.execution_path,"GeistExecutor")
      assert.equal(report.semantic_work_skipped,profile==="large")
      assert.deepEqual(expected.geists.word_burst,expected.lexical.dated_cohorts.executor)
      const results=await run(['temporal-snapshot',root,date,profile==='large'?'lexical':'semantic'],date)
      const want={dated_cohorts:expected.lexical.dated_cohorts.executor,observed_additions:expected.lexical.observed_additions.executor}
      for(const [id,v] of Object.entries(expected.geists))if(id!=='word_burst')want[id]=v
      assert.deepEqual(results.map(r=>r.id).sort(),Object.keys(want).sort())
      for(const {id,items} of results){
        assert.equal(want[id].status,'success')
        compare(date,id,want[id].suggestions,items)
      }
    }
    summary.days++
    summary.compared=Object.values(summary.comparisons).reduce((n,c)=>n+c.calls,0)
    summary.passed=summary.compared-summary.failures.length
    console.log(date,summary.days,summary.passed,summary.compared)
    fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n')
  }
  assert.equal(summary.days,steps.length)
  assert.equal(summary.compared,steps.length*(narrative?4:profile==='large'?2:14))
  assert.equal(summary.binary,digest(fs.readFileSync(program)),'binary changed during replay')
  summary.complete=true
  fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n')
  if(summary.failures.length)process.exitCode=1
}
replay().catch(e=>{console.error(e);process.exitCode=2})
