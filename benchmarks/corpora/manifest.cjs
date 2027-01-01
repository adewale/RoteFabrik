// Reconstruct the reference's JSON inventory independently of the Blood generator.
// Read only the pinned upstream checkout and a stream of edits. Fail before replay.
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path')
const {createHash}=require('node:crypto')
const sha=data=>createHash('sha256').update(data).digest('hex')
const ascii=s=>s.replace(/[^\x00-\x7e]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))
const json=s=>JSON.parse(fs.readFileSync(s,'utf8'))
function check(profile,stream,reference,expected,exportDir) {
  const entries=fs.readFileSync(stream,'utf8').trimEnd().split('\n').map(s=>JSON.parse(s))
  const mara=profile==='mara',n={smoke:128,standard:1000,large:10000}[profile]
  assert(mara||n)
  assert.equal(entries.length,mara?24:32)
  const files=new Map(), snapshots=[]
  const days=new Set()
  for (const [index,{date,changed,removed}] of entries.entries()) {
    assert(/^\d{4}-\d\d-\d\d$/.test(date)&&!days.has(date))
    days.add(date)
    const changed_paths=Object.keys(changed).sort()
    for(const key of removed)assert(files.delete(key))
    for(const key of changed_paths){
      assert(key.endsWith('.md')&&!path.isAbsolute(key)&&!key.split('/').some(p=>!p||p==='.'||p==='..'||p.startsWith('_')))
      const hash=sha(changed[key])
      assert.notEqual(files.get(key),hash)
      files.set(key,hash)
    }
    const lookup=new Map([...files].filter(([f])=>f!=='Journal.md'))
    if(!mara)lookup.set('Journal.md',files.get('Journal.md'))
    else {
      const ordered=json(path.join(reference,'entries.json')).map(e=>e.path).filter(k=>files.has(k))
      ordered.push('Journal.md')
      assert.equal(files.size,ordered.length)
      lookup.clear()
      for(const k of ordered)lookup.set(k,files.get(k))
    }
    const observed_at=date+'T12:00:00+00:00', ordered=mara?{date,observed_at}:{observed_at,date}
    snapshots.push({index,...ordered,files:Object.fromEntries(lookup),changed_paths,deleted_paths:removed.slice().sort()})
  }
  const stable_paths=Object.keys(snapshots[0].files).filter(k=>snapshots.every(s=>s.files[k]===snapshots[0].files[k]))
  let manifest
  if(mara){
    const source_files_sha256={}
    const walk=(p='')=>{for(const f of fs.readdirSync(path.join(reference,p)).sort()){
      const name=path.join(p,f), src=path.join(reference,name)
      if(fs.lstatSync(src).isDirectory())walk(name)
      else source_files_sha256[name]=sha(fs.readFileSync(src))
    }}
    walk()
    manifest={version:1,synthetic:true,profile:'narrative-mara-v1',initial_notes:Object.keys(snapshots[0].files).length,
      source_files_sha256,ledger_sha256:source_files_sha256['ledger.json'],snapshots,stable_paths,
      scenarios:json(path.join(reference,'ledger.json')).scenarios}
  }else{
    const stable=stable_paths.slice(0,Math.floor(n*3/5))
    const scenarios={aurora:{weeks:[8,9,10,11],kind:'lexical burst'},quasar:{weeks:[22,23,24,25],kind:'lexical burst'},
      gradual_rewrites:{every_weeks:4},abrupt_rewrites:{week:16},deletions:{week:24},stable_controls:{count:stable.length}}
    manifest={version:1,synthetic:true,initial_notes:n,snapshots,stable_paths:stable,scenarios}
  }
  const digest=sha(ascii(JSON.stringify(manifest,null,2))+'\n')
  assert.equal(digest,expected,profile+' manifest '+digest+' differs from upstream '+expected)
  if(exportDir){
    assert(!mara)
    fs.mkdirSync(exportDir)
    const objects=path.join(exportDir,'objects')
    fs.mkdirSync(objects)
    fs.writeFileSync(path.join(exportDir,'manifest.json'),ascii(JSON.stringify(manifest,null,2))+'\n')
    const seen=new Set()
    for(const step of entries) for(const body of Object.values(step.changed)){
      const key=sha(body)
      if(!seen.has(key))fs.writeFileSync(path.join(objects,key+'.md'),body,{flag:'wx'})
      seen.add(key)
    }
  }
  return entries
}
module.exports=check
if(require.main===module){
  const [profile,stream,inventory,output]=process.argv.slice(2)
  assert(output)
  check(profile,stream,null,json(inventory).manifest_sha256,output)
}
