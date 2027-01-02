// Compare a new execution with the original GF digests, not a later port.
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const {createHash} = require('node:crypto')
const {load} = require('../scale/rows.cjs')
const {validateRegistry} = require('../scale/registry.cjs')
const {comparePreviewPaths} = require('../scale/check-preview.cjs')
const {compareDbPaths} = require('../scale/compare-index.cjs')
const [dir, sample, archive] = process.argv.slice(2)
const reference = require('./matrix/evidence.json').filter(r=>r.sample===sample && r.rep===1)
assert.equal(reference.length,1)
const [{input,discovery,phases,registry,database,equal}] = reference
assert.equal(equal,true)
validateRegistry(registry)
const text = file=>readFileSync(join(dir,file),'utf8')
const sha = value=>createHash('sha256').update(value).digest('hex')
assert.equal(sha(text('input.sha256')),input,'Source contents')
// tools/scale-vault stamps every note at noon UTC on 2026-01-31.
for (const line of text('order').trimEnd().split('\n')) assert(line.endsWith('\t1769860800.0000000000'),line)
// The recorded order belongs to a Linux filesystem. APFS lists the same files in
// another order. Report that, and still require every ordered result to match.
const recordedOrder = sha(text('order'))===discovery
assert(recordedOrder || process.platform==='darwin','Enumeration and timestamps')
assert.equal(text('rf-init.err'),'')
assert(text('rf-init.txt').startsWith(sample+' files, '+sample+' notes, '))
const result = {notes:Number(sample),recordedOrder,geists:registry.executed,producing:registry.produced,matched:{},database:null}
const all = registry.ids.map((id,i)=>'RF_GEIST '+id+' '+registry.counts[i]+'\n').join('')
for (const phase of ['cold','repeat','raw','full','graph']) {
    const expected = phases[phase].rows
    const {rows,date} = load(join(dir,'rf-'+phase+'.txt'),phase,'rf')
    assert.equal(date,database.day)
    assert.equal(rows.length,expected.gf)
    assert.equal(sha(JSON.stringify(rows)),expected.gfDigest,phase+' ordered rows')
    const trace = phase==='graph'?'RF_GEIST link_density_analyser '+registry.graph+'\n':all
    assert.equal(text('rf-'+phase+'.err'),trace,phase+' per-ID outcomes')
    result.matched[phase]=rows.length
}
if (archive) {
    result.database = compareDbPaths(archive,join(dir,'vault/_rotefabrik/rote.db'),database.day)
    assert.equal(result.database.equal,true)
    assert.deepEqual(result.database,database)
    const blocks = require('./matrix/preview.json').filter(r=>String(r.notes)===sample && r.rep===1)
    assert.equal(blocks.length,1)
    const baseline = blocks[0]
    assert.equal(baseline.input,input)
    assert.equal(baseline.equal,true)
    // The upstream DB has labels. The previous Blood run also stored a
    // partition. Hold the latter fixed even when several groups share a label.
    result.preview = comparePreviewPaths(archive,join(dir,'vault/_rotefabrik/rote.db'),text('input.sha256'))
    assert.deepEqual(result.preview,baseline.postTiming)
}
console.log(JSON.stringify(result,null,2))
