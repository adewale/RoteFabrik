// Verify published registry measurements without opening private databases.
// Use tools/scale-compare for a fresh comparison of the retained inputs.
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')

const inventories = [
  {notes:4096,first:'gf',bytes:845516,groups:99,input:'a94093619b42af96a1f82e6cb6e25077447ed136a7ba91c3e0ef8df789334d95'},
  {notes:5001,first:'rf',bytes:1032840,groups:98,input:'39cf7536c4f6e2d0e7714d1ca8c659fb05b8559fd729a9b6fc56e4ca2ed095ab'},
  {notes:10000,first:'gf',bytes:2066823,groups:290,assigned:7599,input:'fd6dc1b31c60b5eef3e1aff4a546d57ff21d19a75c9b4bc35111615a0c63cc7e'}
]
// Fresh, audited cohorts on the same two executables. Expected sizes and
// populations come from the earlier independent reference captures.
const matrixProfiles=[
  {notes:128,first:'gf',bytes:25588,groups:11,assigned:103,raw:38,full:26,
    input:'f31fb6a9a5c034dcdb5b764a9022608c65503ae071b2ca585cad6bf2ff6491ca'},
  {notes:1024,first:'rf',bytes:210262,groups:27,assigned:832,raw:46,full:29,
    input:'6fb497fcf3e71aa0902ef29974bb72763e8147f32897e16f60513099b86addd0'},
  {...inventories[0],assigned:3190,raw:50,full:33},
  {...inventories[1],assigned:4072,raw:50,full:32},
  {...inventories[2],raw:50,full:32},
]
// Count the ## headings in independent GF raw transcripts, in
// tests/fixtures/invocations/ids order. Balanced omissions can preserve the total.
const counts10k=[
  0,0,3,2,0,1,2,0,0,1,3,0,0,1,0,
  3,0,3,0,3,0,2,3,1,0,3,0,1,0,0,
  0,3,1,0,2,3,1,0,1,0,0,3,1,0,3
]
const referenceCounts={
  128:[
    0,0,3,2,0,1,2,0,0,0,3,0,0,0,0,
    3,0,3,0,3,0,2,3,1,0,0,0,0,0,0,
    0,3,1,0,0,3,1,0,0,0,0,0,1,0,3
  ],
  1024:[
    0,0,3,2,0,1,2,0,0,0,1,0,0,2,0,
    3,0,3,0,3,1,2,3,1,0,3,0,0,0,0,
    0,3,1,0,1,3,1,0,1,0,0,2,1,0,3
  ],
  4096:counts10k,
  5001:[
    0,0,3,2,0,1,2,0,0,1,3,0,0,1,0,
    3,0,3,0,3,1,2,3,1,0,3,0,0,0,0,
    0,3,1,0,2,3,1,0,1,0,0,3,1,0,3
  ],
  10000:counts10k
}
const samplesHeader = 'sample,notes,rep,first,engine,phase,elapsed_ms,maxrss_kib,user_s,sys_s,status'
const dbHeader = 'sample,rep,first,gf_bytes,rf_bytes'
const deltasHeader = 'sample,notes,bytes,workload,phase,pairs,equalOutputs,gf_ms,rf_ms,delta_ms,time_pct,speedup,gf_maxrss_KiB,rf_maxrss_KiB,rss_pct,rf_faster'
const rounded = (n,places=1)=>Number(n.toFixed(places))
const pct = (gf,rf)=>rounded(100*(rf/gf-1))
const median = values=>values.sort((a,b)=>a-b)[1]
const integer = (n,min=0,max=Number.MAX_SAFE_INTEGER)=>{
  assert(Number.isSafeInteger(n) && n>=min && n<=max,'Invalid count: '+n)
}
const digest = hash=>assert.match(hash,/^[a-f0-9]{64}$/)
function csv(text,header,count){
  assert(text.endsWith('\n'),'Unterminated CSV')
  const lines=text.slice(0,-1).split('\n')
  assert.equal(lines.shift(),header,'Unexpected CSV schema')
  assert.equal(lines.length,count,'Missing or extra measurements')
  return lines.map(line=>{
    const values=line.split(',')
    assert.equal(values.length,header.split(',').length,'Wrong number of columns')
    return values
  })
}

function checkDatabase(db,{notes,groups,assigned}){
  assert.equal(db.day,'2026-01-31')
  const {index:i,vectors:v,groups:g}=db
  // tools/scale-vault adds one tag per file, six links every tenth
  // file, then three independent rules after files 12, 24 and 15.
  const every=(period,after=0)=>Math.floor(notes/period)-Math.floor(after/period)
  const links=6*every(10)+(notes-12-every(7,12))+every(3,24)+every(13,15)
  assert.deepEqual(i.gf,{notes,links,tags:notes},'Wrong generated vault index')
  for(const engine of ['gf','rf']){
    assert.equal(i[engine].notes,notes)
    integer(i[engine].links)
    integer(i[engine].tags)
    assert.equal(v[engine],notes)
    integer(g[engine+'Assigned'],g[engine],notes)
    integer(g[engine],0,notes)
    if(g[engine]===0) assert.equal(g[engine+'Assigned'],0)
  }
  assert(g.gf>0,'Missing reference labels')
  assert.equal(g.gf,groups)
  if(assigned!==undefined) assert.equal(g.gfAssigned,assigned)
  integer(i.sharedPaths,0,notes)
  for(const key of ['fields','orderedLinks','orderedTags']) integer(i[key],0,i.sharedPaths)
  const sameIndex=i.fields===notes && i.orderedLinks===notes && i.orderedTags===notes
  assert.equal(i.equal,sameIndex)
  if(sameIndex) assert.deepEqual(i.gf,i.rf)
  assert.equal(v.shared,i.sharedPaths)
  integer(v.calendar,0,v.shared)
  integer(v.semantic,0,v.shared)
  assert(Number.isFinite(v.minCosine) && v.minCosine>=-1 && v.minCosine<=1)
  assert(Number.isFinite(v.maxAbsError) && v.maxAbsError>=0)
  if(v.semantic===notes) assert(v.minCosine>=0.99999 && v.maxAbsError<=0.0001,'Out-of-bounds vectors counted as matches')
  assert.equal(v.equal,v.calendar===notes && v.semantic===notes)
  integer(g.sameMembers,0,Math.min(g.gf,g.rf))
  integer(g.sameMembersAndLabel,0,g.sameMembers)
  assert.equal(g.equal,g.gf===g.rf && g.sameMembersAndLabel===g.gf)
  if(g.equal) assert.equal(g.gfAssigned,g.rfAssigned,'Different assigned populations')
  assert.equal(db.equal,i.equal && v.equal && g.equal)
}

function checkRows(rows,phase,profile){
  integer(rows.gf)
  integer(rows.rf)
  const expected={cold:5,repeat:5,graph:3,raw:profile.raw??50,full:profile.full??32}
  if(Object.hasOwn(expected,phase)) assert.equal(rows.gf,expected[phase])
  digest(rows.gfDigest)
  digest(rows.rfDigest)
  assert(Array.isArray(rows.differingGeists) && Array.isArray(rows.mismatches))
  const count=Math.max(rows.gf,rows.rf)
  integer(rows.matched,0,Math.min(rows.gf,rows.rf))
  assert.equal(rows.matched+rows.mismatches.length,count)
  let last=0
  for(const m of rows.mismatches){
    integer(m.position,last+1,count)
    last=m.position
    for(const e of ['gf','rf']){
      if(m.position>rows[e]) assert.equal(m[e],null)
      else assert.match(m[e],/^[a-z0-9_]+$/)
    }
  }
  const same=rows.gfDigest===rows.rfDigest
  if(same) assert.equal(rows.gf,rows.rf)
  assert.equal(same,rows.matched===count,'Row digests disagree with mismatch positions')
  if(same) assert.deepEqual(rows.differingGeists,[])
  return same
}

function checkPhase(block,phase,samples){
  const {sample,notes,rep,first}=block
  const item=block.phases[phase]
  for(const engine of ['gf','rf']){
    const row=samples[engine].shift()
    assert.deepEqual(row.slice(0,6),[sample,String(notes),String(rep),first,engine,phase])
    assert.equal(row[10],'0','A timed process failed')
    const {ms,rssKiB}=item[engine]
    assert(Number.isFinite(ms) && ms>0)
    integer(rssKiB,1)
    for(const n of row.slice(6,10)){
      assert.match(n,/^\d+(?:\.\d+)?$/)
      assert(Number.isFinite(Number(n)))
    }
    assert.equal(+row[6],ms)
    assert.equal(+row[7],rssKiB)
  }
  const {gf,rf}=item
  const delta=(a,b)=>Math.round(1000*(b/a-1))/10 || 0
  assert.equal(item.speedup,Math.round(100*gf.ms/rf.ms)/100)
  assert.equal(item.elapsedPct,delta(gf.ms,rf.ms))
  assert.equal(item.rssPct,delta(gf.rssKiB,rf.rssKiB))
}

// Independent arithmetic check of the published CSV, including paired
// initialization + first invocation totals *before* the two medians.
function checkDelta(blocks,phase,row){
  const total=phase==='init+cold'
  const key=total?'cold':phase
  const paired=blocks.map(({phases})=>{
    const cost=e=>phases[key][e].ms+(total?phases.init[e].ms:0)
    const peak=e=>Math.max(phases[key][e].rssKiB,total?phases.init[e].rssKiB:0)
    return {g:cost('gf'),r:cost('rf'),gm:peak('gf'),rm:peak('rf'),rows:phases[key].rows}
  })
  const mid=k=>median(paired.map(p=>p[k]))
  const gf=mid('g'),rf=mid('r'),gMem=mid('gm'),rMem=mid('rm')
  const matches=phase==='init'?'':paired.filter(p=>p.rows.gfDigest===p.rows.rfDigest).length
  const wins=paired.filter(p=>p.r<p.g).length
  const {sample,notes,bytes}=blocks[0]
  const expected=[sample,notes,bytes,'registry',phase==='graph'?'graph-after-full':phase,3,matches,
    rounded(gf,3),rounded(rf,3),rounded(rf-gf,3),pct(gf,rf),rounded(gf/rf,2),
    gMem,rMem,pct(gMem,rMem),wins]
  assert.deepEqual(row,expected.map(String),'Incorrect aggregate for '+notes+' '+phase)
  const memWins=paired.filter(p=>p.rm<p.gm).length
  return {notes,phase,timePct:pct(gf,rf),rssPct:pct(gMem,rMem),wins,memWins}
}

function checkPairs(read,large=false,matrix=false){
  assert(!matrix||large,'A matrix requires every audited phase')
  const profiles=matrix?matrixProfiles:large?inventories.slice(2):inventories.slice(0,2)
  const phases=['init','cold','repeat','raw',...(large?['full']:[]),'graph']
  const all=JSON.parse(read('evidence.json'))
  const n=profiles.length*3
  assert(Array.isArray(all) && all.length===n,'Missing or extra blocks')
  const samples=csv(read('samples.csv'),samplesHeader,n*phases.length*2)
  const sizes=csv(read('databases.csv'),dbHeader,n)
  const deltas=csv(read('deltas.csv'),deltasHeader,profiles.length*(phases.length+1))
  const metrics=[],differences=[],storage=[]
  const lengths=new Map()
  for(const profile of profiles){
    const {notes}=profile
    const blocks=all.splice(0,3)
    const db={gf:[],rf:[]}
    for(const [j,b] of blocks.entries()){
      const first=j===1?(profile.first==='gf'?'rf':'gf'):profile.first
      assert.equal(b.sample,String(notes))
      assert.equal(b.notes,notes)
      assert.equal(b.first,first)
      assert.equal(b.rep,j+1)
      assert.equal(b.bytes,profile.bytes)
      assert.equal(b.input,profile.input)
      digest(b.discovery)
      assert.equal(b.discovery,blocks[0].discovery)
      assert.deepEqual(b.after,{gf:b.discovery,rf:b.discovery})
      checkDatabase(b.database,profile)
      for(const key of ['gf','gfAssigned']) {
        assert.equal(b.database.groups[key],blocks[0].database.groups[key],'Reference groups changed between runs')
      }
      const size=sizes.shift()
      assert.deepEqual(size.slice(0,3),[b.sample,String(b.rep),first])
      const records={}
      for(const e of first==='gf'?['gf','rf']:['rf','gf']){
        const value=size[e==='gf'?3:4]
        assert.match(value,/^\d+$/)
        // Each DB stores a 387-component float32 vector per note.
        integer(+value,notes*387*4)
        assert.equal(+value%512,0,'Invalid SQLite file length')
        db[e].push(+value)
        records[e]=samples.splice(0,phases.length)
      }
      assert.deepEqual(Object.keys(b.phases),phases)
      let same=b.database.equal
      if(!same) differences.push(notes+' pair '+b.rep+' database')
      for(const phase of phases){
        checkPhase(b,phase,records)
        if(phase==='init') continue
        const {rows}=b.phases[phase]
        if(!checkRows(rows,phase,profile)){
          differences.push(notes+' pair '+b.rep+' '+phase)
          same=false
        }
        for(const e of ['gfDigest','rfDigest']){
          const count=rows[e.slice(0,2)]
          if(lengths.has(rows[e])) assert.equal(count,lengths.get(rows[e]),'Inconsistent length for the same ordered output')
          lengths.set(rows[e],count)
          if(phase==='repeat') assert.equal(rows[e],b.phases.cold.rows[e],'Non-repeatable selection')
          assert.equal(rows[e],blocks[0].phases[phase].rows[e],'Output changed between repetitions')
        }
      }
      if(large){
        require('../scale/registry.cjs').validateRegistry(b.registry)
        assert.deepEqual(b.registry.counts,referenceCounts[notes],'Unexpected reference generator counts')
        if(notes===10000) assert.deepEqual(b.registry.stages.map(s=>s.output),[50,50,50,32])
        for(const [name,phase] of Object.entries({raw:'raw',filtered:'full',selected:'cold',graph:'graph'})){
          assert.equal(b.registry[name],b.phases[phase].rows.gf,'Unexpected '+name+' count')
        }
        assert.deepEqual(b.registry,blocks[0].registry,'Registry changed between repetitions')
      }
      assert.equal(b.equal,same,'Contradictory block verdict')
    }
    storage.push({notes,gf:median(db.gf),rf:median(db.rf)})
    for(const phase of ['init','cold','init+cold',...phases.slice(2)]){
      metrics.push(checkDelta(blocks,phase,deltas.shift()))
    }
  }
  return {equal:differences.length===0,differences,metrics,storage}
}

module.exports={checkPairs,matrixProfiles}
if(require.main===module) try {
  const args=process.argv.slice(2)
  const matrix=args[0]==='--matrix'
  const large=matrix||args[0]==='--large'
  if(large) args.shift()
  assert(args.length<=1 && !args[0]?.startsWith('-'),'Usage: check-pairs.cjs [--large|--matrix] [DIRECTORY]')
  const dir=args[0]||join(__dirname,matrix?'matrix':large?'large':'guarded')
  const result=checkPairs(name=>readFileSync(join(dir,name),'utf8'),large,matrix)
  for(const {notes,gf,rf} of result.storage) console.log(notes,'median database bytes GF / RF',gf,rf,pct(gf,rf)+'%')
  for(const m of result.metrics) console.log(m.notes,m.phase,'elapsed',m.timePct+'%',m.wins+'/3 faster','RSS',m.rssPct+'%',m.memWins+'/3 lower')
  if(!result.equal){
    console.error('Compatibility failed on',result.differences.join(', '),'— timings are diagnostic only')
    process.exitCode=1
  } else console.log('Compatibility passed. Performance is reported separately.')
} catch(e) {
  console.error('Invalid benchmark evidence:',e.message)
  process.exitCode=2
}
