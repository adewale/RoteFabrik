// Print the timing table in README.md from samples.csv.
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
function table() {
    const [head,...lines] = readFileSync(join(__dirname,'samples.csv'),'utf8').trimEnd().split('\n')
    const keys = head.split(',')
    const rows = lines.map(l=>Object.fromEntries(l.split(',').map((v,i)=>[keys[i],v])))
    const median = a=>a.sort((x,y)=>x-y)[(a.length-1)/2]
    const names = {init:'Initialize',cold:'First',repeat:'Repeat',raw:'Unfiltered',full:'Filtered',graph:'Graph'}
    const line = (notes,phase,device)=>{
        const get = (engine,f)=>{
            const found = rows.filter(r=>r.notes===notes && r.phase===phase && r.gf_device===device && r.engine===engine)
            if (found.length!==3 || found.some(r=>r.status!=='0')) throw new Error('Expected three good samples: '+[notes,phase,device,engine])
            return median(found.map(f))
        }
        const time=r=>r.elapsed_ms/1000, cpu=r=>Number(r.user_s)+Number(r.sys_s), mem=r=>r.maxrss_kib/1024
        const cells=[time,cpu,mem].flatMap((f,i)=>['gf','rf'].map(e=>get(e,f).toFixed(i===0?2:i===1?1:0)))
        return '| '+[Number(notes).toLocaleString('en-US'),names[phase]+(device==='cpu'?', GF without GPU':''),...cells].join(' | ')+' |\n'
    }
    return ['128','1024','5001'].flatMap(n=>Object.keys(names).map(p=>line(n,p,'mps'))).join('')+line('5001','cold','cpu')
}
if (require.main===module) process.stdout.write(table())
module.exports = table
