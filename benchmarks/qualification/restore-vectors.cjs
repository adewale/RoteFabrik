// Internal helper for closed scratch copies. A parser schema revision can
// delete the semantic cache via ON DELETE CASCADE as "init" replaces notes.
// Restore only the independently fingerprinted, model-specific text vectors.
// RF computes the signature again on every invocation and builds session rows.
const {DatabaseSync} = require('node:sqlite')
const {createHash} = require('node:crypto')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const assert = require('node:assert/strict')
const work = process.argv[2]
const root = join(work,'rf')
const db = new DatabaseSync(join(root,'_rotefabrik','rote.db'))
const old = new DatabaseSync(join(work,'before-init.db'),{readOnly:true})
try {
  const model = '1377e9af0ca0b016a9f2aa584d6fc71ab3ea6804fae21ef9fb1416e2944057ac'
  const query = 'SELECT path,source FROM notes ORDER BY path'
  const files = db.prepare(query).all()
  assert.deepEqual(files,old.prepare(query).all())
  const fetch = old.prepare('SELECT semantic,signature FROM vector_cache WHERE path=?')
  db.exec('PRAGMA foreign_keys=ON; BEGIN IMMEDIATE')
  const insert = db.prepare('INSERT OR IGNORE INTO vector_cache(path,signature,semantic) VALUES (?,?,?)')
  const current = db.prepare('SELECT semantic,signature FROM vector_cache WHERE path=?')
  for (const {path,source} of files) {
    assert.equal(path,source,'These five blocks contain only whole notes')
    assert(!source.split('/').some(p=>!p||p==='.'||p==='..'))
    const expected = 'minilm-v1/'+model+'/'+createHash('sha256').update(readFileSync(join(root,path))).digest('hex')
    const prior = fetch.get(path)
    assert.equal(prior.signature,expected)
    assert.equal(prior.semantic.length,384*4)
    insert.run(path,expected,prior.semantic)
    assert.deepEqual(current.get(path),prior)
  }
  db.exec('COMMIT')
} finally {
  old.close()
  db.close()
}
