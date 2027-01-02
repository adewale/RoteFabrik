// Keep the published 144 samples as an independent control for aggregation.
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const table = require('./table.cjs')
const read = name=>readFileSync(join(__dirname,name),'utf8')
const samples = read('samples.csv'), conditions = read('conditions.csv')
assert(read('README.md').includes(table()))
// Keep the earlier archive receipt distinct from the asset published at v0.0.1.
const {sha}=require('./check.cjs')
const {execFileSync}=require('node:child_process')
const publishedSource='377d849a5526834d5f937c8e880539b748486fff'
// Captured from the v0.0.1 release checksum asset, not derived from these receipts.
const publishedDigest='a4ccababda922672d33d379b38c0f6bc9325e679d134dba5c6d662193cc01c60'
let packagedReadme
try {
    packagedReadme=execFileSync('git',['-C',join(__dirname,'../../..'),'show',publishedSource+':docs/distribution-macos.md'],
        {stdio:['ignore','pipe','ignore']})
} catch { throw new Error('The published macOS receipts need commit '+publishedSource+'. Use a full clone with its history.') }
function checkReceipts(receipt) {
    const historicalArchive=receipt('RoteFabrik-0.0.1-macos-arm64.tar.gz.sha256').split(' ')[0]
    const publishedArchive=receipt('published-0.0.1-macos-arm64.tar.gz.sha256').split(' ')[0]
    assert.equal(receipt('published-0.0.1-macos-arm64.tar.gz.sha256'),
        publishedDigest+'  RoteFabrik-0.0.1-macos-arm64.tar.gz\n','Published archive differs from recorded release checksum')
    assert.notEqual(historicalArchive,publishedArchive)
    for(const digest of [historicalArchive,publishedArchive]) {
        assert.match(digest,/^[a-f0-9]{64}$/)
        assert(receipt('README.md').includes('`'+digest+'`'),'Missing named archive identity')
    }
    assert(receipt('BUILD.txt').includes('source 4a9c3f72d4a28b63ba8246ecf092f646590c4019\n'))
    assert(receipt('published-0.0.1.BUILD.txt').includes('source '+publishedSource+'\n'))
    const manifest=name=>new Map(receipt(name).trimEnd().split('\n').map(line=>line.split('  ').reverse()))
    const historicalFiles=manifest('SHA256SUMS'), publishedFiles=manifest('published-0.0.1.SHA256SUMS')
    assert.deepEqual([...publishedFiles.keys()],[...historicalFiles.keys()])
    assert.deepEqual([...publishedFiles].filter(([file,digest])=>historicalFiles.get(file)!==digest).map(([file])=>file),
        ['./BUILD.txt','./README.md'])
    assert.equal(sha(receipt('published-0.0.1.BUILD.txt')),publishedFiles.get('./BUILD.txt'))
    assert.equal(publishedFiles.get('./README.md'),sha(packagedReadme),'Published README differs from pinned source')
}
checkReceipts(read)
const zeros='0'.repeat(64)
const archive=read('published-0.0.1-macos-arm64.tar.gz.sha256').split(' ')[0]
for(const changes of [
    {'published-0.0.1.SHA256SUMS':read('published-0.0.1.SHA256SUMS').replace(/^[a-f0-9]{64}(?=  \.\/README\.md$)/m,zeros)},
    {'published-0.0.1-macos-arm64.tar.gz.sha256':read('published-0.0.1-macos-arm64.tar.gz.sha256').replace(archive,zeros),
        'README.md':read('README.md').replace(archive,zeros)},
    {'published-0.0.1.BUILD.txt':read('published-0.0.1.BUILD.txt').replace('377d849a5526834d5f937c8e880539b748486fff','0'.repeat(40))}
]) {
    for(const [name,text] of Object.entries(changes)) assert.notEqual(text,read(name),'Mutation did not change '+name)
    assert.throws(()=>checkReceipts(name=>changes[name]??read(name)))
    checkReceipts(read)
}
console.log('Published Mac receipt mutations rejected; restored controls passed.')
assert.throws(()=>table(samples.replace('128,128,2,rf,rf,cold','128,128,1,gf,rf,cold'),conditions),
    /pair|expected|order/i, 'Duplicate repetition passed as an independent measurement')
const {trace,device,checkLive}=require('./check.cjs')
const {ids,checkProgress}=require('../../scale/registry.cjs')
const {summary,validate}=require('./run.cjs')
const {plan,pairs,medians}=table
assert.deepEqual(plan('missing').map(p=>p.n),[4096,4096,4096,10000,10000,10000])
assert.deepEqual(plan('all').filter(p=>p.rep===2).map(p=>p.n),[128,1024,4096,5001,10000])
assert.deepEqual(plan('all').filter(p=>p.n===10000).map(p=>p.first),['gf','rf','gf'])
assert.throws(()=>pairs(samples,conditions,'all'))
assert.throws(()=>table(samples,conditions.replace('128,2,rf,mps','128,1,gf,mps')))
assert.throws(()=>table(samples,conditions.replace('16.77,17.00,0','16.77,17.00,1')))
for(const bad of [
    samples.replace('2881.974','NaN'),
    samples.replace('2881.974','-5'),
    samples.replace('0,mps','1,mps'),
    samples.replace('0,mps','0,cpu'),
    samples.replace('128,128,1,gf,gf,raw','128,128,1,gf,gf,full'),
    samples.split('\n').slice(0,-2).join('\n')+'\n',
    samples+samples.split('\n')[1]+'\n'
]) assert.throws(()=>table(bad,conditions))

const old=pairs(samples,conditions,'legacy')
const group=old.filter(p=>p.device==='mps' && p.n===5001)
const [g,r]=medians(group,'total')
assert.equal(g.toFixed(3),'35.508')
assert.equal(r.toFixed(3),'29.921')
assert.notEqual(g,medians(group,'init')[0]+medians(group,'cold')[0])

// A single divergent output must withhold every speed ratio for this size.
const evidence=group.map(({n,rep})=>({n,rep,groups:{equal:true},
    rows:Object.fromEntries(table.phases.slice(1).map(k=>[k,{equal:true}]))}))
const host={chip:'test',os:'test',mode:'release'}
assert.match(summary(host,group,evidence).markdown,/Index \+ first \| 35.508 \| 29.921 \| 1.19×/)
evidence[2].rows.raw.equal=false
const {markdown,mismatch}=summary(host,group,evidence)
assert(mismatch && markdown.includes('2/3') && !markdown.includes('×'))
evidence[2].rows.raw.equal=true
evidence[1].groups.equal=false
assert(summary(host,group,evidence).mismatch)
assert.throws(()=>summary(host,group,evidence.slice(0,2)))

const baseline=require('../matrix-0bc1fe3/build.json')
const build={host:'darwin-arm64',os:'15.0',gf:baseline.geistfabrik,weights:baseline.sha256.weights,
    tokenizer:baseline.sha256.tokenizer,launcher:baseline.sha256.launcher,runner:baseline.geistfabrik,
    density:'7c7151578f9dc219ff957d11e597550bdb87d7321baf2ef7b7543f50c9a2503c',
    rf:'f7049f6b3ed7d98af11f6cb8b00d14aceee2e31dc8275abc6f6e212f115c4b95',mode:'release',scope:'missing'}
validate(build)
for(const change of [{host:'linux-x64'},{mode:'metal'},{rf:baseline.sha256.cli},{gf:'main'},{weights:'wrong'}])
    assert.throws(()=>validate({...build,...change}))

const cold='INFO geistfabrik.embeddings: Using device: mps\nINFO geistfabrik.embeddings: Embedding cache: 0/4096 cached (0.0% hit rate), 4096 computed\n'
assert.equal(device(cold,4096),'mps')
assert.throws(()=>device(cold,10000))
assert.throws(()=>device(cold+cold.replace('mps','cpu'),4096))
for(const message of ['WARNING: fallback','ERROR: skipped a geist']) {
    assert.throws(()=>checkProgress(message+'\n'))
    assert.throws(()=>device(cold+message+'\n',4096))
}

// An internally consistent difference can be reported. A contradictory trace
// must fail even when every text row matches the recorded result.
const registry=require('../matrix-0bc1fe3/evidence.json')[0].registry
const {counts,stages}=registry
const rows=ids.flatMap((id,i)=>Array.from({length:counts[i]},(_,j)=>'## '+id+'\nrow '+j))
const session=n=>({rows:rows.slice(0,n),audit:{generated:38,filtered:26,code:15,tracery:2}})
const live={raw:session(38),full:session(26),audit:session(26),cold:session(5),repeat:session(5),
    graph:{rows:rows.slice(0,3),audit:{generated:3,code:1,tracery:0}}}
checkLive(live,counts,stages,registry)
const incorrect=structuredClone(stages)
Object.assign(incorrect[0],{output:0,rejected:38})
assert.throws(()=>checkLive(live,counts,incorrect,null))
const different=structuredClone(stages)
Object.assign(different[2],{output:37,rejected:1})
Object.assign(different[3],{input:37,rejected:11})
checkLive(live,counts,different,null)
assert.throws(()=>checkLive(live,counts,different,registry),/filter stages/)
for(const [phase,key,value] of [['repeat','generated',99],['cold','filtered',24],['full','code',16],
    ['audit','tracery',1],['graph','generated',4]]) {
    const changed=structuredClone(live)
    changed[phase].audit[key]=value
    assert.throws(()=>checkLive(changed,counts,stages,registry))
}
const audit='RF_GEIST example 1\n', gpu='RF_METAL completed rows=4096\n'
assert.equal(trace(gpu+audit,audit,4096),4096)
assert.equal(trace(audit,audit,0),0)
for(const output of [gpu,gpu+gpu+audit,audit,gpu+audit+'warning\n',gpu.replace('4096','4095')+audit])
    assert.throws(()=>trace(output,audit,4096))
assert.throws(()=>trace(gpu+audit,audit,0))
console.log('Mac pair validation, per-pair totals, device evidence and mismatch controls passed.')
