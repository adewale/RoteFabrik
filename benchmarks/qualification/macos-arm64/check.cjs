// Check the Mac transcripts against both the pinned GF output and live Mac GF.
// Keep those verdicts separate. GF's cluster assignments can vary by platform.
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {read,parse}=require('../../scale/rows.cjs')
const {ids,explanation,checkProgress,checkSummary,survivors,validateRegistry}=require('../../scale/registry.cjs')
const {compareDbPaths}=require('../../scale/compare-index.cjs')
const {phases,header}=require('./table.cjs')
const matrix=require('../matrix-0bc1fe3/evidence.json')
const sha=x=>createHash('sha256').update(x).digest('hex')

function device(err,n) {
    checkProgress(err.replace(/^INFO (?:geistfabrik|sentence_transformers|transformers)(?:\.[\w.]+)?: .+$/gm,''))
    const devices=Array.from(err.matchAll(/^INFO geistfabrik\.embeddings: Using device: (.+)$/gm),m=>m[1])
    assert(devices.length && devices.every(x=>x===devices[0]),'Missing or mixed GF device')
    assert(err.includes('Embedding cache: 0/'+n+' cached (0.0% hit rate), '+n+' computed'),'Not a fresh GF encoding')
    return devices[0]
}

// A Mac may return different clusters. Its own explanation, per-phase summaries,
// row counts and filtering history must still agree before comparing engines.
function checkLive(sessions,counts,stages,reference) {
    const {audit,raw,full,cold,repeat,graph}=sessions
    const produced=counts.filter(x=>x>0).length
    const registry=validateRegistry({ids,counts,stages,executed:ids.length,produced,empty:ids.length-produced,
        raw:raw.rows.length,filtered:full.rows.length,selected:cold.rows.length,graph:graph.rows.length,equal:true})
    for(const [phase,session] of Object.entries(sessions)) {
        checkSummary(session.audit,phase==='graph'?[graph.rows.length]:counts)
        if(phase!=='raw' && phase!=='graph') assert.equal(session.audit.filtered,full.rows.length,
            'Inconsistent filtered count in '+phase)
    }
    assert.deepEqual(raw.rows.map(row=>row.split('\n')[0].slice(3)),ids.flatMap((id,i)=>Array(counts[i]).fill(id)))
    assert.deepEqual(full.rows,audit.rows,'Diagnostic repeat changed filtered results')
    assert.deepEqual(cold.rows,repeat.rows,'GF repeat changed')
    survivors(raw.rows,full.rows,false)
    survivors(full.rows,cold.rows,true)
    if(reference) assert.deepEqual(registry.stages,reference.stages,'Live GF filter stages disagree with matching recorded outputs')
}

// Only the timed GF cold run uses --verbose to log the device.
function cold(text,n) {
    const prefix=['Loaded configuration from _geistfabrik/config.yaml','Synced 0 notes',
        'Loaded 0 metadata inference modules','Loaded 16 vault functions','Computing embeddings for '+n+' notes...']
    assert.deepEqual(text.split('\n').slice(1,6),prefix)
    return text.replace(prefix.join('\n'),'Synced 0 notes')
}

function trace(err,expected,metalRows) {
    let total=0
    const rest=err.replace(/^RF_METAL completed rows=([1-9]\d*)\n/gm,(_,n)=>{total+=Number(n);return ''})
    assert.equal(total,metalRows,'Metal did not process the expected number of notes')
    assert.equal(rest,expected,'Incomplete or incorrect RF generator outcomes')
    return total
}

function checkPair(dir,{n,device:gfDevice},mode) {
    const get=f=>read(join(dir,f))
    const ref=matrix.find(r=>r.notes===n && r.rep===1)
    assert.equal(sha(get('input.sha256')),ref.input)
    const order=get('gf.order')
    const files=order.trimEnd().split('\n')
    assert.equal(files.length,n)
    const paths=files.map(file=>file.split('\t')[0]).sort()
    const inputs=get('input.sha256').trimEnd().split('\n')
    assert.deepEqual(paths,inputs.map(line=>line.slice(68)).sort())
    for(const file of files) assert(file.endsWith('\t1769860800.0000000000'))
    for(const engine of ['gf','rf']) {
        for(const line of inputs) {
            const [,digest,name]=line.match(/^([a-f0-9]{64})  \.\/(.+\.md)$/)
            assert.equal(sha(readFileSync(join(dir,engine,name))),digest,'Changed '+name)
        }
        for(const suffix of ['.order','.after',...phases.concat('audit').map(p=>'-'+p+'.order')]) {
            assert(get(engine+suffix)===order,'Changed note list or timestamps')
        }
    }
    assert.equal(get('rf-ids.txt'),ids.join('\n')+'\n')
    assert.equal(get('rf-init.err'),'')
    assert(get('rf-init.txt').startsWith(n+' files, '+n+' notes, '+n+' eligible\n'+n+' changed, 0 removed, 0 unchanged\n'))
    assert(get('gf-init.txt').split('\n').includes('Synced '+n+' notes to database'))
    for(const phase of [...phases,'audit']) if(phase!=='cold') checkProgress(get('gf-'+phase+'.err'))
    const backend=device(get('gf-cold.err'),n)
    assert.equal(backend,gfDevice,'GF used a different device')
    const {registry}=ref
    const all=ids.map((id,i)=>'RF_GEIST '+id+' '+registry.counts[i]+'\n').join('')
    const graph='RF_GEIST link_density_analyser '+registry.graph+'\n'
    trace(get('rf-audit.err'),all,0)
    assert.deepEqual(JSON.parse(get('rf-audit.txt')),{raw:registry.raw,
        ...Object.fromEntries(registry.stages.map(s=>[s.name,s.output])),selected:registry.filtered})
    const explained=parse(get('gf-audit.txt'),'audit','gf')
    const {counts,stages}=explanation(explained.audit)
    assert.equal(explained.date,'2026-01-31')
    const sessions={audit:explained}
    const report={input:ref.input,backend,metalRows:0,stages,rows:{}}
    for(const phase of phases.slice(1)) {
        const rf=parse(get('rf-'+phase+'.txt'),phase,'rf')
        const text=get('gf-'+phase+'.txt')
        const gf=parse(phase==='cold'?cold(text,n):text,phase,'gf')
        sessions[phase]=gf
        assert.equal(gf.date,'2026-01-31')
        assert.equal(rf.date,gf.date)
        report.metalRows+=trace(get('rf-'+phase+'.err'),phase==='graph'?graph:all,
            phase==='cold' && mode==='metal'?n:0)
        const digest=rows=>sha(JSON.stringify(rows))
        const expected=ref.phases[phase].rows.gfDigest
        assert.equal(digest(rf.rows),expected,'RF differs from recorded x86 GF on '+n+' '+phase)
        const live=digest(gf.rows)
        const differing=live===expected?[]:ids.filter(id=>{
            const rows=r=>r.rows.filter(row=>row.startsWith('## '+id+'\n'))
            return digest(rows(gf))!==digest(rows(rf))
        })
        report.rows[phase]={expected,live,equal:live===expected,differing}
    }
    checkLive(sessions,counts,stages,Object.values(report.rows).every(p=>p.equal)?registry:null)
    const db=compareDbPaths(join(dir,'gf-post-timing.db'),join(dir,'rf-post-timing.db'),'2026-01-31')
    assert(db.index.equal && db.index.gf.notes===n,'Index differs')
    assert(db.vectors.equal && db.vectors.semantic===n,'Vectors differ beyond tolerance')
    report.groups=db.groups
    report.maxAbsError=db.vectors.maxAbsError
    const [head,...lines]=get('run.csv').trimEnd().split('\n')
    assert.equal(head,header)
    assert.equal(lines.length,12)
    for(const line of lines) {
        const [,,,,engine,phase,ms,rss,user,sys]=line.split(',')
        assert(['gf','rf'].includes(engine) && phases.includes(phase))
        const key=engine+'-'+phase
        assert.equal(get(key+'.ms'),ms)
        assert.equal(get(key+'.info').trimEnd(),[rss,user,sys].join(','))
    }
    return {report,lines:lines.map(line=>line+','+backend+'\n').join('')}
}
module.exports={checkPair,checkLive,device,cold,trace,sha}
