// Fail closed on partial runs, duplicated/missing stages or incomplete receipts.
// Usage: node check-summary.cjs PROFILE RESULT_DIR PROGRAM REPORT.json
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const weekly=['dated_cohorts','observed_additions','concept_drift','attention_shift','temporal_drift',
  'recent_focus','seasonal_patterns','temporal_clustering','this_time_last_year','density_inversion',
  'concept_cluster','bridge_builder','method_scrambler','surprisal']
const stages=['raw','filtered','selected','saved']
const profiles={smoke:[32,weekly],standard:[32,weekly],'large-prefix':[2,weekly],
  large:[32,weekly.slice(0,2)],dated_cohorts:[24,stages],observed_additions:[24,stages]}
function verify(id,r,program,oracle){
  const [days,ids]=profiles[id]
  assert.equal(r.profile,id)
  assert.equal(r.days,days)
  assert.equal(r.binary,hash(program))
  assert.equal(r.oracle,hash(oracle))
  assert.equal(r.compared,days*ids.length)
  assert.equal(r.passed,r.compared)
  assert.deepEqual(r.failures,[])
  assert.deepEqual(Object.keys(r.comparisons).sort(),ids.slice().sort())
  const reference=JSON.parse(fs.readFileSync(oracle,'utf8'))
  assert.equal(reference.snapshots.length,days)
  assert.deepEqual(reference.errors,[])
  if(reference.manifest_sha256)assert.equal(reference.manifest_sha256,r.manifest)
  for(const stage of ids){
    const stats=r.comparisons[stage]
    const count=reference.snapshots.reduce((sum,snapshot)=>{
      if(ids===stages){
        assert.equal(snapshot.saved_count,snapshot.selected.length)
        return sum+(stage==='saved'?snapshot.saved_count:snapshot[stage].length)
      }
      const item=weekly.slice(0,2).includes(stage)?snapshot.lexical[stage].executor:snapshot.geists[stage]
      assert.equal(item.status,'success')
      return sum+item.suggestions.length
    },0)
    assert.deepEqual(stats,{calls:days,matched:days,rows:count,exact:count})
  }
}
if(require.main===module){
  const [id,dir,program,oracle]=process.argv.slice(2)
  const r=JSON.parse(fs.readFileSync(path.join(dir,'summary.json'),'utf8'))
  assert.equal(r.complete,true)
  verify(id,r,program,oracle)
  console.log(id,r.days,'steps,',r.passed,'comparisons, all matched')
}
module.exports=verify
