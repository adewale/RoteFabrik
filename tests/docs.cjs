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
