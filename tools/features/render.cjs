const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const docs = path.resolve(__dirname, '../../docs')
const source = fs.readFileSync(path.join(docs, 'features.md'), 'utf8')
const digest = createHash('sha256').update(source).digest('hex')

// Local navigation stays inside the download. Other links go to GitHub.
const root = 'https://github.com/adewale/RoteFabrik/blob/main/docs/'
const html = fs.readFileSync(0, 'utf8').replace(/href="([^"]+)"/g, (link, target) => {
    if (target.startsWith('#')) return link
    const url = new URL(target, root)
    if (url.pathname.endsWith('/')) url.pathname = url.pathname.replace('/blob/main/', '/tree/main/')
    return 'href="' + url.href + '"'
})
// The header replaces the Markdown introduction and table of contents.
const parts = html.split(/(?=<h2 )/).slice(1)
const headings = parts.map(part => part.match(/^<h2 id="([^"]+)">/)[1])
const categories = [...html.matchAll(/<h3 id="([^"]+)">/g)].map(m => m[1])
const nav = ['Two examples', 'Try a session', 'Search and history', 'Vault settings', 'Author tools', 'All 45 geists']
const topics = ['Revisit a claim', 'Writing habits', 'Make a connection', 'Links', 'Time', 'Revisions', 'YAML grammars']
if (headings.length !== nav.length || categories.length !== topics.length) {
    throw Error('Update navigation for the new guide structure')
}

// The narrow screen layout uses the column name beside each value.
function tableMarkup(content) {
    return content.replace(/<table>([\s\S]*?)<\/table>/g, (_, table) => {
        const labels = [...table.matchAll(/<th>(.*?)<\/th>/g)].map(m => m[1])
        if (!labels.length) throw Error('Missing table headers')
        let i = 0
        const cells = table.replace(/<td>/g, () => '<td data-label="' + labels[i++ % labels.length] + '">')
        return '<table class="t' + labels.length + '">' + cells + '</table>'
    })
}
function section(content) {
    const [intro, ...groups] = content.split(/(?=<h3 )/)
    return tableMarkup(intro + groups.map(group => '<section class="topic">' + group + '</section>').join(''))
}
const stars=Array.from({length:6},(_,i)=>'<ellipse cx="190" cy="127" rx="163" ry="54" transform="rotate(' +(-29+i*12)+ ' 190 127)" fill="none" stroke="#79c8bc" stroke-width="0.8"/>').join('')
const head=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="source-sha256" content="${digest}">
<title>RoteFabrik · Feature guide</title><style>
:root{--paper:#fcf7e9;--text:#092d32;--night:#092a30;--red:#a43618;--teal:#0b625d;--rule:#d6d2bd;scroll-behavior:smooth}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--text);font:17px/1.56 system-ui, sans-serif}a{color:var(--teal);text-underline-offset:3px;text-decoration-thickness:1px}a:hover{color:var(--red)}:focus-visible{outline:3px solid #d5743d;outline-offset:4px}header{background:var(--night);color:var(--paper)}
.wrap{max-width:1360px;width:94%;margin:auto}
header .wrap{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:45px 20px 46px}
header svg{width:31%;max-width:380px;flex-shrink:0}
h1,h2,h3,.tag{font-family:Georgia,'Times New Roman',serif;font-weight:400;letter-spacing:-.026em;line-height:1.09}
h1{margin:15px 0 9px;font-size:clamp(37px,5vw,76px)}
h1 em{color:#f6ae56}.tag{color:#f9bf79;font-size:clamp(18px,2.15vw,33px);font-style:italic}
.eyebrow,.num,th,nav b,.colophon,output,.mini{font:600 12px/1.4 ui-monospace,'Liberation Mono',monospace;letter-spacing:.075em;text-transform:uppercase}
.eyebrow{color:#91d4c1}header p{font-size:17px;max-width:62ch;color:#d7ded2;margin:18px 0 0}
.layout{display:grid;grid-template-columns:223px minmax(0,1fr);gap:46px;padding:35px 20px 56px}aside{min-width:0}nav{position:sticky;top:22px;max-height:calc(100vh - 40px);overflow-y:auto;padding:4px 6px 10px}
nav b{display:block;color:var(--red);margin:2px 0 14px}nav a{display:block;font-size:15px;color:var(--text);text-decoration:none;padding:6px 0}nav a.sub{padding:4px 0 4px 13px;font-size:13.5px;color:var(--teal);border-left:1px solid var(--rule)}
.num{color:var(--red);margin-right:10px}nav label{display:block;margin-top:23px;color:var(--red);font-weight:650;font-size:14px}
input{display:block;margin-top:7px;width:100%;background:#fffdf7;border:1px solid #81918a;color:var(--text);padding:10px;border-radius:5px;font:inherit;font-size:15px}
output{display:block;margin-top:9px;letter-spacing:.01em;text-transform:none;color:var(--teal)}
article{border-top:1px solid var(--rule);margin-top:46px;padding:34px 0 0}article:first-child{border-top:0;margin:0;padding:0}
h2,h3{scroll-margin-top:28px}h2{font-size:clamp(32px,3.3vw,49px);margin:0 0 18px}h3{font-size:30px;margin:36px 0 16px}
p{margin:0 0 17px;max-width:84ch}strong{color:var(--red);font-weight:650}
ul{padding-left:21px}li{margin-bottom:14px}li::marker{color:var(--red)}
table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.48;margin:22px 0;table-layout:fixed}
th,td{text-align:left;padding:14px 13px;vertical-align:top;border-bottom:1px solid var(--rule);overflow-wrap:anywhere}
th{letter-spacing:.04em;background:var(--night);color:#fff8e3;padding:12px 13px}
td:first-child,td:first-child code{font-weight:640;color:#8d351c}
tbody tr:nth-child(even){background:#f4eeda}tbody tr:hover{background:#f9e7c2}
.t3 th:nth-child(1){width:22%}.t3 th:nth-child(2){width:33%}
.t4 th:nth-child(1){width:23%}.t4 th:nth-child(2){width:33%}.t4 th:nth-child(3){width:23%}
.t3 th:nth-child(2){width:28%} pre {white-space:pre-wrap;background:#eae6d9;padding:16px 22px;overflow-wrap:anywhere;line-height:1.6;border-left:3px solid #118075}pre code{color:var(--night)}
code{font:500 .91em/1.5 ui-monospace,'DejaVu Sans Mono',monospace;color:#114e4e;overflow-wrap:anywhere}
table code{font-size:.9em}td:first-child code{font-size:.91em}
#two-examples+p,#two-examples+p+p{border-left:2px solid #d9974e;padding:6px 0 6px 20px;font-size:18px}
.colophon{border-top:1px solid var(--rule);margin-top:30px;padding-top:18px;letter-spacing:.055em;color:var(--teal)}
[hidden]{display:none!important}
@media(max-width:1050px){.layout{grid-template-columns:180px minmax(0,1fr);gap:22px;padding-inline:5px}td,th{padding:12px 9px}table{font-size:14.5px}}
@media(max-width:860px){.layout{display:block;padding:22px 4px}nav{position:static;max-height:none;overflow:visible;margin-bottom:26px}nav a{display:inline-block;margin-right:14px;font-size:14px}nav a.sub{display:none}nav label{margin-top:12px}header .wrap{padding:29px 8px}header svg{max-width:25%}h3{font-size:27px}input{font-size:16px}}
@media(max-width:680px){header svg{display:none}body{font-size:16px}header p{font-size:15px}h1{font-size:39px}article{margin-top:29px;padding-top:24px}table,tbody,tr,td{display:block}thead{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}tr{margin-bottom:13px;border:1px solid var(--rule)}td{border:0;padding:7px 13px;font-size:15px}td:first-child{padding-top:13px;font-weight:650;font-size:17px}td:last-child{padding-bottom:14px}td:not(:first-child)::before{display:block;content:attr(data-label);font:600 11px/1.4 ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--teal);margin-bottom:3px}}
@media(prefers-reduced-motion:reduce){:root{scroll-behavior:auto}}
@media print{.layout{display:block}.wrap{width:auto}aside,header svg{display:none}header,th,header p,.tag,.eyebrow,h1 em{color:black;background:white}header .wrap{padding:0 20px}h1{font-size:33px}body{background:white;font-size:10.5pt}h2{font-size:24pt}h3{font-size:17pt}h2,h3{break-after:avoid}table{font-size:9.5pt}td,th{padding:7px}tr{break-inside:avoid}a{color:inherit}}
</style></head><body id="top"><header><div class="wrap"><div>
<div class="eyebrow">Feature guide &nbsp; / &nbsp; 42 Blood geists + 3 grammars</div>
<h1>RoteFabrik</h1>
<div class="tag">What each feature does, why it exists and who it helps</div>
<p>A geist is a small program or grammar that suggests a way back into your Markdown notes. Read its prompts in the terminal or save a session and follow the links in Obsidian.</p></div>
<svg viewBox="0 0 380 250" aria-hidden="true">${stars}
<g stroke="#ffe0a0" fill="#092a30"><g transform="translate(62,148)rotate(-17)"><rect width="47" height="62" rx="2"/><path d="M8 12H36M8 22H30M8 32H35M8 42H22"/></g><g transform="translate(281,35)rotate(19)"><rect width="47" height="62" rx="2"/><path d="M8 12H36M8 22H30M8 32H35M8 42H22"/></g></g>
<g fill="none" stroke="#ff8054" stroke-width="3" transform="translate(190,127)"><path d="M-45 0H45M0 -45V45M-21 -21L21 21M-21 21L21 -21"/><circle r="19" stroke-width=".75"/></g></svg></div></header>
<div class="wrap layout"><aside><nav aria-label="Contents"><b>Contents</b>
${headings.map((id,i)=>'<a href="#'+id+'"><span class="num">0'+(i+1)+'</span>'+nav[i]+'</a>').join('')}
${categories.map((id,i)=>'<a class="sub" href="#'+id+'">'+topics[i]+'</a>').join('')}
<label for="q">Search this guide</label><input type="search" id="q" placeholder="Try “researcher”" autocomplete="off">
<output id="status" for="q" aria-live="polite"></output>
</nav></aside><main>`
const tail=`<p id="noresult" hidden>No matches. Try “editor”, “links”, “history” or a generator name.</p>
<footer class="colophon"><a href="#top">Back to the start ↑</a> &nbsp; · &nbsp; <a href="https://github.com/adewale/RoteFabrik/blob/main/docs/features.md">RoteFabrik on GitHub</a></footer></main></div>
<script>
const q=document.querySelector('#q'), statusLine=document.querySelector('#status');
const topics=[...document.querySelectorAll('.topic')], chapters=[...document.querySelectorAll('article')];
const leaves=[...document.querySelectorAll('article p,article pre,article tbody tr,article li')];
const plain=s=>s.toLowerCase().replace(/[_-]/g,' ');
const entries=leaves.map(e=>[e,plain(e.textContent+' '+e.closest('article').querySelector('h2').textContent+' '+(e.closest('section')?.querySelector('h3')?.textContent||''))]);
function searchGuide(){
 const terms=plain(q.value.trim()).split(/\\s+/);
 let count=0;
 for(const [e,key] of entries){e.hidden=!terms.every(term=>key.includes(term));if(!e.hidden)count++}
 for(const container of [...document.querySelectorAll('article table,article ul'),...topics,...chapters]){
 container.hidden=!container.querySelector('p:not([hidden]),pre:not([hidden]),tbody tr:not([hidden]),li:not([hidden])')
 }
 const n=document.querySelectorAll('.t4 tbody tr:not([hidden])').length;
 document.querySelector('#noresult').hidden=!!count;
 statusLine.textContent=q.value.trim()?count+(count===1?' match':' matches')+' · '+n+' of 45 geists':'45 geists · 7 groups'
}
q.addEventListener('input',()=>{searchGuide();if(scrollY>document.querySelector('main').offsetTop)window.scrollTo({top:document.querySelector('main').offsetTop-18,behavior:'instant'})});
for(const a of document.querySelectorAll('nav a,footer a'))a.addEventListener('click',()=>{q.value='';searchGuide()});
searchGuide()
</script></body></html>`
const output = head + parts.map(part => '<article>' + section(part) + '</article>').join('') + tail
process.stdout.write(output)
