// Check the six retained summaries against one manifest and the pinned
// reference digests. Run after the full replay or on a published report.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const dir = process.argv[2]
assert(dir, 'Usage: node check-candidate.cjs RESULT_DIRECTORY')
const manifest = fs.readFileSync(path.join(dir, 'SHA256SUMS'), 'utf8')
const ids = [...manifest.matchAll(/^([0-9a-f]{64})  \.\/rf$/gm)]
assert.equal(ids.length, 1)
const binary = ids[0][1]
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
console.log({binary,days,compared,positions})
