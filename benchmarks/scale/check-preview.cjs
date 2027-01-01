// Independently check the state left by tools/scale-run ... N ... audited.
// Only closed, synthetic scale-vault blocks. Run outside the timed interval.
// node --no-warnings benchmarks/scale/check-preview.cjs BLOCK ...
// node --no-warnings benchmarks/scale/check-preview.cjs --self-test SMALL_BLOCK
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const {copyFileSync,existsSync,lstatSync,mkdtempSync,opendirSync,readFileSync,readdirSync,rmSync} = require('node:fs')
const {tmpdir} = require('node:os')
const {join} = require('node:path')
const {DatabaseSync} = require('node:sqlite')
const {load} = require('./rows.cjs')

const day = '2026-01-31'
const sha = text => createHash('sha256').update(text).digest('hex')
const timing = ['gf-post-timing.db','rf-post-timing.db']
const audit = ['gf/_geistfabrik/vault.db','rf/_rotefabrik/rote.db']

function inventory(dir) {
  // scale-run renames the shared scratch directory only after the CLI exits.
  assert(!existsSync(join(dir,'vault')),'Unfinished block')
  const manifest = readFileSync(join(dir,'input.sha256'),'utf8')
  const files = manifest.trimEnd().split('\n')
  const notes = files.length
  assert(notes>=10 && notes<=99999,'Expected a generated scale-vault')
  const [sample,n,rep,first] = readFileSync(join(dir,'run.csv'),'utf8').split('\n')[1].split(',')
  assert(sample===String(notes) && n===sample && /^[1-9]\d*$/.test(rep) && ['gf','rf'].includes(first),
    'Wrong vault or block identity')
  for(const engine of ['gf','rf']){
    const root=join(dir,engine)
    assert(lstatSync(root).isDirectory(),'Missing closed vault')
    const journal=join(root,'geist journal')
    if(existsSync(journal)) {
      assert(lstatSync(journal).isDirectory() && !readdirSync(journal).length,'Unexpected journal entry')
    }
  }
  return {notes,rep:Number(rep),first,input:sha(manifest),sources:manifestSources(files)}
}

function manifestSources(files) {
  return files.map((line,i)=>{
    const path='Field '+String(i+1).padStart(5,'0')+'.md'
    const hash=line.slice(0,64)
    assert(/^[a-f0-9]{64}$/.test(hash) && line.slice(64)==='  ./'+path,'Wrong manifest row')
    const date=[2023+Math.floor(i/336)%3,1+Math.floor(i/28)%12,1+i%28]
      .map(x=>String(x).padStart(2,'0')).join('-')
    return {path,hash,date}
  })
}

// The unsorted stream from opendir/readdir can differ from both GNU find
// and fs.readdirSync. Check the files as retained, then require independent
// evidence from the references each engine emitted during its raw invocation.
function rawDiscovery(dir,sources,legacyOrder) {
  const dates=new Map(sources.map(s=>[s.path,s.date]))
  function names(folder) {
    const handle=opendirSync(join(dir,folder)),paths=[]
    try {
      for(let entry;(entry=handle.readSync());) {
        if(entry.isFile() && entry.name.endsWith('.md')) paths.push(entry.name)
      }
    } finally {handle.closeSync()}
    assert(paths.length===sources.length && paths.every(name=>dates.has(name)))
    return paths
  }
  const paths=names('source')
  const byDay=new Map()
  for(const path of paths){
    const date=dates.get(path)
    if(!byDay.has(date))byDay.set(date,[])
    byDay.get(date).push(path.slice(0,-3))
  }
  const eligible=[...byDay.values()].some(a=>a.length>=3 && (a.length<=20 || 4*a.length<=paths.length))
  let burst
  for(const engine of ['gf','rf']) {
    assert.deepEqual(names(engine),paths,'Raw Markdown directory order differs')
    const rows=load(join(dir,engine+'-raw.txt'),'raw',engine).rows
      .filter(s=>s.startsWith('## creation_burst\n'))
    assert.equal(rows.length,Number(eligible),'Wrong number of creation bursts')
    if(eligible){
      const [,text,refs]=rows[0].split('\n')
      const [,date,count]=text.match(/^On (\d{4}-\d\d-\d\d), you created (\d+) notes in one day:/)
      // Earlier releases emitted raw directory order. The corrected engines
      // sort on the complete relative path before deriving the title.
      const titles=legacyOrder?byDay.get(date):byDay.get(date).slice().sort()
      assert.equal(titles.length,+count)
      assert.equal(refs,'_Notes: '+titles.slice(0,100).map(t=>'[['+t+']]').join(', ')+'_','Wrong creation order')
      const cohort={date,titles}
      if(burst)assert.deepEqual(cohort,burst)
      burst=cohort
    }
  }
  return {namesSha256:sha(paths.join('\n')+'\n'),creationBurst:burst??null}
}

function closed(file) {
  assert(lstatSync(file).isFile(),'Expected a standalone database')
  for(const ext of ['-journal','-wal','-shm']) assert(!existsSync(file+ext),'Unclosed database')
  return file
}

function count(db,from) {
  return db.prepare('SELECT count(*) AS n FROM '+from).get().n
}
function checkTables(db,tables,n){
  for(const table of tables) assert.equal(count(db,table),n,'Wrong row count for '+table)
}

// cluster_plan labels follow first occurrence of a non-noise ID in path
// order. A label is not a unique cluster key. Keep the smaller memberships
// when names collide so the pinned workload can check the ambiguous split.
function layoutSummary(r,sources) {
  const {ids,labels}=JSON.parse(r.prepare('SELECT layout FROM cluster_plan WHERE day=?').get(day).layout)
  assert(Array.isArray(ids) && ids.length===sources.length && Array.isArray(labels),'Invalid layout size')
  const rows=r.prepare('SELECT path,label FROM session_vectors LEFT JOIN cluster_labels USING(day,path) WHERE day=? ORDER BY path').iterate(day)
  const groups=new Map(),byLabel=new Map(),canonical=[]
  for(const [i,{path}] of sources.entries()) {
    const row=rows.next().value,id=ids[i]
    assert(row?.path===path && Number.isSafeInteger(id) && id>=-1,'Invalid layout row')
    if(id===-1){
      assert.equal(row.label,null,'Noise has a label')
      canonical.push(0)
      continue
    }
    if(!groups.has(id)){
      const label=labels[groups.size]
      assert(typeof label==='string' && label.length,'Missing layout label')
      const group={label,first:i+1,members:[]}
      groups.set(id,group)
      if(!byLabel.has(label))byLabel.set(label,[])
      byLabel.get(label).push(group)
    }
    const group=groups.get(id)
    assert.equal(group.label,row.label,'Layout and stored label disagree')
    group.members.push(i+1)
    canonical.push(group.first)
  }
  assert.equal(groups.size,labels.length,'Extra layout labels')
  const collisions=[]
  for(const [label,list] of byLabel)if(list.length>1){
    list.sort((a,b)=>a.members.length-b.members.length)
    collisions.push({label,sizes:list.map(g=>g.members.length),smaller:list.slice(0,-1).map(g=>g.members)})
  }
  return {groups:groups.size,labels:byLabel.size,collisions,partition:sha(JSON.stringify(canonical))}
}

function compare(g,r,sources) {
  for(const db of [g,r]){
    assert.deepEqual(db.prepare('PRAGMA integrity_check').all().map(row=>row.integrity_check),['ok'])
    assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0,'Foreign key violation')
  }
  const notes=sources.length
  checkTables(g,['notes','lexical_notes','embeddings','session_embeddings'],notes)
  checkTables(r,['notes','sources','projections','note_origins','lexical_docs','vector_cache','session_vectors'],notes)
  checkTables(g,['session_suggestions','embedding_metrics','lexical_events','lexical_event_archive',
    'lexical_baseline_pending','geist_status WHERE disabled<>0 OR failure_count<>0'],0)
  checkTables(r,['status WHERE failures<>0 OR disabled<>0','attempts WHERE failed<>0'],0)
  // RF creates journal tables lazily, on the first committed generation.
  for(const table of ['journals','journal_evidence']){
    if(r.prepare('SELECT 1 FROM sqlite_master WHERE name=? COLLATE NOCASE').get(table)){
      checkTables(r,[table],0)
    }
  }
  assert.deepEqual(g.prepare('SELECT date FROM sessions').all().map(x=>x.date),[day],'Wrong session set')
  assert.deepEqual(r.prepare('SELECT day FROM cluster_plan').all().map(x=>x.day),[day])
  checkTables(r,["session_vectors JOIN notes USING(path) WHERE day='"+day+"'"],notes)
  checkTables(g,["lexical_meta WHERE key IN ('index_active','capture_active') AND value='1'"],2)
  checkTables(r,['lexical_control'],1)
  const control=JSON.parse(r.prepare('SELECT payload FROM lexical_control').get().payload)
  assert(control.capturing===true && /^[a-f0-9]{64}$/.test(control.key),'Missing lexical capture policy')

  const left=g.prepare(`SELECT path,content,created,modified,cohort_day,provenance,counts_json,raw_hash
    FROM notes JOIN lexical_notes USING(path) ORDER BY path`).iterate()
  const right=r.prepare(`SELECT path,body,metadata,day,micros,payload
    FROM notes JOIN projections USING(path) JOIN note_origins USING(path)
    JOIN lexical_docs USING(path) ORDER BY path`).iterate()
  const docs=new Map()
  const digest=createHash('sha256')
  let termDocuments=0,occurrences=0
  for(const {path,hash,date} of sources) {
    const a=left.next().value, b=right.next().value
    assert(a?.path===path && b?.path===path,'Missing or wrong stored path')
    // GF stores the full Markdown in content. RF notes.body excludes front
    // matter. Check the full source first and strip only the generated header.
    assert(sha(a.content)===hash && a.raw_hash===hash,'Wrong reference content')
    const header=a.content.match(/^---\ncreated: (\d{4}-\d\d-\d\d)\nmodified: (\d{4}-\d\d-\d\d)\ntags: \[[a-z]+\]\n---\n/)
    assert(header && header[1]===date && header[2]===date,'Unexpected scale-vault front matter')
    assert(b.body===a.content.slice(header[0].length),'Different stored body')
    const m=JSON.parse(b.metadata)
    assert(m.path===path && m.source===path,'Wrong projection identity')
    for(const key of ['created','modified']){
      assert(a[key]===date+'T00:00:00' && m[key]===date && m[key+'_us']===0,'Wrong '+key+' date')
    }
    assert(a.cohort_day===date && a.provenance==='declared_date' && b.day===date && b.micros===0,
      'Different origin or cohort')

    // lexical_docs.raw is BLAKE3 of the body. GF uses SHA-256 of the source.
    // Compare the actual term-frequency maps, independent of storage order.
    const counts=JSON.parse(a.counts_json), payload=JSON.parse(b.payload)
    assert(payload.key===control.key,'Different lexical capture policy')
    assert.deepEqual(payload.logs,[],'Unexpected lexical events')
    assert(counts && typeof counts==='object' && !Array.isArray(counts),'Invalid lexical map')
    const names=Object.keys(counts).sort()
    assert(names.length && Array.isArray(payload.counts) && names.length===payload.counts.length,
      'Different lexical term count')
    const frequencies=new Map(payload.counts.map(({term,frequency})=>[term,frequency]))
    for(const term of names) {
      const n=counts[term]
      assert(term && Number.isSafeInteger(n) && n>0 && n===frequencies.get(term),'Different term frequency')
      docs.set(term,(docs.get(term)||0)+1)
      termDocuments++
      occurrences+=n
    }
    digest.update(JSON.stringify([path,hash,date,names.map(name=>[name,counts[name]])])+'\n')
  }
  assert(left.next().done && right.next().done,'Extra stored path')
  checkTables(g,['lexical_terms'],docs.size)
  for(const {term,documents} of g.prepare('SELECT term,documents FROM lexical_terms').iterate()) {
    assert(docs.get(term)===documents,'Different document frequency')
  }
  // Bitwise identity is an additional observation, separate from the
  // numerical tolerance and the hard gate on downstream label decisions.
  const semantic=g.prepare('SELECT note_path,embedding FROM embeddings ORDER BY note_path').iterate()
  const cache=r.prepare('SELECT path,semantic FROM vector_cache ORDER BY path').iterate()
  let exactSemantic=0
  for(const {path} of sources){
    const l=semantic.next().value, c=cache.next().value
    assert(l.note_path===path && c.path===path && l.embedding.length===384*4 && c.semantic.length===384*4)
    if(Buffer.from(l.embedding).equals(c.semantic))exactSemantic++
  }
  // Successful status records are implementation-specific. Expose their
  // counts while requiring zero failures and no disabled generators.
  return {notes,terms:docs.size,termDocuments,occurrences,sessions:1,vectors:notes,exactSemantic,
    rfLayout:layoutSummary(r,sources),
    gfStatuses:count(g,'geist_status'),rfStatuses:count(r,'status'),rfAttempts:count(r,'attempts'),
    failures:0,disabled:0,suggestionsSaved:0,digest:digest.digest('hex')}
}

function readPair(dir,files,sources) {
  return readPaths(files.map(name=>join(dir,name)),sources)
}

function readPaths(files,sources) {
  const dbs=[]
  try {
    for(const name of files){
      const db=new DatabaseSync(closed(name),{readOnly:true})
      dbs.push(db)
      db.exec('PRAGMA query_only=ON; BEGIN')
    }
    return compare(dbs[0],dbs[1],sources)
  } finally {
    for(const db of dbs) db.close()
  }
}

function verify(dir,legacyOrder=false) {
  const {sources,...block}=inventory(dir)
  const postTiming=readPair(dir,timing,sources)
  const postAudit=readPair(dir,audit,sources)
  assert.deepEqual(postAudit,postTiming,'Audit changed the preview projection')
  return {...block,discovery:rawDiscovery(dir,sources,legacyOrder),postTiming,postAudit,equal:true}
}

// Mutate only private copies of a verified small block. Each case preserves
// the other tables so a failure identifies which projection caught the change.
function selfTest(dir,legacyOrder) {
  const {sources}=inventory(dir)
  assert(sources.length<=256,'Use a small block for mutation controls')
  verify(dir,legacyOrder)
  const temp=mkdtempSync(join(tmpdir(),'rf-preview-'))
  const dbs=[]
  try {
    for(const file of timing){
      const dest=join(temp,file)
      copyFileSync(closed(join(dir,file)),dest)
      dbs.push(new DatabaseSync(dest))
    }
    const [g,r]=dbs
    compare(g,r,sources)
    const tests=[
      [r,"UPDATE cluster_plan SET layout=json_remove(layout,'$.ids[0]')",/Invalid layout size/],
      [r,"UPDATE cluster_plan SET layout=json_set(layout,'$.labels[0]','wrong')",/Layout and stored label disagree/],
      [g,"UPDATE notes SET content=content||'x'",/Wrong reference content/],
      [r,"UPDATE notes SET body=body||'x'",/Different stored body/],
      [r,"UPDATE projections SET metadata=json_set(metadata,'$.created_us',1)",/Wrong created date/],
      [r,'UPDATE note_origins SET micros=1',/Different origin/],
      [g,'UPDATE lexical_terms SET documents=documents+1',/Different document frequency/],
      [r,"UPDATE lexical_docs SET payload=json_set(payload,'$.counts[0].frequency',0)",/Different term frequency/],
      [r,"INSERT INTO status VALUES ('test',0,1)",/status WHERE/],
      [g,"INSERT INTO sessions(date,created_at) VALUES ('2026-02-01','2026-02-01')",/Wrong session set/],
      [r,"CREATE TABLE IF NOT EXISTS journals(day,generation,digest,suggestions_json); INSERT INTO journals VALUES ('2026-01-31',1,'test','[]')",/journals/],
      [g,"INSERT INTO session_suggestions VALUES ('2026-01-31','test','text','id','now',NULL)",/session_suggestions/]
    ]
    for(const [db,sql,expected] of tests){
      db.exec('SAVEPOINT test')
      try {
        db.exec(sql)
        assert.throws(()=>compare(g,r,sources),expected)
      } finally { db.exec('ROLLBACK TO test; RELEASE test') }
    }
    compare(g,r,sources)
    return {rejected:tests.length}
  } finally {
    for(const db of dbs) db.close()
    rmSync(temp,{recursive:true,force:true})
  }
}

function comparePreviewPaths(left,right,manifest) {
  return readPaths([left,right],manifestSources(manifest.trimEnd().split('\n')))
}

module.exports = {comparePreviewPaths}

if (require.main === module) try {
  const args=process.argv.slice(2)
  const legacyOrder=args[0]==='--legacy-order'
  if(legacyOrder) args.shift()
  assert(args.length && (args[0]!=='--self-test'||args.length===2),
    'Usage: check-preview.cjs [--legacy-order] [--self-test] BLOCK ...')
  const output=args[0]==='--self-test'?selfTest(args[1],legacyOrder):args.map(dir=>verify(dir,legacyOrder))
  console.log(JSON.stringify(output,null,2))
} catch(err) {
  console.error(err.message)
  process.exitCode=1
}
