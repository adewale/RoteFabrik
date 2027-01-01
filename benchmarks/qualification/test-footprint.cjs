// node benchmarks/qualification/test-footprint.cjs
// Exercise both layouts without a checkout, compiler or archived Git history.
const assert=require('node:assert/strict')
const {includeRF,measure,roster}=require('./footprint.cjs')
const reference=new Map([
  ['src/geistfabrik/default_geists/code/dense.py',''],
  ['src/geistfabrik/default_geists/tracery/idea.yaml','']
])
const main='pub fn main() {\n}\n'
const test='@tag("native")\ntest "two notes" {\n}\n'
const lines='fn registry() {\n    for id in rotefabrik.tracery.ids() {}\n}\n'
const original=new Map([
  ['package.blood','Package {}'],['storage/package.blood','Package {}'],['package.lock','Lock {}'],
  ['cli.blood',main],['cli_args.blood',lines+test],['cli_stats_graph.blood','fn count() {}'],
  ['cli_stats_graph_tests.blood',test],['lexical_unicode_data.blood','// É'],
  ['density.blood','pub const ID: str = "dense"'],
  ['storage/density.blood','// different package'],
  ['tracery_vault.blood','pub fn ids() -> Vec<str> { ["idea"] }'],
  ['grammars/idea.yaml','...'],['fixtures/invocations/ids','dense\nidea\n'],
  ['plugin_graph.blood',main],['notes_files.blood','fn files() {}\n'+main],
  ['resolved.blood','fn resolve() {}\n'+main]
])
const moved=new Map()
for(const [name,text] of original){
  if(name==='fixtures/invocations/ids')moved.set('tests/'+name,text)
  else if(name==='plugin_graph.blood')moved.set('verification/peers/'+name,text)
  else if(name==='storage/density.blood')moved.set('storage/src/'+name,text)
  else if(name.includes('/')||name.startsWith('package.'))moved.set(name,text)
  else if(name==='resolved.blood'||name==='notes_files.blood'){
    moved.set('src/index/'+name,text.replace(main,''))
    moved.set('verification/'+name.replace(/(_files)?\.blood$/,'_probe.blood'),main)
  }else moved.set('src/engine/nested/'+name,text)
}
function check(source){
  for(const path of source.keys())assert(includeRF(path),path)
  assert.deepEqual(roster(reference,source),{code:1,grammars:1,total:2,sameIds:true})
  const {totals,subset}=measure({source},true)
  assert.equal(subset.cli.files,3)
  assert.equal(subset.cli.lines,6)
  assert.equal(subset.unicodeTables.bytes,5)
  assert.equal(totals.tests.lines,6)
  assert.equal(totals.probes.lines,6)
  return totals
}
const before=check(original),after=check(moved)
assert.equal(after.all.files,before.all.files+2)
for(const key of ['app','tests','probes','manifests'])assert.deepEqual(after[key],before[key])
// Split the embedded test exactly as in the new source tree. Only the
// sibling's namespace and blank line are new physical source lines.
const split=new Map(moved)
const header='namespace rotefabrik.cli\n\n'
split.set('src/engine/nested/cli_args.blood',lines)
split.set('src/engine/nested/cli_args_tests.blood',header+test)
const {totals,subset}=measure({source:split},true)
assert.equal(subset.embeddedTests.lines,0)
assert.equal(subset.cli.lines,6)
assert.deepEqual(totals.app,before.app)
assert.equal(totals.all.files,after.all.files+1)
assert.equal(totals.tests.lines,after.tests.lines+2)
assert.equal(totals.tests.bytes,after.tests.bytes+Buffer.byteLength(header))
assert.throws(()=>roster(reference,new Map([...moved,['density.blood','']])),/one application source/)
assert.throws(()=>roster(reference,new Map([...moved,['fixtures/invocations/ids','']])),/one captured registry/)
const extra=new Map([...moved,['verification/tools/cli_check.blood',main]])
assert.equal(measure({source:extra},true).totals.probes.lines,8)
assert.throws(()=>measure({source:new Map([...moved,['src/tools/rogue.blood',main]])},true),/Classify new binary/)
console.log('Verified source accounting in both layouts and rejected ambiguous inputs.')
