// Usage: node tables.cjs DIR >DIR/metrics.md. Regenerate details directly
// from process records before using the published numbers in the tables.
const {checkPairs}=require('./check-pairs.cjs')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const assert=require('node:assert/strict')
const dir=process.argv[2]
const read=name=>readFileSync(join(dir,name),'utf8')
const matrix=JSON.parse(read('evidence.json')).length>3
assert(checkPairs(read,true,matrix).equal,'Check the underlying comparisons before publication')
const details=require('./compare-details.cjs').details(read)
assert.equal(read('details.csv'),details)
const [headline,...lines]=details.trimEnd().split('\n')
const keys=headline.split(',')
const rows=lines.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[keys[i],keys[i]==='phase'?v:+v])))
const evidence=JSON.parse(read('evidence.json'))
const pairs=rows.filter(r=>r.phase==='cold')
assert(rows.every(r=>r.compatible_pairs===3),'Only compatible pairs can be summarized here')
const fmt=n=>n.toLocaleString('en-US')
const seconds=n=>(n/1000).toFixed(3)
const mib=n=>(n/1024).toFixed(1)
const pct=n=>(n>0?'+':'')+n.toFixed(1)+'%'
const ratio=n=>n.toFixed(2)+'×'
const names={init:'Initialize',cold:'First',repeat:'Repeat',raw:'Unfiltered',full:'Filtered',
  'init+cold':'Init + first','graph-after-full':'Graph'}
const out=[]
function table(header,values){
  out.push('| '+header.join(' | ')+' |','| '+header.map((_,i)=>i===0?'---':'---:').join(' | ')+' |')
  for(const row of values){
    assert.equal(row.length,header.length)
    out.push('| '+row.join(' | ')+' |')
  }
  out.push('')
}
out.push('# GeistFabrik and RoteFabrik measurements','',
  'Each cell reports the median of three pairs per size. GF means GeistFabrik and RF means RoteFabrik. Percentage changes use GF as the baseline. Speedup is GF time divided by RF time. [Method and limits](README.md) · [Process records](samples.csv) · [All deltas](details.csv)','',
  '## Compatibility and storage','',
  'Counts describe one pair at each size. All three repetitions must agree. Every generator ran in both implementations. An empty result is a successful abstention. A group here means a set of paths with the same stored label. Database sizes are closed SQLite files after the six timed commands.','')
table(['Notes','Producing / empty','Raw','Filtered','Selected','Links','Assigned','Groups','GF MiB','RF MiB','DB change'],pairs.map(r=>{
  const b=evidence.find(b=>b.notes===r.notes),g=b.registry,d=b.database
  return [fmt(r.notes),g.produced+' / '+g.empty,g.raw,g.filtered,g.selected,fmt(d.index.gf.links),fmt(d.groups.gfAssigned),d.groups.gf,
    (r.gf_final_db_bytes/1048576).toFixed(2),(r.rf_final_db_bytes/1048576).toFixed(2),pct(r.db_pct)]
}))
out.push('## Time, CPU and peak memory','',
  'Elapsed and CPU times are in seconds. CPU sums user and system time within a process before taking medians. RSS is peak resident memory in MiB. Wins count the pairs where RF elapsed time was lower. Init + first is derived within a pair using summed times and the larger of the two peaks.','')
for(const {notes} of pairs){
  out.push('### '+fmt(notes)+' notes','')
  table(['Phase','GF s','RF s','Time change','Speedup','Wins','GF CPU','RF CPU','CPU change','GF RSS','RF RSS','RSS change'],
    rows.filter(r=>r.notes===notes).map(r=>[names[r.phase],seconds(r.gf_ms),seconds(r.rf_ms),pct(r.time_pct),ratio(r.speedup),
      r.rf_faster+'/3',r.gf_cpu_s.toFixed(2),r.rf_cpu_s.toFixed(2),pct(r.cpu_pct),mib(r.gf_maxrss_KiB),mib(r.rf_maxrss_KiB),pct(r.rss_pct)]))
}
out.push('## Observed elapsed ranges','',
  'Minimum to maximum in seconds across all three observations. These ranges show sample variation. They do not estimate confidence intervals.','')
table(['Notes','Phase','GF min','GF max','RF min','RF max'],rows.map(r=>[fmt(r.notes),names[r.phase],seconds(r.gf_min_ms),seconds(r.gf_max_ms),seconds(r.rf_min_ms),seconds(r.rf_max_ms)]))
process.stdout.write(out.join('\n'))
