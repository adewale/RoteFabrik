// Check the six retained summaries against one manifest and the pinned
// reference digests. Run after the full replay or on a published report.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
function verifyCandidate(dir, matrix=false) {
    const manifest = fs.readFileSync(path.join(dir, 'SHA256SUMS'), 'utf8')
    const ids = [...manifest.matchAll(/^([0-9a-f]{64})  \.\/rf$/gm)]
    assert.equal(ids.length, 1)
    const binary = ids[0][1]
    const crypto = require('node:crypto')
    const build = fs.readFileSync(path.join(dir,'BUILD.txt'),'utf8')
    const digest = crypto.createHash('sha256').update(build).digest('hex')
    assert(manifest.split('\n').includes(digest+'  ./BUILD.txt'),'BUILD.txt digest')
    const sources = [...build.matchAll(/^source ([0-9a-f]{40})$/gm)]
    assert.equal(sources.length,1,'expected one candidate commit')
    const source = sources[0][1]
    // A published matrix and a standalone replay have different inputs.
    if (matrix) {
        const read = name => fs.readFileSync(path.join(dir,name),'utf8')
        const index = JSON.parse(read('footprint.json'))
        assert.equal(source,index.rotefabrik.commit,'measured source')
        const measured = JSON.parse(read('build.json')).sha256
        assert.equal(binary,measured.cli,'timed executable')
        for (const name of ['rf','link_density_analyser','hubs_1','words_1',
            'grammars/contradictor.yaml','grammars/hub_explorer.yaml','grammars/what_if.yaml']) {
            const entries = read('binaries.sha256').trimEnd().split('\n').filter(line=>line.endsWith('  '+name))
            assert.equal(entries.length,1,name)
            const hash = entries[0].slice(0,64)
            assert(manifest.split('\n').includes(hash+'  ./'+name),name+' in package')
            if (name==='link_density_analyser') assert.equal(hash,measured.density)
            if (name.startsWith('grammars/')) assert.equal(hash,measured[path.basename(name)])
        }
    }
    let days=0, compared=0, positions=0
    for (const profile of ['smoke','standard','large','large-prefix','dated_cohorts','observed_additions']) {
        const file = path.join(dir,'corpora',profile,'summary.json')
        const actual = JSON.parse(fs.readFileSync(file))
        const reference = require('../qualification/minilm-v3/'+profile+'.json')
        assert.equal(actual.binary,binary,profile+' executable')
        assert.equal(actual.profile,profile)
        assert.equal(actual.complete,true)
        for (const key of ['manifest','oracle','days','compared','passed','comparisons','failures']) {
            assert.deepEqual(actual[key],reference[key],profile+' '+key)
        }
        assert.equal(actual.compared,actual.passed)
        assert.deepEqual(actual.failures,[])
        days += actual.days
        compared += actual.compared
        positions += Object.values(actual.comparisons).reduce((n,s)=>n+s.exact,0)
    }
    return {source,binary,days,compared,positions}
}

if (require.main===module) {
    const [dir,flag,...extra] = process.argv.slice(2)
    assert(dir && !extra.length && (flag===undefined || flag==='--matrix'),
        'Usage: node check-candidate.cjs RESULT_DIRECTORY [--matrix]')
    console.log(verifyCandidate(dir,flag==='--matrix'))
}
module.exports = verifyCandidate
