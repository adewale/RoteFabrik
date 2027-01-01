// node footprint.cjs GF_CHECKOUT RF_CHECKOUT [GF_REV RF_REV]
// Measure committed source, independent of the working directories and build outputs.
const assert = require('node:assert/strict')
const {execFile} = require('node:child_process')
const {basename} = require('node:path')

function git(cwd,args,input=''){
  return new Promise((resolve,reject)=>{
    const child=execFile('git',args,{cwd,encoding:'buffer',maxBuffer:64*1024*1024},
      (error,stdout)=>error?reject(error):resolve(stdout))
    child.stdin.on("error",reject)
    child.stdin.end(input || undefined)
  })
}

async function snapshot(cwd,rev,include){
  const sha=(await git(cwd,['rev-parse','--verify','--end-of-options',rev+'^{commit}'])).toString().trim()
  const tree=await git(cwd,['ls-tree','-rz','--full-tree',sha])
  const files=[]
  for(const entry of tree.toString().split('\0')){
    const m=entry.match(/^100[0-7]{3} blob ([a-f0-9]+)\t(.+)$/)
    if(m && include(m[2])) files.push({oid:m[1],name:m[2]})
  }
  assert(files.length,'No source files in '+cwd)
  const bytes=await git(cwd,['cat-file','--batch'],files.map(f=>f.oid+'\n').join(''))
  let offset=0
  const source=new Map()
  for(const {oid,name} of files){
    const end=bytes.indexOf(10,offset)
    const [id,kind,size]=bytes.toString('ascii',offset,end).split(' ')
    assert(id===oid && kind==='blob' && /^\d+$/.test(size),'Missing Git blob for '+name)
    const data=bytes.subarray(end+1,end+1+Number(size))
    assert(data.equals(Buffer.from(data.toString())),'Expected UTF-8 in '+name)
    source.set(name,data.toString())
    offset=end+1+data.length
    assert.equal(bytes[offset++],10)
  }
  assert.equal(offset,bytes.length)
  return {sha,source}
}

// The two manifests have small, fixed syntaxes. Reject unrecognised rows
// instead of partially reading a changed table or a multiline requirement.
function pythonDeps(toml){
  function list(key){
    const rows=toml.match(new RegExp('^'+key+' = \\[\\n([\\s\\S]*?)^\\]','m'))[1]
    return rows.split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('#')).map(s=>{
      const m=s.match(/^"([^"]+)",?(?:\s+#.*)?$/)
      assert(m,'Unrecognised '+key+' dependency '+s)
      return m[1]
    }).sort()
  }
  return {runtime:list('dependencies'),optional:{stats:list('stats'),vectorSearch:list('vector-search')},
    development:list('dev'),local:[]}
}

function bloodDeps(source){
  const deps={runtime:[],optional:{},development:[],local:[]}
  for(const name of ['package.blood','storage/package.blood']){
    const rows=source.get(name)
    const matches=[...rows.matchAll(/\bDep\s*\{\s*name:\s*"([^"]+)"\s*,\s*source:\s*\.(Blood|Path)\b/g)]
    assert.equal(matches.length,(rows.match(/\bDep\s*\{/g)||[]).length)
    for(const [,pkg,kind] of matches)deps[kind==='Blood'?'runtime':'local'].push(pkg)
  }
  deps.runtime=[...new Set(deps.runtime)].sort()
  deps.local=[...new Set(deps.local)].sort()
  const locked=[...source.get('package.lock').matchAll(/\bLockedDep\s*\{\s*name:\s*"([^"]+)"/g)]
  assert.deepEqual(deps.runtime,locked.map(m=>m[1]).sort())
  return deps
}

function empty(){return {files:0,lines:0,bytes:0}}
function add(group,text){
  group.files++
  group.lines+=text.length===0?0:(text.match(/\n/g)||[]).length+Number(!text.endsWith('\n'))
  group.bytes+=Buffer.byteLength(text)
}

const rosters=['fixtures/invocations/ids','tests/fixtures/invocations/ids']
const includeRF=name=>name.endsWith('.blood')||/^grammars\/.*\.yaml$/.test(name)
  ||rosters.includes(name)||name==='package.lock'||name==='tools/build'
// Do not flatten the tree. The storage package shares several basenames
// with the application, and verification programs may use the same names.
const appPath=name=>!name.includes('/')||name.startsWith('src/')
const probePath=name=>/^(?:benchmarks|verification)\//.test(name)
  ||basename(name)==='plugin_graph.blood'||/_(?:driver|probe|smoke|trace)\.blood$/.test(name)
const cliPath=name=>appPath(name)&&/^cli.*\.blood$/.test(basename(name))
  &&!name.endsWith('_tests.blood')&&!probePath(name)

function measure({sha,source},blood){
  const totals={all:empty(),app:empty(),tests:empty(),probes:empty(),manifests:empty()}
  const subset={cli:empty(),grammars:empty(),embeddedTests:empty(),embeddedProbes:empty(),unicodeTables:empty()}
  const testBlocks={},probeBlocks={}
  for(const [name,body] of source){
    if(name.endsWith('.yaml')){add(subset.grammars,body);continue}
    if(!name.endsWith(blood?'.blood':'.py'))continue
    add(totals.all,body)
    if(!blood){
      const test=name.startsWith('tests/')
      add(test?totals.tests:totals.app,body)
      if(/^src\/geistfabrik\/(cli\.py|commands\/)/.test(name))add(subset.cli,body)
      continue
    }
    if(/(?:^|\/)(workspace|package)\.blood$/.test(name)){add(totals.manifests,body);continue}
    if(name.endsWith('_tests.blood')){add(totals.tests,body);continue}
    const file=basename(name)
    // Match these trees' top-level declarations through column-zero closing
    // braces. Avoid naive brace counting inside strings or effect clauses.
    const tests=[...body.matchAll(/^(?:@tag\([^\n]+\)\n)*test "[^\n]*\n[\s\S]*?^\}\r?$(?:\n)?/gm)]
    assert.equal(tests.length,(body.match(/^test "/gm)||[]).length,'Test format changed in '+name)
    let rest=body
    if(tests.length){
      const text=tests.map(t=>t[0]).join('')
      add(totals.tests,text)
      add(subset.embeddedTests,text)
      testBlocks[name]=tests.length
      for(const [part] of tests)rest=rest.replace(part,'')
    }
    if(probePath(name)){add(totals.probes,rest);continue}
    if(appPath(name)&&['notes_files.blood','resolved.blood'].includes(file)&&/^pub fn main\(/m.test(rest)){
      const block=rest.match(/^pub fn main\(\)[\s\S]*?^\}\r?$(?:\n)?/m)[0]
      add(subset.embeddedProbes,block)
      add(totals.probes,block)
      probeBlocks[name]=1
      rest=rest.replace(block,'')
    }
    if(!appPath(name)||!['cli.blood','density_plugin.blood','extensions_peers.blood'].includes(file)){
      assert(!/^pub fn main\(/m.test(rest),'Classify new binary '+name)
    }
    add(totals.app,rest)
    if(cliPath(name))add(subset.cli,rest)
    if(appPath(name)&&['lexical_unicode_data.blood','tokenizer_unicode.blood'].includes(file))add(subset.unicodeTables,rest)
  }
  for(const key of ['lines','bytes']){
    assert.equal(totals.all[key],totals.app[key]+totals.tests[key]+totals.probes[key]+totals.manifests[key])
  }
  const deps=blood?bloodDeps(source):pythonDeps(source.get('pyproject.toml'))
  return {commit:sha,totals,subset,testBlocks,probeBlocks,deps}
}

function roster(g,r){
  const ids=(tree,pattern)=>[...tree.keys()].filter(name=>pattern.test(name)).map(name=>basename(name).split('.')[0]).sort()
  const code=ids(g,/\/default_geists\/code\/(?!__init__)[^/]+\.py$/)
  const grammars=ids(g,/\/tracery\/[^/]+\.yaml$/)
  assert.deepEqual(ids(r,/^grammars\//),grammars)
  // Validate the Blood registry's literal provider lists and the independent
  // captured roster. Live completion is separately checked on every run.
  function moduleSource(file){
    const names=[...r.keys()].filter(name=>appPath(name)&&basename(name)===file)
    assert.equal(names.length,1,'Expected one application source for '+file)
    return r.get(names[0])
  }
  const registry=moduleSource('cli_args.blood').match(/^fn registry\(\)[\s\S]*?^\}/m)[0]
  const actual=[moduleSource('density.blood').match(/pub const ID: str = "([^"]+)"/)[1]]
  for(const [,family] of registry.matchAll(/for id in rotefabrik\.(\w+)\.ids\(\)/g)){
    const provider=moduleSource((family==='tracery'?'tracery_vault':family)+'.blood')
    const body=provider.match(/pub fn ids\(\) -> Vec<str> \{([^}]+)\}/)[1]
    actual.push(...[...body.matchAll(/"(\w+)"/g)].map(m=>m[1]))
  }
  actual.push(...[...registry.matchAll(/ids\.push\("(\w+)"\)/g)].map(m=>m[1]))
  const captures=rosters.filter(name=>r.has(name))
  assert.equal(captures.length,1,'Expected one captured registry')
  assert.deepEqual(r.get(captures[0]).trimEnd().split('\n'),[...code,...grammars])
  assert.deepEqual(actual.sort(),[...code,...grammars].sort())
  return {code:code.length,grammars:grammars.length,total:actual.length,sameIds:true}
}

async function main(){
  const args=process.argv.slice(2)
  assert([2,4].includes(args.length),'Usage: node footprint.cjs GF_ROOT RF_ROOT [GF_REV RF_REV]')
  const [gfRoot,rfRoot,gRev='HEAD',rRev='HEAD']=args
  const gf=await snapshot(gfRoot,gRev,p=>/^(?:src\/geistfabrik|tests)\/.*\.py$/.test(p)
    ||p==='pyproject.toml'||p.startsWith('src/geistfabrik/default_geists/tracery/')&&p.endsWith('.yaml'))
  const rf=await snapshot(rfRoot,rRev,includeRF)
  const g=measure(gf,false),r=measure(rf,true)
  const endpoints=gf.source.get('pyproject.toml').split('[project.scripts]\n')[1].split('\n[')[0]
  g.consoleNames=[...endpoints.matchAll(/^(\S+) = "geistfabrik.cli:main"/gm)].map(m=>m[1]).sort()
  // The ordinary and guarded branches both produce build/rf.
  const targets = [...rf.source.get('tools/build').matchAll(/ -o build\/([\w-]+)$/gm)]
  r.releaseExecutables = [...new Set(targets.map(m => m[1]))].sort()
  const comparison={}
  function compare(name,a,b){
    comparison[name]={gf:a,rf:b,delta:b-a,pct:a?Number(((b/a-1)*100).toFixed(1)):null}
  }
  for(const group of ['app','tests','all']){
    for(const unit of ['files','lines','bytes'])compare(group+'_'+unit,g.totals[group][unit],r.totals[group][unit])
  }
  compare('cli_lines',g.subset.cli.lines,r.subset.cli.lines)
  compare('direct_runtime_packages',g.deps.runtime.length,r.deps.runtime.length)
  compare('optional_runtime_packages',Object.values(g.deps.optional).flat().length,Object.values(r.deps.optional).flat().length)
  compare('declared_dev_packages',g.deps.development.length,r.deps.development.length)
  // Keep the archived report reproducible while describing the measured tree.
  const cli=[...rf.source.keys()].filter(cliPath).sort()
  assert.equal(cli.length,r.subset.cli.files)
  const cliNames=cli.join(', ').replace(/, ([^,]+)$/,' and $1')
  const probes=[...rf.source.keys()].some(p=>p.startsWith('verification/'))
    ? 'benchmarks/, verification/ and any remaining embedded probe mains'
    : 'benchmarks/, plugin_graph, *_driver, *_probe, *_smoke, *_trace and two embedded main functions'
  console.log(JSON.stringify({
    method:[
      'Git blobs at the reported commits. Physical lines include comments, blanks and an unterminated last line. Bytes are UTF-8 source, not installed size or RSS.',
      'GF all = src/geistfabrik/*.py recursively plus tests/*.py recursively. RF all = every tracked .blood file. Shell, JS, Python scripts outside those trees, fixtures, docs, model weights and third-party sources excluded.',
      'App includes CLI, providers and RF Unicode data. CLI subset = GF cli.py and commands/ vs RF '+cliNames+'. Grammars separate from source totals.',
      'RF tests = *_tests.blood plus embedded test blocks. Probes = '+probes+' after removing tests. Manifests = workspace.blood and package.blood. Lines and bytes partition all, mixed files count in more than one category.',
      'Direct declarations from pyproject.toml or Blood packages. Local storage counted separately. No standard library, transitive or system tools. RF development also needs shell, Node, EveryState and a compiler. GF console names alias one CLI, RF releases one CLI and three compiled peers.',
      'Percentage change = 100 * (RF / GF - 1), rounded to one decimal. Source size and package counts cannot establish quality, runtime cost or equivalent behaviour.'
    ],registry:roster(gf.source,rf.source),comparison,geistfabrik:g,rotefabrik:r
  },null,2))
}
module.exports={includeRF,measure,roster}
if(require.main===module)main().catch(err=>{console.error(err);process.exitCode=1})
