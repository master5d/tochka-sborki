import fs from 'node:fs'
const L=[
['road','Road','I work in the driver’s seat of autonomous vehicles. Before that, more than a decade of professional passenger driving.'],
['practice','Practice','Thirteen years as a coach. I used to teach Kundalini yoga, and I left the model where a student depends on the teacher.'],
['school','School','Tochka Sborki: an open, free course on building with AI, for people who never called themselves technical.'],
['voice','Voice','Dictation that follows Russian and English in one sentence, and a place to practise speaking. Both stay on your machine.'],
['agents','Agents','Rooms where people and their AI agents build together, and a lab where agents work under rules I wrote.'],
['shelves','Shelves','A library, a hand-sorted collection for designers and artists, and the question of how to teach taste to a machine.'],
]
const ix=Object.fromEntries(L.map((l,i)=>[l[0],i]))
const S=[
['Next','practice school agents','AI for practitioners: the first honest step','Free workshop at The Healing Society, East Nashville. Date to be announced.','Event'],
['Now','road','Autonomous vehicle operations','Rotating shifts. The work itself is confidential.','Day job'],
['Now','agents','pitch','Rooms for people and their agents: invite tickets, consent first, signed receipts.','ptch.dev'],
['Dec 2026','agents shelves','MindMap','A visual editor and project boards that live on your own computer.','Tool'],
['Dec 2026','practice voice','Melori','Voice practice with a live transcript, client consent and a practice journal.','App'],
['Oct 2026','shelves','inspo','428 links for designers, artists and makers, gathered over years of bookmarking.','Collection'],
['Sep 2026','shelves','The library','Shelves, formats and a wishlist.','Collection'],
['Aug 2026','practice school','The Assembly Point: from borrowed tools to a sovereign practice','','Essay'],
['Jul 2026','agents','viberuler','A ruler for people who build with AI. The whole lab now lives there.','viberuler.dev'],
['Jun 2026','voice agents','Echo: voice instead of keyboard, and how I built it myself','','Essay'],
['Jun 2026','agents shelves','A second brain: I query my own archive like a person','','Essay'],
['Jun 2026','practice school','A 1996 prophecy: knowledge at the press of a button, and the strength to hold yourself','','Essay'],
['Jun 2026','agents shelves','Design without drawing: how to install “taste” into AI agents','','Essay'],
['May 2026','practice school','Tochka Sborki. Prologue','Not a programming course. A course in reassembling yourself.','Essay'],
]
const bars=(from,to,cut)=>L.map((l,i)=>i>=from&&i<to?`<i class="bar ${l[0]}" style="--i:${i}"></i>`:'').join('')
const vec=L.map((l,i)=>`<li class="row vec" data-l="${l[0]}"><div class="lanes" aria-hidden="true">${bars(0,i)}<i class="bend ${l[0]}" style="--i:${i}"></i></div><button aria-pressed="false"><b class="t-${l[0]}">${l[1]}</b><span>${l[2]}</span></button></li>`).join('')
let prev=''
const st=S.map(([d,ls,t,s,k])=>{const a=ls.split(' ').map(x=>ix[x]),mn=Math.min(...a),mx=Math.max(...a);const dd=d===prev?'':d;prev=d
return `<li class="row st" data-l="${ls}"><div class="lanes" aria-hidden="true">${bars(0,6)}${mx>mn?`<i class="cap" style="--a:${mn};--b:${mx}"></i>`:''}${a.map(i=>`<i class="dot ${L[i][0]}" style="--i:${i}"></i>`).join('')}</div><time>${dd}</time><a href="#"><strong>${t}</strong>${s?`<span>${s}</span>`:''}</a><em>${k}</em></li>`}).join('')
fs.writeFileSync('home.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Alexander Mamaev</title><style>
@font-face{font-family:M;src:url(MedeoSansVariable.woff2);font-weight:100 900}@font-face{font-family:Mm;src:url(MedeoMonoVariable.woff2);font-weight:100 900}
:root{--bg:#f3f6f5;--ink:#14161a;--mut:#555c63;--line:#cfd6d5;--road:#00794d;--practice:#e0560a;--school:#0068b8;--voice:#c8206a;--agents:#14161a;--shelves:#7048d6;--gap:54px;--w:10px;--pad:max(40px,calc((100vw - 1240px)/2))}
*{box-sizing:border-box;margin:0}body{background:var(--bg);color:var(--ink);font:400 18px/1.5 M,sans-serif}a{color:inherit;text-decoration:none}
header,main,footer{padding-inline:var(--pad)}header{display:flex;gap:28px;align-items:center;padding-block:24px;font-size:16px;font-weight:500}header b{margin-right:auto;font-weight:700}header .ext{color:var(--school)}
h1{font-size:clamp(56px,11.6vw,168px);line-height:.86;letter-spacing:-.045em;font-weight:800;padding:56px 0 40px;margin-left:-.05em}
.intro{display:grid;grid-template-columns:1fr 1fr;gap:56px;padding-bottom:72px;max-width:1100px}.intro p{font-size:21px;line-height:1.5;text-wrap:pretty}.intro p+p{color:var(--mut)}
ol{list-style:none;padding:0}.row{display:grid;grid-template-columns:calc(var(--gap)*6) 1fr;position:relative;align-items:stretch}
.lanes{position:relative}.lanes i{position:absolute;display:block}
.bar{left:calc(var(--i)*var(--gap));width:var(--w);top:-1px;bottom:-1px}
.bend{left:calc(var(--i)*var(--gap));right:20px;top:44px;bottom:-1px;border:0 solid;border-width:var(--w) 0 0 var(--w);border-radius:30px 0 0 0;color:inherit}
${L.map(l=>`.bar.${l[0]}{background:var(--${l[0]})}.bend.${l[0]}{border-color:var(--${l[0]})}.dot.${l[0]}{border-color:var(--${l[0]})}.t-${l[0]}{color:var(--${l[0]})}`).join('')}
.vec button{all:unset;cursor:pointer;display:grid;grid-template-columns:300px 1fr;gap:32px;padding:16px 0 20px;align-items:center}.vec b{font-size:60px;line-height:1.1;letter-spacing:-.035em;font-weight:750}.vec span{color:var(--ink);max-width:54ch;text-wrap:pretty}
.vec button:focus-visible{outline:3px solid var(--school);outline-offset:4px}
.st{grid-template-columns:calc(var(--gap)*6) 110px 1fr 120px}.st>*:not(.lanes){padding:22px 0}.st time{color:var(--mut);font-size:16px;padding-top:25px!important}.st strong{display:block;font-size:24px;line-height:1.25;font-weight:650;letter-spacing:-.012em;max-width:30ch;text-wrap:balance}.st a span{color:var(--mut);display:block;margin-top:4px;max-width:56ch}.st a:hover strong{text-decoration:underline;text-underline-offset:4px}.st em{font-style:normal;color:var(--mut);font-size:16px;text-align:right;padding-top:25px!important}
.dot{width:24px;height:24px;border:6px solid;border-radius:50%;background:var(--bg);left:calc(var(--i)*var(--gap) + var(--w)/2 - 12px);top:26px}
.cap{left:calc(var(--a)*var(--gap) + var(--w)/2 - 17px);width:calc((var(--b) - var(--a))*var(--gap) + 34px);height:34px;top:21px;border:4px solid var(--ink);border-radius:17px;background:var(--bg)}
.first{margin-top:0}.gap{height:56px}
.end{display:grid;grid-template-columns:calc(var(--gap)*6) 1fr}.end .lanes{height:100%}.end .bar{bottom:auto;height:60px}.end .stop{left:calc(var(--i)*var(--gap) - 9px);width:28px;height:var(--w);top:58px}
.end div+div{padding:44px 0 90px}.end h2{font-size:44px;line-height:1.1;letter-spacing:-.03em;font-weight:750;margin-bottom:20px}.btn{display:inline-block;background:var(--ink);color:var(--bg);padding:14px 24px;border-radius:4px;font-weight:600;margin-right:20px}.txt{text-decoration:underline;text-underline-offset:4px;margin-right:20px}
footer{display:flex;gap:28px;border-top:1px solid var(--line);padding-block:28px;color:var(--mut);font-size:16px}footer span{margin-right:auto}
.on [data-l]{transition:opacity .2s}.on .dim>*:not(.lanes){opacity:.28}.on .bar:not(.hot),.on .bend:not(.hot){opacity:.18}
@media(max-width:760px){:root{--gap:15px;--w:5px;--pad:20px}body{font-size:17px}header{gap:16px;flex-wrap:wrap}header b{width:100%}h1{padding:28px 0 24px}.intro{grid-template-columns:1fr;gap:18px;padding-bottom:40px}.intro p{font-size:18px}
.row,.end{grid-template-columns:calc(var(--gap)*6 + 12px) 1fr}.vec button{grid-template-columns:1fr;gap:2px;padding:12px 0 16px}.vec b{font-size:38px}.bend{top:32px;right:10px;border-radius:14px 0 0 0}
.st{grid-template-columns:calc(var(--gap)*6 + 12px) 1fr auto}.st .lanes{grid-row:1/3}.st time{grid-column:2;grid-row:1;padding:16px 0 0!important;font-size:15px}.st em{grid-column:3;grid-row:1;padding:16px 0 0!important;font-size:15px}.st time:empty{display:block}.st a{grid-column:2/4;grid-row:2;padding:2px 0 14px!important}.st strong{font-size:20px}
.dot{width:13px;height:13px;border-width:3.5px;left:calc(var(--i)*var(--gap) + var(--w)/2 - 6.5px);top:22px}.cap{height:21px;top:18px;border-width:2.5px;left:calc(var(--a)*var(--gap) + var(--w)/2 - 10.5px);width:calc((var(--b) - var(--a))*var(--gap) + 21px)}.end .stop{width:13px;left:calc(var(--i)*var(--gap) - 4px)}.end h2{font-size:32px}.end .btn{display:table;margin:0 0 16px}.end .txt{display:table;margin:0 0 10px}.st time:empty{min-height:39px}footer{flex-wrap:wrap}footer span{width:100%}}
</style><body><header><b>mamaev.coach</b><a href="#">Writing</a><a href="#">Events</a><a href="#">Work with me</a><a href="#">About</a><a class="ext" href="https://viberuler.dev">The lab ↗</a><a href="#" lang="ru">Русский</a></header>
<main><h1>Alexander Mamaev</h1><div class="intro"><p>I deliberately left the teacher-dependency model. Not because the path was bad, but because a strong teacher raises another teacher, not a follower.</p><p>The same principle now lives in the tools I build: AI amplifies your voice, it doesn’t replace it.</p></div>
<ol id="map">${vec}<li class="row gap" aria-hidden="true"><div class="lanes">${bars(0,6)}</div></li>${st}</ol>
<div class="end"><div class="lanes" aria-hidden="true">${bars(0,6)}${L.map((l,i)=>`<i class="bar stop ${l[0]}" style="--i:${i}"></i>`).join('')}</div><div><h2>Get on at any station</h2><a class="btn" href="#">Book a free call</a><a class="txt" href="#">Telegram</a><a class="txt" href="#">sasha@mamaev.coach</a></div></div></main>
<footer><span>Alexander Mamaev, Nashville</span><a href="#">viberuler.dev</a><a href="#">GitHub</a><a href="#">LinkedIn</a><a href="#">RSS</a></footer>
<script>const m=document.getElementById('map');m.onclick=e=>{const b=e.target.closest('.vec button');if(!b)return;const l=b.parentNode.dataset.l,was=b.getAttribute('aria-pressed')==='true';m.querySelectorAll('.vec button').forEach(x=>x.setAttribute('aria-pressed',x===b&&!was));m.classList.toggle('on',!was);m.querySelectorAll('[data-l]').forEach(r=>r.classList.toggle('dim',!r.dataset.l.split(' ').includes(l)));m.querySelectorAll('.bar,.bend').forEach(r=>r.classList.toggle('hot',r.classList.contains(l)))};if(location.hash)document.querySelector('[data-l='+location.hash.slice(1)+'] button').click()</script>`)
