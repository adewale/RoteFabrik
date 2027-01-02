// Validate entire timed pairs, including the original release's Mac measurements.
// The original conditions and samples list their pairs in different orders.
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const read = name=>readFileSync(join(__dirname,name),'utf8')
const header = 'sample,notes,rep,first,engine,phase,elapsed_ms,maxrss_kib,user_s,sys_s,status'
const loads = 'notes,rep,first,gf_device,load_1m_before,load_1m_after,exit'
const phases = ['init','cold','repeat','raw','full','graph']
const names = ['Initialize','First','Repeat','Unfiltered','Filtered','Graph']
const sizes = {legacy:[128,1024,5001],missing:[4096,10000],all:[128,1024,4096,5001,10000]}
function plan(scope) {
    const groups = sizes[scope].map(n=>[n,'mps'])
    if(scope==='legacy') groups.push([5001,'cpu'])
    return groups.flatMap(([n,device])=>['gf','rf','gf'].map((first,i)=>({n,device,rep:i+1,first})))
}

function csv(text,schema) {
    assert(text.endsWith('\n'))
    const [head,...lines] = text.slice(0,-1).split('\n')
    assert.equal(head,schema)
    return lines.map(line=>line.split(','))
}

function number(s) {
    assert.match(s,/^\d+(?:\.\d+)?$/)
    assert(Number.isFinite(+s))
    return +s
}

function pairs(samples,conditions,scope) {
    const rows=csv(samples,header+',gf_device'), log=csv(conditions,loads)
    const result=plan(scope).map(({n,device,rep,first})=>{
        const key=[String(n),String(rep),first,device]
        const index=log.findIndex(r=>r.slice(0,4).join()===key.join())
        assert(index>=0,'Missing conditions for '+key)
        const [entry]=log.splice(index,1)
        assert.equal(entry.length,7)
        assert.equal(entry[6],'0')
        const pair={n,device,rep,first,load:entry.slice(4,6).map(number)}
        for (const engine of [first,first==='gf'?'rf':'gf']) {
            const run=pair[engine]={}
            for (const phase of phases) {
                const row=rows.shift()
                assert(row,'Missing timed phase')
                assert.deepEqual(row.slice(0,6),[key[0],...key.slice(0,3),engine,phase],'Unexpected pair or phase order')
                assert.deepEqual(row.slice(10),['0',device])
                const [ms,rss,user,sys]=row.slice(6,10).map(number)
                assert(ms>0 && rss>0 && Number.isSafeInteger(rss))
                run[phase]=[ms/1000,user+sys,rss/1024]
            }
            // Summing two medians can accidentally splice different repetitions.
            run.total=run.init.map((x,i)=>i===2?Math.max(x,run.cold[i]):x+run.cold[i])
        }
        return pair
    })
    assert.equal(rows.length+log.length,0,'Unexpected extra samples or conditions')
    return result
}

function medians(group,phase) {
    assert.equal(group.length,3)
    return [0,1,2].flatMap(i=>['gf','rf'].map(engine=>
        group.map(pair=>pair[engine][phase][i]).sort((a,b)=>a-b)[1]))
}

// Retain the existing table format for the legacy archive's README.
function table(samples=read('samples.csv'),conditions=read('conditions.csv')) {
    const legacy=pairs(samples,conditions,'legacy')
    const line=(notes,phase,device)=>{
        const cells=medians(legacy.filter(p=>p.n===notes && p.device===device),phase)
            .map((x,i)=>x.toFixed(i<2?2:i<4?1:0))
        const name=names[phases.indexOf(phase)]+(device==='cpu'?', GF without GPU':'')
        return '| '+[notes.toLocaleString('en-US'),name,...cells].join(' | ')+' |\n'
    }
    return sizes.legacy.flatMap(n=>phases.map(p=>line(n,p,'mps'))).join('')+line(5001,'cold','cpu')
}
if(require.main===module) process.stdout.write(table())
module.exports=Object.assign(table,{plan,pairs,medians,phases,names,header,loads})
