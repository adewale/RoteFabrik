// Offline cross-check of the 45 built-ins on scale-run's audited workload.
// The timed previews, per-generator traces and separate explanations must agree.
const assert = require('node:assert/strict')
const {join} = require('node:path')
const {read,parse} = require('./rows.cjs')

const roster = read(join(__dirname,'../../tests/fixtures/invocations/ids'))
const ids = Object.freeze(roster.trimEnd().split('\n'))
assert.equal(ids.length,45)
assert.equal(new Set(ids).size,45)
const stageNames = Object.freeze(['boundary','quality','novelty','diversity'])
const day = '2026-01-31'
const graphId = 'link_density_analyser'
const count = n => assert(Number.isSafeInteger(n) && n>=0,'Expected a non-negative integer')
const producers = counts => counts.filter(n=>n>0).length

// Bounds enforced by the Blood plugin response validator and host.
function checkCounts(counts) {
  assert(Array.isArray(counts) && counts.length===ids.length)
  for(const n of counts) {
    count(n)
    assert(n<=100)
  }
  assert(counts.reduce((a,b)=>a+b,0)<=1000)
}

// Recheck retained reports even when the vault and traces are unavailable.
function validateRegistry(r) {
  assert.equal(r.equal,true)
  assert.deepEqual(r.ids,ids)
  assert.equal(r.executed,ids.length)
  checkCounts(r.counts)
  assert.equal(r.produced,producers(r.counts))
  assert.equal(r.empty,ids.length-r.produced)
  count(r.raw)
  assert.equal(r.raw,r.counts.reduce((a,b)=>a+b,0))
  assert.deepEqual(r.stages.map(s=>s.name),stageNames)
  let size = r.raw
  for(const stage of r.stages) {
    assert.equal(stage.input,size)
    count(stage.output)
    count(stage.rejected)
    assert.equal(stage.rejected,size-stage.output)
    size=stage.output
  }
  assert.equal(r.filtered,size)
  assert.equal(r.selected,Math.min(5,size))
  count(r.graph)
  assert(r.graph<=3)
  return r
}

// GeistFabrik may include a detail line below word_burst even though the
// outcome above it says healthy empty. Reject deferred or disabled analyses.
function completedBurst(text) {
  if(text==='      Statistical episodes were found, but none supplied a content-bearing word or phrase for a question.') return
  const detail = text.replace(/ \(cached analysis\)$/,'')
  assert(/^      abstained: \d+ dated-cohort observations; minimum \d+ required$/.test(detail)
    || /^      abstained: \d+ populated weekly bins; minimum \d+ required \(\d+ dated-cohort observations\)$/.test(detail)
    || /^      (no supported burst episodes|supported burst episodes found): \d+ dated-cohort observations across \d+ populated weekly bins$/.test(detail),
    'Missing or incomplete word_burst diagnostic: '+text)
}

function explanation(audit) {
  const lines = [...audit.explanation]
  const counts = ids.map(id=>{
    const line = lines.shift()
    const match = line?.match(/^  - ([a-z0-9_]+): (?:healthy empty|success, ([1-9]\d*) generated)$/)
    assert(match && match[1]===id,'Expected a successful result for '+id+', got '+line)
    if(id==='word_burst') completedBurst(lines.shift() || '')
    return Number(match[2] || 0)
  })
  assert.equal(lines.shift(),'  Filtering:')
  const stages = stageNames.map(name=>{
    const match = lines.shift()?.match(/^    - ([a-z]+): (\d+) -> (\d+) \((\d+) rejected\)$/)
    assert(match && match[1]===name,'Missing filter stage '+name)
    return {name,input:+match[2],output:+match[3],rejected:+match[4]}
  })
  assert.deepEqual(lines,['  Selection (all, seed=20260131): '+audit.selected+' selected, 0 unselected',''])
  return {counts,stages}
}

function trace(names,counts) {
  return names.map((id,i)=>'RF_GEIST '+id+' '+counts[i]+'\n').join('')
}

function checkSummary(report, counts) {
  assert.equal(report.code,producers(counts.slice(0,42)),'Wrong number of Code geists producing output')
  assert.equal(report.tracery,producers(counts.slice(42)),'Wrong number of Tracery geists producing output')
  assert.equal(report.generated,counts.reduce((a,b)=>a+b,0),'Wrong raw suggestion total')
}

// A filter can remove rows. Only sampling can reorder the survivors.
function survivors(before,after,sampled) {
  const remaining = [...before]
  for(const row of after) {
    const i = remaining.indexOf(row)
    assert(i>=0,'Filtered or selected a row absent from the previous stage')
    if(sampled) remaining.splice(i,1)
    else remaining.splice(0,i+1)
  }
}

function checkProgress(text) {
  for(const line of text.split(/[\r\n]/)) {
    if(line) assert.match(line,/^Loading weights:\s+\d+%[|].+[|]\s+\d+\/\d+ \[.+\]$/,'Unexpected GeistFabrik diagnostic: '+line)
  }
}

function verify(get) {
  assert.equal(get('rf-ids.txt'),roster,'Unexpected registry')
  assert.equal(get('rf-ids.err'),'')
  assert.equal(get('rf-init.err'),'')
  for(const phase of ['init','cold','repeat','raw','full','graph','audit']) {
    checkProgress(get('gf-'+phase+'.err'))
  }
  function session(engine,phase) {
    const result = parse(get(engine+'-'+phase+'.txt'),phase,engine)
    assert.equal(result.date,day)
    return result
  }
  const explained = session('gf','audit')
  const {counts,stages} = explanation(explained.audit)
  checkCounts(counts)
  checkSummary(explained.audit,counts)
  const full = explained.rows
  const expected = {raw:explained.audit.generated,selected:full.length}
  for(const s of stages) expected[s.name]=s.output
  const json = get('rf-audit.txt')
  assert.deepEqual(JSON.parse(json),expected,'RoteFabrik filter counts disagree')
  assert.equal(json.split(':').length-1,Object.keys(expected).length,'Duplicate filter count')
  const allTrace = trace(ids,counts)
  assert.equal(get('rf-audit.err'),allTrace,'Incomplete RoteFabrik explanation')
  const rawIds = ids.flatMap((id,i)=>Array(counts[i]).fill(id))
  const sessions = {}
  let graph,selected
  for(const phase of ['raw','full','cold','repeat','graph']) {
    const gf = session('gf',phase)
    const rf = session('rf',phase)
    sessions[phase] = {gf,rf}
    const isolated = phase==='graph'
    if(isolated) graph=gf.rows.length
    const phaseCounts = isolated ? [graph] : counts
    checkSummary(gf.audit,phaseCounts)
    assert.equal(get('rf-'+phase+'.err'),isolated?trace([graphId],[graph]):allTrace,'Wrong generator outcomes in '+phase)
    assert.equal(rf.rows.length,gf.rows.length,'Wrong RoteFabrik row count in '+phase)
    if(phase==='raw') {
      for(const result of [gf,rf]) {
        assert.deepEqual(result.rows.map(row=>row.split('\n')[0].slice(3)),rawIds,'Raw rows disagree with per-geist outcomes')
      }
    } else if(!isolated) {
      assert.equal(gf.audit.filtered,full.length,'Inconsistent filtered count in '+phase)
      if(phase==='full') assert.deepEqual(gf.rows,full,'Diagnostic repeat changed filtered results')
      if(phase==='cold') selected=gf.rows.length
    }
  }
  for(const engine of ['gf','rf']) {
    survivors(sessions.raw[engine].rows,sessions.full[engine].rows,false)
    for(const phase of ['cold','repeat']) {
      survivors(sessions.full[engine].rows,sessions[phase][engine].rows,true)
    }
  }
  const produced=producers(counts)
  return validateRegistry({ids,counts,executed:ids.length,produced,empty:ids.length-produced,
    raw:expected.raw,filtered:full.length,selected,graph,stages,equal:true})
}

function checkRegistry(dir) {
  return verify(name=>read(join(dir,name)))
}

module.exports = {ids,stageNames,validateRegistry,checkRegistry,explanation,checkSummary,checkProgress,survivors}

// Tiny in-memory transcripts exercise the capture parser without either CLI.
function selfTest() {
  const captures = {'rf-ids.txt':roster,'rf-ids.err':'','rf-init.err':'','gf-init.err':''}
  const names = [ids[0],ids[0],graphId,graphId,ids[44],ids[44],ids[44]]
  const counts = ids.map(id=>names.filter(name=>name===id).length)
  const explanation = ['Explanation:',
    ...ids.flatMap((id,i)=>[
      '  - '+id+': '+(counts[i]?'success, '+counts[i]+' generated':'healthy empty'),
      ...(id==='word_burst'?['      abstained: 9 dated-cohort observations; minimum 50 required']:[])
    ]),
    '  Filtering:',
    '    - boundary: 7 -> 7 (0 rejected)',
    '    - quality: 7 -> 7 (0 rejected)',
    '    - novelty: 7 -> 7 (0 rejected)',
    '    - diversity: 7 -> 6 (1 rejected)',
    '  Selection (all, seed=20260131): 6 selected, 0 unselected']
  const banner = '='.repeat(60), line = '='.repeat(80)
  for(const phase of ['graph','raw','cold','repeat','full','audit']) {
    const graph = phase==='graph', raw = graph || phase==='raw', full = phase==='full' || phase==='audit'
    const selected = graph?2:raw?7:full?6:5
    const rows = (graph?[graphId,graphId]:names.slice(0,selected)).map((id,i)=>'## '+id+'\nrow '+i+'\n_Notes: [[n]]_')
    const prefix = ['Loading vault: /v','Synced 0 notes','',banner,'GeistFabrik Configuration Audit',banner,
      'Vault: /v','Geists directory: /v/_geistfabrik/geists','Loaded geists: 45',
      '  - Code geists: 42 (42 enabled)','  - Tracery geists: 3 (3 enabled)',
      raw?'Filtering: DISABLED (--no-filter)':'Filtering: ENABLED (4-stage pipeline)',
      (raw || full)?'Sampling: DISABLED (--full or --no-filter)':'Sampling: ENABLED (count=5)',
      'Mode: '+(raw?'Raw output':full?'Filtered output':'Default'),banner,'',
      graph?'Executing 1 geist...':'Executing 45 geists...','Execution summary:',
      ...(graph?['  - Code geists: 1 produced output, 0 healthy empty, 0 failed, 0 skipped, 0 unknown']:
        ['  - Code geists: 2 produced output, 40 healthy empty, 0 failed, 0 skipped, 0 unknown',
         '  - Tracery geists: 1 produced output, 2 healthy empty, 0 failed, 0 skipped, 0 unknown']),
      'Generated '+(graph?2:7)+' raw suggestions',raw?'Skipping filtering pipeline (--no-filter)':'Filtered to 6 suggestions',
      'Selected '+selected+' final suggestions','',...(phase==='audit'?explanation:[])]
    captures['gf-'+phase+'.txt']=[...prefix,line,'GeistFabrik Session - '+day,line,'',
      rows.join('\n\n'),'',line,'Total: '+selected+' suggestions',line,'',''].join('\n')
    captures['gf-'+phase+'.err']=''
    captures['rf-'+phase+'.txt']=phase==='audit'?'{"raw":7,"boundary":7,"quality":7,"novelty":7,"diversity":6,"selected":6}\n'
      :'# RoteFabrik preview — '+day+'\n\n'+rows.join('\n\n')+'\n'
    captures['rf-'+phase+'.err']=graph?trace([graphId],[2]):trace(ids,counts)
  }
  const valid=verify(name=>captures[name])
  assert.deepEqual(valid.counts,counts)
  assert.deepEqual([valid.raw,valid.filtered,valid.selected,valid.graph,valid.empty],[7,6,5,2,42])
  const mutations=[
    ['rf-ids.txt','attention_shift','what_if'],
    ['gf-raw.txt','3 enabled','2 enabled'],
    ['gf-repeat.txt','Tracery geists: 1','Code geists: 1'],
    ['gf-cold.txt','Generated 7','Generated 7000'],
    ['gf-cold.txt','Filtered to 6','Filtered to 5'],
    ['gf-full.txt','2 produced output, 40','1 produced output, 41'],
    ['gf-repeat.txt','Execution summary:','word_burst: retry\nExecution summary:'],
    ['gf-full.txt','0 skipped','1 skipped'],
    ['gf-graph.txt','0 failed','1 failed'],
    ['gf-full.txt','0 unknown','1 unknown'],
    ['gf-audit.txt','attention_shift: healthy empty','what_if: healthy empty'],
    ['gf-audit.txt','healthy empty','success, 0 generated'],
    ['gf-audit.txt','abstained:','analysis paused safely after'],
    ['gf-audit.txt','quality: 7','quality: 8'],
    ['gf-audit.txt','1 rejected','0 rejected'],
    ['gf-audit.txt','row 0','changed row 0'],
    ['rf-audit.txt','"quality":7','"quality":6'],
    ['rf-audit.txt','"quality":7','"quality":6,"quality":7'],
    ['rf-raw.txt','## what_if','## attention_shift'],
    ['rf-full.txt','row 0','row 999'],
    ['gf-cold.txt','row 0','row 1'],
    ['rf-cold.err','RF_GEIST attention_shift 0\n',''],
    ['rf-full.err','RF_GEIST attention_shift 0','RF_GEIST attention_shift 1'],
    ['rf-repeat.err','RF_GEIST','Error\nRF_GEIST'],
    ['rf-graph.err','analyser 2','analyser 1'],
    ['rf-audit.err','attention_shift 0','what_if 0']
  ]
  for(const [file,old,replacement] of mutations) {
    const changed=captures[file].replace(old,replacement)
    assert.notEqual(changed,captures[file])
    assert.throws(()=>verify(name=>name===file?changed:captures[name]),file+' accepted '+replacement)
  }
  console.log('Registry capture and '+mutations.length+' adversarial mutations passed.')
}

if(require.main===module) {
  if(process.argv[2]==='--self-test') selfTest()
  else console.log(JSON.stringify(checkRegistry(process.argv[2]),null,2))
}
