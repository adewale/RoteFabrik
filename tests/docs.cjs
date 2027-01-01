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

const readme = read('README.md')
const study = 'benchmarks/qualification/matrix-7e416fe'
const report = file => read(path.join(study,file))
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
