// Offline recorded-metric and doc-sync contracts, not new timing collection.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const study=path.join(__dirname,'missing-2027-01-02')
const expectedElapsed=[
    '| 4,096 | CPU | 23.928 | 24.573 | 1.263 |',
    '| 4,096 | Metal | 34.576 | 35.407 | 1.295 |',
    '| 10,000 | CPU | 67.485 | 68.942 | 3.774 |',
    '| 10,000 | Metal | 86.197 | 87.677 | 3.468 |'
]
const expectedResources=[
    '| 4,096 | CPU | First preview | 23.928 | 86.35 | 484.7 |',
    '| 4,096 | CPU | Index + first preview | 24.573 | 86.88 | 484.7 |',
    '| 4,096 | CPU | Repeat | 1.263 | 1.24 | 190.5 |',
    '| 4,096 | Metal | First preview | 34.576 | 29.97 | 472.5 |',
    '| 4,096 | Metal | Index + first preview | 35.407 | 30.65 | 472.5 |',
    '| 4,096 | Metal | Repeat | 1.295 | 1.27 | 190.6 |',
    '| 10,000 | CPU | First preview | 67.485 | 217.27 | 760.0 |',
    '| 10,000 | CPU | Index + first preview | 68.942 | 218.60 | 760.0 |',
    '| 10,000 | CPU | Repeat | 3.774 | 3.73 | 441.7 |',
    '| 10,000 | Metal | First preview | 86.197 | 76.25 | 754.5 |',
    '| 10,000 | Metal | Index + first preview | 87.677 | 77.61 | 754.5 |',
    '| 10,000 | Metal | Repeat | 3.468 | 3.45 | 444.5 |'
]
function verify() {
    const readme=fs.readFileSync(path.join(__dirname,'../../../README.md'),'utf8')
    for(const row of expectedElapsed) assert(readme.split('\n').includes(row),'Missing README metric row: '+row)
    const format=require('./metrics.cjs')
    const baseline=()=>{
        const result=format()
        assert.deepEqual(result.elapsedRows,expectedElapsed)
        assert.deepEqual(result.resourceRows,expectedResources)
        return result
    }
    const metrics=baseline(),report=fs.readFileSync(path.join(study,'README.md'),'utf8')
    for(const row of [...metrics.firstRows,...metrics.resourceRows]) assert(report.split('\n').includes(row),'Missing detailed metric row: '+row)
    // The independently expected 35.407 total above also catches the incorrect
    // 35.229 obtained by adding the separately displayed phase medians.
    const temp=fs.mkdtempSync(path.join(os.tmpdir(),'rf-metric-controls-'))
    try {
        fs.cpSync(study,temp,{recursive:true})
        const mutateJson=(name,change)=>{const data=JSON.parse(fs.readFileSync(path.join(temp,name)));change(data);fs.writeFileSync(path.join(temp,name),JSON.stringify(data)+'\n')}
        const mutateRows=(name,change)=>{const rows=fs.readFileSync(path.join(temp,name),'utf8').trimEnd().split('\n').map(x=>x.split(','));change(rows);fs.writeFileSync(path.join(temp,name),rows.map(x=>x.join(',')).join('\n')+'\n')}
        const controls=[
            ['missing phase',()=>mutateRows('cpu/samples.csv',rows=>rows.splice(1,1))],
            ['extra sample',()=>mutateRows('cpu/samples.csv',rows=>rows.push(rows.at(-1)))],
            ['wrong phase order',()=>mutateRows('metal/samples.csv',rows=>{[rows[1],rows[2]]=[rows[2],rows[1]]})],
            ['failed child',()=>mutateRows('cpu/samples.csv',rows=>{rows[1][10]='73'})],
            ['failed pair',()=>mutateRows('metal/conditions.csv',rows=>{rows[1][6]='73'})],
            ['different candidate bytes',()=>mutateJson('metal/build.json',data=>{data.rf='0'.repeat(64)})],
            ['different candidate source',()=>fs.writeFileSync(path.join(temp,'candidate.SOURCE'),'06a35f926aded231d89e1b7f5c7c8813809b805f\n')],
            ['invented GF speedups',()=>mutateJson('provenance.json',data=>{data.verdict.gfSpeedupsWithheld=false})],
            ['invented compatible exit',()=>mutateJson('provenance.json',data=>{data.collection.modes[1].checkStatus=0})],
            ['elapsed drift',()=>mutateRows('cpu/samples.csv',rows=>rows.filter(r=>r[4]==='rf'&&r[5]==='cold').forEach(r=>{r[6]=String(+r[6]+1000)}))],
            ['CPU drift',()=>mutateRows('metal/samples.csv',rows=>rows.filter(r=>r[4]==='rf'&&r[5]==='repeat').forEach(r=>{r[8]=String(+r[8]+1)}))],
            ['RSS drift',()=>mutateRows('cpu/samples.csv',rows=>rows.filter(r=>r[4]==='rf'&&r[5]==='cold').forEach(r=>{r[7]=String(+r[7]+1024)}))]
        ]
        for(const [name,change] of controls) {
            change()
            assert.throws(()=>{
                const changed=format(temp)
                assert.deepEqual(changed.elapsedRows,expectedElapsed)
                assert.deepEqual(changed.resourceRows,expectedResources)
            },undefined,'Accepted corrupted metric evidence: '+name)
            fs.cpSync(study,temp,{recursive:true})
            assert.deepEqual(format(temp),metrics,'Restored metric evidence: '+name)
        }
        return {elapsedRows:4,resourceRows:12,originalFirstRows:6,corruptionAndDriftControls:controls.length}
    } finally {fs.rmSync(temp,{recursive:true,force:true})}
}
if(require.main===module) console.log(verify())
module.exports=verify
