// Called by replay-scale after both CLI processes close. Node 22.13+.
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {createHash} = require('node:crypto')
const {dirname,join} = require('node:path')
const {load} = require('../scale/rows.cjs')
const {compareFiles} = require('../scale/compare-index.cjs')
const [archive,rf,out,profile] = process.argv.slice(2)
assert(['fresh','legacy'].includes(profile))
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const digest = file => hash(readFileSync(file))
const evidence = join(__dirname,'../scale/evidence.json')
const cases = require(evidence).filter(b=>b.phases.raw)
assert.equal(cases.length,5)
const day = '2026-01-31'

function checkRows(src,copy,block,phase) {
  const gf = load(join(src,'gf-'+phase+'.txt'),phase,'gf')
  const replay = load(join(copy,'rf-'+phase+'.txt'),phase,'rf')
  assert.equal(gf.date,day)
  assert.equal(replay.date,day)
  const reference = hash(JSON.stringify(gf.rows))
  assert.equal(reference,block.phases[phase].rows.gfDigest,'Reference rows changed')
  const candidate = hash(JSON.stringify(replay.rows))
  const gfCount = gf.rows.length, rfCount = replay.rows.length
  const exact = gf.rows.filter((row,i)=>row===replay.rows[i]).length
  const result = {gf:gfCount,rf:rfCount,exact,sha256:candidate}
  if (exact!==gfCount || exact!==rfCount) {
    result.referenceSha256 = reference
    result.differentPositions = Array.from({length:Math.max(gfCount,rfCount)},(_,i)=>i)
      .filter(i=>gf.rows[i]!==replay.rows[i]).map(i=>i+1)
  }
  return result
}

function checkBlock(block) {
  const id = [block.sample,block.rep,block.first,'all'].join('-')
  const src = join(archive,id), copy = join(out,id)
  assert.equal(digest(join(copy,'input')),block.input)
  assert.equal(digest(join(copy,'order')),block.discovery)
  const selected = checkRows(src,copy,block,'cold')
  const raw = checkRows(src,copy,block,'raw')
  const db = compareFiles(join(copy,'gf'),join(copy,'rf'),day)
  assert.equal(db.index.gf.notes,block.notes)
  const {vectors,groups} = db
  if(profile==='legacy'){
    const {DatabaseSync}=require('node:sqlite')
    const candidate=new DatabaseSync(join(copy,'rf','_rotefabrik','rote.db'),{readOnly:true})
    const before=new DatabaseSync(join(copy,'before-init.db'),{readOnly:true})
    try {
      const sql='SELECT path,signature,semantic FROM vector_cache ORDER BY path'
      assert.deepEqual(candidate.prepare(sql).all(),before.prepare(sql).all(),
        'The candidate changed cache identities or values. Use fresh mode.')
    } finally {candidate.close();before.close()}
  }
  const index = db.index.equal
  const equal = db.equal && !selected.differentPositions && !raw.differentPositions
  return {id,selected,raw,index,vectors,groups,equal}
}

const results = cases.map(checkBlock)
const libraries = ['contradictor','hub_explorer','what_if'].map(id=>
  digest(join(dirname(rf),'grammars',id+'.yaml')))
const sum = f => results.reduce((n,r)=>n+f(r),0)
const totals = {
  raw:sum(r=>r.raw.gf), rawExact:sum(r=>r.raw.exact),
  selected:sum(r=>r.selected.gf), selectedExact:sum(r=>r.selected.exact),
  semanticVectors:sum(r=>r.vectors.gf), semanticWithinTolerance:sum(r=>r.vectors.semantic),
  calendarExact:sum(r=>r.vectors.calendar),
  labelGroups:sum(r=>r.groups.gf), sameMembersAndLabel:sum(r=>r.groups.sameMembersAndLabel)
}
const report = {
  day, mode:profile==='fresh'
    ? 'New RoteFabrik index and embeddings from source files. No timings.'
    : 'Refreshed the copied index and reused prior RoteFabrik semantic vectors. No timings.',
  archiveEvidenceSha256:digest(evidence),
  // Hash both archived snapshots in block order, GF then RF. The fresh
  // mode sets aside all managed RF files before invoking the CLI.
  inputDatabasesSha256:hash(JSON.stringify(results.flatMap(({id})=>[
    digest(join(out,id,'gf','_geistfabrik','vault.db')),
    digest(join(out,id,'before-init.db'))
  ]))),
  binarySha256:digest(rf),
  grammarSetSha256:hash(JSON.stringify(libraries)),
  modelSha256:digest(join(process.env.RF_MODEL,'model.safetensors')),
  tokenizerSha256:digest(join(process.env.RF_MODEL,'tokenizer.json')),
  totals, results, equal:results.every(result=>result.equal)
}
console.log(JSON.stringify(report,null,2))
if(!report.equal) process.exitCode=1
