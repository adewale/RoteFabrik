// Offline analysis of captured CLI output. Refuse incomplete or failed sessions.
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const read = file => new TextDecoder('utf-8', { fatal:true }).decode(readFileSync(file))

function parse(text, expected, engine, phase) {
  let body, count, date
  const rf = text.match(/^# RoteFabrik preview — (\d{4}-\d{2}-\d{2})\n\n/)
  if(engine) assert.equal(rf ? 'rf':'gf',engine,'Unexpected engine banner')
  if (rf) {
    body = text.slice(rf[0].length)
    date = rf[1]
  } else {
    const session = text.match(/^={80}\nGeistFabrik Session - (\d{4}-\d{2}-\d{2})\n={80}\n\n/m)
    assert(session, 'No complete session header')
    date = session[1]
    const audit = text.slice(0,session.index)
    const attempted = Number(audit.match(/^Executing (\d+) geists?\.\.\.$/m)?.[1])
    assert.equal(attempted, expected, 'Unexpected number of geists')
    const healthy = [...audit.matchAll(/^  - (Code|Tracery) geists: (\d+) produced output, (\d+) healthy empty, 0 failed, 0 skipped, 0 unknown$/gm)]
    assert.equal(healthy.length,expected === 45 ? 2 : 1,'Missing or unhealthy execution summary')
    assert.equal(healthy.reduce((n,r) => n+Number(r[2])+Number(r[3]),0), expected)
    assert(!text.includes('Detailed Execution Log'), 'Reference reported an execution failure')
    count = Number(audit.match(/^Selected (\d+) final suggestions$/m)?.[1])
    assert(Number.isInteger(count))
    if (phase) {
      const raw = phase==='raw' || phase==='graph'
      assert(audit.includes(raw?'\nMode: Raw output\n':'\nMode: Default\n'),'Wrong invocation mode')
      const generated=Number(audit.match(/^Generated (\d+) raw suggestions$/m)?.[1])
      assert(Number.isInteger(generated) && generated>=count)
      if(raw) assert.equal(generated,count,'Raw output truncated')
    }
    body = text.slice(session.index+session[0].length)
    if (count) {
      const footer = '\n'+'='.repeat(80)+'\nTotal: '+count+' suggestions\n'+'='.repeat(80)+'\n\n'
      assert(body.endsWith(footer), 'Wrong total or truncated reference output')
      body = body.slice(0,-footer.length)
    }
  }
  if (body === 'No suggestions to display.\n') {
    assert(rf || count === 0)
    return { date, rows:[] }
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
  if (!rf) assert.equal(rows.length,count)
  if (expected === 1) assert(rows.every(r => r.startsWith('## link_density_analyser\n')))
  return { date, rows }
}

function load(file, phase, engine) {
  return parse(read(file),phase === 'graph' ? 1 : 45,engine,phase)
}

function selfTest() {
  const line='='.repeat(80)
  const gf=['Executing 1 geist...', '  - Code geists: 1 produced output, 0 healthy empty, 0 failed, 0 skipped, 0 unknown',
    'Selected 2 final suggestions',line,'GeistFabrik Session - 2026-01-31',line,'',
    '## link_density_analyser','line one','','line two','','## link_density_analyser','t','_Notes: [[b]], [[a]]_','',line,'Total: 2 suggestions',line,'',''].join('\n')
  const rf='# RoteFabrik preview — 2026-01-31\n\n## link_density_analyser\nline one\n\nline two\n_Notes: _\n\n## link_density_analyser\nt\n_Notes: [[b]], [[a]]_\n'
  assert.deepEqual(parse(gf,1),parse(rf,1))
  assert.throws(()=>parse(gf,1,'rf'))
  assert.throws(()=>parse(rf,1,'gf'))
  assert.throws(()=>parse('Mode: Default\n'+gf,1,'gf','graph'))
  for(const invalid of [gf.replace('0 failed','1 failed'),gf.replace('Selected 2','Selected 3'),gf.slice(0,-3),rf.slice(0,-6),'']) {
    assert.throws(()=>parse(invalid,1))
  }
  assert.notDeepEqual(parse(gf,1),parse(rf.replace('[[b]], [[a]]','[[a]], [[b]]'),1))
  console.log('Empty citation, multiline, changed order, failed geist, count and truncation controls passed.')
}

if (require.main === module) {
  if (process.argv[2] === '--self-test') selfTest()
  else for(const row of load(process.argv[2], process.argv[3]).rows) console.log(row)
}
module.exports = { read, load }
