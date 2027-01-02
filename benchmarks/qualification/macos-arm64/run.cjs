// Collect on an Apple silicon Mac. Rebuild the report from raw evidence anywhere.
const assert=require('node:assert/strict')
const os=require('node:os')
const fs=require('node:fs')
const {join,resolve,dirname}=require('node:path')
const {execFileSync}=require('node:child_process')
const {read}=require('../../scale/rows.cjs')
const {sha,checkPair}=require('./check.cjs')
const {plan,pairs,medians,phases,names,header,loads}=require('./table.cjs')
const baseline=require('../matrix-0bc1fe3/build.json')
const root=resolve(__dirname,'../../..')
const release=read(join(__dirname,'SHA256SUMS'))
const published=release.match(/^([a-f0-9]{64})  \.\/rf$/m)[1]
const fingerprint=path=>sha(fs.readFileSync(path))
const command=(file,...args)=>execFileSync(file,args,{encoding:'utf8'}).trim()
const json=data=>JSON.stringify(data,null,2)+'\n'

function validate(build) {
    assert(['all','missing'].includes(build.scope))
    assert(['release','cpu','metal'].includes(build.mode))
    assert.equal(build.host,'darwin-arm64')
    assert.match(build.os,/^\d+\.\d+/)
    assert(parseInt(build.os,10)>=15)
    assert.match(build.launcher,/^[a-f0-9]{64}$/)
    assert.match(build.runner,/^[a-f0-9]{40}$/)
    assert.equal(build.gf,baseline.geistfabrik)
    assert.equal(build.weights,baseline.sha256.weights)
    assert.equal(build.tokenizer,baseline.sha256.tokenizer)
    assert.match(build.density,/^[a-f0-9]{64}$/)
    assert.match(build.rf,/^[a-f0-9]{64}$/)
    if(build.mode==='release') {
        assert.equal(build.rf,published,'Expected the published 0.0.1 Mac binary')
        assert(release.includes(build.density+'  ./link_density_analyser\n'),'Expected the published density peer')
    }
    if(build.mode==='metal') assert.notEqual(build.rf,published,'The published Mac binary has no Metal backend')
}

function collect(checkout,binary,output,scope,mode) {
    assert(process.platform==='darwin' && process.arch==='arm64','Run natively on an Apple silicon Mac')
    const base=fs.realpathSync(checkout), rf=fs.realpathSync(binary)
    const gf=join(base,'.venv/bin/gf'), model=join(base,'models/all-MiniLM-L6-v2')
    const git=(...args)=>command('git','-C',base,...args)
    const env={...process.env,RF_MODEL:model,PYTHONPATH:join(base,'src')}
    for(const key of ['RF_METAL','RF_METAL_AUDIT','RF_AVX512']) delete env[key]
    if(mode==='metal') env.RF_METAL=env.RF_METAL_AUDIT='1'
    function identity() {
        assert.equal(git('status','--porcelain','--','src','uv.lock','pyproject.toml','models'),'',
            'Expected clean GeistFabrik sources, models and dependency files')
        execFileSync('uv',['sync','--check','--frozen','--offline','--python','3.12'],{
            cwd:base,env:{...process.env,UV_PROJECT_ENVIRONMENT:join(base,'.venv')}})
        assert(!fs.existsSync(join(base,'src/geistfabrik/model_data/all-MiniLM-L6-v2')),'Unexpected model override')
        for(const id of ['contradictor','hub_explorer','what_if']) {
            assert.equal(fingerprint(join(dirname(rf),'grammars',id+'.yaml')),baseline.sha256[id+'.yaml'])
        }
        return {scope,mode,host:process.platform+'-'+process.arch,os:command('sw_vers','-productVersion'),
            chip:os.cpus()[0].model,node:process.version,gf:git('rev-parse','HEAD'),launcher:fingerprint(gf),
            weights:fingerprint(join(model,'model.safetensors')),tokenizer:fingerprint(join(model,'tokenizer.json')),
            rf:fingerprint(rf),density:fingerprint(join(dirname(rf),'link_density_analyser')),
            runner:command('git','-C',root,'rev-parse','HEAD')}
    }
    const build=identity()
    validate(build)
    fs.mkdirSync(output)
    const out=fs.realpathSync(output)
    fs.writeFileSync(join(out,'build.json'),json(build))
    const log=join(out,'conditions.csv')
    fs.writeFileSync(log,loads+'\n')
    for(const {n,rep,first,device} of plan(scope)) {
        const dir=join(out,n+'-'+rep)
        const load=os.loadavg()[0]
        execFileSync(join(root,'tools/scale-run'),[gf,rf,n,rep,first,'mac-audited'],{
            cwd:root,env:{...env,OUT:dir},stdio:'inherit'})
        const after=os.loadavg()[0]
        assert.deepEqual(identity(),build,'Implementation or model changed')
        const {report}=checkPair(dir,{n,device},mode)
        fs.appendFileSync(log,[n,rep,first,report.backend,load,after,0].join(',')+'\n')
    }
    return out
}

function summary(build,records,audits) {
    const loads=records.flatMap(p=>p.load)
    const lines=['# Mac comparison','',build.chip+', macOS '+build.os+'. GeistFabrik MPS and RoteFabrik '+(build.mode==='release'?'0.0.1 CPU':build.mode)+'.',
        '','Three pairs per size. Median seconds and peak process MiB. Index + first sums elapsed time and takes the larger peak within each pair.',
        'One-minute load averages ranged from '+Math.min(...loads).toFixed(2)+' to '+Math.max(...loads).toFixed(2)+'. GPU memory is excluded.',
        '','| Notes | Phase | GF time | RF time | GF/RF | GF CPU | RF CPU | GF MiB | RF MiB | Live rows matched (pairs) |',
        '| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |']
    let mismatch=false
    for(const [n,group] of Map.groupBy(records,p=>p.n)) {
        const proofs=audits.filter(a=>a.n===n)
        assert.deepEqual(proofs.map(p=>p.rep),[1,2,3])
        const same=proofs.every(a=>a.groups.equal && Object.values(a.rows).every(r=>r.equal))
        if(!same) mismatch=true
        for(const phase of ['init','cold','total','repeat','raw','full','graph']) {
            const [g,r,gc,rc,gm,rm]=medians(group,phase)
            const name=phase==='total'?'Index + first':names[phases.indexOf(phase)]
            const matches=phase==='init'?'—':proofs.filter(a=>a.rows[phase==='total'?'cold':phase].equal).length+'/3'
            lines.push('| '+[n,name,g.toFixed(3),r.toFixed(3),same?(g/r).toFixed(2)+'×':'—',
                gc.toFixed(2),rc.toFixed(2),gm.toFixed(1),rm.toFixed(1),matches].join(' | ')+' |')
        }
    }
    if(mismatch) lines.push('','Live rows or cluster groups differ. Timings for affected sizes are diagnostic only. Inspect audit.json for differences such as cluster_mirror.')
    return {markdown:lines.join('\n')+'\n',mismatch}
}

function report(dir,check) {
    const build=JSON.parse(read(join(dir,'build.json')))
    validate(build)
    const audits=[]
    let samples=header+',gf_device\n'
    for(const item of plan(build.scope)) {
        const {report,lines}=checkPair(join(dir,item.n+'-'+item.rep),item,build.mode)
        audits.push({...item,...report})
        samples+=lines
    }
    const conditions=read(join(dir,'conditions.csv'))
    const records=pairs(samples,conditions,build.scope)
    const {markdown,mismatch}=summary(build,records,audits)
    const audit=json({build,samples:sha(samples),conditions:sha(conditions),audits})
    for(const [name,data] of Object.entries({'samples.csv':samples,'audit.json':audit,'summary.md':markdown})) {
        if(check) assert(read(join(dir,name))===data,'Changed '+name)
        else fs.writeFileSync(join(dir,name),data,{flag:'wx'})
    }
    process.stdout.write(markdown)
    if(mismatch) process.exitCode=1
}

if(require.main===module) try {
    const args=process.argv.slice(2)
    if(args[0]==='--check' && args.length===2) report(args[1],true)
    else {
        assert(args.length===5,'Usage: node run.cjs GF_CHECKOUT RF NEW_DIR missing|all release|cpu|metal')
        report(collect(...args),false)
    }
} catch(error) {
    console.error(error.message)
    process.exitCode=2
}
module.exports={summary,validate}
