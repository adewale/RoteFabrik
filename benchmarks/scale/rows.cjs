// Offline analysis of captured CLI output. Refuse incomplete or failed sessions.
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const read = file => new TextDecoder('utf-8', { fatal:true }).decode(readFileSync(file))

// Parse the entire header. Looking only for matching lines also accepted a second,
// contradictory summary and a deferred analysis counted as "healthy empty".
function report(header, phase) {
  const graph = phase === 'graph'
  const raw = graph || phase === 'raw'
  const full = phase === 'full' || phase === 'audit'
  const lines = header.split('\n')
  const line = expected => assert.equal(lines.shift(),expected)
  const match = pattern => {
    const text = lines.shift()
    assert.match(text,pattern)
    return text.match(pattern).slice(1)
  }
  const [vault] = match(/^Loading vault: (.+)$/)
  line('Synced 0 notes')
  line('')
  line('='.repeat(60))
  line('GeistFabrik Configuration Audit')
  line('='.repeat(60))
  line('Vault: '+vault)
  line('Geists directory: '+vault+'/_geistfabrik/geists')
  line('Loaded geists: 45')
  line('  - Code geists: 42 (42 enabled)')
  line('  - Tracery geists: 3 (3 enabled)')
  line(raw?'Filtering: DISABLED (--no-filter)':'Filtering: ENABLED (4-stage pipeline)')
  line(raw || full?'Sampling: DISABLED (--full or --no-filter)':'Sampling: ENABLED (count=5)')
  line('Mode: '+(raw?'Raw output':full?'Filtered output':'Default'))
  line('='.repeat(60))
  line('')
  line(graph?'Executing 1 geist...':'Executing 45 geists...')
  line('Execution summary:')
  function summary(kind, expected) {
    const [type,produced,empty] = match(/^  - (Code|Tracery) geists: (\d+) produced output, (\d+) healthy empty, 0 failed, 0 skipped, 0 unknown$/)
    assert.equal(type,kind)
    assert.equal(Number(produced)+Number(empty),expected)
    return Number(produced)
  }
  const code = summary('Code',graph?1:42)
  const tracery = graph ? 0 : summary('Tracery',3)
  const generated = Number(match(/^Generated (\d+) raw suggestions$/)[0])
  assert(Number.isSafeInteger(generated) && generated>=code+tracery)
  assert.equal(generated===0,code+tracery===0)
  if(raw) line('Skipping filtering pipeline (--no-filter)')
  const filtered = raw ? generated : Number(match(/^Filtered to (\d+) suggestions$/)[0])
  assert(filtered<=generated)
  const selected = raw || full ? filtered : Math.min(5,filtered)
  line('Selected '+selected+' final suggestions')
  line('')
  if(phase==='audit') line('Explanation:')
  else assert.deepEqual(lines,[''],'Unexpected reference diagnostics')
  return {code,tracery,generated,filtered,selected,explanation:lines}
}

function parse(text, phase, engine) {
  let body, date, audit
  const rf = text.match(/^# RoteFabrik preview — (\d{4}-\d{2}-\d{2})\n\n/)
  if(engine) assert.equal(rf ? 'rf':'gf',engine,'Unexpected engine banner')
  if (rf) {
    body = text.slice(rf[0].length)
    date = rf[1]
  } else {
    const session = text.match(/^={80}\nGeistFabrik Session - (\d{4}-\d{2}-\d{2})\n={80}\n\n/m)
    assert(session, 'No complete session header')
    date = session[1]
    audit = report(text.slice(0,session.index),phase)
    body = text.slice(session.index+session[0].length)
    if (audit.selected) {
      const footer = '\n'+'='.repeat(80)+'\nTotal: '+audit.selected+' suggestions\n'+'='.repeat(80)+'\n\n'
      assert(body.endsWith(footer), 'Wrong total or truncated reference output')
      body = body.slice(0,-footer.length)
    }
  }
  if (body === 'No suggestions to display.\n') {
    assert(rf || audit.selected === 0)
    return { date, rows:[], audit }
  }
  assert(body.startsWith('## ') && body.endsWith('\n'), 'Missing or truncated output')
  const rows = body.slice(0,-1).split(/\n\n(?=## )/).map(block => {
    const lines = block.split('\n')
    const heading = lines.shift()
    assert(/^## [a-z0-9_]+$/.test(heading), 'Bad heading')
    let refs = '_Notes: _'
    if (lines.at(-1)?.startsWith('_Notes: ')) refs = lines.pop()
    else assert(!rf, 'Truncated RoteFabrik row')
    assert(/^_Notes: (?:\[\[.+\]\])?_$/.test(refs))
    assert(lines.join('').length && !lines.some(l => /^(?:## |_Notes: )/.test(l)), 'Ambiguous row')
    return [heading,...lines,refs].join('\n')
  })
  if (!rf) assert.equal(rows.length,audit.selected)
  if (phase==='graph') assert(rows.every(r => r.startsWith('## link_density_analyser\n')))
  return { date, rows, audit }
}

function load(file, phase, engine) {
  const {date,rows} = parse(read(file),phase,engine)
  return {date,rows}
}

function selfTest() {
  const line='='.repeat(80), banner='='.repeat(60)
  const gf=['Loading vault: /v','Synced 0 notes','',banner,'GeistFabrik Configuration Audit',banner,
    'Vault: /v','Geists directory: /v/_geistfabrik/geists','Loaded geists: 45',
    '  - Code geists: 42 (42 enabled)','  - Tracery geists: 3 (3 enabled)',
    'Filtering: DISABLED (--no-filter)','Sampling: DISABLED (--full or --no-filter)','Mode: Raw output',banner,'',
    'Executing 1 geist...', 'Execution summary:', '  - Code geists: 1 produced output, 0 healthy empty, 0 failed, 0 skipped, 0 unknown',
    'Generated 2 raw suggestions','Skipping filtering pipeline (--no-filter)','Selected 2 final suggestions','',
    line,'GeistFabrik Session - 2026-01-31',line,'',
    '## link_density_analyser','line one','','line two','','## link_density_analyser','t','_Notes: [[b]], [[a]]_','',line,'Total: 2 suggestions',line,'',''].join('\n')
  const rf='# RoteFabrik preview — 2026-01-31\n\n## link_density_analyser\nline one\n\nline two\n_Notes: _\n\n## link_density_analyser\nt\n_Notes: [[b]], [[a]]_\n'
  const rows = text => parse(text,'graph').rows
  assert.deepEqual(rows(gf),rows(rf))
  assert.throws(()=>parse(gf,'graph','rf'))
  assert.throws(()=>parse(rf,'graph','gf'))
  assert.throws(()=>parse(gf,'full','gf'))
  for(const invalid of [gf.replace('0 failed','1 failed'),gf.replace('Selected 2','Selected 3'),
    gf.replace('42 enabled','41 enabled'),gf.replace('Execution summary:', 'word_burst: paused\nExecution summary:'),
    gf.replace('Generated 2','Generated 3'),gf.slice(0,-3),rf.slice(0,-6),'']) {
    assert.throws(()=>rows(invalid))
  }
  assert.notDeepEqual(rows(gf),rows(rf.replace('[[b]], [[a]]','[[a]], [[b]]')))
  console.log('Empty citation, multiline, changed order, failed or deferred geist, count and truncation controls passed.')
}

if (require.main === module) {
  if (process.argv[2] === '--self-test') selfTest()
  else for(const row of load(process.argv[2], process.argv[3]).rows) console.log(row)
}
module.exports = { read, load, parse }
