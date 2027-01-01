#!/usr/bin/env node
// Independent read-only SQLite comparison for closed scratch vaults. Node 22.13+.
// Run after both CLIs have finished, outside the timer. Prints counts only.
//   node compare-index.cjs GF_VAULT RF_VAULT YYYY-MM-DD
//   node compare-index.cjs GF_VAULT RF_VAULT --index-only
//   node compare-index.cjs --self-test
const { DatabaseSync } = require('node:sqlite')
const { join } = require('node:path')
const { existsSync } = require('node:fs')
const assert = require('node:assert/strict')

function unique(rows, key, value) {
  const out = new Map()
  for (const row of rows) {
    const id = row[key]
    assert(typeof id === 'string' && id.length && !out.has(id), 'Invalid or duplicate identity')
    out.set(id, value(row))
  }
  return out
}

function readNotes(db, gf) {
  if (gf) {
    const notes = unique(db.prepare('SELECT path,title,source_file,is_virtual,entry_date FROM notes').iterate(),
      'path', row => ({
        fields: [row.title, row.source_file ?? row.path, row.is_virtual, row.entry_date?.slice(0,10) ?? ''],
        links: [], tags: []
      }))
    for (const r of db.prepare('SELECT * FROM links ORDER BY rowid').iterate()) {
      notes.get(r.source_path).links.push([r.target, r.display_text ?? '', r.is_embed, r.block_ref ?? ''])
    }
    for (const r of db.prepare('SELECT * FROM tags ORDER BY rowid').iterate()) {
      notes.get(r.note_path).tags.push(r.tag)
    }
    return notes
  }
  const rows = db.prepare('SELECT path, source, metadata FROM notes LEFT JOIN projections USING(path)').iterate()
  const notes = unique(rows, 'path', row => {
    const n = JSON.parse(row.metadata)
    assert(n.path === row.path && n.source === row.source, 'Invalid projection identity')
    return {
      fields: [n.title, n.source, Number(n.date !== ''), n.date],
      links: n.links.map(l => [l.target, l.display, Number(l.embed), l.block]), tags: n.tags
    }
  })
  assert.equal(db.prepare('SELECT count(*) n FROM projections').get().n, notes.size, 'Orphan projection')
  return notes
}

function noteComparison(g, r) {
  assert(g.size && r.size, 'Empty index')
  function counts(notes) {
    let links = 0, tags = 0
    for (const row of notes.values()) {
      links += row.links.length
      tags += row.tags.length
    }
    return { notes: notes.size, links, tags }
  }
  const result = { gf: counts(g), rf: counts(r), sharedPaths: 0, fields: 0, orderedLinks: 0, orderedTags: 0 }
  for (const [path, left] of g) {
    const right = r.get(path)
    if (!right) continue
    result.sharedPaths++
    if (JSON.stringify(left.fields) === JSON.stringify(right.fields)) result.fields++
    if (JSON.stringify(left.links) === JSON.stringify(right.links)) result.orderedLinks++
    if (JSON.stringify(left.tags) === JSON.stringify(right.tags)) result.orderedTags++
  }
  result.equal = g.size === r.size && result.fields === g.size &&
    result.orderedLinks === g.size && result.orderedTags === g.size
  return result
}

function readSession(db, gf, day, notes) {
  // A graph-only invocation publishes vectors but need never allocate label tables.
  const hasLabels = !gf && db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='cluster_labels'").get()
  const sql = gf
    ? 'SELECT note_path path, embedding v, cluster_label label FROM session_embeddings JOIN sessions USING(session_id) WHERE date=?'
    : !hasLabels ? 'SELECT path, combined v, NULL AS label FROM session_vectors WHERE day=?'
    : 'SELECT path, combined v, label FROM session_vectors LEFT JOIN cluster_labels USING(day,path) WHERE day=?'
  const groups = new Map()
  const vectors = unique(db.prepare(sql).iterate(day), 'path', row => {
    assert(notes.has(row.path), 'Unexpected session path')
    if (row.label !== null) {
      const label = gf ? JSON.parse(row.label).label : row.label
      assert(typeof label === 'string' && label.length, 'Missing cluster label')
      if (!groups.has(label)) groups.set(label, [])
      groups.get(label).push(row.path)
    }
    assert.equal(row.v.length, 387 * 4, 'Expected 387 little-endian floats')
    const vector = Buffer.from(row.v)
    for (let i = 0; i < 387; i++) assert(Number.isFinite(vector.readFloatLE(4*i)), 'Non-finite vector')
    return vector
  })
  assert.equal(vectors.size, notes.size, 'Missing or incomplete session for supplied day')
  // Only the label is stored. Distinct clusters sharing a name cannot be
  // distinguished. Compare equivalence classes induced by persisted labels.
  const members = new Map()
  let assigned = 0
  for (const [label, paths] of groups) {
    assigned += paths.length
    members.set(JSON.stringify(paths.sort()), label)
  }
  if (hasLabels) {
    assert.equal(db.prepare('SELECT count(*) n FROM cluster_labels WHERE day=?').get(day).n, assigned, 'Orphan label')
  }
  return { vectors, members, assigned }
}

function sessionComparison(g, r) {
  const vectors = { gf: g.vectors.size, rf: r.vectors.size, shared: 0, semantic: 0, calendar: 0,
    minCosine: null, maxAbsError: null }
  for (const [path, a] of g.vectors) {
    const b = r.vectors.get(path)
    if (!b) continue
    vectors.shared++
    let aa = 0, ab = 0, bb = 0, err = 0
    // The first 384 dimensions have weight 0.9 in session snapshots.
    for (let j = 0; j < 384; j++) {
      const x = a.readFloatLE(j*4) / 0.9, y = b.readFloatLE(j*4) / 0.9
      aa += x*x
      ab += x*y
      bb += y*y
      err = Math.max(err, Math.abs(x-y))
    }
    assert(aa > 0 && bb > 0, 'Zero semantic vector')
    const cos = Math.min(1, ab / Math.sqrt(aa*bb))
    vectors.minCosine = Math.min(vectors.minCosine ?? 1, cos)
    vectors.maxAbsError = Math.max(vectors.maxAbsError ?? 0, err)
    if (cos >= 0.99999 && err <= 0.0001 && Math.abs(aa-1) <= 0.00001 && Math.abs(bb-1) <= 0.00001) vectors.semantic++
    if (a.subarray(384*4).equals(b.subarray(384*4))) vectors.calendar++
  }
  vectors.equal = vectors.gf === vectors.rf && vectors.gf === vectors.semantic && vectors.gf === vectors.calendar
  const groups = { gf: g.members.size, rf: r.members.size, gfAssigned: g.assigned, rfAssigned: r.assigned,
    sameMembers: 0, sameMembersAndLabel: 0 }
  for (const [paths, label] of g.members) {
    if (r.members.has(paths)) groups.sameMembers++
    if (r.members.get(paths) === label) groups.sameMembersAndLabel++
  }
  groups.equal = groups.gf === groups.rf && groups.gf === groups.sameMembersAndLabel
  return { vectors, groups }
}

function compare(gf, rf, day, graphOnly=false) {
  const g = readNotes(gf, true), r = readNotes(rf, false)
  const index = noteComparison(g, r)
  if (day === '--index-only') return { index, equal: index.equal }
  assert(/^\d{4}-\d{2}-\d{2}$/.test(day), 'Supply a session date or --index-only')
  if (graphOnly) {
    // A skipped encoder leaves no session_vectors table in a new RF database.
    const left = gf.prepare('SELECT count(*) n FROM session_embeddings JOIN sessions USING(session_id) WHERE date=?').get(day).n
    const hasVectors = rf.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='session_vectors'").get()
    const right = hasVectors ? rf.prepare('SELECT count(*) n FROM session_vectors WHERE day=?').get(day).n : 0
    const vectorRows = { gf:left, rf:right }
    if (left !== right || left === 0) {
      return { day,index,vectorRows,equal:index.equal && left===right }
    }
  }
  const { vectors, groups } = sessionComparison(readSession(gf, true, day, g), readSession(rf, false, day, r))
  return { day, index, vectors, groups, equal: index.equal && vectors.equal && groups.equal }
}

function selfTest() {
  // Separate in-memory schemas only. Negative controls keep aggregate counts
  // unchanged when swapping link order, renaming a group or moving members.
  const g = new DatabaseSync(':memory:'), r = new DatabaseSync(':memory:')
  const day = '2026-01-31'
  g.exec(`
    CREATE TABLE notes(path,title,source_file,is_virtual,entry_date);
    CREATE TABLE links(source_path,target,display_text,is_embed,block_ref);
    CREATE TABLE tags(note_path,tag);
    CREATE TABLE session_embeddings(session_id,note_path,embedding,cluster_label);
    CREATE TABLE sessions(session_id,date);
    INSERT INTO sessions VALUES(1,'2026-01-31');
    INSERT INTO links VALUES('a','b',NULL,0,NULL),('a','c',NULL,0,NULL);
    INSERT INTO tags VALUES('a','test');
  `)
  r.exec(`
    CREATE TABLE notes(path,source);
    CREATE TABLE projections(path,metadata);
    CREATE TABLE session_vectors(day,path,combined);
    CREATE TABLE cluster_labels(day,path,label);
  `)
  const v = Buffer.alloc(387*4)
  v.writeFloatLE(0.9, 0)
  for (const path of ['a','b','c']) {
    const links = path === 'a' ? ['b','c'].map(target => ({ target, display: '', embed: false, block: '' })) : []
    const m = { path, source: path, title: path, date: '', links, tags: path === 'a' ? ['test'] : [] }
    g.prepare('INSERT INTO notes VALUES(?,?,NULL,0,NULL)').run(path, path)
    r.prepare('INSERT INTO notes VALUES(?,?)').run(path, path)
    r.prepare('INSERT INTO projections VALUES(?,?)').run(path, JSON.stringify(m))
    g.prepare('INSERT INTO session_embeddings VALUES(1,?,?,?)').run(path, v,
      path === 'c' ? null : JSON.stringify({ label: 'test' }))
    r.prepare('INSERT INTO session_vectors VALUES(?,?,?)').run(day, path, v)
    if (path !== 'c') r.prepare('INSERT INTO cluster_labels VALUES(?,?,?)').run(day, path, 'test')
  }
  assert(compare(g,r,day).equal)
  r.exec("ALTER TABLE cluster_labels RENAME TO delayed_labels")
  assert(!compare(g,r,day,true).equal, "Missing labels must differ from an assigned reference")
  g.exec("SAVEPOINT labels; UPDATE session_embeddings SET cluster_label=NULL")
  assert(compare(g,r,day,true).equal, "A fresh graph run can legitimately have no label schema")
  g.exec("ROLLBACK TO labels; RELEASE labels")
  r.exec("ALTER TABLE delayed_labels RENAME TO cluster_labels")
  assert(compare(g,r,'--index-only').equal)
  assert.throws(() => compare(g,r,'2026-02-01'), /incomplete/)
  g.exec("UPDATE links SET target=CASE target WHEN 'b' THEN 'c' ELSE 'b' END")
  assert(!compare(g,r,day).index.equal)
  g.exec("UPDATE links SET target=CASE target WHEN 'b' THEN 'c' ELSE 'b' END")
  r.exec("UPDATE cluster_labels SET label='renamed'")
  const renamed = compare(g,r,day)
  assert(!renamed.equal && renamed.groups.sameMembers === 1 && renamed.groups.sameMembersAndLabel === 0)
  r.exec("UPDATE cluster_labels SET label='test',path='c' WHERE path='b'")
  assert.equal(compare(g,r,day).groups.sameMembers, 0)
  v.writeFloatLE(1, 384*4)
  r.prepare("UPDATE session_vectors SET combined=? WHERE path='a'").run(v)
  assert.equal(compare(g,r,day).vectors.calendar, 2)
  v.writeFloatLE(0, 0)
  v.writeFloatLE(0.9, 4)
  r.prepare("UPDATE session_vectors SET combined=? WHERE path='a'").run(v)
  assert.equal(compare(g,r,day).vectors.semantic, 2)
  r.exec("DELETE FROM session_vectors WHERE path='b'")
  assert.throws(() => compare(g,r,day), /incomplete/)
  const missing = compare(g,r,day,true)
  assert(!missing.equal && missing.vectorRows.gf===3 && missing.vectorRows.rf===2)
  r.exec('DROP TABLE session_vectors')
  assert.equal(compare(g,r,day,true).vectorRows.rf,0)
  g.close()
  r.close()
  console.log('Index, label, vector and missing-session controls passed.')
}

function open(path) {
  for (const ext of ['-wal','-shm','-journal']) assert(!existsSync(path+ext), 'Supply a closed standalone database')
  const db = new DatabaseSync(path, { readOnly: true })
  db.exec('PRAGMA query_only=ON; BEGIN')
  return db
}

function compareFiles(left, right, day, graphOnly=false) {
  return compareDbPaths(join(left,'_geistfabrik','vault.db'),join(right,'_rotefabrik','rote.db'),day,graphOnly)
}

function compareDbPaths(left, right, day, graphOnly=false) {
  const gf = open(left)
  try {
    const rf = open(right)
    try { return compare(gf,rf,day,graphOnly) }
    finally { rf.close() }
  } finally { gf.close() }
}

module.exports = {compareFiles,compareDbPaths}

if (require.main === module) try {
  const args = process.argv.slice(2)
  if (args.length === 1 && args[0] === '--self-test') {
    selfTest()
  } else {
    assert.equal(args.length, 3, 'Usage: compare-index.cjs GF_VAULT RF_VAULT YYYY-MM-DD|--index-only')
    const report = compareFiles(...args)
    console.log(JSON.stringify(report))
    if (!report.equal) process.exitCode = 1
  }
} catch (err) {
  console.error(err.message)
  process.exitCode = 2
}
