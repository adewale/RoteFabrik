// Replay a retained tools/check-feature-pair capture. Never sort observed
// results or split multiline prompts at blank lines inside a suggestion.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {join} = require('node:path')
const read = path => new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(fs.readFileSync(path))
const root = process.argv[2]
assert(root && process.argv.length===3,'usage: node tools/feature-pair.cjs OUTPUT_DIRECTORY')
const get = (engine,name) => read(join(root,engine,name))
const gf = key => get('gf',key+'.out')
const rf = key => get('rf',key+'.out')
const ids = read(join(__dirname,'../tests/fixtures/invocations/ids')).trimEnd().split('\n')
const density = 'link_density_analyser'
const orders = [density+',contradictor','contradictor,'+density,'what_if,contradictor',
    'contradictor,what_if','what_if,contradictor,what_if']
const cases = ['init','test','all','validate','strict','missing','quiet','count','before','raw','diff',
    'stats','latest','stale','recent','survivors',...orders.flatMap(k=>[k+'-init',k]),'filtered-init','full','explain']
for(const engine of ['gf','rf']) {
    assert.equal(get(engine,'status'),cases.map(k=>k+(k==='missing'?' 1\n':' 0\n')).join(''))
    for(const k of cases) {
        const err = get(engine,k+'.err')
        if(k==='missing') assert.match(err,/nonexistent/)
        else if(engine==='gf') {
            for(const line of err.split(/[\r\n]/).filter(Boolean)) assert.match(line,/^Loading weights:\s+\d+%[|]/)
        } else if(k==='raw') assert.match(err,/^Saved .+2024-01-31\.md\n$/)
        else assert.equal(err,'',k+' diagnostic')
    }
}
assert.match(gf('init'),/^Synced 9 notes to database$/m)
assert.match(rf('init'),/^9 files, 9 notes, 9 eligible$/m)

function verifyAll(actual) {
    const all = gf('all')
    const geists = [...all.matchAll(/^Testing (\w+)\.\.\. v \((\d+) suggestions, [\d.]+s\)$/gm)]
        .map(([,id,n])=>({id,passed:true,count:Number(n)}))
    assert.equal([...all.matchAll(/^Testing \w+\.\.\./gm)].length,45)
    assert.match(all,/^Total: 45 geists\nSuccess: 45 \(100%\)\nErrors: 0$/m)
    assert.deepEqual(geists.map(g=>g.id),[...ids].sort())
    assert.deepEqual(actual,{total:45,success:45,errors:0,geists})
}
const all = JSON.parse(rf('all'))
verifyAll(all)
// Swap two successful zero-output IDs. A totals-only checker would still pass.
const swapped = structuredClone(all)
swapped.geists.splice(0,2,swapped.geists[1],swapped.geists[0])
assert.throws(()=>verifyAll(swapped),assert.AssertionError)

for(const [k,wanted] of [['validate',ids],['strict',['what_if']],['missing',[]]]) {
    const expected = wanted.map(id=>({id,type:ids.indexOf(id)<42?'code':'tracery',passed:true}))
    for(const output of [gf(k),rf(k)]) {
        const {total,passed,failed,geists} = JSON.parse(output)
        assert.deepEqual([total,passed,failed],[wanted.length,wanted.length,0],k)
        assert.deepEqual(geists.map(({id,type,passed})=>({id,type,passed})),expected,k)
    }
}

const day = '2024-01-31'
const line = '='.repeat(80)
const lengths = {}
const classifications = {}
function preview(k,date,n,executed,mode='json') {
    const text = gf(k)
    const header = line+'\nGeistFabrik Session - '+date+'\n'+line+'\n\n'
    const footer = '\n\n'+line+'\nTotal: '+n+' suggestions\n'+line+'\n\n'
    const parts = text.split(header)
    assert.equal(parts.length,2,k+' reference banner')
    const [intro,body] = parts
    assert(body.endsWith(footer),k+' total')
    if(k==='quiet') assert.equal(intro.trim(),'')
    else {
        assert(intro.includes('Executing '+executed+(executed===1?' geist...':' geists...')))
        assert(intro.includes('Selected '+n+' final suggestions'))
        assert(!/[1-9]\d* (failed|skipped|unknown)/.test(intro))
    }
    const rows = body.slice(0,-footer.length).split(/\n\n(?=## )/).map(block=>{
        const match = block.match(/^## (\w+)\n([\s\S]+)\n_Notes: (\[\[.+\]\])_$/)
        assert(match && ids.includes(match[1]),k+' malformed row')
        return {geist_id:match[1],text:match[2],notes:match[3].slice(2,-2).split(']], [[')}
    })
    assert.equal(rows.length,n,k)
    if(mode==='json') assert.deepEqual(JSON.parse(rf(k)),rows,k)
    else {
        const marker = 'Diff Mode: Comparing to recent sessions...\n\n'
        const diff = intro.includes(marker) ? intro.slice(intro.indexOf(marker)) : ''
        const labels = [...diff.matchAll(/^  (Similar to recent|Somewhat similar|New): /gm)].map(m=>m[1])
        assert.equal(labels.length,mode==='diff'?n:0,k+' diff classification count')
        if(mode==='diff') {
            const excerpts = rows.map((r,i)=>'  '+labels[i]+': '+[...r.text].slice(0,60).join('')+'...\n')
            assert.equal(diff,marker+excerpts.join('')+'\n')
            classifications[date]=Object.fromEntries(['Similar to recent','Somewhat similar','New']
                .map(label=>[label,labels.filter(value=>value===label).length]))
        }
        const banner = '# RoteFabrik preview — '+date+'\n\n'
        assert.equal(rf(k),diff+banner+body.slice(0,-footer.length)+'\n',k+' labels and rows')
    }
    lengths[k]=n
    return rows
}
const single = JSON.parse(rf('test'))
const quiet = preview('quiet',day,3,1,'text')
assert.deepEqual(single,quiet)
assert.deepEqual(single,JSON.parse(read(join(__dirname,'../tests/fixtures/density/expected.json'))))
assert.match(gf('test'),/^Executing geist: link_density_analyser$/m)
const numbered = single.map((r,i)=>(i+1)+'. '+r.text+'\n   Notes: '+r.notes.map(x=>'[['+x+']]').join(', '))
assert(gf('test').includes('Generated 3 suggestion(s):\n\n'+numbered.join('\n\n')+'\n\nStatus: Success\n'))
lengths.test=single.length
preview('count',day,2,45)
const written = preview('raw',day,21,45)
const modes = {}
for(const engine of ['gf','rf']) {
    const journal = get(engine,'written.md')
    const blocks = written.map((r,i)=>'## '+r.geist_id+' ^g20240131-'+String(i+1).padStart(3,'0')+'\n'+r.text)
    const name = engine==='gf'?'GeistFabrik':'RoteFabrik'
    const heading = '# '+name+' Session – January 31, 2024\n\n_Mode: '+(engine==='gf'?'full':'raw')+'_\n\n'
    assert.equal(journal,heading+blocks.join('\n\n')+'\n\n---\n\n_Generated by '+name+'_')
    modes[engine]=journal.match(/^_Mode: (\w+)_$/m)[1]
}
assert.deepEqual(modes,{gf:'full',rf:'raw'})
preview('diff','2024-02-01',21,45,'diff')
preview('latest','2024-03-31',3,1,'diff')
preview('stale','2024-04-01',3,1,'text')
const ordered = orders.map(k=>{
    const rows = preview(k,day,4,k.split(',').length)
    const id = k.includes(density)?density:'what_if'
    assert.deepEqual(rows.map(r=>r.geist_id),[id,id,id,'contradictor'])
    return rows
})
for(const i of [0,2]) assert.notDeepEqual(ordered[i],ordered[i+1],'request order must affect random draws')
assert.notDeepEqual(ordered[2],ordered[4],'a repeated grammar must consume additional draws')

const full = preview('full',day,21,45)
// Fresh --full leaves all 21 candidates intact. A replay after the write
// exercises actual novelty rejections and catches a bypassed filter.
function explain(k,seed,raw) {
    const text = gf(k)
    assert(text.includes('Generated '+raw+' raw suggestions'))
    assert(!/[1-9]\d* (failed|skipped|unknown)/.test(text))
    const stages = [...text.matchAll(/^    - (\w+): (\d+) -> (\d+) \((\d+) rejected\)$/gm)]
    assert.deepEqual(stages.map(m=>m[1]),['boundary','quality','novelty','diversity'])
    const counts = {raw}
    let remaining = raw
    for(const [,stage,input,output,rejected] of stages) {
        assert.equal(+input,remaining)
        assert.equal(+input-Number(rejected),+output)
        remaining=counts[stage]=Number(output)
    }
    counts.selected=remaining
    assert(text.includes('Selection (all, seed='+seed+'): '+remaining+' selected, 0 unselected'))
    assert.deepEqual(JSON.parse(rf(k)),counts,k+' stage counts')
    return counts
}
const counts = {fresh:explain('explain',20240131,written.length),afterWrite:explain('recent',20240201,lengths.diff)}
assert.equal(counts.fresh.selected,full.length)
assert(counts.afterWrite.novelty < counts.afterWrite.quality)
assert.equal(counts.afterWrite.selected,10)
const survivors = preview('survivors','2024-02-01',counts.afterWrite.selected,45)
assert(gf('recent').endsWith(gf('survivors').slice(gf('survivors').indexOf(line+'\nGeistFabrik Session'))))
assert.equal(survivors.length,10)
assert(gf('explain').endsWith(gf('full').slice(gf('full').indexOf(line+'\nGeistFabrik Session'))))

// The post-write index includes the new journal. Compare the totals again
// after the next preview, as well as session state from the saved day.
const stats = {}
for(const k of ['before','stats']) {
    const g=JSON.parse(gf(k)), r=JSON.parse(rf(k))
    assert.deepEqual(r.sessions,g.sessions,k+' sessions')
    assert.deepEqual(r.graph,g.graph,k+' graph')
    for(const key of ['code_total','code_enabled','code_disabled','tracery_total','tracery_enabled',
        'tracery_disabled','total_enabled','disabled_geists']) {
        assert.deepEqual(r.geists[key],g.geists[key],k+' '+key)
    }
    assert.deepEqual([r.notes,r.links],[g.notes.total,g.links.total])
    assert.deepEqual([r.regular_notes,r.virtual_notes,r.tags,r.unique_tags],
        [g.notes.regular,g.notes.virtual,g.tags.total_instances,g.tags.unique])
    assert.equal(r.notes,k==='before'?9:10)
    stats[k]={notes:r.notes,links:r.links,graph:r.graph,sessions:r.sessions.total,
        saved:r.sessions.total_suggestions,enabled:r.geists.total_enabled}
    if(k==='stats') {
        assert.equal(r.sessions.total_suggestions,written.length)
        assert.equal(r.sessions.suggestion_sessions,1)
    }
}
console.log(JSON.stringify({commandPairs:cases.length,testAll:all.total,validated:ids.length,
    testAllSuggestions:all.geists.reduce((n,g)=>n+g.count,0),negativeOrderControl:true,
    orderedPositions:Object.values(lengths).reduce((a,b)=>a+b),rows:lengths,
    classifications,counts,journalBlocks:written.length,journalMode:modes,index:stats},null,2))
