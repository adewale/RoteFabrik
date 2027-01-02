// Offline, exact CPU/Metal comparison of the same candidate's retained runs.
// Supplementary peer attestations are retrospective, not new runner evidence.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {join}=require('node:path')
const {DatabaseSync}=require('node:sqlite')
const {read,parse}=require('../../scale/rows.cjs')
const {sha,checkPair}=require('./check.cjs')
const {validate}=require('./run.cjs')
const {plan,phases}=require('./table.cjs')
const baseline=require('../matrix-0bc1fe3/build.json')
const json=file=>JSON.parse(read(file))
const peers=['rf','link_density_analyser','words_1','hubs_1',
    ...['contradictor','hub_explorer','what_if'].map(id=>'grammars/'+id+'.yaml')]

function identity(dir,mode) {
    const build=json(join(dir,'build.json'))
    validate(build)
    assert.equal(build.mode,mode)
    const proof=json(join(dir,'identity.json'))
    assert.equal(proof.kind,'retrospective-peer-attestation')
    assert.equal(proof.mode,mode)
    const manifest=read(join(dir,'../candidate.SHA256SUMS'))
    const log=read(join(dir,'../identity-checks.log'))
    assert.equal(sha(manifest),proof.manifestSha256)
    assert.equal(sha(log),proof.identityLogSha256)
    assert.match(proof.rawCollectionLogSha256,/^[a-f0-9]{64}$/)
    const lines=manifest.trimEnd().split('\n')
    assert.equal(lines.length,peers.length,'Unexpected peer manifest rows')
    assert(typeof proof.limitations==='string' && proof.limitations.length>0)
    const files=Object.fromEntries(lines.map(line=>{
        const [,digest,file]=line.match(/^([a-f0-9]{64})  (\S+)$/)
        return [file,digest]
    }))
    assert.deepEqual(Object.keys(files),peers,'Incomplete peer manifest')
    assert.deepEqual(files,proof.files)
    assert.equal(files.rf,build.rf)
    assert.equal(files.link_density_analyser,build.density)
    assert.deepEqual(proof.model,{weights:build.weights,tokenizer:build.tokenizer})
    for(const id of ['contradictor','hub_explorer','what_if']) {
        assert.equal(files['grammars/'+id+'.yaml'],baseline.sha256[id+'.yaml'])
    }
    const checked=[...peers.map(file=>file+': OK'),'$RF_RELEASE: OK','$RF_CANDIDATE: OK'].join('\n')+'\n'
    assert([0,1].includes(proof.collectStatus) && proof.collectStatus===proof.checkStatus)
    assert(log.includes(checked+'START '+mode+' '+proof.startedUtc+'\n'+checked+'FINISH '+mode+' '+proof.finishedUtc+
        ' collect='+proof.collectStatus+' check='+proof.checkStatus+'\n'),'Missing per-mode before/after identity checks')
    return {build,files,proof}
}

function database(path,n,assigned,metal,weights) {
    for(const suffix of ['-wal','-shm','-journal']) assert(!fs.existsSync(path+suffix),'Supply a closed database')
    const db=new DatabaseSync(path,{readOnly:true})
    try {
        db.exec('PRAGMA query_only=ON; BEGIN')
        const semantic=db.prepare('SELECT path,signature,semantic FROM vector_cache ORDER BY path').all().map(row=>{
            const prefix=metal?'metal-v1/':''
            assert(row.signature.startsWith(prefix+'minilm-v3/'+weights+'/'),'Wrong encoder cache identity')
            const signature=row.signature.slice(prefix.length)
            assert.match(signature,new RegExp('^minilm-v3/'+weights+'/[a-f0-9]{64}$'))
            const vector=Buffer.from(row.semantic)
            assert.equal(vector.length,384*4)
            for(let i=0;i<384;i++) assert(Number.isFinite(vector.readFloatLE(i*4)))
            return {path:row.path,signature,semantic:vector.toString('hex')}
        })
        const session=db.prepare('SELECT day,path,combined FROM session_vectors ORDER BY day,path').all().map(row=>{
            assert.equal(row.day,'2026-01-31')
            const vector=Buffer.from(row.combined)
            assert.equal(vector.length,387*4)
            for(let i=0;i<387;i++) assert(Number.isFinite(vector.readFloatLE(i*4)))
            return {day:row.day,path:row.path,combined:vector.toString('hex')}
        })
        const labels=db.prepare('SELECT day,path,policy,epoch,label FROM cluster_labels ORDER BY day,path').all()
        assert.equal(semantic.length,n,'Missing semantic cache rows')
        assert.equal(session.length,n,'Missing session vectors')
        assert(assigned>0,'Empty label comparison')
        assert.equal(labels.length,assigned,'Missing labels')
        assert.deepEqual(semantic.map(row=>row.path),session.map(row=>row.path))
        return {semantic,session,labels}
    } finally { db.close() }
}

function exact(left,right,name) {
    assert(left.length>0 && right.length>0,'Empty '+name)
    assert.deepEqual(left,right,'CPU/Metal differ: '+name)
    return {rows:left.length,sha256:sha(JSON.stringify(left))}
}

function compareModes(cpu,metal) {
    const left=identity(cpu,'cpu'),right=identity(metal,'metal')
    assert.deepEqual({...left.build,mode:'metal'},right.build,'Different candidate or model identity')
    assert.deepEqual(left.files,right.files,'Different peers or grammars')
    for(const key of ['manifestSha256','identityLogSha256','rawCollectionLogSha256']) {
        assert.equal(left.proof[key],right.proof[key],'Different retrospective evidence anchors')
    }
    const audits=[]
    for(const item of plan(left.build.scope)) {
        const a=join(cpu,item.n+'-'+item.rep),b=join(metal,item.n+'-'+item.rep)
        const checked=[checkPair(a,item,'cpu').report,checkPair(b,item,'metal').report]
        assert.equal(read(join(a,'input.sha256')),read(join(b,'input.sha256')),'Different workload')
        assert.equal(read(join(a,'rf.order')),read(join(b,'rf.order')),'Different source enumeration')
        assert.equal(read(join(a,'rf-init.txt')),read(join(b,'rf-init.txt')),'Different initialization')
        const rows={}
        for(const phase of phases.slice(1)) {
            const sessions=[a,b].map(dir=>parse(read(join(dir,'rf-'+phase+'.txt')),phase,'rf'))
            assert.equal(sessions[0].date,sessions[1].date)
            rows[phase]=exact(sessions[0].rows,sessions[1].rows,phase+' ordered rows')
        }
        assert.equal(read(join(a,'rf-audit.txt')),read(join(b,'rf-audit.txt')),'Different filter outcomes')
        const db=[a,b].map((dir,i)=>database(join(dir,'rf-post-timing.db'),item.n,checked[i].groups.rfAssigned,
            i===1,left.build.weights))
        const stored=Object.fromEntries(['semantic','session','labels'].map(key=>[key,exact(db[0][key],db[1][key],key)]))
        audits.push({...item,input:checked[0].input,rows,...stored,metalRows:checked[1].metalRows,equal:true})
    }
    return {rf:left.build.rf,runner:left.build.runner,weights:left.build.weights,tokenizer:left.build.tokenizer,
        manifestSha256:left.proof.manifestSha256,identityLogSha256:left.proof.identityLogSha256,
        excludedDifference:'Exactly one metal-v1/ prefix on Metal vector_cache.signature; no other stored fields excluded.',
        retrospectiveIdentityLimit:left.proof.limitations,audits,equal:true}
}

if(require.main===module) try {
    const args=process.argv.slice(2)
    assert.equal(args.length,2,'Usage: node compare-modes.cjs CPU_RAW_DIR METAL_RAW_DIR')
    console.log(JSON.stringify(compareModes(...args),null,2))
} catch(error) {
    console.error(error.message)
    process.exitCode=2
}
module.exports={compareModes}
