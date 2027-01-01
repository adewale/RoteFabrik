// node compare-details.cjs DIR >details.csv  (Node 24)
// Rebuild the published deltas from the process samples before adding ranges,
// user + system CPU and post-run DB sizes. Deltas are RF minus GF. The two
// component CPU medians need not add up to the median of each process's sum.
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
function details(read){
  const phases = ['init','cold','repeat','raw','full','graph']
  const engines = ['gf','rf']
  const deltaHeader = 'sample,notes,bytes,workload,phase,pairs,equalOutputs,gf_ms,rf_ms,delta_ms,time_pct,speedup,gf_maxrss_KiB,rf_maxrss_KiB,rss_pct,rf_faster'
  const round = (x,d=1) => Number(x.toFixed(d))
  const pct = (g,r) => g === 0 ? '' : round((r/g-1)*100)
  const sum = xs => xs.reduce((a,b)=>a+b,0)
  const median = xs => xs.toSorted((a,b)=>a-b)[1]
  function csv(name,header){
    const lines = read(name).trimEnd().split(/\r?\n/)
    assert.equal(lines.shift(),header,name)
    return lines.map(line=>{
      const row = line.split(',')
      assert.equal(row.length,header.split(',').length,name)
      return row
    })
  }
  function number(x,integer=false){
    assert.match(x,integer ? /^\d+$/ : /^\d+(\.\d+)?$/)
    assert(integer ? Number.isSafeInteger(+x) : Number.isFinite(+x))
    return +x
  }
  const runs = JSON.parse(read('evidence.json'))
  const groups = Map.groupBy(runs,b=>b.sample)
  const sizes = [...groups.keys()].map(Number).sort((a,b)=>a-b)
  assert.deepEqual(sizes,groups.size===1 ? [10000] : [128,1024,4096,5001,10000])
  const samples = csv('samples.csv','sample,notes,rep,first,engine,phase,elapsed_ms,maxrss_kib,user_s,sys_s,status')
  const databases = csv('databases.csv','sample,rep,first,gf_bytes,rf_bytes')
  const deltas = csv('deltas.csv',deltaHeader)
  const output = [deltaHeader + ',compatible_pairs,gf_min_ms,gf_max_ms,rf_min_ms,rf_max_ms,saved_ms,saved_pct,gf_user_s,gf_sys_s,rf_user_s,rf_sys_s,gf_cpu_s,rf_cpu_s,cpu_delta_s,cpu_pct,gf_cpu_sum_s,rf_cpu_sum_s,rf_less_cpu,rss_delta_KiB,rf_lower_rss,gf_final_db_bytes,rf_final_db_bytes,db_delta_bytes,db_pct']
  for(const [sample,blocks] of groups){
    const {notes,bytes,input} = blocks[0]
    assert.equal(String(notes),sample)
    assert(Number.isSafeInteger(bytes) && bytes>0)
    assert.deepEqual(blocks.map(b=>b.rep),[1,2,3])
    assert.deepEqual(blocks.map(b=>b.first),blocks[0].first==='gf'?['gf','rf','gf']:['rf','gf','rf'])
    const pairs = blocks.map(b=>{
      assert.deepEqual([b.notes,b.bytes,b.input],[notes,bytes,input])
      const size = databases.shift()
      assert.deepEqual(size.slice(0,3),[sample,String(b.rep),b.first])
      const pair = {}
      for(const e of [b.first,b.first==='gf'?'rf':'gf']){
        const db = number(size[e==='gf'?3:4],true)
        assert(db>0 && db%512===0)
        const run = pair[e] = {db}
        for(const phase of phases){
          const row = samples.shift()
          assert.deepEqual(row.slice(0,6),[sample,String(notes),String(b.rep),b.first,e,phase])
          assert.equal(row[10],'0','Timed process failed')
          const ms = number(row[6]), rss = number(row[7],true)
          assert(ms>0 && rss>0)
          assert.deepEqual([ms,rss],[b.phases[phase][e].ms,b.phases[phase][e].rssKiB])
          const user = number(row[8]), sys = number(row[9])
          run[phase] = {ms,rss,user,sys,cpu:round(user+sys,2)}
        }
        const {init:i,cold:c} = run
        run['init+cold'] = {ms:i.ms+c.ms,rss:Math.max(i.rss,c.rss),user:i.user+c.user,
          sys:i.sys+c.sys,cpu:round(i.cpu+c.cpu,2)}
      }
      return pair
    })
    const [gd,rd] = engines.map(e=>median(pairs.map(p=>p[e].db)))
    const compatible = blocks.filter(b=>b.equal===true).length
    for(const phase of ['init','cold','init+cold','repeat','raw','full','graph']){
      const values = (e,k) => pairs.map(p=>p[e][phase][k])
      const med = k => engines.map(e=>median(values(e,k)))
      const wins = k => pairs.filter(p=>p.rf[phase][k]<p.gf[phase][k]).length
      const [g,r] = med('ms'), [gm,rm] = med('rss'), [gc,rc] = med('cpu')
      const equal = phase==='init'?'':blocks.filter(b=>{
        const rows = b.phases[phase==='init+cold'?'cold':phase].rows
        for(const hash of [rows.gfDigest,rows.rfDigest])assert.match(hash,/^[0-9a-f]{64}$/)
        return rows.gfDigest===rows.rfDigest
      }).length
      const ahead = [sample,notes,bytes,'registry',phase==='graph'?'graph-after-full':phase,3,equal,
        round(g,3),round(r,3),round(r-g,3),pct(g,r),round(g/r,2),gm,rm,pct(gm,rm),wins('ms')]
      assert.deepEqual(ahead.map(String),deltas.shift(),'Delta mismatch at '+sample+' '+phase)
      const ranges = engines.flatMap(e=>[Math.min(...values(e,'ms')),Math.max(...values(e,'ms'))])
      const components = engines.flatMap(e=>['user','sys'].map(k=>round(median(values(e,k)),2)))
      const cpuTotals = engines.map(e=>round(sum(values(e,'cpu')),2))
      output.push([...ahead,compatible,...ranges.map(x=>round(x,3)),round(g-r,3),-pct(g,r),
        ...components,gc,rc,round(rc-gc,2),pct(gc,rc),...cpuTotals,wins('cpu'),rm-gm,wins('rss'),
        gd,rd,rd-gd,pct(gd,rd)].join(','))
    }
  }
  assert.deepEqual([samples.length,databases.length,deltas.length],[0,0,0])
  return output.join('\n')+'\n'
}

module.exports={details}
if(require.main===module){
  assert(process.argv.length===3,'Usage: node compare-details.cjs DIR')
  process.stdout.write(details(name=>readFileSync(join(process.argv[2],name),'utf8')))
}
