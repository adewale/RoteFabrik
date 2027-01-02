// Format retained RF-320 samples only. This neither runs timed programs nor
// re-attests behavioural parity; diagnostic GF speedups remain withheld.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs'),{join}=require('node:path')
const {execFileSync}=require('node:child_process'),{createHash}=require('node:crypto')
const {pairs,medians}=require('./table.cjs')
function format(dir=join(__dirname,'missing-2027-01-02')) {
    const read=name=>readFileSync(join(dir,name),'utf8'),json=name=>JSON.parse(read(name))
    const provenance=json('provenance.json'),source=read('candidate.SOURCE').trim()
    const binary='c77ac05ee8cbd115a8ce718e24742dae88ae2d09f602232b016943e00f99ef04'
    assert.equal(source,'8a908569400b88ea0747c338d326f24d19f96cf3')
    assert.equal(provenance.candidate.source,source)
    assert.equal(provenance.candidate.rfSha256,binary)
    assert.equal(createHash('sha256').update(read('candidate.SHA256SUMS')).digest('hex'),provenance.candidate.manifestSha256)
    const version=execFileSync('git',['show',source+':package.blood'],{cwd:__dirname,encoding:'utf8'}).match(/^    version: "([^"]+)"/m)[1]
    assert.equal(version,'0.0.1','Measured candidate is not the published 0.0.2 archive')
    assert.equal(provenance.verdict.gfSpeedupsWithheld,true)
    assert.deepEqual(provenance.collection.modes.map(m=>[m.mode,m.collectStatus,m.checkStatus]),[['release',1,1],['cpu',1,1],['metal',1,1]])
    const runs={}
    for(const mode of ['release','cpu','metal']) {
        const build=json(mode+'/build.json')
        assert.equal(build.mode,mode);assert.equal(build.scope,'missing')
        assert.equal(build.host,'darwin-arm64');assert.equal(build.os,provenance.host.os)
        assert.equal(build.chip,provenance.host.chip);assert.equal(build.runner,provenance.runner)
        assert.equal(build.gf,provenance.reference.source)
        assert.equal(build.weights,provenance.reference.weightsSha256)
        assert.equal(build.tokenizer,provenance.reference.tokenizerSha256)
        assert.equal(build.rf,mode==='release'?'f7049f6b3ed7d98af11f6cb8b00d14aceee2e31dc8275abc6f6e212f115c4b95':binary)
        runs[mode]=pairs(read(mode+'/samples.csv'),read(mode+'/conditions.csv'),'missing')
    }
    const elapsedRows=[],resourceRows=[],firstRows=[]
    for(const notes of [4096,10000]) for(const mode of ['release','cpu','metal']) {
        const group=runs[mode].filter(p=>p.n===notes),values={}
        // table.cjs computes init+cold sums and max RSS within each pair before
        // these three-pair medians. Do not add separately rounded medians.
        for(const phase of ['cold','total','repeat']) values[phase]=medians(group,phase)
        const first=values.cold,label=mode==='release'?'Public 0.0.1':mode==='cpu'?'Candidate CPU':'Candidate Metal'
        firstRows.push('| '+[notes,label,first[1].toFixed(3),values.total[1].toFixed(3),first[3].toFixed(2),first[5].toFixed(1)].join(' | ')+' |')
        if(mode==='release') continue
        const backend=mode==='cpu'?'CPU':'Metal',n=notes.toLocaleString('en-US')
        elapsedRows.push('| '+[n,backend,...['cold','total','repeat'].map(p=>values[p][1].toFixed(3))].join(' | ')+' |')
        for(const [phase,name] of [['cold','First preview'],['total','Index + first preview'],['repeat','Repeat']]) {
            const cells=values[phase]
            resourceRows.push('| '+[n,backend,name,cells[1].toFixed(3),cells[3].toFixed(2),cells[5].toFixed(1)].join(' | ')+' |')
        }
    }
    return {source,version,binary,gfSpeedupsWithheld:true,elapsedRows,resourceRows,firstRows}
}
if(require.main===module) {
    const result=format()
    console.log(['| Notes | Backend | First preview elapsed (s) | Index + first preview elapsed (s) | Repeat elapsed (s) |','| ---: | --- | ---: | ---: | ---: |',...result.elapsedRows,'','| Notes | Backend | Phase | Elapsed (s) | Process CPU (s) | Peak process RSS (MiB) |','| ---: | --- | --- | ---: | ---: | ---: | ---: |',...result.resourceRows].join('\n'))
}
module.exports=format
