// Diagnostic harness. Only open local copies, never a caller's SQLite file.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {join, basename, dirname} = require('node:path')
const {createHash} = require('node:crypto')
const {DatabaseSync} = require('node:sqlite')
const {createInterface} = require('node:readline')
const expected = require('./result.json')
const sha = data => createHash('sha256').update(data).digest('hex')

function copyClosed(file, dest) {
  assert(fs.lstatSync(file).isFile())
  assert(!['_geistfabrik','_rotefabrik'].includes(basename(dirname(file))),
    'Supply a detached copy outside the application directory')
  const check = () => {
    for (const suffix of ['-wal','-shm','-journal']) {
      assert(!fs.existsSync(file+suffix), 'Close the database before making a copy')
    }
  }
  check()
  fs.copyFileSync(file, dest, fs.constants.COPYFILE_EXCL)
  check()
}

function prepare(notes, gf, rf) {
  const names = fs.readdirSync(notes).sort()
  assert.equal(names.length, expected.paths, 'Use only the 10000 markdown files directory')
  let bytes = 0
  const manifest = names.map(name => {
    assert(/^[ -~]+\.md$/.test(name) && fs.lstatSync(join(notes,name)).isFile())
    const data = fs.readFileSync(join(notes,name))
    bytes += data.length
    return JSON.stringify(name)+': '+JSON.stringify(sha(data))
  })
  // The reference hashes sorted, space-separated JSON. All filenames are ASCII.
  assert.equal(bytes, expected.source_bytes)
  assert.equal(sha('{'+manifest.join(', ')+'}'), expected.source_manifest_sha256)
  fs.writeFileSync('paths.jsonl', names.map(p => JSON.stringify(p)).join('\n')+'\n')
  copyClosed(gf,'gf.db')
  if (rf) copyClosed(rf,'rf.db')
}

function frequencies(countsJson, counts) {
  const want = JSON.parse(countsJson)
  const entries = Object.keys(want)
  const got = Object.create(null)
  assert(Array.isArray(counts))
  for (const {term,frequency} of counts) {
    assert(typeof term === 'string' && term.length && !Object.hasOwn(got,term), 'invalid or duplicate term')
    assert(Number.isSafeInteger(frequency) && frequency > 0)
    got[term] = frequency
  }
  let differences = 0
  for (const term of entries) if (want[term] !== got[term]) differences++
  for (const {term} of counts) if (!Object.hasOwn(want,term)) differences++
  return {differences, gf:entries.length, rf:counts.length}
}

async function compare(stored) {
  const paths = fs.readFileSync('paths.jsonl','utf8').trimEnd().split('\n').map(s => JSON.parse(s))
  const gf = new DatabaseSync('gf.db',{readOnly:true})
  const row = gf.prepare('SELECT counts_json FROM lexical_notes WHERE path=?')
  const rf = stored ? new DatabaseSync('rf.db',{readOnly:true}) : null
  const rows = rf
    ? rf.prepare('SELECT path,payload FROM lexical_docs ORDER BY path').iterate()
    : createInterface({input:process.stdin, crlfDelay:Infinity})
  const digest = createHash('sha256')
  const out = {paths:0, exact_paths:0, geistfabrik_path_terms:0,
    rotefabrik_path_terms:0, differing_frequencies:0}
  try {
    assert.equal(gf.prepare('SELECT COUNT(*) n FROM lexical_notes').get().n, paths.length)
    for await (const item of rows) {
      const path = paths[out.paths++]
      assert(path, 'extra RoteFabrik row')
      if (stored) assert.equal(item.path, path, 'path mismatch')
      const counts = stored ? JSON.parse(item.payload).counts : JSON.parse(item)
      const raw = row.get(path)
      assert(raw, 'missing GeistFabrik row')
      digest.update(path+'\n'+raw.counts_json+'\n')
      const f = frequencies(raw.counts_json, counts)
      out.geistfabrik_path_terms += f.gf
      out.rotefabrik_path_terms += f.rf
      out.differing_frequencies += f.differences
      if (f.differences === 0) out.exact_paths++
    }
    assert.equal(out.paths, paths.length, 'incomplete RoteFabrik input')
    out.ordered_gf_path_counts_sha256 = digest.digest('hex')
    console.log(JSON.stringify(out,null,2))
    for (const [key,value] of Object.entries(out)) assert.equal(value, expected[key], key)
  } finally {
    gf.close()
    rf?.close()
  }
}

function selfTest() {
  const a = {term:'water',frequency:2}
  const b = {term:'lake',frequency:1}
  const ref = '{"water":2,"lake":1}'
  assert.equal(frequencies(ref,[b,a]).differences,0)
  assert.equal(frequencies(ref,[{...a,frequency:1},{...b,frequency:2}]).differences,2)
  assert.equal(frequencies(ref,[b,{...a,term:'pond'}]).differences,2)
  assert.throws(() => frequencies(ref,[a,a]))
  assert.throws(() => frequencies(ref,[{...b,frequency:0}]))
  console.log('ok lexical comparison controls')
}

switch (process.argv[2]) {
  case 'prepare': prepare(...process.argv.slice(3)); break
  case 'stream': case 'stored':
    compare(process.argv[2] === 'stored').catch(e => {console.error(e); process.exitCode=1})
    break
  case 'test': selfTest(); break
  default: throw new Error('Use run or check.cjs test')
}
