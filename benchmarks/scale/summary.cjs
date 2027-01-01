// Recompute medians from the complete block reports. Never drop a mismatch.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const median=xs=>{
  const a=xs.slice().sort((x,y)=>x-y)
  assert(a.length%2===1,'Choose an odd number of complete blocks')
  return a[(a.length-1)/2]
}
const round=(x,n=1)=>Number(x.toFixed(n))
const pct=(g,r)=>round((r/g-1)*100)
const runs=JSON.parse(readFileSync(process.argv[2] || __dirname+'/evidence.json','utf8'))
const samples=Map.groupBy(runs,r=>r.sample+(r.phases.cold?'':'-graph'))
assert(samples.size>0)
console.log('sample,notes,bytes,workload,phase,pairs,equalOutputs,gf_ms,rf_ms,delta_ms,time_pct,speedup,gf_maxrss_KiB,rf_maxrss_KiB,rss_pct,rf_faster')
for(const blocks of samples.values()) {
  const {sample,notes,bytes,input,discovery}=blocks[0]
  assert.equal(new Set(blocks.map(b=>b.rep)).size,blocks.length)
  assert.equal(new Set(blocks.map(b=>b.first)).size,Math.min(blocks.length,2))
  for(const b of blocks){
    assert.deepEqual([b.notes,b.bytes,b.input,b.discovery],[notes,bytes,input,discovery])
    assert.equal(typeof b.database.index.equal,'boolean','Missing index verdict')
  }
  for(const phase of ['init','cold','init+cold','repeat','raw','full','graph']) {
    const selected=blocks.filter(b=>b.phases[phase==='init+cold'?'cold':phase])
    if(!selected.length)continue
    const observations=selected.map(b=>{
      const item=b.phases[phase==='init+cold'?'cold':phase]
      const time=e=>item[e].ms+(phase==='init+cold'?b.phases.init[e].ms:0)
      const rss=e=>phase==='init+cold'?Math.max(item[e].rssKiB,b.phases.init[e].rssKiB):item[e].rssKiB
      return {g:time('gf'),r:time('rf'),gm:rss('gf'),rm:rss('rf'),match:item.rows?.gfDigest===item.rows?.rfDigest}
    })
    const mid=k=>median(observations.map(o=>o[k]))
    const [g,r,gm,rm]=['g','r','gm','rm'].map(mid)
    const matches=phase==='init'?'':observations.filter(o=>o.match).length
    console.log([sample,notes,bytes,blocks[0].phases.cold?'registry':'density',phase==='graph'?(blocks[0].phases.cold?'graph-after-full':'graph-after-init'):phase,observations.length,matches,round(g,3),round(r,3),round(r-g,3),pct(g,r),round(g/r,2),
      gm,rm,pct(gm,rm),observations.filter(o=>o.r<o.g).length].join(','))
  }
}
