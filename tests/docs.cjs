// Check relative links against tracked files. An untracked build directory
// or an empty directory left by a rename cannot rescue a broken GitHub link.
const fs = require('node:fs')
const path = require('node:path').posix
const assert = require('node:assert/strict')
const files = fs.readFileSync(0,'utf8').split('\0').filter(Boolean)
const tracked = new Set(files)
const read = file => fs.readFileSync(file,'utf8')
assert(tracked.has('README.md'))
let links = 0
for (const file of files) {
    if (!file.endsWith('.md') || file.includes('/input/')) continue
    for (const [,url] of read(file).matchAll(/\]\(([^\s)]+)\)/g)) {
        if (/^[a-z]+:/.test(url)) continue
        const [name,anchor] = url.split('#').map(decodeURIComponent)
        const target = name ? path.join(path.dirname(file),name).replace(/\/$/,'') : file
        const message = file+' → '+url
        assert(tracked.has(target) || files.some(f => f.startsWith(target+'/')),message)
        if (anchor && target.endsWith('.md')) {
            const headings = [...read(target).matchAll(/^#+\s+(.+)$/gm)]
            assert(headings.some(m => m[1].toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu,'').replaceAll(' ','-')===anchor),message)
        }
        links++
    }
}
console.log('Checked '+links+' local Markdown links.')

const {createHash} = require('node:crypto')

// The offline guide is committed. Check it using Node alone, without rendering
// Markdown or depending on Pandoc for the ordinary documentation checks.
function checkFeatureGuide() {
    const file = 'docs/features.html'
    assert(tracked.has(file), 'Stage docs/features.html before running the guide checks')
    const page = read(file)
    const md = read('docs/features.md')
    const digest = createHash('sha256').update(md).digest('hex')
    assert(page.includes('<meta name="source-sha256" content="'+digest+'">'),
        'Offline feature guide is stale. Run tools/export-features')
    const registry = read('tests/fixtures/invocations/ids').trim().split('\n')
    const groups = [...md.matchAll(/^### (.+)$/gm)].map(m => m[1])
    assert.equal(groups.length, 7)
    assert.deepEqual([...page.matchAll(/<h3 id="[^"]+">([^<]+)<\/h3>/g)].map(m => m[1]), groups)

    // Each Markdown row starts with the code-formatted ID. Compare its purpose
    // and intended audience too, so a swapped description cannot pass by ID.
    const rows = md.split('\n').filter(line => line.startsWith('| `'))
        .map(line => line.split('|').slice(1,-1).map(cell => cell.trim().replaceAll('`','')))
    const rendered = [...page.matchAll(/<table class="t4">([\s\S]*?)<\/table>/g)]
    assert.equal(rendered.length, groups.length)
    const cells = rendered.flatMap(table =>
        [...table[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(row =>
            [...row[1].matchAll(/<td [^>]*>(.*?)<\/td>/g)].map(cell =>
                cell[1].replace(/<\/?code>/g,'').replaceAll('&amp;', '&')))
            .filter(row => row.length))
    assert.equal(cells.length,45)
    assert.deepEqual(cells, rows)
    assert.deepEqual(cells.map(row => row[0]).sort(), registry.sort())
    for (const [,anchor] of page.matchAll(/href="#([^"]+)"/g)) {
        assert(page.includes('id="'+anchor+'"'), 'Missing feature guide target #'+anchor)
    }
    assert(page.includes('href="https://github.com/adewale/RoteFabrik/tree/main/grammars/"'))
    console.log('Checked the offline guide against all 45 geists and seven groups.')
}
checkFeatureGuide()

const readme = read('README.md')
// A release without an entry for its version is easy to miss.
const version = read('package.blood').match(/^    version: "([^"]+)"/m)[1]
assert(read('CHANGELOG.md').includes('\n## '+version+' ('),'CHANGELOG.md has no entry for '+version)
// Current source/download identity. Actual archive receipts are checked below;
// the frozen build source retains its honest pre-build checklist snapshot.
assert.equal(version,'0.0.2')
assert(read('src/cli/cli.blood').includes('"RoteFabrik '+version+'\\n"'),
    'CLI --version must agree with package.blood')
const currentChecklist = 'docs/release-'+version+'.md'
assert(tracked.has(currentChecklist),'Track the current release checklist')
const preparation = read(currentChecklist)
assert(preparation.startsWith('# RoteFabrik '+version+' release checklist\n'))
assert(readme.includes('https://github.com/adewale/RoteFabrik/releases/tag/v'+version))
assert(readme.includes('['+'Mac '+version+']'))
assert(readme.includes('[Linux 0.0.1]'))
assert(readme.includes('('+currentChecklist+')'))
assert(read('docs/README.md').includes('(release-'+version+'.md)'))
assert(preparation.includes('RoteFabrik-'+version+'-macos-arm64.tar.gz'))
assert(preparation.includes('No Linux '+version+' archive or qualification is claimed.'))
assert(!preparation.includes('Source commit: **pending**'))
assert(!preparation.includes('Archive SHA-256: **pending**'))
console.log('Checked current package/CLI version, download scope and recorded release checklist.')
const study = 'benchmarks/qualification/matrix-0bc1fe3'
const report = file => read(path.join(study,file))
// Match the licensed repack to the timed program. Keep both sets of receipts.
const verifyCandidate = require('../benchmarks/corpora/check-candidate.cjs')
const timedRun = verifyCandidate(study,true)
const repack = verifyCandidate(study+'/licensed')
assert.equal(timedRun.binary,repack.binary)
const contents = prefix => report(prefix+'SHA256SUMS').trimEnd().split('\n')
const payload = lines => lines.filter(line=>!/^\w+  \.\/(LICENSE|BUILD.txt|README.md)$/.test(line))
const licensed = contents('licensed/')
assert.deepEqual(payload(licensed),payload(contents('')))
for (const [input,file] of [['LICENSE','LICENSE'],['docs/distribution.md','README.md']]) {
    const digest = createHash('sha256').update(read(input)).digest('hex')
    assert(licensed.includes(digest+'  ./'+file),file+' in licensed package')
}
const release = read('docs/release-0.0.1.md')
const archive = report('licensed/RoteFabrik-0.0.1-linux-x86_64-v3.tar.gz.sha256')
const checksum = archive.match(/^([0-9a-f]{64})  RoteFabrik-0\.0\.1-linux-x86_64-v3\.tar\.gz\n$/)
assert(checksum,'expected a single SHA-256 for the licensed Linux archive')
assert(release.includes(repack.source) && release.includes(checksum[1]))
for (const name of ['commands.json','controls.json']) {
    assert.equal(report('licensed/'+name),report(name),'licensed '+name)
}
console.log('Verified candidate receipts, licensed package and release identifiers.')
// The qualified Linux archive must correspond to the tag, not the earlier
// timing build with the same filename. Revalidate the six independent reports.
const linux = 'benchmarks/qualification/linux-x86_64-v3'
const tagged = verifyCandidate(linux)
const source001 = '377d849a5526834d5f937c8e880539b748486fff'
assert.equal(tagged.source,source001)
assert.deepEqual([tagged.days,tagged.compared,tagged.positions],[146,1180,5595])
const linuxArchive = read(linux+'/RoteFabrik-0.0.1-linux-x86_64-v3.tar.gz.sha256')
const linuxDigest = linuxArchive.match(/^([0-9a-f]{64})  RoteFabrik-0\.0\.1-linux-x86_64-v3\.tar\.gz\n$/)
assert(linuxDigest && linuxDigest[1] !== checksum[1])
assert(release.includes(source001) && release.includes(linuxDigest[1]))
assert(readme.includes('https://github.com/adewale/RoteFabrik/releases/tag/v0.0.1'))
const currentFiles = read(linux+'/SHA256SUMS').trimEnd().split('\n')
assert.deepEqual(currentFiles.filter(line=>!line.endsWith('  ./rf') && !line.endsWith('  ./BUILD.txt')),
    licensed.filter(line=>!line.endsWith('  ./rf') && !line.endsWith('  ./BUILD.txt')))
for (const file of ['commands.json','controls.json']) {
    assert.equal(read(linux+'/'+file),report('licensed/'+file),'tagged Linux '+file)
}
const baseline = JSON.parse(report('evidence.json'))
let scaleCount = 0
for (const n of [128,1024,4096,5001,10000]) {
    const replay = JSON.parse(read(linux+'/scale/'+n+'.json'))
    const ref = baseline.find(p=>p.notes===n && p.rep===1)
    const matched = Object.fromEntries(['cold','repeat','raw','full','graph'].map(phase=>[phase,ref.phases[phase].rows.gf]))
    assert.deepEqual(replay,{notes:n,geists:45,producing:ref.registry.produced,matched,database:null})
    scaleCount += Object.values(matched).reduce((a,b)=>a+b,0)
}
assert.equal(scaleCount,451)
console.log('Verified the Linux source, archive digest, six profiles, live comparisons and five vault sizes.')

// The macOS archive has its own build, so check its receipts on their own terms.
// Compare packaged text with the commit it was built from. The guide can change
// later without making a published archive wrong.
const mac = 'benchmarks/qualification/macos-arm64'
const macRun = verifyCandidate(mac)
const macFiles = read(mac+'/SHA256SUMS').split('\n')
const {execFileSync} = require('node:child_process')
for (const [input,file] of [['LICENSE','LICENSE'],['docs/distribution-macos.md','README.md']]) {
    let packaged
    try { packaged = execFileSync('git',['show',macRun.source+':'+input],{stdio:['ignore','pipe','ignore']}) }
    catch { throw new Error('The macOS receipts need commit '+macRun.source+'. Use a full clone with its history.') }
    const digest = createHash('sha256').update(packaged).digest('hex')
    assert(macFiles.includes(digest+'  ./'+file),file+' in macOS package')
}
const macReport = read(mac+'/README.md')
const macSum = read(mac+'/RoteFabrik-0.0.1-macos-arm64.tar.gz.sha256').slice(0,64)
assert(macReport.includes(macSum) && macReport.includes(macRun.source))
assert(macReport.includes(require('../'+mac+'/table.cjs')()),'macOS timing table differs from samples.csv')
console.log('Verified the macOS archive receipts.')
const {checkPairs} = require('../benchmarks/qualification/check-pairs.cjs')
const {details} = require('../benchmarks/qualification/compare-details.cjs')
assert(checkPairs(report,true,true).equal)
assert.equal(details(report),report('details.csv'))
const capture = JSON.parse(report('footprint.json'))
const build = JSON.parse(report('build.json'))
assert.equal(capture.geistfabrik.commit,build.geistfabrik)
for (const {commit} of [capture.geistfabrik,capture.rotefabrik]) {
    assert(readme.includes(commit.slice(0,7)))
    assert(report('README.md').includes(commit))
}
const evidence = JSON.parse(report('evidence.json'))
assert.equal(evidence.length,15)
let positions=0
for (const pair of evidence) {
    assert.equal(pair.registry.executed,45)
    for (const phase of ['cold','repeat','raw','full','graph']) {
        const {gf,rf,matched,gfDigest,rfDigest} = pair.phases[phase].rows
        assert.equal(matched,gf)
        assert.equal(matched,rf)
        assert.equal(gfDigest,rfDigest)
        positions += matched
    }
}
const number = n => Number(n).toLocaleString('en-US')
assert(readme.includes(number(positions)+' ordered results matched'))
assert(readme.includes('('+study+'/metrics.md)'))
const [header,...csv] = report('details.csv').trimEnd().split('\n')
const keys = header.split(',')
const entries = csv.map(line => Object.fromEntries(line.split(',').map((v,i) => [keys[i],v])))
const seconds = value => (value/1000).toFixed(3)
for (const notes of [128,1024,4096,5001,10000]) {
    const row = [number(notes)]
    for (const phase of ['init+cold','repeat']) {
        const matches = entries.filter(r => +r.notes===notes && r.workload==='registry' && r.phase===phase)
        assert.equal(matches.length,1)
        const r = matches[0]
        assert.equal(r.compatible_pairs,'3')
        row.push(seconds(r.gf_ms)+' → '+seconds(r.rf_ms),Number(r.speedup).toFixed(2)+'×')
        if (notes===10000 && phase==='init+cold') {
            assert(readme.includes((-r.rss_pct)+'% less peak memory'))
            assert(readme.includes(r.db_pct+'% more database space'))
        }
    }
    const line = '| '+row.join(' | ')+' |'
    assert(readme.split('\n').includes(line),line)
}
console.log('Verified all five README rows against the paired process samples.')
// Additive 0.0.2 evidence: preserve every historical 0.0.1 assertion above.
const currentMac='benchmarks/qualification/macos-arm64-0.0.2'
const verifiedMac=require('../'+currentMac+'/check.cjs')(currentMac)
assert(preparation.includes('Source commit: **'+verifiedMac.source+'**'))
assert(preparation.includes('Archive SHA-256: **'+verifiedMac.archive+'**'))
assert(preparation.includes('(../'+currentMac+'/README.md)'))
const receiptControls=require('../'+currentMac+'/check-tests.cjs')()
assert.deepEqual(receiptControls,JSON.parse(read(currentMac+'/receipt-controls.json')))
console.log('Verified exact 0.0.2 archive, complete inventory, six profiles, live/scale, bounded host/clean-Mac receipts and '+receiptControls.rejected.length+' corruption controls.')
// Public-download evidence is separate from source/candidate qualification.
const published=JSON.parse(read(currentMac+'/public-download.json'))
const cleanMac=JSON.parse(read(currentMac+'/clean-macos.json'))
assert.equal(published.status,'PASS for fresh public bytes and clean-Mac execution')
assert.equal(published.sourceC,verifiedMac.source)
assert.deepEqual(published.tag,{name:'v0.0.2',object:'1129acdad7b20e40ad0216c2229d7ba35a90aa8c',peeled:verifiedMac.source})
assert.deepEqual(published.release,{id:507711099,url:'https://github.com/adewale/RoteFabrik/releases/tag/v0.0.2',publishedAt:'2027-01-02T14:37:28Z',draft:false,prerelease:false,latestAtVerification:true})
assert.deepEqual(published.assets,[
    {id:990152103,name:'RoteFabrik-0.0.2-macos-arm64.tar.gz',bytes:verifiedMac.bytes,sha256:verifiedMac.archive},
    {id:990152102,name:'RoteFabrik-0.0.2-macos-arm64.tar.gz.sha256',bytes:102,sha256:'8bcd446ec0744a9a1b57659759803614e32718f07c1310fb89fb82eed02e557e'}
])
assert.deepEqual(published.download,{freshUnauthenticatedOfficialUrls:true,bothByteIdenticalToQualifiedStore:true,archiveEntries:26,regularFiles:22,directories:4,manifestPayloads:21,frozenSourceFiles:13,allFourArm64Min15StrictSignatures:true,systemOnlyDependencies:true,allFilesUnchangedAfterExecution:true})
assert.deepEqual(published.cleanMac,{os:'15.0',build:'24A335',architecture:'arm64',freshPublicKit:true,freshProfiles:true,developerToolsAbsent:true,inheritedMetalFlagsCleared:true,driverStatus:0,driverAssertions:24,testAllRuns:3,testAllSuccessEach:45,testAllErrorsEach:0,testAllStatusEach:0,ordinaryFileComparisons:26,peerFileComparisons:10,ordinaryStderrEmpty:12,peerStderrEmpty:2,driverStderrEmpty:true})
assert.deepEqual(published.oracle.rawCounts,cleanMac.comparisons.rawCountsPerEnvironment)
assert.deepEqual(published.oracle.defaultCounts,cleanMac.comparisons.defaultCountsPerEnvironment)
assert.equal(published.oracle.primaryArrays,cleanMac.comparisons.primarySuggestionArraysCompared/3)
assert.equal(published.oracle.primarySuggestions,cleanMac.comparisons.primarySuggestionsCompared/3)
assert.deepEqual([published.oracle.checks,published.oracle.negativeControls,published.verificationChecks],[20,2,197])
assert.deepEqual(published.v001,{tagObject:'6d10b71a2c7db1871866311cd3df3edfb40209de',peeled:'377d849a5526834d5f937c8e880539b748486fff',allFourAssetMetadataAndFreshDownloadedDigestsUnchanged:true,releaseBodyUnchanged:true})
assert.deepEqual(published.receiptRepair,{task:'RF-327',candidate:'ee3654fc5abe50f486099af961f854b66006986c',integration:'d3c3dfadaf7340dc3876e46e2663cea607c9102a',freshReview:'accepted',status:'resolved',applicationArchiveAndFixturesChanged:false})
assert.equal(published.initiallyStoppedVMsRestoredStopped,true)
console.log('Verified separately recorded public tag/assets, fresh clean-Mac gate, independent fixture counts, receipt repair and preserved v0.0.1.')
// Recorded metric tables stay platform/version scoped and derived from samples.
const macMetricTests=require('../benchmarks/qualification/macos-arm64/metrics-tests.cjs')()
const macMetrics=require('../benchmarks/qualification/macos-arm64/metrics.cjs')()
assert(readme.includes('### Historical Linux x86-64 candidate'))
assert(readme.includes('### Historical Mac CPU/Metal candidate'))
assert(readme.includes(macMetrics.source) && readme.includes(macMetrics.binary))
assert.equal(macMetrics.version,'0.0.1')
assert(readme.includes('not timings of the published Mac 0.0.2 archive'))
assert(!readme.includes('forthcoming release'))
assert(read('docs/encoder.md').includes('published 0.0.2 Apple silicon archive'))
assert(!read('docs/encoder.md').includes('planned 0.0.2 Apple silicon archive'))
console.log('Verified sample-derived Mac metrics, original first-preview rows and '+macMetricTests.corruptionAndDriftControls+' corruption/drift controls; historical Linux metrics remain unchanged.')
