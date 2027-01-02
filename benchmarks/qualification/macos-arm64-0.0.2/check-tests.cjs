// Corrupt disposable copies only; restore and recheck every control.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const {createHash}=require('node:crypto')
const verify=require('./check.cjs')
function controls() {
    const root=fs.mkdtempSync(path.join(os.tmpdir(),'rf002-receipt-controls-'))
    const dir=path.join(root,'receipts')
    const read=file=>fs.readFileSync(path.join(dir,file),'utf8')
    const write=(file,text)=>{
        const target=path.join(dir,file)
        fs.chmodSync(target,0o600) // Only this disposable copy; payload receipts are read-only.
        fs.writeFileSync(target,text)
    }
    const json=(file,change)=>{const data=JSON.parse(read(file));change(data);write(file,JSON.stringify(data,null,2)+'\n')}
    const sha=text=>createHash('sha256').update(text).digest('hex')
    const cases=[
        ['wrong archive checksum',()=>write('RoteFabrik-0.0.2-macos-arm64.tar.gz.sha256',read('RoteFabrik-0.0.2-macos-arm64.tar.gz.sha256').replace(/^./,'0'))],
        ['empty manifest',()=>write('SHA256SUMS','')],
        ['missing payload entry',()=>write('SHA256SUMS',read('SHA256SUMS').split('\n').filter(line=>!line.endsWith('  ./LICENSE')).join('\n'))],
        ['extra archive inventory entry',()=>write('inventory.txt',read('inventory.txt')+'RoteFabrik-0.0.2-macos-arm64/unexpected\n')],
        ['different self-consistent build source',()=>{
            const before=read('BUILD.txt'),after=before.replace(/^source [a-f0-9]{40}$/m,'source '+'0'.repeat(40))
            write('BUILD.txt',after)
            write('SHA256SUMS',read('SHA256SUMS').replace(sha(before),sha(after)))
            json('identity.json',data=>{data.source='0'.repeat(40);data.packageFileReceipts['BUILD.txt']=sha(after);data.packageFileReceipts.SHA256SUMS=sha(read('SHA256SUMS'))})
        }],
        ['wrong corpus executable',()=>json('corpora/smoke/summary.json',data=>{data.binary='0'.repeat(64)})],
        ['wrong live command count',()=>json('commands.json',data=>{data.commandPairs--})],
        ['wrong scale output count',()=>json('scale/4096.json',data=>{data.matched.cold++})],
        ['transposed raw-profile count labels',()=>json('clean-macos.json',data=>{data.comparisons.rawCountsPerEnvironment={'mara-01':21,density:20,kepano:25}})],
        ['host OS substituted for minimum guest OS',()=>json('clean-macos.json',data=>{data.environments[1].os='macOS 27.0.1'})],
        ['string instead of actual vector-parity verdict',()=>json('clean-macos.json',data=>{data.readonlyVectorFollowUp.allOrderedSemanticBytesEqualCpuGpuEachVM='false'})],
        ['invented unavailable-device coverage',()=>json('clean-macos.json',data=>{data.gpu.unavailableOrNilDeviceCaseExercised=true})],
        ['empty native GPU component comparison',()=>json('native.json',data=>{data.metal.semanticComponents=0})],
        ['missing independent identity receipt',()=>fs.unlinkSync(path.join(dir,'identity.json'))]
    ]
    const rejected=[]
    try {
        verify(__dirname)
        for(const [name,mutate] of cases) {
            fs.cpSync(__dirname,dir,{recursive:true})
            mutate()
            assert.throws(()=>verify(dir),undefined,'Accepted corrupt receipt: '+name)
            rejected.push(name)
            fs.rmSync(dir,{recursive:true,force:true})
            fs.cpSync(__dirname,dir,{recursive:true})
            verify(dir)
            fs.rmSync(dir,{recursive:true,force:true})
        }
        return {rejected,restored:true,scope:'Receipt-verifier sensitivity only; no runtime or archive mutation.'}
    } finally {fs.rmSync(root,{recursive:true,force:true})}
}
if(require.main===module) console.log(JSON.stringify(controls(),null,2))
module.exports=controls
