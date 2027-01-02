// Print the bytes of GNU find's -printf '%P\t%T@\n' for ./relative paths, in the
// order given. Recorded digests cover this output. BSD find has no -printf.
const {statSync} = require('node:fs')
for (const file of process.argv.slice(2)) {
    const ns = statSync(file,{bigint:true}).mtimeNs
    console.log(file.slice(2)+'\t'+ns/1000000000n+'.'+String(ns%1000000000n).padStart(9,'0')+'0')
}
