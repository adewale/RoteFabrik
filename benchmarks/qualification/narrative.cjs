// Read a completed tools/scale-run block plus the two full previews.
// Pipe tools/scale-compare through this verifier to publish correctness only.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {createHash}=require('node:crypto')
const {load}=require('../scale/rows.cjs')
const hash=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex')
const blocks=JSON.parse(readFileSync(0,'utf8'))
assert.equal(blocks.length,1)
const {sample,notes,bytes,input,database,phases,equal}=blocks[0]
assert.deepEqual([sample,notes,bytes,equal],['narrative',166,83990,true])
assert.equal(input,'b10ea189d8f23c325507f8fac7f53d2b6c357933cf1de9a930fb70bdf2f87dbe')
assert(database.equal)
assert.equal(database.vectors.maxAbsError,0)
assert.equal(database.groups.sameMembersAndLabel,6)
assert.deepEqual(Object.keys(phases),['init','cold','repeat','raw','graph'])
const dir=process.argv[2]
const rows={}
for(const [phase,count] of Object.entries({cold:5,repeat:5,raw:36,graph:0,full:36})){
  const [gf,rf]=['gf','rf'].map(e=>load(join(dir,e+'-'+phase+'.txt'),phase,e))
  assert.equal(gf.date,'2026-01-31')
  assert.deepEqual(gf,rf)
  assert.equal(gf.rows.length,count)
  const digest=hash(gf.rows)
  if(phase!=='full'){
    const record=phases[phase].rows
    assert.deepEqual([record.matched,record.gfDigest,record.rfDigest],[count,digest,digest])
  } else assert.equal(readFileSync(join(dir,'rf-full.err')).length,0)
  rows[phase]={matched:count,digest}
}
console.log(JSON.stringify({sample,notes,bytes,input,database,rows,equal},null,2))
