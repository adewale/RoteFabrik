const fs = require('node:fs'), crypto=require('node:crypto'), assert=require('node:assert/strict')
const root=process.argv[2], ref=JSON.parse(fs.readFileSync(process.argv[3]))
const hash=x=>crypto.createHash('sha256').update(x).digest('hex')
let bytes=0
const names=fs.readdirSync(root).sort()
assert.equal(names.length,ref.files)
const rows=names.map(name=>{
 const f=root+'/'+name
 assert(name.endsWith('.md') && fs.lstatSync(f).isFile())
 const b=fs.readFileSync(f);bytes+=b.length
 return JSON.stringify(name).replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))+': "'+hash(b)+'"'
})
const digest=hash('{'+rows.join(', ')+'}')
assert.equal(digest,ref.source_manifest_sha256)
assert.equal(bytes,ref.bytes)
console.log(JSON.stringify({files:names.length,bytes,sha256:digest}))
