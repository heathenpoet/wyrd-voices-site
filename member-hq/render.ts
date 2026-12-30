import type { Data, Song } from "./data.ts";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const fmt = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", ...o });

const CSS = `
:root{--cream:#FFF8ED;--stone:#C8BFB0;--slate:#526068;--night:#333C46;--black:#1b2026}
*{box-sizing:border-box;margin:0;padding:0}
html{font-size:112.5%;scroll-behavior:smooth;scroll-padding-top:4.2rem}
body{font-family:'Titillium Web',sans-serif;background:var(--cream);color:var(--night);line-height:1.55}
a{color:inherit}img{display:block;max-width:100%;height:auto}
h1,h2,h3{font-family:'Fraunces',Georgia,serif;font-weight:600;line-height:1.15}
.in{max-width:1100px;margin:0 auto;padding-inline:1.5rem}
.top{background:var(--black);color:var(--cream);font-size:.95rem;font-weight:600}.top .in{display:flex;justify-content:space-between;gap:1rem;padding-block:.6rem}.top a{text-decoration:none;padding:.35rem 0}.top a:hover{text-decoration:underline}
.sky{background:linear-gradient(rgba(43,51,60,.45),rgba(43,51,60,.86)),#2b333c url('/assets/img/hero-birds.jpg') center 25%/cover;color:var(--cream)}
.sky .in{padding-block:1.6rem 2.2rem}.sky img{width:min(58vw,300px);margin-bottom:2.6rem}
.sky h1{font-size:clamp(2.6rem,9vw,4.2rem)}
.next{font-size:1.2rem;margin-top:.5rem}.next b{font-weight:700}
.jump{position:sticky;top:0;z-index:5;background:var(--night);color:var(--cream)}.jump .in{display:flex;gap:1.5rem;overflow-x:auto}
.jump a{text-decoration:none;font-weight:600;white-space:nowrap;padding:.85rem 0;border-bottom:3px solid transparent}.jump a:hover{border-color:var(--cream)}
section{padding-block:3rem}section h2{font-size:clamp(2rem,6vw,2.8rem);margin-bottom:1.3rem}
.dark{background:var(--slate);color:var(--cream)}.stone{background:var(--stone)}
.songs{border-top:1px solid currentColor}
.song{border-bottom:1px solid currentColor}.song>summary,.song>.row{display:flex;justify-content:space-between;align-items:baseline;gap:.1rem 1.2rem;flex-wrap:wrap;padding:.85rem 0}
.song summary{cursor:pointer;list-style:none}.song summary::-webkit-details-marker{display:none}
.song b{font-size:1.2rem;font-weight:700}.song span{font-size:1rem}
.open{flex-basis:100%;font-weight:600;text-decoration:underline;text-underline-offset:3px}.song[open] .open::before{content:"Hide practice tracks"}.open::before{content:"Practice tracks"}
.tracks{padding:.2rem 0 1.4rem;display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}.tracks p{font-weight:600;margin-bottom:.35rem}.tracks audio{width:100%;display:block}
.note{padding:0 0 .9rem}
.dates{list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(6.4rem,1fr));gap:.5rem;margin-bottom:1rem}.dates li{border:1px solid var(--night);padding:.55rem .7rem;font-weight:600}.dates .gone{opacity:.45;text-decoration:line-through}.dates .now{background:var(--night);color:var(--cream)}
.split{display:grid;gap:2.5rem}h3{font-size:1.5rem;margin-bottom:.8rem}
.past+.past{margin-top:2.8rem}.past figure{margin-bottom:1.2rem}.past figure img{width:100%;aspect-ratio:16/8;object-fit:cover}figcaption{font-size:.85rem;margin-top:.35rem}
.set{columns:2 15rem;column-gap:2.5rem;padding-left:1.4rem}.set li{padding:.2rem 0 .2rem .2rem;break-inside:avoid}
.when{margin:-.5rem 0 1.1rem}
article+article{margin-top:2.8rem}.pics{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:.8rem;margin-top:1.5rem}.pics img{width:100%;aspect-ratio:3/2;object-fit:cover}.credit{font-size:.85rem;margin-top:.35rem}
.steps{padding-left:1.3rem;max-width:38em}.steps li{margin-bottom:.7rem;font-size:1.05rem}
.btns{display:flex;flex-wrap:wrap;gap:.8rem;margin-top:1.4rem}.btn{display:inline-block;border:2px solid var(--cream);background:none;color:inherit;font:inherit;font-weight:700;text-decoration:none;padding:.7rem 1.3rem;cursor:pointer}.btn:hover,.btn.full{background:var(--cream);color:var(--night)}
footer{background:var(--black);color:var(--cream);padding-block:2.2rem;font-size:1rem}footer p+p{margin-top:.5rem}
a:focus-visible,button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #FFD27A;outline-offset:3px}
.door{min-height:100vh;min-height:100svh;display:grid;align-items:center}.door .in{width:100%;max-width:560px;padding-block:3rem}
.door form{margin-top:1.4rem}.door label{font-weight:600;display:block;margin-bottom:.4rem}.door input{width:100%;font:inherit;font-size:1.15rem;padding:.75rem .9rem;border:0;background:var(--cream);color:var(--night);margin-bottom:1rem}
.door .bad{background:var(--cream);color:#8f1f14;font-weight:600;padding:.6rem .9rem;margin-top:1.2rem}.door .help{margin-top:1.8rem;font-size:1rem}
@media(max-width:480px){.jump .in{gap:0;justify-content:space-between}}
@media(min-width:850px){.split{grid-template-columns:1.5fr 1fr;gap:4rem}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
`;
const shell = (title: string, body: string) => `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive"><title>${title}</title>
<link rel="icon" href="/assets/img/favicon.ico"><meta name="theme-color" content="#1b2026">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Titillium+Web:wght@400;600;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>${body}</body></html>`;
const logo = `<a href="/"><img src="/assets/img/logo-horizontal-cream.png" alt="Wyrd Voices home page" width="1793" height="567"></a>`;

export const loginPage = (msg = "", closed = false) => shell("Member HQ | Wyrd Voices", `<main class="sky door"><div class="in">${logo}<h1>Member HQ</h1>
${msg ? `<p class="bad" role="alert">${esc(msg)}</p>` : ""}${closed ? "" : `<form method="post" action="/members/login"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required><button class="btn full">Come in</button></form>`}
<p class="help">Don't have the password? <a href="mailto:matt@wyrdvoices.co.uk">Email Matt</a>.<br>Not a member yet? <a href="/welcome.html">Your first session is free</a>.</p></div></main>`);

const row = (s: Song) => `<b>${esc(s.title)}</b><span>${esc(s.by)}</span>`;
const song = (s: Song) => s.tracks?.length
  ? `<details class="song"><summary>${row(s)}<span class="open"></span></summary>${s.note ? `<p class="note">${esc(s.note)}</p>` : ""}<div class="tracks">${s.tracks.map((t) => `<div><p>${esc(t.part)}</p><audio controls controlslist="nodownload" preload="none" src="${esc(t.src)}" aria-label="${esc(s.title + ", " + t.part)}"></audio></div>`).join("")}</div></details>`
  : `<div class="song"><div class="row">${row(s)}</div>${s.note ? `<p class="note">${esc(s.note)}</p>` : ""}</div>`;

export const hqPage = (d: Data, today = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" })) => {
  const next = d.term.dates.find((x) => x >= today);
  return shell("Member HQ | Wyrd Voices", `
<div class="top"><div class="in"><a href="/">Wyrd Voices website</a><a href="/members/logout">Log out</a></div></div>
<header class="sky"><div class="in">${logo}<h1>Member HQ</h1><p class="next">${next ? `Next rehearsal: <b>${fmt(next, { weekday: "long", day: "numeric", month: "long" })}, 7pm</b>` : "That's the end of term. See you soon."}</p></div></header>
<nav class="jump" aria-label="Member HQ"><div class="in"><a href="#term">This term</a><a href="#practice">Practice</a><a href="#songs">Songs</a><a href="#concerts">Concerts</a></div></nav>
<main>
<section id="term"><div class="in"><h2>${esc(d.term.name)}</h2><div class="split"><div><h3>What we're learning</h3><div class="songs">${d.term.songs.map(song).join("")}</div></div>
<div><h3>Rehearsals</h3><ul class="dates">${d.term.dates.map((x) => `<li class="${x < today ? "gone" : x === next ? "now" : ""}">${fmt(x, { day: "numeric", month: "short" })}</li>`).join("")}</ul><p>Tuesdays, 7pm to 8.45pm. Doors open at 6.45pm.<br>The Black Diamond, NN1 2JL.</p>${d.term.note ? `<p>${esc(d.term.note)}</p>` : ""}</div></div></div></section>
<section id="practice" class="dark"><div class="in"><h2>Practising at home</h2><ol class="steps"><li>Warm up first. Hum, slide up and down like a siren, and sing something gentle.</li><li>Listen to your part all the way through before you join in.</li><li>Sing along with your part, then try it against all the parts together.</li><li>Short and often is better than one long go. Stop if anything hurts.</li></ol>
<div class="btns"><a class="btn" href="https://youtu.be/9dVW9E40-Gw" target="_blank" rel="noopener">Ten-minute warm-up video</a></div></div></section>
<section id="songs"><div class="in"><h2>Songs we've sung</h2>${d.past.map((p) => `<div class="past"><h3>${esc(p.term)}</h3>${p.photo ? `<figure><img src="${esc(p.photo.src)}" alt="${esc(p.photo.alt)}" loading="lazy"><figcaption>${esc(p.photo.credit)}</figcaption></figure>` : ""}<div class="songs">${p.songs.map(song).join("")}</div></div>`).join("")}</div></section>
<section id="concerts" class="stone"><div class="in"><h2>Past concerts</h2>${d.concerts.map((c) => `<article><h3>${esc(c.title)}</h3><p class="when">${fmt(c.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, ${esc(c.venue)}</p><ol class="set">${c.set.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>${c.photos?.length ? `<div class="pics">${c.photos.map((x) => `<img src="${esc(x.src)}" alt="${esc(x.alt)}" loading="lazy">`).join("")}</div>${c.credit ? `<p class="credit">${esc(c.credit)}</p>` : ""}` : ""}</article>`).join("")}</div></section>
<section class="dark"><div class="in"><h2>Got a song idea?</h2><p>Send it over, with a link if you have one.</p><div class="btns"><a class="btn full" href="mailto:matt@wyrdvoices.co.uk?subject=Song%20idea">Suggest a song</a><a class="btn" href="https://membermojo.co.uk/wyrdvoices" target="_blank" rel="noopener">Your membership</a></div></div></section>
</main>
<footer><div class="in"><p>Please keep the password and practice tracks within the choir.</p><p><a href="mailto:matt@wyrdvoices.co.uk">matt@wyrdvoices.co.uk</a></p></div></footer>`);
};
