// Check exact ordered rows using a sealed, per-date RoteFabrik capture.
// Inputs include only the synthetic 10k-weekly corpus. No timings.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex')
const [reference,harness]=process.argv.slice(2)
const capture=require('../qualification/large-capture.json')
const report=read(reference)
assert.equal(report.harness_sha256,sha(fs.readFileSync(harness)))
assert.equal(report.manifest_sha256,capture.manifest)
assert.equal(report.initial_notes,10000)
assert.equal(report.execution_path,'GeistExecutor')
assert.equal(report.ngram_max,3)
assert.equal(report.semantic_work_skipped,true)
assert.deepEqual(report.errors,[])
assert.equal(report.snapshots.length,32)
assert.equal(capture.dates.length,32)
const result={reference:sha(fs.readFileSync(reference)),harness:report.harness_sha256,
  manifest:capture.manifest,binary:capture.binary,days:32,calls:0,matching:0,empty:0,rows:0,exact:0,failures:[]}
for(const [i,s] of report.snapshots.entries()){
  assert.equal(s.date,capture.dates[i].date)
  assert.deepEqual(s.geists.word_burst,s.lexical.dated_cohorts.executor)
  for(const mode of ['dated_cohorts','observed_additions']){
    const expected=s.lexical[mode].executor
    assert.equal(expected.status,'success')
    const rows=expected.suggestions.map(({geist_id,text,notes})=>sha(JSON.stringify([geist_id,text,notes])))
    const got=capture.dates[i][mode]
    result.calls++
    result.rows+=Math.max(rows.length,got.length)
    result.exact+=rows.filter((r,j)=>r===got[j]).length
    if(JSON.stringify(rows)===JSON.stringify(got)){
      result.matching++
      if(!rows.length)result.empty++
    }else result.failures.push({date:s.date,mode,expected:rows.length,actual:got.length})
  }
}
console.log(JSON.stringify(result,null,2))
if(result.failures.length)process.exitCode=1
