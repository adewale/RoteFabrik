// Verify retained 0.0.2 receipts, not runtime execution or publication.
// The independently reproduced archive is pinned separately from its manifest.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const {execFileSync}=require('node:child_process')
const verifyCandidate=require('../../corpora/check-candidate.cjs')
const matrix=require('../matrix-0bc1fe3/evidence.json')
const source='06a35f926aded231d89e1b7f5c7c8813809b805f'
const archive='da4962c03d59394a6cc6f744fbf762da4a378ef0f59056833011fd2f48e812dd'
const binary='6cbecd803ef7aef799696d6fd2ecdef82e8dfb4e7a0f080a587bb24c67d91e53'
const name='RoteFabrik-0.0.2-macos-arm64'
const sha=value=>createHash('sha256').update(value).digest('hex')
function verify(dir) {
    const read=file=>fs.readFileSync(path.join(dir,file),'utf8')
    const json=file=>JSON.parse(read(file))
    const candidate=verifyCandidate(dir)
    assert.deepEqual(candidate,{source,binary,days:146,compared:1180,positions:5595})
    assert.equal(read(name+'.tar.gz.sha256'),archive+'  '+name+'.tar.gz\n')
    const identity=json('identity.json')
    assert.equal(identity.source,source)
    assert.equal(identity.version,'RoteFabrik 0.0.2')
    assert.equal(identity.archive.sha256,archive)
    assert.equal(identity.archive.reproducedSha256,archive)
    assert.equal(identity.archive.bytes,4145068)
    assert.equal(identity.archive.sidecarSha256,sha(read(name+'.tar.gz.sha256')))
    assert.equal(identity.archive.byteIdentical,true)
    assert.equal(identity.allThreeBundlesByteIdentical,true)
    assert.equal(sha(read('SHA256SUMS')),'5148d35ccbb274fa2c42651e7330f9173a1b15cb9fd9cfd0c76252908423b5e3')
    assert.equal(sha(read('BUILD.txt')),'c92a90b17eefff7961032a5fad579d35c51eae3349a274d551b73a5e26b85af8')
    const entries=read('SHA256SUMS').trimEnd().split('\n').map(line=>{
        const match=line.match(/^([a-f0-9]{64})  \.\/([^\n]+)$/)
        assert(match,'Malformed manifest row')
        return [match[2],match[1]]
    })
    assert.equal(entries.length,21)
    assert.equal(new Set(entries.map(([file])=>file)).size,21)
    const files={...identity.packageFileReceipts}
    const dependencies=['/usr/lib/libobjc.A.dylib',
        '/System/Library/Frameworks/Metal.framework/Versions/A/Metal',
        '/System/Library/Frameworks/Foundation.framework/Versions/C/Foundation',
        '/usr/lib/libSystem.B.dylib']
    assert.deepEqual(Object.keys(identity.executables).sort(),['hubs_1','link_density_analyser','rf','words_1'])
    for(const [file,exe] of Object.entries(identity.executables)) {
        assert.equal(exe.architecture,'arm64')
        assert.equal(exe.minos,'15.0')
        assert.equal(exe.signature,'adhoc; strict verification passed')
        assert.deepEqual(exe.dependencies,dependencies)
        files[file]=exe.sha256
    }
    assert.deepEqual(Object.keys(files).sort(),[...entries.map(([file])=>file),'SHA256SUMS'].sort())
    for(const [file,digest] of entries) assert.equal(files[file],digest,file)
    assert.equal(files.SHA256SUMS,sha(read('SHA256SUMS')))
    const inventory=[name+'/',name+'/grammars/',name+'/notices/',name+'/notices/blood/',
        name+'/SHA256SUMS',...entries.map(([file])=>name+'/'+file)].sort().join('\n')+'\n'
    assert.equal(read('inventory.txt'),inventory,'Complete archive inventory')
    assert.equal(identity.inventory.inventorySha256,sha(inventory))
    assert.deepEqual([identity.inventory.entries,identity.inventory.files,identity.inventory.directories,
        identity.inventory.manifestRows],[26,22,4,21])
    assert.equal(identity.inventory.exactExpectedInventory,true)
    assert.equal(identity.inventory.noSymlinksOrExtraFiles,true)
    let sourceFiles=0
    for(const [file,digest] of Object.entries(identity.packageFileReceipts)) {
        if(file==='BUILD.txt' || file==='SHA256SUMS' || file.startsWith('notices/blood/')) continue
        let input=file==='README.md'?'docs/distribution-macos.md':file
        if(file==='notices/GEISTFABRIK-LICENSE') input='tests/fixtures/GEISTFABRIK-LICENSE'
        else if(/^notices\/(ONEDNN|SCIKIT-LEARN)-LICENSE$/.test(file)) input='docs/'+path.basename(file)
        else if(file.startsWith('notices/')) input='docs/'+file
        const bytes=execFileSync('git',['show',source+':'+input],{stdio:['ignore','pipe','pipe']})
        assert.equal(sha(bytes),digest,'Frozen packaged source '+input)
        sourceFiles++
    }
    assert.equal(sourceFiles,13)
    for(const file of ['commands.json','controls.json']) {
        const expected=require('../matrix-0bc1fe3/'+file)
        assert.deepEqual(json(file),expected,'Independent live contract '+file)
    }
    for(const n of [128,1024,4096,5001,10000]) {
        const scale=json('scale/'+n+'.json'),ref=matrix.find(row=>row.notes===n && row.rep===1)
        assert.equal(scale.notes,n)
        assert.equal(scale.geists,45)
        assert.equal(scale.producing,ref.registry.produced)
        assert.deepEqual(scale.matched,Object.fromEntries(['cold','repeat','raw','full','graph'].map(
            phase=>[phase,ref.phases[phase].rows.matched])))
        assert.equal(scale.database,null,'No scale database-comparison claim')
    }
    const native=json('native.json')
    assert.equal(native.source,source)
    assert.deepEqual(native.host,{chip:'Apple M2 Ultra',os:'27.0.1',build:'26A434'})
    assert.deepEqual(native.sourceChecks,{qualify:0,vmFixed:193,nativeFixed:257,fixedSkipped:0,
        properties:22,seedsPerProperty:1000,realMaraImport:0,importNativeTests:6,lexical:0,sync:0,
        lint:0,lintWarnings:0,lintAdvice:35,verdictCacheDisabled:true})
    assert.deepEqual(native.extractedChecks,{cli:0,realMaraImport:true,stats:0,nested:0,metal:0,folders:0})
    assert.deepEqual(native.metal,{semanticVectors:30,semanticComponents:11520,emptyNoteRows:1,
        savedSessionVectors:60,negativeControlsRejected:4,orderedRawEqual:true,realColdCompletions:true,
        failedSwitchPreservesVectors:true,modelFreeWarmHits:true,deviceLossInjected:false,nilDeviceInjected:false})
    assert.deepEqual(native.apfs,{ci:{notes:8,eligible:5},cs:{notes:11,eligible:8},positiveChecksPerVolume:2,
        legacyProbeControls:true,legacyCliControls:true,oldCliAsCurrentStatus:1,oldCliAsCurrentMismatch:'8 !== 5',
        sourceMarkdownUnchanged:true,ownImagesDetached:true})
    const clean=json('clean-macos.json')
    assert.equal(clean.sourceC,source)
    assert.equal(clean.publicationApproval,false)
    assert.equal(clean.driverSha256,sha(execFileSync('git',['show',source+':tools/check-clean-mac'])))
    assert.deepEqual(clean.modelSha256,{'model.safetensors':'1377e9af0ca0b016a9f2aa584d6fc71ab3ea6804fae21ef9fb1416e2944057ac',
        'tokenizer.json':'4084ce5afffa730ba5697e3e81ec5707e14b13ad1bace0cc43bb0bdb411cfdcf'})
    assert.equal(clean.archive.sha256,archive)
    assert.equal(clean.archive.bytes,4145068)
    assert.equal(clean.archive.allRegularFileHashesUnchangedAfterAllExecution,true)
    assert.deepEqual(clean.executableSha256,Object.fromEntries(Object.entries(identity.executables).map(([f,e])=>[f,e.sha256])))
    assert.equal(clean.environments.length,3)
    for(const [i,os] of ['macOS 27.0.1','macOS 15.0','macOS 15.6.1'].entries()) {
        const env=clean.environments[i]
        assert.equal(env.os,os)
        assert.equal(env.architecture,'arm64')
        assert.equal(env.ordinaryStatus,0)
        assert.equal(env.driverAssertionsPassed,24)
        assert.deepEqual(env.testAllStatuses,[0,0,0])
        assert.deepEqual(env.testAllSuccessCounts,[45,45,45])
        assert.deepEqual(env.testAllErrorCounts,[0,0,0])
        if(i) {
            assert.equal(env.xcodeSelectStatus,2)
            for(const key of ['xcodeOrCommandLineToolsDirectoriesPresent','xcodeOrCLToolsReceiptsPresent','bloodOrNodeOnPath']) assert.equal(env[key],false)
        }
    }
    assert.equal(clean.comparisons.ordinaryFileComparisonsPassed,52)
    assert.equal(clean.comparisons.supplementFileComparisonsPassed,20)
    assert.equal(clean.comparisons.independentFixtureComparatorStatus,0)
    assert.equal(clean.comparisons.independentFixtureAssertionsPassedIncludingNegativeControls,60)
    assert.equal(clean.comparisons.negativeControlsPassed,2)
    const profiles=['mara-01','density','kepano'],counts={}
    for(const mode of ['raw','default']) {
        counts[mode]=Object.fromEntries(profiles.map(profile=>{
            const input='tests/fixtures/invocations/'+profile+'-'+mode+'.json'
            const fixture=JSON.parse(execFileSync('git',['show',source+':'+input],{encoding:'utf8'}))
            assert(Array.isArray(fixture) && fixture.length>0,'Nonempty independent fixture '+input)
            return [profile,fixture.length]
        }))
        assert.deepEqual(clean.comparisons[mode+'CountsPerEnvironment'],counts[mode],
            'Frozen independent '+mode+' fixture count labels')
    }
    assert.equal(clean.comparisons.primarySuggestionArraysCompared,clean.environments.length*profiles.length*2)
    assert.equal(clean.comparisons.primarySuggestionsCompared,clean.environments.length*
        Object.values(counts).flatMap(counts=>Object.values(counts)).reduce((a,b)=>a+b,0))
    assert.equal(clean.stderrReview.ordinaryAndPeerFilesReviewed,42)
    assert.equal(clean.stderrReview.allReviewedOrdinaryAndPeerFilesEmpty,true)
    assert.deepEqual(clean.gpu.gpuStatuses,[0,0])
    assert.equal(clean.gpu.gpuStderrExactLineEachVM,'RF_METAL completed rows=21')
    assert.equal(clean.gpu.unavailableOrNilDeviceCaseExercised,false)
    const vectors=clean.readonlyVectorFollowUp
    assert.equal(vectors.semanticRowsPerBackendPerVM,21)
    assert.equal(vectors.sessionRowsPerBackendPerVM,21)
    assert.equal(vectors.semanticComponentComparisonsAcrossBothVMs,16128)
    assert.equal(vectors.sessionComponentComparisonsAcrossBothVMs,16254)
    assert.equal(vectors.allOrderedSemanticBytesEqualCpuGpuEachVM,true)
    assert.equal(vectors.allOrderedCombinedSessionBytesEqualCpuGpuEachVM,true)
    assert.equal(vectors.sourceAndPinnedModelSignatureChecksPassed,84)
    assert.equal(clean.quarantine.browserDownloadGatekeeperFlowTested,false)
    return {...candidate,archive,bytes:4145068,livePairs:29,livePositions:107,cleanMacVersions:['15.0','15.6.1']}
}
if(require.main===module) {
    assert(process.argv.length<=3,'Usage: node check.cjs [RECEIPT_DIRECTORY]')
    console.log(verify(process.argv[2]||__dirname))
}
module.exports=verify
