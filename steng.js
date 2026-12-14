'use strict';
/* Fokusdex – STENGESKJERMEN (vinterpause, Jazz 14.12: «stenge appen etter helgen … la oss si søndag»; V2_PLAN, åpne spørsmål 3).
   Lastes i <head> rett etter look.js, før alt annet. Fra datoen STENG.AT (lokal dato, søndag 20.12) vises en rolig skjerm i stedet for appen:
   «Winter break», to linjer tekst og en teaser for v2 som bare er bilder (to verdener, kveldsbyen og en ny modus), uten lyd.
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
  /* ---------- Bildene: tre scener i en sløyfe på 21 s (7 s hver), uten tekst ---------- */
  svg() {
    const R = (a, b) => a + Math.random() * (b - a);
    /* 1. TO VERDENER: dagen (studiet) til venstre, kvelden til høyre. Et lys går fra boka gjennom porten og inn i kvelden. */
    let st1 = ''; for (let i = 0; i < 16; i++) st1 += `<circle class="st-tw" cx="${R(170, 312).toFixed(0)}" cy="${R(12, 110).toFixed(0)}" r="${R(.6, 1.5).toFixed(1)}" style="animation-delay:${R(-4, 0).toFixed(1)}s"/>`;
    const town = (x0, y0, k, lit) => {
      /* Hus med svungne tak (kveldsbyen): [x, bredde, høyde] */
      let s = '';
      [[0, 26, 30], [30, 22, 44], [56, 30, 26], [90, 24, 38], [118, 28, 30]].forEach(([x, w, h], i) => {
        const X = x0 + x * k, W = w * k, H = h * k, Y = y0 - H;
        s += `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#2a2148"/>`;
        s += `<path d="M${X - 6 * k},${Y + 2 * k} Q${X + 2 * k},${Y} ${X + 5 * k},${Y - 7 * k} L${X + W - 5 * k},${Y - 7 * k} Q${X + W - 2 * k},${Y} ${X + W + 6 * k},${Y + 2 * k} Z" fill="#1f1838"/>`;
        for (let j = 0; j < (H > 34 * k ? 2 : 1); j++) s += `<rect class="${lit ? 'st-win' : 'st-w0'}" x="${X + W / 2 - 3.5 * k}" y="${Y + (8 + j * 14) * k}" width="${7 * k}" height="${6 * k}" rx="${1.2 * k}" style="animation-delay:${lit ? (7.4 + (i * 2 + j) * .32).toFixed(2) : 0}s"/>`;
      });
      return s;
    };
    const s1 = `<g class="st-sc st-s1">
      <g clip-path="url(#stL)"><rect width="320" height="220" fill="url(#stDay)"/>
        <circle cx="64" cy="56" r="30" fill="#fff6d8" opacity=".55"/><circle cx="64" cy="56" r="17" fill="#ffe39a"/>
        <path d="M-10,178 Q60,128 170,170 L170,230 L-10,230 Z" fill="#a9d79a"/><path d="M-10,196 Q80,160 170,192 L170,230 L-10,230 Z" fill="#8cc485"/>
        <path d="M66,160 q12,-6 24,0 v14 q-12,-6 -24,0 Z" fill="#fffaf0"/><path d="M90,160 q12,-6 24,0 v14 q-12,-6 -24,0 Z" fill="#f4ecdc"/><path d="M90,160 v14" stroke="#d8cbb1" stroke-width="1"/>
        <path class="st-spark" d="M90,134 l2.6,6.4 6.4,2.6 -6.4,2.6 -2.6,6.4 -2.6,-6.4 -6.4,-2.6 6.4,-2.6 Z" fill="#f2c45a"/>
      </g>
      <g clip-path="url(#stR)"><rect width="320" height="220" fill="url(#stEve)"/>${st1}
        <circle cx="262" cy="50" r="15" fill="#fbf0d0"/><circle cx="270" cy="45" r="14" fill="#4a3a78"/>
        ${town(176, 196, .92, false)}
        <path d="M150,196 Q240,186 330,198 L330,230 L150,230 Z" fill="#e7def3"/>
      </g>
      <rect x="157" y="0" width="6" height="220" fill="url(#stSeam)" class="st-seam"/>
      <circle cx="160" cy="128" r="17" fill="none" stroke="#f6d27a" stroke-width="2" class="st-gate"/>
      <circle cx="160" cy="128" r="11" fill="#ffe8b0" opacity=".35" class="st-gate"/>
      <g class="st-orb"><circle r="9" fill="#ffe7a6" opacity=".35"/><circle r="4" fill="#fff6d6"/></g>
    </g>`;
    /* 2. KVELDSBYEN: rolig og koselig, svungne tak, et tårn, lykter på en snor og vinduene som tennes ett og ett. */
    let lan = ''; [34, 82, 130, 178, 226, 274].forEach((x, i) => { const y = 34 + Math.sin(x / 320 * Math.PI) * 14;
      lan += `<g class="st-lan" style="transform-origin:${x}px ${y}px;animation-delay:${(-i * .7).toFixed(1)}s"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + 6}" stroke="#5b4673" stroke-width="1"/>
        <circle cx="${x}" cy="${y + 13}" r="10" fill="#ffb36b" opacity=".22"/><rect x="${x - 6}" y="${y + 6}" width="12" height="14" rx="5" fill="${i % 2 ? '#f08a5d' : '#f4a259'}"/>
        <rect x="${x - 3}" y="${y + 5}" width="6" height="2" fill="#7a4a3a"/><rect x="${x - 3}" y="${y + 19}" width="6" height="2" fill="#7a4a3a"/></g>`; });
    let tw2 = ''; for (let i = 0; i < 12; i++) tw2 += `<circle class="st-tw" cx="${R(8, 312).toFixed(0)}" cy="${R(8, 70).toFixed(0)}" r="${R(.6, 1.3).toFixed(1)}" style="animation-delay:${R(-4, 0).toFixed(1)}s"/>`;
    const roof = (cx, y, w) => `<path d="M${cx - w / 2 - 9},${y + 3} Q${cx - w / 2},${y} ${cx - w / 2 + 4},${y - 8} L${cx + w / 2 - 4},${y - 8} Q${cx + w / 2},${y} ${cx + w / 2 + 9},${y + 3} Z" fill="#1d1634"/>`;
    const s2 = `<g class="st-sc st-s2"><rect width="320" height="220" fill="url(#stTown)"/>${tw2}
      <circle cx="262" cy="86" r="18" fill="#fff3d6" opacity=".22"/><circle cx="262" cy="86" r="10" fill="#fff0cf"/>
      <path d="M-10,150 L40,112 L78,140 L130,100 L190,146 L240,118 L330,150 L330,230 L-10,230 Z" fill="#5d4a86" opacity=".55"/>
      <rect x="146" y="92" width="28" height="104" fill="#2a2148"/>${roof(160, 92, 28)}${roof(160, 122, 34)}${roof(160, 152, 40)}
      <rect class="st-win" x="156" y="100" width="8" height="10" rx="2" style="animation-delay:7.3s"/><rect class="st-win" x="156" y="130" width="8" height="10" rx="2" style="animation-delay:7.6s"/><rect class="st-win" x="155" y="162" width="10" height="12" rx="2" style="animation-delay:7.9s"/>
      ${town(-4, 198, 1, true)}${town(186, 198, .95, true)}
      <path d="M0,30 Q160,58 320,30" fill="none" stroke="#5b4673" stroke-width="1.2"/>${lan}
      <path d="M-10,196 Q160,186 330,198 L330,230 L-10,230 Z" fill="#efe7f6"/>
      <ellipse cx="160" cy="204" rx="60" ry="5" fill="#ffd9a0" opacity=".35"/>
    </g>`;
    /* 3. EN NY MODUS: et merke bak frostet glass (lyset glir over det) og åtte plasser rundt som fylles med farger, én etter én. */
    const col = ['#f08a5d', '#5aa9f2', '#6cc67a', '#f2cf4a', '#e98ad0', '#7fd6e6', '#9a7bea', '#c9a27a'];
    let bd = ''; col.forEach((c, i) => { const a = Math.PI * (1.06 - i / 7 * 1.12), x = 160 + Math.cos(a) * 112, y = 104 - Math.sin(a) * 78;
      bd += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="#2c2550" stroke="#8a7fc0" stroke-width="1.2"/><circle class="st-bdg" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${c}" style="animation-delay:${(15 + i * .45).toFixed(2)}s"/>`; });
    const shield = 'M160,46 L200,60 Q202,112 160,140 Q118,112 120,60 Z';
    const s3 = `<g class="st-sc st-s3"><rect width="320" height="220" fill="url(#stMode)"/>
      <ellipse cx="160" cy="186" rx="70" ry="10" fill="#4c3f86"/><ellipse cx="160" cy="180" rx="50" ry="7" fill="#5e50a0"/>
      <path d="${shield}" fill="url(#stGold)"/>
      <path d="M160,72 l6.5,16 16,6.5 -16,6.5 -6.5,16 -6.5,-16 -16,-6.5 16,-6.5 Z" fill="#fff3c8" opacity=".9"/>
      <g clip-path="url(#stSh)"><rect x="110" y="40" width="100" height="110" fill="#d9d3f2" opacity=".42"/><rect class="st-sweep" x="96" y="30" width="16" height="130" fill="#fff" opacity=".55" transform="skewX(-18)"/></g>
      <path d="${shield}" fill="none" stroke="#fff0c4" stroke-width="1.5" opacity=".8"/>${bd}
    </g>`;
    return `<svg class="st-svg" viewBox="0 0 320 220" aria-hidden="true" focusable="false"><defs>
      <clipPath id="stL"><rect width="160" height="220"/></clipPath><clipPath id="stR"><rect x="160" width="160" height="220"/></clipPath><clipPath id="stSh"><path d="${shield}"/></clipPath>
      <linearGradient id="stDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe2f6"/><stop offset="1" stop-color="#fff2dc"/></linearGradient>
      <linearGradient id="stEve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f2a5e"/><stop offset=".7" stop-color="#7a5a96"/><stop offset="1" stop-color="#e6a993"/></linearGradient>
      <linearGradient id="stTown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2656"/><stop offset=".55" stop-color="#7b5b95"/><stop offset="1" stop-color="#f0b495"/></linearGradient>
      <radialGradient id="stMode" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#4a3d86"/><stop offset="1" stop-color="#231d45"/></radialGradient>
      <linearGradient id="stGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7dc8f"/><stop offset="1" stop-color="#d79b4e"/></linearGradient>
      <linearGradient id="stSeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe8b0" stop-opacity="0"/><stop offset=".55" stop-color="#ffe8b0"/><stop offset="1" stop-color="#ffe8b0" stop-opacity="0"/></linearGradient>
    </defs>${s1}${s2}${s3}</svg>`;
  },
  css: `
html.steng-on,html.steng-on body{background:#2a2552;overflow:hidden}
html.steng-on body>*:not(#steng){display:none!important}
#steng{position:fixed;inset:0;z-index:2147483000;overflow:auto;color:#fbf7ff;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Rounded","Segoe UI",system-ui,sans-serif;
  background:radial-gradient(120% 55% at 50% 0%,#4b3f86 0%,transparent 70%),linear-gradient(180deg,#2a2552 0%,#5a4785 52%,#c98f93 88%,#e9b39a 100%);
  display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 24px) 22px calc(env(safe-area-inset-bottom) + 28px);box-sizing:border-box;text-align:center}
#steng .st-in{position:relative;z-index:1;width:100%;max-width:400px;display:flex;flex-direction:column;align-items:center}
#steng .st-brand{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600;letter-spacing:.02em;opacity:.85;margin-bottom:18px}
#steng .st-brand svg{width:22px;height:22px}
#steng .st-frame{width:100%;aspect-ratio:320/220;border-radius:22px;overflow:hidden;box-shadow:0 18px 40px rgba(20,12,40,.35),0 0 0 1px rgba(255,255,255,.14) inset;background:#2b2656}
#steng .st-svg{display:block;width:100%;height:100%}
#steng .st-dots{display:flex;gap:7px;margin:12px 0 22px}
#steng .st-dots i{width:6px;height:6px;border-radius:3px;background:#fff;opacity:.28;animation:stDot 21s infinite}
#steng .st-dots i:nth-child(2){animation-delay:7s}#steng .st-dots i:nth-child(3){animation-delay:14s}
#steng h1{font-size:30px;line-height:1.1;margin:0 0 10px;font-weight:700;letter-spacing:-.01em}
#steng p{margin:0 0 10px;font-size:16px;line-height:1.45;color:rgba(255,250,255,.9);max-width:330px}
#steng p.st-save{font-size:14px;color:rgba(255,250,255,.78)}
#steng .st-end{margin-top:8px;font-size:14px;color:rgba(255,248,240,.85)}
#steng .st-end b{color:#f6d27a;font-weight:400}
#steng .st-snow{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:0}
#steng .st-snow i{position:absolute;top:-12px;left:var(--x);width:var(--s);height:var(--s);border-radius:50%;background:#fff;opacity:var(--o);animation:stFall var(--t) linear var(--d) infinite;will-change:transform}
.st-sc{opacity:0;animation:stScene 21s infinite}
.st-s2{animation-delay:7s}.st-s3{animation-delay:14s}
.st-tw{fill:#fff;animation:stTw 3.2s ease-in-out infinite}
.st-win{fill:#ffcf7a;opacity:.12;animation:stWin 21s infinite}
.st-w0{fill:#ffcf7a;opacity:.85}
.st-lan{animation:stSway 4.2s ease-in-out infinite}
.st-orb{animation:stOrb 21s ease-in-out infinite}
.st-spark{transform-origin:90px 143px;animation:stSpark 2.6s ease-in-out infinite}
.st-gate{transform-origin:160px 128px;animation:stGate 3s ease-in-out infinite}
.st-seam{animation:stSeam 3s ease-in-out infinite}
.st-sweep{animation:stSweep 21s ease-in-out 14s infinite}
.st-bdg{opacity:0;animation:stBdg 21s infinite}
@keyframes stScene{0%{opacity:0}5%{opacity:1}31%{opacity:1}37%{opacity:0}100%{opacity:0}}
@keyframes stDot{0%{opacity:.28}4%{opacity:.95}31%{opacity:.95}35%{opacity:.28}100%{opacity:.28}}
@keyframes stTw{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes stWin{0%{opacity:.12}3%{opacity:1}26%{opacity:1}33%{opacity:.12}100%{opacity:.12}}
@keyframes stSway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes stOrb{0%,6%{transform:translate(90px,150px);opacity:0}9%{opacity:1}18%{transform:translate(160px,128px)}22%{transform:translate(160px,128px)}30%{transform:translate(236px,160px);opacity:1}34%,100%{transform:translate(236px,160px);opacity:0}}
@keyframes stSpark{0%,100%{transform:scale(.8);opacity:.7}50%{transform:scale(1.15);opacity:1}}
@keyframes stGate{0%,100%{transform:scale(.94);opacity:.75}50%{transform:scale(1.06);opacity:1}}
@keyframes stSeam{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes stSweep{0%,6%{transform:skewX(-18deg) translateX(-40px)}24%,100%{transform:skewX(-18deg) translateX(190px)}}
@keyframes stBdg{0%{opacity:0;transform:scale(.4)}3%{opacity:1;transform:scale(1)}26%{opacity:1}31%{opacity:0}100%{opacity:0}}
@keyframes stFall{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(18px,110vh,0)}}
.st-bdg{transform-box:fill-box;transform-origin:center}
@media (prefers-reduced-motion:reduce){
  .st-sc,.st-win,.st-lan,.st-orb,.st-spark,.st-gate,.st-seam,.st-sweep,.st-bdg,.st-tw,#steng .st-dots i,#steng .st-snow i{animation:none!important}
  .st-s2{opacity:1}.st-win{opacity:1}#steng .st-snow{display:none}#steng .st-dots{display:none}
}`,
  show() {
    STENG.on = true;
    const r = document.documentElement; r.classList.add('steng-on');
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', '#2a2552');
    const st = document.createElement('style'); st.id = 'steng-css'; st.textContent = STENG.css; document.head.appendChild(st);
    const draw = () => {
      if (document.getElementById('steng')) return;
      const ph = innerWidth <= 480; let sn = '';
      for (let i = 0, n = ph ? 16 : 26; i < n; i++) sn += `<i style="--x:${((i + Math.random()) * 100 / n).toFixed(1)}%;--s:${(2 + Math.random() * 3.5).toFixed(1)}px;--o:${(.35 + Math.random() * .45).toFixed(2)};--t:${(9 + Math.random() * 8).toFixed(1)}s;--d:${(-Math.random() * 17).toFixed(1)}s"></i>`;
      const el = document.createElement('div'); el.id = 'steng'; el.setAttribute('role', 'main');
      el.innerHTML = `<div class="st-snow" aria-hidden="true">${sn}</div><div class="st-in">
        <div class="st-brand"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="2.4"/><path d="M12 2.5 A9.5 9.5 0 1 1 3.6 16.4" fill="none" stroke="#9fd59a" stroke-width="2.4" stroke-linecap="round"/><path d="M12 7.2l1.5 3.3 3.3 1.5-3.3 1.5-1.5 3.3-1.5-3.3-3.3-1.5 3.3-1.5z" fill="#f2cf74"/></svg>Fokusdex</div>
        <div class="st-frame">${STENG.svg()}</div>
        <div class="st-dots" aria-hidden="true"><i></i><i></i><i></i></div>
        <h1>Winter break</h1>
        <p>Fokusdex is resting until the new semester. Version 2 arrives in January.</p>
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
