'use strict';
/* Fokusdex – STENGESKJERMEN (vinterpause, Jazz 14.12: «stenge appen etter helgen … la oss si søndag»; V2_PLAN, åpne spørsmål 3).
   Lastes i <head> rett etter look.js, før alt annet. Fra datoen STENG.AT (lokal dato, søndag 20.12) vises en rolig skjerm i stedet for appen:
   «Winter break» over kveldsbyen i hele skjermen, med Pokémon som sover under lyktene, og en teaser for v2 som bare er bilder (stjernebilder: to
   verdener, kveldsbyen og en ny modus, og til slutt tennes «January»), uten lyd.
   LAGRINGEN ER URØRT: når appen er stengt (STENG.on), lastes ikke lagringen (load i ui.js), synken kobles ikke til (ghLoad), og save(), ghPull() og
   ghPush() i game.js gjør ingenting. Det som ligger i localStorage (fokusdex.v1) og i vennens repo, står som det var, så v2 kan fortsette derfra
   eller starte på nytt.
   Unntakene (appen vises som før):
   - ?beta=1 i adressen: huskes på enheten (fokusdex.beta), så Hjem-skjerm-appen også slipper inn etterpå. ?beta=0 glemmer det.
   - Eieren: Sync koblet til eierens eget repo (samme regel som isAdmin i game.js, lest rett fra fokusdex.gh, siden game.js ikke er lastet ennå).
   - ?steng=1 viser skjermen uansett dato og unntak (forhåndsvisning, filmen); ?steng=0 skjuler den uansett.
   AT = '' slår stengingen av (v2: fjern fila, linja i index.html og i sw.js, og vaktene merket STENG i game.js og ui.js).
   Står appen åpen over datoen, stenges den neste gang den kommer fram igjen, når ingen økt eller kamp er i gang (S.timer, BT.B). */
const STENG = {
  AT: '2026-12-20',
  BK: 'fokusdex.beta',
  on: false,
  q() { try { return new URLSearchParams(location.search); } catch (_) { return new URLSearchParams(''); } },
  day(d) { d = d || new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
  due(d) { return !!STENG.AT && STENG.day(d) >= STENG.AT; },
  beta() {
    const b = STENG.q().get('beta');
    try { if (b === '1') localStorage.setItem(STENG.BK, '1'); else if (b === '0') localStorage.removeItem(STENG.BK); return localStorage.getItem(STENG.BK) === '1'; } catch (_) { return b === '1'; }
  },
  /* Som isAdmin() i game.js: Sync er koblet (ok) til et repo på eierens konto, uten et vennenavn bak «save» i reponavnet. */
  admin() {
    let g = null; try { g = JSON.parse(localStorage.getItem('fokusdex.gh') || 'null'); } catch (_) {}
    if (!g || !g.ok || !g.t || !g.repo) return false;
    const [own, nm] = String(g.repo).split('/').map(s => String(s || '').trim());
    return own.toLowerCase() === 'mwalderhaug' && !/save[_-]+[A-Za-z0-9]/i.test(nm || '');
  },
  closed() {
    const s = STENG.q().get('steng');
    if (s === '1') return true;
    if (s === '0') return false;
    return STENG.due() && !STENG.beta() && !STENG.admin();
  },
  /* ---------- Bildet: kveldsbyen i hele skjermen ----------
     Bakgrunnen er kveldsbyen (svungne tak, et tårn, fjell bak), og under lyktene på plassen sover en Snorlax med en Munchlax ved siden av, mens en Eevee
     sitter ved lyktestolpen og blunker sakte. Bildene av Pokémon hentes fra PokeAPI når skjermen vises, som resten av appen (ui.js: SPR), og ligger
     ikke i repoet. Uten nett vises byen uten dem (øyelokkene og z-ene vises bare når bildet er lastet: klassen ok).
     TEASEREN er stjernebilder over byen, tegnet som lys, ett om gangen i en sløyfe på 24 s (STENG.T): to verdener (0 s), kveldsbyen (6 s, vinduene i
     byen tennes samtidig ett og ett), merket med åtte typeplasser som fylles (12 s), og til slutt tennes «January» i teksten som et lys (18 s). Ingen lyd. */
  T: 24,
  SPR: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/',
  town() {
    const R = (a, b) => a + Math.random() * (b - a), T = STENG.T;
    const roof = (x, y, w, d, c) => `<path d="M${x - d},${y + 4} Q${x + 2},${y + 2} ${x + 6},${y - 10} L${x + w - 6},${y - 10} Q${x + w - 2},${y + 2} ${x + w + d},${y + 4} Z" fill="${c}"/>`;
    /* Husene: [x, bredde, høyde] langs plassen. Bakerste rad lysere og mindre, fremste rad (på sidene) mørkere. Vinduene: noen lyser hele tiden,
       noen tennes ett og ett mens kveldsbyen tegnes på himmelen (st-wl). */
    let back = '', front = '', wi = 0;
    const house = (x, w, h, base, body, rc, k) => {
      const y = base - h; let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${body}"/>` + roof(x, y, w, 12 * k, rc);
      const n = Math.max(1, Math.floor(w / 26)), rows = h > 70 ? 2 : 1;
      for (let r = 0; r < rows; r++) for (let j = 0; j < n; j++) {
        const lit = (x * 7 + j * 3 + r) % 3 !== 0, cx = x + (j + .5) * w / n - 5 * k, cy = y + 16 + r * 30;
        s += lit ? `<rect class="st-w" x="${cx.toFixed(1)}" y="${cy}" width="${10 * k}" height="${9 * k}" rx="2"/>` : `<rect class="st-wl" x="${cx.toFixed(1)}" y="${cy}" width="${10 * k}" height="${9 * k}" rx="2" style="animation-delay:${(6.8 + (wi++ % 12) * .38).toFixed(2)}s"/>`;
      }
      return s;
    };
    [[10, 70, 70], [92, 56, 96], [160, 80, 60], [252, 60, 84], [322, 70, 66], [404, 52, 92], [466, 78, 62], [770, 64, 80], [846, 78, 58], [936, 56, 94], [1004, 80, 64], [1096, 60, 86], [1166, 50, 64]]
      .forEach(([x, w, h]) => { back += house(x, w, h, 296, '#3d3068', '#2f2654', 1); });
    [[150, 96, 120], [262, 120, 96], [830, 110, 110], [956, 124, 90], [1092, 100, 118]].forEach(([x, w, h]) => { front += house(x, w, h, 312, '#271f45', '#1c1634', 1.2); });
    /* Tårnet (pagoden) bak lyktene */
    let pag = `<rect x="676" y="104" width="48" height="192" fill="#33295c"/>`;
    [[104, 48], [152, 60], [206, 72]].forEach(([y, w], i) => { pag += roof(700 - w / 2, y, w, 16, '#221a40'); pag += `<rect class="st-w" x="694" y="${y + 14}" width="12" height="16" rx="3"/>`; });
    pag += `<path d="M700,104 L700,80" stroke="#221a40" stroke-width="3"/><circle cx="700" cy="78" r="3" fill="#f2cf74"/>`;
    /* Lyktesnora mellom to stolper, og lyktene som henger fra den (en kvadratisk kurve fra P0 via P1 til P2). */
    const P0 = [450, 142], P1 = [605, 178], P2 = [760, 142], B = t => [0, 1].map(k => (1 - t) * (1 - t) * P0[k] + 2 * (1 - t) * t * P1[k] + t * t * P2[k]);
    let lan = ''; [.12, .26, .4, .54, .68, .82].forEach((t, i) => { const [x, y] = B(t);
      lan += `<g class="st-lan" style="transform-origin:${x.toFixed(1)}px ${y.toFixed(1)}px;animation-delay:${(-i * .8).toFixed(1)}s"><line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + 7).toFixed(1)}" stroke="#4b3b6c" stroke-width="1.5"/>
        <circle cx="${x.toFixed(1)}" cy="${(y + 17).toFixed(1)}" r="24" fill="url(#stLg)"/><rect x="${(x - 8).toFixed(1)}" y="${(y + 7).toFixed(1)}" width="16" height="20" rx="7" fill="${i % 2 ? '#f08a5d' : '#f4a259'}"/>
        <rect x="${(x - 4).toFixed(1)}" y="${(y + 6).toFixed(1)}" width="8" height="3" fill="#6d3f33"/><rect x="${(x - 4).toFixed(1)}" y="${(y + 25).toFixed(1)}" width="8" height="3" fill="#6d3f33"/></g>`; });
    const post = x => `<rect x="${x - 3}" y="136" width="6" height="168" fill="#221a3d"/><rect x="${x - 7}" y="132" width="14" height="6" rx="2" fill="#221a3d"/>`;
    /* Pokémon: bildene er 96 × 96 pikselkunst, tegnet skarpt. Pusten: en langsom skalering fra føttene (st-br). Eevee er speilvendt (ser mot de som sover),
       og øyelokkene hennes er små rektangler i pelsfargen over øynene i bildet (piksel 33–35 og 42–44), som vises et øyeblikk av og til (st-bl). */
    const img = (id, w) => `<image href="${STENG.SPR}${id}.png" width="${w}" height="${w}" class="st-px" onload="this.closest('.st-pk').classList.add('ok')"/>`;
    const mons = `
      <ellipse cx="578" cy="304" rx="58" ry="8" fill="#1d1638" opacity=".35"/><ellipse cx="676" cy="306" rx="26" ry="5" fill="#1d1638" opacity=".35"/><ellipse cx="478" cy="306" rx="24" ry="5" fill="#1d1638" opacity=".35"/>
      <g class="st-pk" transform="translate(500,174)"><g class="st-br" style="animation-duration:4.8s">${img(143, 150)}</g>
        <g class="st-zz"><text x="116" y="46" style="animation-delay:0s">z</text><text x="116" y="46" style="animation-delay:1.6s">z</text><text x="116" y="46" style="animation-delay:3.2s">z</text></g></g>
      <g class="st-pk" transform="translate(616,216)"><g class="st-br" style="animation-duration:3.9s;animation-delay:-1.2s">${img(446, 120)}</g></g>
      <g class="st-pk" transform="translate(540,222) scale(-1.25,1.25)"><g class="st-br" style="animation-duration:5.4s;animation-delay:-2s">${img(133, 96)}
        <g class="st-bl"><rect x="33" y="42" width="3" height="4" fill="#d59c4a"/><rect x="33" y="44" width="3" height="1" fill="#523120"/><rect x="42" y="43" width="3" height="5" fill="#d59c4a"/><rect x="42" y="46" width="3" height="1" fill="#523120"/></g></g></g>`;
    return `<svg class="st-town" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs>
        <linearGradient id="stGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9bde6"/><stop offset=".3" stop-color="#8f80bd"/><stop offset=".75" stop-color="#43386c"/><stop offset="1" stop-color="#2a2350"/></linearGradient>
        <radialGradient id="stLg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffc47e" stop-opacity=".6"/><stop offset=".45" stop-color="#ffb36b" stop-opacity=".2"/><stop offset="1" stop-color="#ffb36b" stop-opacity="0"/></radialGradient>
        <radialGradient id="stPool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd59a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd59a" stop-opacity="0"/></radialGradient></defs>
      <path d="M0,256 L120,182 L262,236 L410,164 L560,226 L700,150 L866,222 L1010,170 L1200,246 L1200,300 L0,300 Z" fill="#6a5896" opacity=".5"/>
      ${back}${pag}
      <path d="M0,300 Q600,284 1200,300 L1200,500 L0,500 Z" fill="url(#stGr)"/>
      <ellipse class="st-pool" cx="605" cy="306" rx="230" ry="34" fill="url(#stPool)"/>
      ${front}${post(450)}${post(760)}
      <path d="M${P0[0]},${P0[1]} Q${P1[0]},${P1[1]} ${P2[0]},${P2[1]}" fill="none" stroke="#4b3b6c" stroke-width="1.6"/>${lan}
      ${mons}
    </svg>`;
  },
  /* Stjernebildene (teaseren): tegnes som lys med stroke-dashoffset (pathLength 1), ett om gangen. */
  cons() {
    const c = 'M%x,%y a%r,%r 0 1,0 %d,0 a%r,%r 0 1,0 -%d,0'.replace(/%r/g, 36).replace(/%d/g, 72);
    const circ = (x, y) => c.replace('%x', x - 36).replace('%y', y);
    const ln = (d, k) => `<path class="st-ln" pathLength="1" d="${d}" style="animation-delay:${k}s"/>`;
    const dot = (x, y, r, k) => `<circle class="st-sd" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${k}s"/>`;
    /* 1. To verdener: dagen (stråler) og natten (en månesigd), som overlapper i midten. */
    let rays = ''; for (let i = 0; i < 7; i++) { const a = Math.PI * (.62 + i / 6 * .76), x1 = 108 + Math.cos(a) * 42, y1 = 92 - Math.sin(a) * 42, x2 = 108 + Math.cos(a) * 52, y2 = 92 - Math.sin(a) * 52;
      rays += `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} `; }
    const c1 = `<g class="st-c" style="animation-delay:0s">${ln(circ(108, 92), 0)}${ln(circ(192, 92), .4)}${ln(rays, .9)}${ln('M206,68 A26,26 0 1,0 206,116 A32,32 0 0,1 206,68', 1.2)}
      ${dot(150, 63, 2.6, 1.6)}${dot(150, 121, 2.6, 1.7)}${dot(108, 92, 1.8, 1.8)}${dot(226, 74, 1.4, 1.9)}</g>`;
    /* 2. Kveldsbyen: husene med svungne tak og tårnet. */
    const town = 'M24,132 L276,132 M32,132 L32,106 Q36,106 40,98 L62,98 Q66,106 70,106 L70,132 M78,132 L78,98 Q82,98 86,90 L104,90 Q108,98 112,98 L112,132 ' +
      'M132,132 L132,108 Q124,108 122,104 L178,104 Q176,108 168,108 L168,132 M136,104 L136,84 Q128,84 126,80 L174,80 Q172,84 164,84 L164,104 M140,80 L140,62 Q133,62 131,58 L169,58 Q167,62 160,62 L160,80 M150,58 L150,42 ' +
      'M188,132 L188,100 Q192,100 196,92 L216,92 Q220,100 224,100 L224,132 M232,132 L232,110 Q236,110 240,102 L262,102 Q266,110 270,110 L270,132';
    let wn = ''; [[51, 116], [95, 108], [95, 122], [150, 120], [150, 94], [150, 72], [206, 110], [206, 122], [251, 120]].forEach(([x, y], i) => { wn += dot(x, y, 2, 6 + 1.6 + i * .32); });
    const c2 = `<g class="st-c" style="animation-delay:6s">${ln(town, 6)}${wn}${dot(150, 40, 2.4, 8.4)}</g>`;
    /* 3. Merket (den nye modusen) med åtte typeplasser i en bue, som fylles med farger én etter én. */
    const col = ['#f08a5d', '#5aa9f2', '#6cc67a', '#f2cf4a', '#e98ad0', '#7fd6e6', '#9a7bea', '#c9a27a'];
    let sl = ''; col.forEach((cl, i) => { const a = Math.PI * (1.1 - i / 7 * 1.2), x = 150 + Math.cos(a) * 112, y = 92 - Math.sin(a) * 74;
      sl += `<path class="st-ln" pathLength="1" d="M${(x - 7).toFixed(1)},${y.toFixed(1)} a7,7 0 1,0 14,0 a7,7 0 1,0 -14,0" style="animation-delay:${(12.6 + i * .12).toFixed(2)}s"/><circle class="st-ty" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${cl}" style="animation-delay:${(14 + i * .42).toFixed(2)}s"/>`; });
    const c3 = `<g class="st-c" style="animation-delay:12s">${ln('M150,40 L184,52 Q186,104 150,132 Q114,104 116,52 Z', 12)}${ln('M150,66 l6,14 14,6 -14,6 -6,14 -6,-14 -14,-6 14,-6 Z', 12.8)}${sl}</g>`;
    return `<svg class="st-cons" viewBox="0 0 300 160" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${c1}${c2}${c3}</svg>`;
  },
  css() { return `
html.steng-on,html.steng-on body{background:#2a2552;overflow:hidden}
html.steng-on body>*:not(#steng){display:none!important}
#steng{position:fixed;inset:0;z-index:2147483000;overflow:hidden;color:#fbf7ff;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Rounded","Segoe UI",system-ui,sans-serif;
  background:radial-gradient(90% 40% at 50% 0%,#3f3577 0%,transparent 75%),linear-gradient(180deg,#221d47 0%,#3b3170 34%,#6c5592 58%,#b88896 74%,#d9a596 82%)}
#steng .st-stars{position:absolute;left:0;right:0;top:0;height:56%;pointer-events:none}
#steng .st-stars i{position:absolute;left:var(--x);top:var(--y);width:var(--s);height:var(--s);border-radius:50%;background:#fff;animation:stTw var(--t) ease-in-out var(--d) infinite}
#steng .st-moon{position:absolute;top:calc(env(safe-area-inset-top) + 64px);right:9%;width:30px;height:30px;border-radius:50%;box-shadow:inset -9px 4px 0 0 #fff0cf,0 0 24px 4px rgba(255,236,200,.18)}
#steng .st-brand{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 16px);display:flex;align-items:center;justify-content:center;gap:8px;font-size:15px;font-weight:600;letter-spacing:.02em;opacity:.85}
#steng .st-brand svg{width:22px;height:22px}
#steng .st-cons{position:absolute;left:0;right:0;margin:auto;top:calc(env(safe-area-inset-top) + 66px);width:min(100%,460px);height:36vh;filter:drop-shadow(0 0 3px rgba(255,220,150,.75))}
#steng .st-town{position:absolute;left:0;bottom:0;width:100%;height:64vh}
/* Korte skjermer (iPhone SE): byen litt større, så Pokémon står over teksten. */
@media (max-height:720px){#steng .st-town{height:73vh}#steng .st-cons{height:30vh;top:calc(env(safe-area-inset-top) + 52px)}}
#steng .st-snow{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#steng .st-snow i{position:absolute;top:-12px;left:var(--x);width:var(--s);height:var(--s);border-radius:50%;background:#fff;opacity:var(--o);animation:stFall var(--t) linear var(--d) infinite;will-change:transform}
#steng .st-txt{position:absolute;left:0;right:0;bottom:0;padding:44px 22px calc(env(safe-area-inset-bottom) + 22px);text-align:center;
  background:linear-gradient(180deg,rgba(34,27,64,0) 0%,rgba(34,27,64,.5) 40%,rgba(30,24,58,.72) 100%);text-shadow:0 1px 10px rgba(20,12,40,.55)}
#steng .st-txt>*{max-width:360px;margin-left:auto;margin-right:auto;text-wrap:balance}
#steng h1{font-size:28px;line-height:1.1;margin:0 0 8px;font-weight:700;letter-spacing:-.01em}
#steng p{margin:0 0 6px;font-size:15px;line-height:1.4;color:rgba(255,250,255,.92)}
#steng p.st-save{font-size:13.5px;color:rgba(255,250,255,.78)}
#steng .st-end{margin-top:8px;font-size:13px;color:rgba(255,248,240,.85)}
#steng .st-end b{color:#f6d27a;font-weight:400}
#steng .st-jan{animation:stJan ${STENG.T}s ease-in-out 18s infinite;border-radius:6px}
.st-c{opacity:0;animation:stC ${STENG.T}s ease-in-out infinite}
.st-ln{fill:none;stroke:#fff1c8;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 1;stroke-dashoffset:1;animation:stDraw ${STENG.T}s ease-in-out infinite}
.st-sd{fill:#fff6da;opacity:0;animation:stSd ${STENG.T}s ease-in-out infinite}
.st-ty{opacity:0;animation:stSd ${STENG.T}s ease-in-out infinite}
.st-w{fill:#ffcf7a;opacity:.85}
.st-wl{fill:#ffcf7a;opacity:.14;animation:stWl ${STENG.T}s ease-in-out infinite}
.st-lan{animation:stSway 4.4s ease-in-out infinite}
.st-pool{animation:stPool 5s ease-in-out infinite}
.st-px{image-rendering:-webkit-optimize-contrast;image-rendering:pixelated}
.st-br{transform-box:fill-box;transform-origin:50% 100%;animation:stBr 4.8s ease-in-out infinite}
.st-bl{opacity:0;animation:stBl 7s steps(1) infinite}
.st-pk:not(.ok) .st-bl,.st-pk:not(.ok) .st-zz{display:none}
.st-zz text{font:600 14px -apple-system,system-ui,sans-serif;fill:#efe6ff;opacity:0;animation:stZ 4.8s ease-out infinite}
@keyframes stC{0%{opacity:0}3%{opacity:1}22%{opacity:1}26.5%{opacity:0}100%{opacity:0}}
@keyframes stDraw{0%{stroke-dashoffset:1}10%{stroke-dashoffset:0}100%{stroke-dashoffset:0}}
@keyframes stSd{0%{opacity:0;transform:scale(.3)}3%{opacity:1;transform:scale(1)}100%{opacity:1}}
@keyframes stWl{0%{opacity:.14}2%{opacity:1}22%{opacity:1}28%{opacity:.14}100%{opacity:.14}}
@keyframes stJan{0%{color:inherit;text-shadow:0 1px 10px rgba(20,12,40,.55)}8%{color:#ffd77e;text-shadow:0 0 12px rgba(255,205,120,.9),0 0 26px rgba(255,190,110,.55)}18%{color:#ffd77e;text-shadow:0 0 12px rgba(255,205,120,.9),0 0 26px rgba(255,190,110,.55)}24%{color:inherit;text-shadow:0 1px 10px rgba(20,12,40,.55)}100%{color:inherit}}
@keyframes stTw{0%,100%{opacity:.25}50%{opacity:.95}}
@keyframes stSway{0%,100%{transform:rotate(-3.5deg)}50%{transform:rotate(3.5deg)}}
@keyframes stPool{0%,100%{opacity:.8}50%{opacity:1}}
@keyframes stBr{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,1.03)}}
@keyframes stBl{0%{opacity:0}90%{opacity:1}93%{opacity:0}}
@keyframes stZ{0%{opacity:0;transform:translate(0,0)}15%{opacity:.85}70%{opacity:0;transform:translate(10px,-26px)}100%{opacity:0;transform:translate(10px,-26px)}}
@keyframes stFall{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(18px,110vh,0)}}
.st-sd,.st-ty,.st-zz text{transform-box:fill-box;transform-origin:center}
@media (prefers-reduced-motion:reduce){
  .st-c,.st-ln,.st-sd,.st-ty,.st-wl,.st-lan,.st-pool,.st-br,.st-bl,.st-zz text,#steng .st-jan,#steng .st-stars i,#steng .st-snow i{animation:none!important}
  .st-c{display:none}#steng .st-snow{display:none}.st-wl{opacity:.85}#steng .st-jan{color:#ffe3a0}
}`; },
  show() {
    STENG.on = true;
    const r = document.documentElement; r.classList.add('steng-on');
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', '#221d47');
    const st = document.createElement('style'); st.id = 'steng-css'; st.textContent = STENG.css(); document.head.appendChild(st);
    const draw = () => {
      if (document.getElementById('steng')) return;
      const ph = innerWidth <= 480, Rn = Math.random; let sn = '', sk = '';
      for (let i = 0, n = ph ? 14 : 24; i < n; i++) sn += `<i style="--x:${((i + Rn()) * 100 / n).toFixed(1)}%;--s:${(2 + Rn() * 3).toFixed(1)}px;--o:${(.3 + Rn() * .4).toFixed(2)};--t:${(10 + Rn() * 8).toFixed(1)}s;--d:${(-Rn() * 18).toFixed(1)}s"></i>`;
      for (let i = 0, n = ph ? 22 : 40; i < n; i++) sk += `<i style="--x:${(Rn() * 100).toFixed(1)}%;--y:${(Rn() * 100).toFixed(1)}%;--s:${(1 + Rn() * 1.6).toFixed(1)}px;--t:${(2.6 + Rn() * 3).toFixed(1)}s;--d:${(-Rn() * 5).toFixed(1)}s"></i>`;
      const el = document.createElement('div'); el.id = 'steng'; el.setAttribute('role', 'main');
      el.innerHTML = `<div class="st-stars" aria-hidden="true">${sk}</div><div class="st-moon" aria-hidden="true"></div>
        ${STENG.town()}${STENG.cons()}<div class="st-snow" aria-hidden="true">${sn}</div>
        <div class="st-brand"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="2.4"/><path d="M12 2.5 A9.5 9.5 0 1 1 3.6 16.4" fill="none" stroke="#9fd59a" stroke-width="2.4" stroke-linecap="round"/><path d="M12 7.2l1.5 3.3 3.3 1.5-3.3 1.5-1.5 3.3-1.5-3.3-3.3-1.5 3.3-1.5z" fill="#f2cf74"/></svg>Fokusdex</div>
        <div class="st-txt">
          <h1>Winter break</h1>
          <p>Fokusdex is resting until the new semester. Version 2 arrives in <span class="st-jan">January</span>.</p>
          <p class="st-save">Your save is safe. In v2 you can keep your team or start fresh.</p>
          <div class="st-end">See you then <b>✦</b></div>
        </div>`;
      document.body.appendChild(el);
    };
    if (document.body) draw(); else document.addEventListener('DOMContentLoaded', draw);
  }
};
if (STENG.closed()) STENG.show();
/* Åpen over datoen: neste gang appen kommer fram, stenges den, når ingen økt eller kamp er i gang. */
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || STENG.on || !STENG.closed()) return;
  try { if ((typeof S !== 'undefined' && S.timer) || (typeof BT !== 'undefined' && BT.B && !BT.B.over)) return; } catch (_) {}
  location.reload();
});
