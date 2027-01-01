// Mutate only scratch copies. Run the published verifier in a new process
// so the control also exercises file decoding and command-line handling.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {tmpdir} = require('node:os')
const {join} = require('node:path')
const {spawnSync} = require('node:child_process')
const source = process.argv[2]
assert(source && process.argv.length===3,'usage: node tools/check-feature-controls.cjs CAPTURE')
const scratch = fs.mkdtempSync(join(tmpdir(),'rf-feature-controls-'))
const verify = () => spawnSync(process.execPath,[join(__dirname,'feature-pair.cjs'),scratch],{encoding:'utf8'})
const rejected = []
function control(file, label, change) {
    const path = join(scratch,file)
    const before = fs.readFileSync(path,'utf8')
    const after = change(before)
    assert.notEqual(after,before,'control made no change: '+label)
    fs.writeFileSync(path,after)
    const run = verify()
    assert.equal(run.status,1,'unchecked change: '+label)
    assert.match(run.stderr,/AssertionError/,label)
    fs.writeFileSync(path,before)
    rejected.push(label)
}
function json(change) {
    return text => {
        const value = JSON.parse(text)
        change(value)
        return JSON.stringify(value)+'\n'
    }
}
try {
    for(const engine of ['gf','rf']) {
        fs.mkdirSync(join(scratch,engine))
        for(const name of fs.readdirSync(join(source,engine))) {
            if(/^(status|written\.md|.+\.(out|err))$/.test(name))
                fs.copyFileSync(join(source,engine,name),join(scratch,engine,name))
        }
    }
    const baseline = verify()
    assert.equal(baseline.status,0,baseline.stderr)
    control('rf/status','wrong missing-ID exit',s=>s.replace('missing 1','missing 0'))
    control('rf/all.out','successful abstentions reordered',json(r=>r.geists.splice(0,2,r.geists[1],r.geists[0])))
    control('rf/validate.out','failed ID with unchanged total',json(r=>{r.geists[0].passed=false}))
    control('rf/raw.out','reordered references',json(r=>r.find(row=>row.notes.length>1).notes.reverse()))
    control('rf/survivors.out','wrong post-write survivor',json(r=>{r[0].text+='!'}))
    control('gf/survivors.out','wrong reference text',s=>s.replace(/^(## \w+\n)/m,'$1changed '))
    control('rf/diff.out','wrong diff label',s=>s.replace('Similar to recent:','New:'))
    control('rf/stats.out','wrong post-write hub count',json(r=>{r.graph.hubs++}))
    control('rf/written.md','changed journal date',s=>s.replace('January 31','January 30'))
    control('rf/written.md','changed journal mode',s=>s.replace('Mode: raw','Mode: full'))
    control('gf/written.md','extra byte order mark',s=>'\uFEFF'+s)
    const restored = verify()
    assert.equal(restored.status,0,restored.stderr)
    assert.equal(restored.stdout,baseline.stdout)
    console.log(JSON.stringify({rejected,restored:true},null,2))
} finally {
    fs.rmSync(scratch,{recursive:true,force:true})
}
