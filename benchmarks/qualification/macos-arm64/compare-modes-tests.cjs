// Corrupt only disposable copies of retained benchmark evidence; never retime.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const os=require('node:os')
const {join,resolve,dirname}=require('node:path')
const {DatabaseSync}=require('node:sqlite')
const {parse}=require('../../scale/rows.cjs')
const {compareModes}=require('./compare-modes.cjs')
const args=process.argv.slice(2)
assert.equal(args.length,2,'Usage: node compare-modes-tests.cjs CPU_RAW_DIR METAL_RAW_DIR')
const [cpu,metal]=args.map(dir=>resolve(dir))
const scratch=fs.realpathSync(fs.mkdtempSync(join(os.tmpdir(),'rf-320-parity-controls-')))
const mutated=join(scratch,'metal'),pair=join(mutated,'4096-1')
fs.mkdirSync(mutated)
fs.mkdirSync(pair)
for(const name of ['candidate.SHA256SUMS','identity-checks.log']) fs.symlinkSync(join(dirname(metal),name),join(scratch,name))
for(const name of fs.readdirSync(metal)) if(name!=='4096-1') fs.symlinkSync(join(metal,name),join(mutated,name))
for(const name of fs.readdirSync(join(metal,'4096-1'))) {
    const source=join(metal,'4096-1',name),target=join(pair,name)
    if(['rf-raw.txt','rf-post-timing.db'].includes(name)) fs.copyFileSync(source,target)
    else fs.symlinkSync(source,target)
}
let passed=false
try {
    const healthy=compareModes(cpu,mutated)
    assert.deepEqual(healthy,compareModes(cpu,metal))
    const transcript=join(pair,'rf-raw.txt'),original=fs.readFileSync(transcript,'utf8')
    const first=parse(original,'raw','rf').rows[0]
    assert(original.includes(first))
    const corrupted=original.replace(first,first.replace('\n','\nCorrupted '))
    assert.notEqual(corrupted,original)
    fs.writeFileSync(transcript,corrupted)
    assert.throws(()=>compareModes(cpu,mutated),/RF differs from recorded x86 GF/)
    fs.writeFileSync(transcript,original)
    assert.deepEqual(compareModes(cpu,mutated),healthy)
    console.log('Ordered transcript corruption rejected; restored control passed.')
    const database=join(pair,'rf-post-timing.db')
    for(const [name,sql,expected] of [
        ['semantic bytes','UPDATE vector_cache SET semantic=zeroblob(1536) WHERE path=(SELECT min(path) FROM vector_cache)',/CPU\/Metal differ: semantic/],
        ['session bytes','UPDATE session_vectors SET combined=zeroblob(1548) WHERE path=(SELECT min(path) FROM session_vectors)',/Zero semantic vector/],
        ['label text',"UPDATE cluster_labels SET label=label||' corrupted' WHERE path=(SELECT min(path) FROM cluster_labels)",/CPU\/Metal differ: labels/],
        ['label policy',"UPDATE cluster_labels SET policy=policy||' corrupted' WHERE path=(SELECT min(path) FROM cluster_labels)",/CPU\/Metal differ: labels/],
        ['label epoch',"UPDATE cluster_labels SET epoch=epoch||' corrupted' WHERE path=(SELECT min(path) FROM cluster_labels)",/CPU\/Metal differ: labels/],
        ['cache prefix',"UPDATE vector_cache SET signature=substr(signature,10) WHERE path=(SELECT min(path) FROM vector_cache)",/Wrong encoder cache identity/],
        ['missing semantic row','DELETE FROM vector_cache WHERE path=(SELECT min(path) FROM vector_cache)',/Missing semantic cache rows/],
        ['empty labels','DELETE FROM cluster_labels',/Empty label comparison/]
    ]) {
        const db=new DatabaseSync(database)
        try { db.exec(sql) } finally { db.close() }
        assert.throws(()=>compareModes(cpu,mutated),expected,name+' corruption passed')
        fs.copyFileSync(join(metal,'4096-1/rf-post-timing.db'),database)
        assert.deepEqual(compareModes(cpu,mutated),healthy)
        console.log(name+' corruption rejected; restored control passed.')
    }
    passed=true
} finally {
    if(passed) fs.rmSync(scratch,{recursive:true,force:true})
    else console.error('Retained failing control at '+scratch)
}
