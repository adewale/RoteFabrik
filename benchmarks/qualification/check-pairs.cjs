// Check the six complete release blocks without needing the private databases.
// Run tools/scale-compare on retained blocks for independent recomputation.
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const root = process.argv[2] || join(__dirname, 'guarded')
const read = name => readFileSync(join(root, name), 'utf8')
const results = JSON.parse(read('evidence.json'))
const phases = ['init','cold','repeat','raw','graph']
const metric = (a,b) => (100*(b/a-1)).toFixed(1)+'%'
const median = values => {
  assert.equal(values.length,3)
  return values.sort((a,b)=>a-b)[1]
}
for (const result of results) {
  const {database,notes} = result
  assert(database.index.equal && database.vectors.equal && database.groups.equal,
    'An index, embedding or stored group differs')
  assert(result.equal && database.equal)
  assert.equal(database.vectors.semantic,notes)
  assert.equal(database.vectors.calendar,notes)
  assert.equal(database.groups.sameMembersAndLabel,database.groups.gf)
  assert.equal(database.groups.gf,notes===4096 ? 99 : 98)
  assert.deepEqual(Object.keys(result.phases),phases)
  for(const phase of phases){
    const {gf,rf} = result.phases[phase]
    assert(rf.ms<gf.ms && rf.rssKiB<gf.rssKiB,
      'A phase did not improve on both elapsed time and peak memory')
  }
  for (const phase of phases.slice(1)) {
    const {rows} = result.phases[phase]
    assert.equal(rows.gf,({cold:5,repeat:5,raw:50,graph:3})[phase])
    assert.equal(rows.gf,rows.rf)
    assert.equal(rows.matched,rows.gf)
    assert.equal(rows.gfDigest,rows.rfDigest)
    assert.deepEqual(rows.mismatches,[])
  }
}
assert.equal(results.length,6)
const csv = name => read(name).trimEnd().split('\n').slice(1).map(line=>line.split(','))
const samples = csv('samples.csv')
const sizes = csv('databases.csv')
assert.equal(samples.length,60)
assert.equal(sizes.length,6)
for (const notes of [4096,5001]) {
  const blocks = results.filter(r=>r.notes===notes)
  assert.deepEqual(blocks.map(r=>r.rep),[1,2,3])
  assert.deepEqual(blocks.map(r=>r.first),notes===4096?['gf','rf','gf']:['rf','gf','rf'])
  assert.equal(new Set(blocks.map(b=>b.input)).size,1)
  assert.equal(new Set(blocks.map(b=>b.discovery)).size,1)
  const db = {gf:[],rf:[]}
  for (const block of blocks) {
    const id = [String(notes),String(notes),String(block.rep),block.first]
    const size = sizes.shift()
    assert.deepEqual(size.slice(0,3),id.slice(1))
    for(const [e,bytes] of [['gf',size[3]],['rf',size[4]]]){
      assert(Number.isSafeInteger(+bytes) && +bytes>0)
      db[e].push(+bytes)
    }
    for(const engine of block.first==='gf'?['gf','rf']:['rf','gf']){
      for(const phase of phases){
        const row = samples.shift()
        assert.deepEqual(row.slice(0,6),[...id,engine,phase])
        assert.equal(row[10],'0')
        const {ms,rssKiB} = block.phases[phase][engine]
        assert(ms>0 && rssKiB>0)
        assert.equal(+row[6],ms)
        assert.equal(+row[7],rssKiB)
      }
    }
  }
  const gf = median(db.gf), rf = median(db.rf)
  console.log(notes,'notes, median database bytes GF / RF',gf,rf,metric(gf,rf))
  for (const phase of phases) {
    const ms = e => median(blocks.map(b=>b.phases[phase][e].ms))
    const change = metric(ms('gf'),ms('rf'))
    console.log(phase,'time change',change)
    if(ms('rf')>=ms('gf')) process.exitCode=1
  }
}
