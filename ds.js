'use strict';
/* Fokusdex – NATT · ds: designsystemet «TINGENE» (v2, designbanen ds 22.12). Stilen står i ds.css, bruken i DS.md (work/steg7/natt/design/ds/DS.md).
   Delene er rene funksjoner som gir HTML-tekst, uten avhengighet til spillkoden: skjermfilene sender inn navn, tall og figuren (HTML) selv.
   DELER  ikon · knapp · rund · linje · rute · skilt · kort · kortBak · karakter · karPar · ring · stolpe · maane · lykter · fremdrift · stjerner · typ · tall ·
          mynt · kapsel · pluss · ark · spak · bryter · segl · lapp · naal · prikk · merke · topp · medalje · tabell · hvorfor · tom · laast · sider · flis · plate · staa.
   LEVER  start(rot) (trykk innen ett bilde, glans som følger fingeren) · sveip(rot, fn) (fra venstre kant = tilbake) · pass(rot) (skilt som måler teksten) ·
          mal() (baker materialene) · blekk(src) (blekksilhuett bakt til lerret) · meld(vert, o) (melding) · linjeBytt(el, o) · karSett(el, nå, mulig) · spakSett.
   BEVEGELSE, med faste tider: inn 300 · ut 200 · del (40 ms mellom gruppene) · skyv · loft · arkInn/arkUt · vend 900 · tell · tenn (160 mellom) · flyTil 300 ·
          flip 300 · flytt · sving 500 · glod 300 · feiring 700 · bytt (inn/ut/ton).
   REGELEN: plass settes med layout eller transform. Bevegelse bruker bare translate, rotate, scale og opacity, og ingen animasjon står igjen når den er
   ferdig (fill er aldri forwards eller both). Skal noe bli stående et annet sted, settes stedet som stil først, og bevegelsen går fra det gamle (flytt, flip).
   Med «reduser bevegelse» (DS.rolig()) blir alt en toning på 0,15 s. Kommentarene er norske, appens tekst engelsk. */
const DS = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nb = n => Math.round(n).toLocaleString('en-US');
  const at = o => `${o && o.a ? ` data-a="${esc(o.a)}"` : ''}${o && o.k != null ? ` data-k="${esc(o.k)}"` : ''}${o && o.id ? ` id="${esc(o.id)}"` : ''}${o && o.navn2 ? ` aria-label="${esc(o.navn2)}"` : ''}`;
  const rolig = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };
  const kl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const HAR = typeof document !== 'undefined';

  /* ---------- Ikonene: én familie på et 24-rutenett. Strek 2, runde ender og hjørner. En tekst er én sti; '|' skiller stier, og en sti som starter med
     'f:' er fylt (prikker og små flater). Alle er tegnet her, ingen er hentet utenfra. ---------- */
  const tann = (n, r0, r1) => { let d = ''; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, w = Math.PI / n, p = (r, b) => `${(12 + Math.cos(a + b) * r).toFixed(2)} ${(12 + Math.sin(a + b) * r).toFixed(2)}`; d += `${i ? 'L' : 'M'}${p(r0, -w * 0.62)}L${p(r1, -w * 0.3)}L${p(r1, w * 0.3)}L${p(r0, w * 0.62)}`; } return d + 'z'; };
  const stjp = (r0, r1, cx = 12, cy = 12.4) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r1 : r0; return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`; }).join('') + 'z';
  const IKON = {
    tilbake: 'M15 5l-7 7 7 7', frem: 'M9 5l7 7-7 7', opp: 'M12 19.500V5M6 11l6-6 6 6', ned: 'M12 4.500V19M6 13l6 6 6-6', sjekk: 'M5 12.500l4.500 4.500L19 7.500', kryss: 'M6 6l12 12M18 6L6 18',
    pluss: 'M12 5v14M5 12h14', minus: 'M5 12h14', mer: 'f:M5 10.300a1.700 1.700 0 1 0 0 3.400a1.700 1.700 0 0 0 0-3.400z|f:M12 10.300a1.700 1.700 0 1 0 0 3.400a1.700 1.700 0 0 0 0-3.400z|f:M19 10.300a1.700 1.700 0 1 0 0 3.400a1.700 1.700 0 0 0 0-3.400z',
    tannhjul: tann(8, 6.6, 9.2) + '|M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z', sok: 'M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 0 0 0-13zM20 20l-4.700-4.700',
    laas: 'M8 11V8a4 4 0 0 1 8 0v3|M7.500 11h9a1.500 1.500 0 0 1 1.500 1.500v6a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 6 18.500v-6A1.500 1.500 0 0 1 7.500 11z',
    angre: 'M9 6.500L4.500 11 9 15.500M4.500 11H14a5 5 0 0 1 0 10h-3', bytt: 'M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7',
    stjerne: stjp(8.6, 3.9), flamme: 'M12 3c1 3.500 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3.300 2-4.300c.400 1.700 1.200 2.500 2 2.700C11 9.500 10.500 6 12 3z',
    lykt: 'M9 8h6l1.500 2.500V17L15 19.500H9L7.500 17v-6.500zM10 5h4M12 5v3|M12 12v3.500', klokke: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16zM12 8v4.300l2.800 1.700',
    bok: 'M4 5.500c2.500-1 5.500-1 8 .500c2.500-1.500 5.500-1.500 8-.500V19c-2.500-1-5.500-1-8 .500c-2.500-1.500-5.500-1.500-8-.500zM12 6v13.500',
    pakke: 'M7 4.500h10l-.900 1.800.900 1.700v8l-.900 1.700.900 1.800H7l.900-1.800L7 16V8l.900-1.700zM7 8h10M7 16h10|f:M12 10.300a1.700 1.700 0 1 0 0 3.400a1.700 1.700 0 0 0 0-3.400z',
    lag: 'M9.500 5h5a1.200 1.200 0 0 1 1.200 1.200v11.600a1.200 1.200 0 0 1-1.200 1.200h-5a1.200 1.200 0 0 1-1.200-1.200V6.200A1.200 1.200 0 0 1 9.500 5z|M5.600 7.500L4.200 17l1.900.400M18.400 7.500l1.400 9.500-1.900.400',
    arena: 'M6 21V3.500M6 5h12l-3 3.500 3 3.500H6', raid: 'M7 20.500V9.500L5.500 8V4h2.700v1.700h2.400V4h2.800v1.700h2.400V4h2.700v4L17 9.500v11zM10.500 20.500V17a1.500 1.500 0 0 1 3 0v3.500',
    gress: 'M5 20c0-5 1-8 3-10c0 4 .500 7 1.500 10M11.500 20c0-6 .300-10 1.300-14c1.400 4 1.900 8 1.900 14M19 20c0-4-.500-6.500-2-8.500c-.300 3-.600 5.800-1 8.500',
    profil: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM4.500 20c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500', by: 'M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-5h4v5',
    stein: 'M7 4.500h10l4 5-9 10.500L3 9.500zM3 9.500h18M9.500 4.500L8 9.500l4 10.500 4-10.500-1.500-5', bag: 'M6 9h12l1.500 10.500h-15zM9 9V7.500a3 3 0 0 1 6 0V9',
    lop: 'M10 4.500H6v15h4M13 8l4 4-4 4M17 12H9', sverd: 'M19.500 4.500L9.500 14.500M19.500 4.500H16M19.500 4.500V8M6.500 12l5.500 5.500M8.500 15.500L4.500 19.500',
    skjold: 'M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9c-4-1.500-7-4.500-7-9V6z', lyn: 'M13 3L5 13.500h5.500L10 21l8.500-11h-5.500z',
    stotte: 'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 0 0 0-17zM12 8.500v7M8.500 12h7', sol: 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
    sperre: 'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 0 0 0-17zM6 6l12 12', fort: 'M5 6l6 6-6 6M13 6l6 6-6 6', oppsett: 'M6 12l6-6 6 6M6 19l6-6 6 6',
    regn: 'M7.500 14.500a4 4 0 0 1-.300-7.980A5.500 5.500 0 0 1 17.800 8a3.300 3.300 0 0 1-.300 6.500zM8.500 17.500l-1 2.500M12.500 17.500l-1 2.500M16.500 17.500l-1 2.500',
    timeglass: 'M7 4h10M7 20h10M8 4c0 4 8 4.500 8 8s-8 4-8 8M16 4c0 4-8 4.500-8 8s8 4 8 8', mur: 'M4 6h16v12H4zM4 10h16M4 14h16M9.500 6v4M14.500 14v4M12 10v4M7 14v4M17 10v4',
    vekt: 'M12 4v16M7.500 20h9M5.500 7.500h13M5.500 7.500L3 13.500a2.500 2.500 0 0 0 5 0zM18.500 7.500L16 13.500a2.500 2.500 0 0 0 5 0z',
    lyd: 'M4 9.500h3.500L12 5.500v13l-4.500-4H4zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11', musikk: 'M9 18V5.500l10-2V16M9 18a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0z',
    rop: 'M5 5.500h14v9.500h-8l-4 4v-4H5zM9 10.300h.01M12 10.300h.01M15 10.300h.01', sprak: 'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 0 0 0-17zM3.500 12h17M12 3.500c-3.200 3-3.200 14 0 17M12 3.500c3.200 3 3.200 14 0 17',
    lagre: 'M7 18.500a4 4 0 0 1-.500-7.970A6 6 0 0 1 18 9.500a4.500 4.500 0 0 1-.500 9zM9.500 13.500l2 2 3.500-3.500', hjelp: 'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 0 0 0-17zM9.500 9.500a2.500 2.500 0 1 1 3.600 2.300c-.800.400-1.100.900-1.100 1.700|M12 16.800h.01',
    nokkel: 'M14.500 4a5.500 5.500 0 1 0 0 11a5.500 5.500 0 0 0 0-11zM10.500 13.500L4 20M7 17l2.500 2.500|M16 8.500h.01', pensel: 'M12 3.500a8.500 8.500 0 0 0 0 17c1.500 0 2-1 2-2s-.500-1.500-.500-2.500s1-2 2.500-2h1.500a3 3 0 0 0 3-3c0-4.100-3.800-7.500-8.500-7.500z|M7.500 12h.01M9.500 8h.01M14 7.500h.01',
    kamp: 'M5 5l14 14M5 5h3.500M5 5v3.500M19 5L5 19M19 5h-3.500M19 5v3.500M7 14.500l2.500 2.500M17 14.500L14.500 17', oye: 'M2.500 12c2.500-4.500 6-6.500 9.500-6.500s7 2 9.500 6.500c-2.500 4.500-6 6.500-9.500 6.500S5 16.500 2.500 12zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z',
    boks: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', pris: 'M4 4h8l8 8-8 8-8-8z|M8.500 8.500h.01', naal: 'M12 21v-7M8.500 3.500h7l-1 5.500 3 3.500h-11l3-3.500z',
    gave: 'M4.500 10.500h15V20h-15zM3.500 6.500h17v4h-17zM12 6.500V20M12 6.500C10 3 6.500 3.500 7.500 6.500M12 6.500c2-3.500 5.500-3 4.500 0', kiste: 'M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v9H4zM4 12.500h16M12 11v3',
    god: 'f:M12 5l8 14H4z', middels: 'f:M12 5a7 7 0 1 0 0 14a7 7 0 0 0 0-14z', svak: 'f:M12 19L4 5h16z',
    /* nye i v2 */
    maane: 'M18.500 14.500a7.500 7.500 0 0 1-9-9a7.500 7.500 0 1 0 9 9z', fyr: 'M9.500 21l1.200-11h2.600l1.200 11zM10 6.500h4V10h-4zM9 6.500l3-3 3 3M10.300 14.500h3.400M4 6l4 1.500M4 10.500l4-1M20 6l-4 1.500M20 10.500l-4-1',
    fjell: 'M3 19.500L9.500 7l3.500 6 2-3 6 9.500zM8 10l1.500 1.500L11 10.200', hjul: 'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 0 0 0-17zM12 9.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5zM12 3.500v6M12 14.500v6M3.500 12h6M14.500 12h6',
    kart: 'M4 6.500l5-2 6 2 5-2V17.500l-5 2-6-2-5 2zM9 4.500v13M15 6.500v13', krone: 'M4 17.500h16M4.500 14.500L3.500 7l4.500 3.500L12 5l4 5.500L20.500 7l-1 7.500z',
    hjerte: 'M12 19.500C6 15.500 3.500 12.300 3.500 9.200A4.200 4.200 0 0 1 12 7.500a4.200 4.200 0 0 1 8.500 1.700c0 3.100-2.500 6.300-8.500 10.300z', info: 'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 0 0 0-17zM12 11v5.500|M12 7.700h.01',
    nivaa: 'M5 19.500h14M7.500 15.500v-4M12 15.500V7.500M16.500 15.500V4.500', trening: 'M3.500 12h2M18.500 12h2M5.500 8v8M8 6.500v11M16 6.500v11M18.500 8v8M8 12h8',
    sirkel: 'M12 5a7 7 0 1 0 0 14a7 7 0 0 0 0-14z', mynt: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16zM12 8v8M9.800 9.700c.400-.900 1.200-1.200 2.200-1.200c1.300 0 2.200.600 2.200 1.700c0 2.300-4.600 1.200-4.600 3.600c0 1.100 1 1.700 2.400 1.700c1.100 0 2-.400 2.400-1.300',
    ark: 'M5 4.500h14v15H5zM8.500 9h7M8.500 12.500h7M8.500 16h4', vind: 'M3.500 8.500h9.500a2.500 2.500 0 1 0-2.500-2.500M3.500 12.500h14a2.500 2.500 0 1 1-2.500 2.500M3.500 16.500h7',
    /* typene: 0 Normal … 17 Fairy */
    t0: 'M12 6a6 6 0 1 0 0 12a6 6 0 0 0 0-12z', t1: 'M7 11.500V8.500a1.500 1.500 0 0 1 3 0V8a1.500 1.500 0 0 1 3 0v.500a1.500 1.500 0 0 1 3 0V10a1.500 1.500 0 0 1 2.500 1.200V15a5 5 0 0 1-5 5h-2c-2 0-3.800-1.200-4.500-3z',
    t2: 'M4 14c6 0 10-3 15-9c0 7-3 13-10 14c-2 .300-4-.500-5-2M9.500 13c2 0 4-.800 6-2.500', t3: 'M9 15a3.500 3.500 0 1 0 0-7a3.500 3.500 0 0 0 0 7zM16.500 18.500a2.500 2.500 0 1 0 0-5a2.500 2.500 0 0 0 0 5zM16 7.500a1.500 1.500 0 1 0 0-3a1.500 1.500 0 0 0 0 3z',
    t4: 'M4 8.500h16M4 13h9.500M17 13h3M4 17.500h16', t5: 'M8 5h7l5 6-3 8H7l-3-7zM8 5l2 6-3 8M15 5l-5 6h10',
    t6: 'M12 7.500a4.500 5.500 0 0 0-4.500 5.500v1.500a4.500 4.500 0 0 0 9 0V13A4.500 5.500 0 0 0 12 7.500zM12 7.500V19M9.500 4.500l2.500 3 2.500-3M4 11l3.500 1.500M20 11l-3.500 1.500M4.500 18l3.200-2M19.500 18l-3.200-2',
    t7: 'M6 19v-8a6 6 0 0 1 12 0v8l-2-1.500-2 1.500-2-1.500-2 1.500-2-1.500z|M10 11h.01M14 11h.01', t8: 'M12 3.500l7.400 4.250v8.500L12 20.500l-7.400-4.250v-8.500zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z',
    t9: 'M12 3c1 3.500 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3.300 2-4.300c.400 1.700 1.200 2.500 2 2.700C11 9.500 10.500 6 12 3z', t10: 'M12 4c3.500 4.500 5.500 7 5.500 10a5.500 5.500 0 0 1-11 0c0-3 2-5.500 5.500-10z',
    t11: 'M5 19c0-8 5-13 14-14c0 9-5 14-12 14zM5 19l8-8', t12: 'M13 3L5 13.500h5.500L10 21l8.500-11h-5.500z',
    t13: 'M2.500 12c2.500-4.500 6-6.500 9.500-6.500s7 2 9.500 6.500c-2.500 4.500-6 6.500-9.500 6.500S5 16.500 2.500 12zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z',
    t14: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500', t15: 'M7 4c0 6 1 11 3 16M12 4c0 6 1 11 3 16M17 4c0 5 .700 9 2 12',
    t16: 'M18.500 14.500a7.500 7.500 0 0 1-9-9a7.500 7.500 0 1 0 9 9z', t17: 'M12 3.500c.800 5 2.700 7 7.500 8.500c-4.800 1.500-6.700 3.500-7.500 8.500c-.800-5-2.700-7-7.500-8.500c4.800-1.500 6.700-3.500 7.500-8.500z'
  };
  const ikon = (n, o = {}) => { const d = IKON[n] || IKON.t0; return `<svg class="ds-ikon${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 24 24"${o.s ? ` style="--is:${typeof o.s === 'number' ? o.s + 'px' : o.s}"` : ''} aria-hidden="true">${d.split('|').map(p => p.startsWith('f:') ? `<path class="f" d="${p.slice(2)}"/>` : `<path d="${p}"/>`).join('')}</svg>`; };

  /* ---------- Fjærene: ekte dempede fjærer som linear()-kurver (Chrome 113, Safari 17.2). Eldre nettlesere får en bezier som skyter litt over. ---------- */
  const fjaerK = (z, n = 30) => { const wT = 6.4 / z, wd = Math.sqrt(1 - z * z), p = []; for (let i = 0; i <= n; i++) { const t = i / n * wT; p.push(i === n ? 1 : +(1 - Math.exp(-z * t) * (Math.cos(wd * t) + z / wd * Math.sin(wd * t))).toFixed(4)); } return `linear(${p.join(',')})`; };
  let LIN = false; try { LIN = HAR && typeof CSS !== 'undefined' && CSS.supports('animation-timing-function', 'linear(0, 1)'); } catch (_) {}
  const E = { inn: 'cubic-bezier(.2,.8,.2,1)', ut: 'cubic-bezier(.4,0,1,1)', tung: 'cubic-bezier(.5,0,.15,1)', fjaer: LIN ? fjaerK(0.5) : 'cubic-bezier(.3,1.55,.5,1)', myk: LIN ? fjaerK(0.72) : 'cubic-bezier(.25,1.2,.4,1)', land: LIN ? fjaerK(0.6) : 'cubic-bezier(.3,1.3,.5,1)' };
  const TID = { inn: 300, ut: 200, rolig: 150, steg: 40, vend: 900, tenn: 160, fly: 300, sving: 500, feiring: 700, linjeUt: 100, linjeInn: 200, ned: 60, opp: 220 };
  try { if (LIN) { const R = document.documentElement.style; R.setProperty('--ds-e-fjaer', E.fjaer); R.setProperty('--ds-e-ark', E.myk); } } catch (_) {}

  /* ---------- Tall som ruller (et telleverk): hvert siffer er en stripe 0–9 som flyttes med transform ---------- */
  const tall = (n, o = {}) => { const t = nb(n); let i = t.replace(/\D/g, '').length; return `<span class="ds-tall${o.cls ? ' ' + o.cls : ''}" role="img" aria-label="${t}" data-n="${Math.round(n)}">${[...t].map(c => /\d/.test(c) ? `<span class="ds-siffer" aria-hidden="true" style="--i:${--i}"><b style="--d:${c}">${'0123456789'.replace(/\d/g, d => `<i>${d}</i>`)}</b></span>` : `<span aria-hidden="true">${c}</span>`).join('')}</span>`; };
  /* tell(el, n): el er en .ds-tall. Sifrene ruller fra det som står til n (de bakerste først). */
  function tell(el, n, o = {}) {
    if (!el) return; const fra = +el.dataset.n || 0; n = Math.round(n); if (fra === n) return;
    const t = nb(n), len = t.replace(/\D/g, '').length, gml = String(Math.abs(fra)).padStart(len, '0').slice(-len); let i = len, j = 0;
    el.dataset.n = n; el.setAttribute('aria-label', t);
    el.innerHTML = [...t].map(c => /\d/.test(c) ? `<span class="ds-siffer" aria-hidden="true" style="--i:${--i}"><b style="--d:${gml[j++]}${o.ms ? `;--t:${o.ms}ms` : ''}">${'0123456789'.replace(/\d/g, d => `<i>${d}</i>`)}</b></span>` : `<span aria-hidden="true">${c}</span>`).join('');
    void el.offsetWidth; const ny = t.replace(/\D/g, ''); el.querySelectorAll('.ds-siffer>b').forEach((b, k) => b.style.setProperty('--d', ny[k]));
  }
  const mynt = (n, o = {}) => `<span class="ds-mynt${o.cls ? ' ' + o.cls : ''}"><i class="ds-mynt-m" aria-hidden="true"></i>${o.fast ? `<span>${o.pluss ? '+' : ''}${nb(n)}</span>` : tall(n)}</span>`;
  /* kapsel({ ikon, t, mynt, inn, a, k, navn }): mynter, nivå og streak står alltid på en mørk plate, aldri rett på maleriet. Med a er den en knapp. */
  const kapsel = (o = {}) => { const tag = o.a ? 'button' : 'span'; return `<${tag}${o.a ? ' type="button"' : ''} class="ds-kapsel${o.ring ? ' ds-kapsel-ring' : ''}${o.cls ? ' ' + o.cls : ''}"${at(o)}${o.navn ? ` aria-label="${esc(o.navn)}"` : ''}>${o.inn || ''}${o.ikon ? ikon(o.ikon) : ''}${o.mynt != null ? mynt(o.mynt, { fast: o.fast }) : ''}${o.t != null ? `<span>${esc(o.t)}</span>` : ''}</${tag}>`; };
  /* pluss({ t, a, k, s, navn }): det ravgule plusset = noe mangler her, og kan ordnes. Med t står ordet ved siden av («2 levels»). */
  const pluss = (o = {}) => { const p = `<${o.a ? 'button type="button"' : 'span'} class="ds-pluss${o.cls ? ' ' + o.cls : ''}"${at(o)} style="--s:${o.s || 24}px" ${o.a ? '' : 'role="img" '}aria-label="${esc(o.navn || 'Missing')}">${ikon('pluss')}</${o.a ? 'button' : 'span'}>`; return o.t ? `<span class="ds-pluss-ord">${p}<span>${esc(o.t)}</span></span>` : p; };

  /* ---------- Knappene ---------- */
  /* knapp({ t, pris, pluss, dyr, ikon, farge: 'rav' | 'fiolett' | 'kontur' | 'tre', liten, bred, av, a, k }): steinen. Prisen står alltid på steinen når den
     tar mynter («Make ready | 9,800»), og penger inn har alltid pluss («Sell 4 | +295»). dyr = for dyrt: grå stein med prisen stående. */
  const knapp = (o = {}) => `<button type="button" class="ds-knapp${o.dyr ? ' ds-knapp-dyr' : o.farge && o.farge !== 'rav' ? ' ds-knapp-' + o.farge : ''}${o.liten ? ' ds-knapp-liten' : ''}${o.bred ? ' ds-knapp-bred' : ''}${o.cls ? ' ' + o.cls : ''}"${at(o)}${o.av ? ' disabled' : ''}${o.dyr ? ' aria-disabled="true"' : ''}><span class="ds-knapp-f">${o.ikon ? ikon(o.ikon, { s: 20 }) : ''}${o.t ? `<span>${esc(o.t)}</span>` : ''}${o.pris != null ? `<span class="ds-knapp-p"><i class="ds-mynt-m" aria-hidden="true"></i>${o.pluss ? '+' : ''}${nb(o.pris)}</span>` : ''}</span></button>`;
  const rund = (o = {}) => `<button type="button" class="ds-rund${o.cls ? ' ' + o.cls : ''}"${at(o)} aria-label="${esc(o.navn || o.ikon)}"><span class="ds-rund-f">${o.inn || ikon(o.ikon || 'tilbake', { s: 22 })}</span></button>`;
  /* linje({ ikon, tittel, under, knapp, knapp2, fiolett }): planken nederst. Ikonet står i en mørk sirkel med ravkant, så bare steinen er rav.
     under kan være HTML (lykter, medaljer, måne). knapp2 er den ene sekundære knappen i tre (Ideas, Undo, Bet). */
  const linjeInn = (o = {}) => `${o.ikon === false ? '' : `<span class="ds-linje-i" aria-hidden="true">${o.ikonHtml || ikon(o.ikon || 'frem')}</span>`}<span class="ds-linje-t${o.midt ? ' ds-linje-m' : ''}">${o.midt || `<b>${esc(o.tittel || '')}</b>${o.under ? `<i>${o.under}</i>` : ''}`}</span>${o.knapp2 ? knapp(Object.assign({ farge: o.fiolett ? 'kontur' : 'tre', liten: 1 }, o.knapp2)) : ''}${o.knapp ? knapp(Object.assign({ farge: o.fiolett ? 'fiolett' : 'rav' }, o.knapp)) : ''}`;
  const linjeCls = o => `ds-linje${o.fiolett ? ' ds-linje-fiolett' : ''}${o.knapp2 ? ' ds-linje-to' : ''}${o.cls ? ' ' + o.cls : ''}`;
  const linje = (o = {}) => `<div class="${linjeCls(o)}">${linjeInn(o)}</div>`;
  /* linjeBytt(el, o): planken står stille, bare innholdet byttes. Det gamle toner ut på 100 ms mens det nye kommer på 200 ms, så den aldri er tom. */
  function linjeBytt(el, o = {}) {
    el = el && (el.classList.contains('ds-linje') ? el : el.querySelector('.ds-linje')); if (!el) return null;
    const r = rolig(), rolle = c => c.classList.contains('ds-linje-i') ? 'i' : c.classList.contains('ds-linje-t') ? 't' : c.classList.contains('ds-knapp') ? (c === c.parentNode.lastElementChild ? 'k' : 'k2') : 'x';
    el.querySelectorAll(':scope>[data-ds-spok]').forEach(x => x.remove()); const er = el.getBoundingClientRect(), gml = {}, sp = document.createElement('div');
    [...el.children].forEach(c => { const b = c.getBoundingClientRect(); gml[rolle(c)] = { c, x: b.left - er.left, y: b.top - er.top, w: b.width, h: b.height, html: c.outerHTML }; });
    sp.dataset.dsSpok = '1'; sp.setAttribute('aria-hidden', 'true'); sp.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    el.className = linjeCls(o); const tmp = document.createElement('div'); tmp.innerHTML = linjeInn(o); const nye = [...tmp.children], inn_ = [];
    while (el.firstChild) el.removeChild(el.firstChild);
    for (const n of nye) { const g = gml[rolle(n)]; if (g && g.html === n.outerHTML) { el.appendChild(g.c); g.staar = 1; continue; } el.appendChild(n); if (g && rolle(n) === 'k' && g.c.className === n.className) { g.staar = 1; inn_.push([n.querySelector('.ds-knapp-f') ? [...n.querySelector('.ds-knapp-f').children] : [], 1]); } else inn_.push([[n], 0]); }
    for (const k in gml) { const g = gml[k]; if (g.staar) continue; g.c.style.cssText += `;position:absolute;left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px;margin:0`; sp.appendChild(g.c); }
    if (sp.firstChild) { el.appendChild(sp); const a = an(sp, r ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -12px' }], { duration: r ? TID.rolig : TID.linjeUt, easing: E.ut, fill: 'forwards' }); (a ? a.finished : Promise.resolve()).catch(() => 0).then(() => sp.remove()); }
    if (!r) for (const [els, ord] of inn_) els.forEach(c => an(c, ord ? [{ opacity: 0.25 }, { opacity: 1 }] : [{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: ord ? 140 : TID.linjeInn - 40, delay: ord ? 0 : 40, easing: E.inn }));
    return el;
  }
  /* rute(inn, { trykk, a, k, cls, stil, fiolett }): en plate i nattemalje. Med trykk er den en knapp med tykkelse. */
  const rute = (inn, o = {}) => o.trykk ? `<button type="button" class="ds-rute-t${o.cls ? ' ' + o.cls : ''}"${at(o)}${o.del != null ? ` data-ds-del="${o.del}"` : ''}><span class="ds-rute${o.fiolett ? ' ds-rute-fiolett' : ''}"${o.stil ? ` style="${o.stil}"` : ''}>${inn}</span></button>` : `<div class="ds-rute${o.fiolett ? ' ds-rute-fiolett' : ''}${o.cls ? ' ' + o.cls : ''}"${o.stil ? ` style="${o.stil}"` : ''}${o.del != null ? ` data-ds-del="${o.del}"` : ''}>${inn}</div>`;
  /* skilt({ ikon, navn, status, tilstand: '' | 'venter' | 'tom' | 'raid' | 'laast', sno, tittel, a, k }): status er HTML (ikon og tall før ord) og henger som
     en lapp under. Det ytre elementet er plassen og trykkflaten. Det indre (.ds-skilt-i) er det som svinger og synker, så en sving aldri flytter skiltet. */
  const skilt = (o = {}) => { const tag = o.a ? 'button' : 'span'; return `<${tag}${o.a ? ' type="button"' : ''} class="ds-skilt${o.tilstand ? ' ds-skilt-' + o.tilstand : ''}${o.sno ? ' ds-skilt-sno' : ''}${o.tittel ? ' ds-skilt-tittel' : ''}${o.bar ? ' ds-skilt-bar' : ''}${o.cls ? ' ' + o.cls : ''}"${at(o)}><span class="ds-skilt-i"><span class="ds-skilt-b">${o.ikon ? ikon(o.ikon) : ''}<b>${esc(String(o.navn || '').toUpperCase())}</b>${o.tittel && o.a ? ikon('ned', { cls: 'ds-skilt-pil' }) : ''}</span>${o.status ? `<span class="ds-skilt-s">${o.status}</span>` : ''}</span></${tag}>`; };
  /* pass(rot): skilt som tittel måler teksten og krymper fra 17 til 14 px (og tetter bokstavene) til det får plass. Det kuttes aldri. */
  function pass(rot) {
    (rot || document).querySelectorAll('.ds-skilt-tittel').forEach(s => { const b = s.querySelector('.ds-skilt-b'), p = s.parentNode; if (!b || !p) return; s.style.removeProperty('--skf'); s.style.removeProperty('--sks');
      s.classList.remove('ds-skilt-smal', 'ds-skilt-to'); const plass = p.clientWidth - 2, ok = () => b.scrollWidth <= b.clientWidth + 0.5 && s.offsetWidth <= plass;
      for (const [f, l] of [[16, '.1em'], [15, '.08em'], [14, '.06em'], [14, '.02em']]) { if (ok()) break; s.style.setProperty('--skf', f + 'px'); s.style.setProperty('--sks', l); }
      if (!ok()) s.classList.add('ds-skilt-smal'); if (!ok()) s.classList.add('ds-skilt-to'); });
  }

  /* ---------- Karakteren F–SS+ (og GOD over): medaljen i månestål med bokstav. Tykk lys bue = nå, tynn ravbue = mulig. Lys er framgang ---------- */
  const KAR = ['F', 'D', 'C', 'B', 'A', 'S', 'SS', 'SS+', 'GOD'];
  const karI = v => typeof v === 'number' ? kl(v | 0, 0, 8) : Math.max(0, KAR.indexOf(String(v).toUpperCase()));
  const bue = (i, r, n = 8, a0 = 135, sv = 270, gl = 7) => { const s = (a0 + i * sv / n + gl / 2) * Math.PI / 180, e = (a0 + (i + 1) * sv / n - gl / 2) * Math.PI / 180, p = a => `${(50 + Math.cos(a) * r).toFixed(2)} ${(50 + Math.sin(a) * r).toFixed(2)}`; return `M${p(s)}A${r} ${r} 0 0 1 ${p(e)}`; };
  function karDel(naa, mulig, o = {}) {
    const a = karI(naa), b = Math.max(a, mulig == null ? a : karI(mulig)), t = KAR[a], trinn = a >= 8 ? 3 : a >= 5 ? 2 : a >= 3 ? 1 : 0, P = v => `${(50 + Math.cos(v) * 47.2).toFixed(2)} ${(50 + Math.sin(v) * 47.2).toFixed(2)}`;
    const seg = Array.from({ length: 8 }, (_, i) => `<path class="ds-kar-spor" d="${bue(i, 38)}" stroke-width="9"/>` + (i <= Math.min(a, 7) ? `<path class="ds-kar-naa" d="${bue(i, 38)}" stroke="var(--ds-k${a})" stroke-width="9"/>` : '')).join('');
    let ytre = '';
    if (b > a) { const s0 = (135 + 3.500) * Math.PI / 180, e0 = (135 + Math.min(b + 1, 8) * 270 / 8 - 3.500) * Math.PI / 180; ytre = `<path class="ds-kar-mulig" d="M${P(s0)}A47.200 47.200 0 ${e0 - s0 > Math.PI ? 1 : 0} 1 ${P(e0)}" stroke-width="3.600"/><circle cx="${P(e0).split(' ')[0]}" cy="${P(e0).split(' ')[1]}" r="4.800" fill="var(--ds-rav)" stroke="#7d3f0c" stroke-width="1"/>`; }
    if (a === 8) ytre += Array.from({ length: 9 }, (_, i) => { const v = (135 + i * 270 / 8) * Math.PI / 180, c = Math.cos(v), s = Math.sin(v), q = (r, d) => `${(50 + Math.cos(v + d) * r).toFixed(1)} ${(50 + Math.sin(v + d) * r).toFixed(1)}`; return `<path d="M${q(44.500, -0.07)}L${(50 + c * 51.500).toFixed(1)} ${(50 + s * 51.500).toFixed(1)}L${q(44.500, 0.07)}z" fill="var(--ds-k8)"/>`; }).join('');
    const bokst = t === 'SS+' ? `<b>SS</b><i aria-hidden="true">${ikon('pluss')}</i>` : `<b>${t}</b>`;
    return { a, b, cls: `ds-kar ds-kar-t${trinn}${t === 'SS+' ? ' ds-kar-to ds-kar-pl' : t.length === 3 ? ' ds-kar-tre' : t.length >= 2 ? ' ds-kar-to' : ''}${a >= 5 && !o.mork ? ' ds-kar-lys' : ''}${o.mork ? ' ds-kar-mork' : ''}${o.cls ? ' ' + o.cls : ''}`,
      navn: `Grade ${t}${b > a ? ', can reach ' + KAR[b] : ''}${o.mork ? ', not ready' : ''}`, html: `<svg viewBox="0 0 100 100" aria-hidden="true">${seg}${ytre}</svg><span class="ds-kar-d">${bokst}</span>` };
  }
  /* karakter(nå, mulig, { s, mork, cls }): mork = ikke klar (mørk medalje). Medaljen er aldri under 40 px (GOD 54), så bokstaven aldri går under 13 px. */
  function karakter(naa, mulig, o = {}) { const d = karDel(naa, mulig, o), s = Math.max(d.a === 8 ? 54 : 40, o.s || 48); return `<span class="${d.cls}" style="--s:${s}px" data-kar="${d.a}" data-mulig="${d.b}" role="img" aria-label="${d.navn}">${d.html}</span>`; }
  /* karSett(el, nå, mulig, { mork, tikk }): bytter karakteren i en medalje som står, i samme størrelse. Med tikk tikker bokstaven opp ett trinn om gangen. */
  function karSett(el, naa, mulig, o = {}) {
    if (!el) return Promise.resolve(); const fra = +el.dataset.kar || 0, til = karI(naa), sett = (x, siste) => { const d = karDel(x, siste ? mulig : Math.max(x, karI(mulig == null ? x : mulig)), siste ? o : Object.assign({}, o, { mork: 0 })); el.className = d.cls; el.innerHTML = d.html; el.dataset.kar = d.a; el.dataset.mulig = d.b; el.setAttribute('aria-label', d.navn); };
    if (!o.tikk || rolig() || til <= fra) { sett(til, 1); return Promise.resolve(); }
    return new Promise(r => { let x = fra; const steg = () => { x++; sett(x, x === til); const d = el.querySelector('.ds-kar-d'); if (d) an(d, [{ scale: 1.22 }, { scale: 1 }], { duration: 180, easing: E.land }); if (x < til) setTimeout(steg, o.tikk === true ? 70 : o.tikk); else r(); }; steg(); });
  }
  /* karPar(a, b, { mot, navn: [x, y], s }): to medaljer side om side. Før og etter (pil), eller X mot Y (mot). a og b er karakter eller [nå, mulig]. */
  function karPar(a, b, o = {}) { const m = (v, n) => `<span class="ds-karpar-m">${Array.isArray(v) ? karakter(v[0], v[1], { s: o.s || 54 }) : karakter(v, null, { s: o.s || 54 })}${n ? `<em>${esc(n)}</em>` : ''}</span>`, n = o.navn || []; return `<span class="ds-karpar${o.cls ? ' ' + o.cls : ''}">${m(a, n[0])}<span class="ds-karpar-p" aria-hidden="true">${o.mot ? 'vs' : ikon('frem')}</span>${m(b, n[1])}</span>`; }
  /* ring({ v, v2, s, t, inn, f }): framgang (trenernivå, nivå på kortet). v = nå (0–1), v2 = mulig (tynn ravbue). Aldri vinnersjanse: den er en måne. */
  function ring(o = {}) {
    const s = o.s || 64, t = o.t || 7, r = 50 - t / 2 - 3, C = 2 * Math.PI * r, v = kl(o.v || 0), v2 = o.v2 == null ? null : Math.max(v, Math.min(1, o.v2));
    return `<span class="ds-ring${o.cls ? ' ' + o.cls : ''}" style="--s:${s}px${o.f ? ';--rf:' + o.f : ''}"${o.navn ? ` role="img" aria-label="${esc(o.navn)}"` : ''}><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ds-ring-spor" cx="50" cy="50" r="${r}" stroke-width="${t}"/>`
      + (v2 != null ? `<circle class="ds-ring-v2" cx="50" cy="50" r="${r + t / 2 + 2.200}" stroke-width="2.400" stroke-dasharray="${(v2 * 2 * Math.PI * (r + t / 2 + 2.200)).toFixed(1)} 999"/>` : '')
      + (v > 0 ? `<circle class="ds-ring-v" cx="50" cy="50" r="${r}" stroke-width="${t}" stroke-dasharray="${Math.max(0.1, v * C - (v < 1 ? t * 0.500 : 0)).toFixed(1)} 999"/>` : '') + `</svg><span class="ds-ring-i">${o.inn == null ? '' : o.inn}</span></span>`;
  }
  const stolpe = (o = {}) => `<span class="ds-stolpe${o.farge ? ' ds-stolpe-' + o.farge : ''}${o.cls ? ' ' + o.cls : ''}" style="--v:${o.v || 0}${o.v2 != null ? ';--v2:' + o.v2 : ''}${o.h ? ';--h:' + o.h + 'px' : ''}"${o.navn ? ` role="img" aria-label="${esc(o.navn)}"` : ''}>${o.v2 != null ? '<i class="ds-stolpe-2"></i>' : ''}<i></i></span>`;

  /* ---------- Månen: vinnersjanse. Fasen ER prosenten: det lyse arealet er sjansen nå (nøyaktig, ikke omtrent), ravbuen langs kanten er sjansen når laget
     er klart, og tallet med % står alltid ved siden av. maane(74, 97, { s }) · maaneSett(el, 31, 55) bytter fasen i en måne som står. ---------- */
  function maaneSvg(v, v2) {
    const R = 40, k = kl(v / 100), rx = (R * Math.abs(1 - 2 * k)).toFixed(2), lys = k >= 0.995 ? `<circle cx="50" cy="50" r="${R}" fill="#f8f0d8"/>` : k <= 0.005 ? '' : `<path d="M50 ${50 - R}A${R} ${R} 0 0 0 50 ${50 + R}A${rx} ${R} 0 0 ${k > 0.5 ? 0 : 1} 50 ${50 - R}z" fill="#f8f0d8"/>`;
    let bue = ''; if (v2 != null && v2 > v) { const a = kl(v2 / 100, 0, 0.9999) * 2 * Math.PI - Math.PI / 2, x = (50 + Math.cos(a) * 47).toFixed(2), y = (50 + Math.sin(a) * 47).toFixed(2); bue = `<circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,181,69,.2)" stroke-width="3"/><path d="M50 3A47 47 0 ${v2 > 50 ? 1 : 0} 1 ${x} ${y}" fill="none" stroke="var(--ds-rav)" stroke-width="3.800" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="4.600" fill="var(--ds-rav)" stroke="#7d3f0c" stroke-width="1"/>`; }
    return `<circle cx="50" cy="50" r="49" fill="rgba(255,244,214,.07)"/><circle cx="50" cy="50" r="${R}" fill="#18234c" stroke="rgba(200,215,255,.6)" stroke-width="1.600"/>${lys}`
      + `<circle cx="38" cy="36" r="6.500" fill="rgba(90,84,60,.2)"/><circle cx="58" cy="60" r="9" fill="rgba(90,84,60,.16)"/><circle cx="34" cy="62" r="4" fill="rgba(90,84,60,.18)"/><circle cx="62" cy="34" r="3.500" fill="rgba(90,84,60,.16)"/><path d="M22.500 28A${R} ${R} 0 0 1 50 10" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.600" stroke-linecap="round"/>${bue}`;
  }
  const maaneNavn = (v, v2) => `Win chance ${Math.round(v)} percent${v2 != null && v2 > v ? `, ${Math.round(v2)} when ready` : ''}`;
  const maane = (v, v2, o = {}) => `<span class="ds-maane${o.under ? ' ds-maane-under' : ''}${o.cls ? ' ' + o.cls : ''}" style="--s:${o.s || 40}px" data-v="${Math.round(v)}" role="img" aria-label="${maaneNavn(v, v2)}"><svg viewBox="0 0 100 100" aria-hidden="true">${maaneSvg(v, v2)}</svg>${o.tall === false ? '' : `<b aria-hidden="true">${o.rull ? tall(v) : Math.round(v)}<small>%</small></b>`}</span>`;
  function maaneSett(el, v, v2) { if (!el) return; const s = el.querySelector('svg'); if (s) s.innerHTML = maaneSvg(v, v2); el.dataset.v = Math.round(v); el.setAttribute('aria-label', maaneNavn(v, v2)); const t = el.querySelector('.ds-tall'); if (t) tell(t, v); else { const b = el.querySelector('b'); if (b) b.innerHTML = `${Math.round(v)}<small>%</small>`; } }

  /* ---------- Lyktene: ett steg hver. lykter({ n, paa, halv, naa, farge: 'fiolett', s, navn }) eller lykter({ lys: [1, .35, 0 …] }). Alle synes, uten boks.
     fremdrift({ n, paa, t }) er lyktene med ordet ved siden av («3 of 8»). ---------- */
  function lykter(o = {}) { const L = o.lys || Array.from({ length: o.n || 0 }, (_, i) => i < (o.paa || 0) ? 1 : i < (o.paa || 0) + (o.halv || 0) ? 0.35 : 0), n = L.filter(x => x >= 1).length;
    return `<span class="ds-lykter${o.farge === 'fiolett' ? ' ds-lykter-fiolett' : ''}${o.cls ? ' ' + o.cls : ''}" style="--s:${o.s || 16}px" role="img" aria-label="${esc(o.navn || `${n} of ${L.length}`)}">${L.map((x, i) => `<i class="ds-lykt${x >= 1 ? ' ds-lykt-paa' : x > 0 ? ' ds-lykt-halv' : ''}${o.naa === i ? ' ds-lykt-naa' : ''}"></i>`).join('')}</span>`; }
  const fremdrift = (o = {}) => `<span class="ds-fremdrift${o.cls ? ' ' + o.cls : ''}">${lykter(o)}${o.t === false ? '' : `<b>${esc(o.t || `${o.paa || 0} of ${o.n || 0}`)}</b>`}</span>`;

  /* ---------- Stjernene: ti fasetter som metall, som i resten av appen. g = født (gull), s = trent (sølv), d = shiny (diamant), - = tom ---------- */
  const stP = (i, r) => { const a = -Math.PI / 2 + i * Math.PI / 5; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; };
  function stjSvg(k) {
    const P = Array.from({ length: 10 }, (_, i) => stP(i, i % 2 ? 22.5 : 49)), f = p => p.map(n => n.toFixed(1)).join(','), o = P.map(f).join(' '), S = b => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 106 106">${b}</svg>`;
    if (k === '-') return S(`<polygon points="${o}" fill="rgba(2,5,22,.5)" stroke="rgba(190,208,255,.4)" stroke-width="5" stroke-linejoin="round"/>`);
    const c = k === 'g' ? ['#fff3c0', '#ffd463', '#eba92c', '#b97410', '#7c4a08'] : k === 's' ? ['#ffffff', '#dfe6f1', '#aeb9cd', '#77839a', '#4b566c'] : k === 'f' ? ['#ffffff', '#e8d8ff', '#b895ff', '#7450e0', '#3b2494'] : ['#ffffff', '#e2f4ff', '#a9d9fb', '#6fb0e8', '#1f4f93'], ild = { 1: '#ffbfe6', 4: '#b6ffe4', 6: '#ffe9a6', 9: '#d2c2ff' };
    return S(`<polygon points="${o}" fill="${c[2]}" stroke="${c[4]}" stroke-width="5.500" stroke-linejoin="round"/>` + P.map((p, i) => {
      const q = P[(i + 1) % 10], a = (i + 0.5) * Math.PI / 5 - Math.PI / 2, l = -(Math.cos(a) * 0.55 + Math.sin(a) * 0.85) + (i % 2 ? -0.34 : 0.34), n = l > 0.75 ? 0 : l > 0.2 ? 1 : l > -0.35 ? 2 : 3, t = `points="50,50 ${f(p)} ${f(q)}"`;
      return `<polygon ${t} fill="${c[n]}"/>` + (k === 'd' && ild[i] ? `<polygon ${t} fill="${ild[i]}" opacity=".42"/>` : '');
    }).join('') + (k === 'd' ? `<polygon points="${[0, 2, 4, 6, 8].map(i => f(stP(i, 13))).join(' ')}" fill="#fff" opacity=".9"/><polygon points="${o}" fill="none" stroke="#fff" stroke-width="1.800" stroke-linejoin="round" opacity=".9"/>` : ''));
  }
  const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const stjerner = (t, o = {}) => `<span class="ds-stj${o.stor ? ' ds-stj-stor' : ''}${o.inn ? ' ds-stj-inn' : ''}${o.cls ? ' ' + o.cls : ''}" style="--s:${o.s || 14}px;--g:${o.g == null ? 2 : o.g}px" role="img" aria-label="${[...t].filter(c => c !== '-').length} of ${t.length} stars">${[...t].map((c, i) => `<i class="ds-stj-${c === '-' ? 't' : c}" style="--k:${i}"></i>`).join('')}</span>`;
  /* typ(i, { s, x: '×2', navn }): typesteinen. x står som tekst ved siden av (aldri under 14 px). */
  const typ = (i, o = {}) => `<span class="ds-typ${o.x ? ' ds-typ-x' : ''}${o.cls ? ' ' + o.cls : ''}" style="--c:var(--ds-t${i})${o.s ? ';--s:' + o.s + 'px' : ''}" role="img" aria-label="${esc((o.navn || 'Type ' + i) + (o.x ? ' ' + o.x : ''))}">${ikon('t' + i)}${o.x ? `<em aria-hidden="true">${esc(o.x)}</em>` : ''}</span>`;

  /* ---------- Kortet ----------
     kort({ navn, lv, type, fig, stj, kar: [nå, mulig], klar: false (mørk medalje, 60 % lys), mangler: true | 'navn' (ravgult pluss), rolle, item: ikonnavn | ''
     (tom sokkel) | undefined (ingen sokkel), sh, bak (kan vendes: DS.vend), bakside (starter med baksiden opp), a, k, del, fot, karS }).
     Høyst fem ting på et kort: figur, navn, nivå, stjerner, medalje. Rolle og item vises bare når noe mangler. */
  function kort(o = {}) {
    const uklar = o.klar === false;
    return `<button type="button" class="ds-kort${uklar ? ' ds-kort-uklar' : ''}${o.bak ? ' ds-kort-to' : ''}${o.bakside ? ' ds-kort-bakside' : ''}${o.helt ? ' ds-kort-helt' : ''}${o.cls ? ' ' + o.cls : ''}"${at(o)}${o.del != null ? ` data-ds-del="${o.del}"` : ''} style="--kt:var(--ds-t${o.type || 0})${o.fot != null ? ';--fot:' + o.fot + 'px' : ''}"><span class="ds-kort-sk" aria-hidden="true"></span><span class="ds-kort-k"><span class="ds-kort-f">`
      + `<span class="ds-kort-v">${o.sh ? '<span class="ds-kort-holo"></span>' : ''}</span><span class="ds-kort-fig">${o.fig || ''}</span>${o.rolle ? `<span class="ds-kort-rolle" aria-hidden="true">${ikon(o.rolle)}</span>` : ''}`
      + (o.mangler ? `<span class="ds-kort-pl">${pluss({ s: 26, navn: o.mangler === true ? 'Something is missing' : o.mangler })}</span>` : '') + (o.navn ? `<span class="ds-kort-n"><b>${esc(o.navn)}</b></span>` : '') + `<span class="ds-kort-u">${o.stj ? stjerner(o.stj, { s: o.stjS || 13 }) : '<span></span>'}${o.navn && o.lv != null ? `<u>${esc(o.lv)}</u>` : ''}${o.item === undefined ? '' : `<span class="ds-sokkel${o.item ? '' : ' ds-sokkel-tom'}" ${o.item ? 'aria-hidden="true"' : 'role="img" aria-label="No item"'}>${ikon(o.item || 'pluss')}</span>`}${o.under || ''}</span>`
      + `<span class="ds-kort-gl" aria-hidden="true"></span></span>${o.bak ? `<span class="ds-kort-bak" aria-hidden="true">${ikon('fyr', { s: o.bakS || 30 })}</span>` : ''}${o.kar ? `<span class="ds-kort-kar">${karakter(o.kar[0], o.kar[1], { s: o.karS || 54, mork: uklar })}</span>` : ''}${o.paa || ''}</span></button>`;
  }
  const kortBak = (o = {}) => `<span class="ds-kort${o.cls ? ' ' + o.cls : ''}"${o.del != null ? ` data-ds-del="${o.del}"` : ''}><span class="ds-kort-sk" aria-hidden="true"></span><span class="ds-kort-k"><span class="ds-kort-bak">${ikon('fyr', { s: o.s || 30 })}</span></span></span>`;
  /* staa(fig, { type, w, h }): figuren med føttene på underkanten og et dempet lys i typens farge under (rader og lister). */
  const staa = (fig, o = {}) => `<span class="ds-staa${o.cls ? ' ' + o.cls : ''}" style="--c:var(--ds-t${o.type || 0});--w:${o.w || 64}px;--h:${o.h || 64}px">${fig || ''}</span>`;

  /* ---------- Arket, spaken og bryteren ---------- */
  /* ark({ tittel, kropp, fot, hode, lukk, kryss }): kommer opp nedenfra med kryss oppe til høyre (48 × 48). Et trykk utenfor lukker også. */
  const ark = (o = {}) => `<div class="ds-slor" data-a="${esc(o.lukk || 'arklukk')}"></div><section class="ds-ark${o.cls ? ' ' + o.cls : ''}" role="dialog" aria-modal="true" aria-label="${esc(o.tittel || o.navn || '')}"><span class="ds-ark-grep" aria-hidden="true"></span><header class="ds-ark-h">${o.tittelHtml || `<h2 class="ds-tittel">${esc(o.tittel || '')}</h2>`}${o.hode || ''}${o.kryss === false ? '' : rund({ ikon: 'kryss', a: o.lukk || 'arklukk', navn: 'Close' })}</header><div class="ds-ark-k">${o.kropp || ''}</div>${o.fot ? `<footer class="ds-ark-fot">${o.fot}</footer>` : ''}</section>`;
  /* arkInn(vert, { bak }) · arkUt(vert, { bak }): bak er rommet bak, som trekker seg til 0,94 mens arket står. */
  function arkInn(vert, o = {}) { if (!vert) return; vert.hidden = false; if (o.bak) o.bak.classList.add('ds-ark-bak'); void vert.offsetWidth; vert.querySelectorAll('.ds-slor,.ds-ark').forEach(e => e.classList.add('ds-paa')); if (o.bak) o.bak.classList.add('ds-paa'); }
  function arkUt(vert, o = {}) { if (!vert) return Promise.resolve(); vert.querySelectorAll('.ds-slor,.ds-ark').forEach(e => e.classList.remove('ds-paa')); if (o.bak) o.bak.classList.remove('ds-paa'); return new Promise(r => setTimeout(() => { vert.hidden = true; if (o.bak) o.bak.classList.remove('ds-ark-bak'); r(); }, rolig() ? 150 : 210)); }
  /* spak({ valg: [{ t, ikon }], paa, a }): ett valg av to til fire; knotten flytter seg i sporet. */
  const spak = (o = {}) => `<div class="ds-spak${o.cls ? ' ' + o.cls : ''}" role="group"${o.navn ? ` aria-label="${esc(o.navn)}"` : ''} style="--n:${o.valg.length};--i:${o.paa || 0}"><span class="ds-spak-k" aria-hidden="true"></span>${o.valg.map((v, i) => `<button type="button" data-a="${esc(o.a || 'spak')}" data-k="${i}" aria-pressed="${i === (o.paa || 0)}">${v.ikon ? ikon(v.ikon, { s: 18 }) : ''}${v.t ? `<span>${esc(v.t)}</span>` : ''}</button>`).join('')}</div>`;
  function spakSett(el, i) { if (!el) return; el.style.setProperty('--i', i); el.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }
  const bryter = (o = {}) => `<button type="button" class="ds-bryter${o.cls ? ' ' + o.cls : ''}" role="switch" aria-checked="${!!o.paa}" aria-label="${esc(o.navn || '')}"${at(o)}><span class="ds-bryter-s"><span class="ds-bryter-l"></span><span class="ds-bryter-k"></span></span></button>`;

  /* ---------- Seglet (lakk), prislappen, nåla, prikken og merket ---------- */
  const SEGLF = { rav: ['#ffcf7a', '#e8912c', '#7d3f0c', '#4a2206'], fiolett: ['#c9aaff', '#7f56e6', '#3b2494', '#1d0e3d'], rod: ['#ff8a7a', '#d8402e', '#7c160c', '#3d0703'], gull: ['#fff0b8', '#f0bd4a', '#a56a10', '#4a2c04'], staal: ['#ffffff', '#c9d8fb', '#5a70b6', '#0d1532'] };
  function segl(o = {}) {
    const c = SEGLF[o.farge || 'rod'] || SEGLF.rod, n = 11, pts = Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, r = i % 2 ? 44 : 49; return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
    return `<span class="ds-segl${o.inn ? ' ds-segl-inn' : ''}${o.cls ? ' ' + o.cls : ''}" style="--s:${o.s || 56}px;--sc2:${c[3]};--rot:${o.rot == null ? -10 : o.rot}deg"${o.navn ? ` role="img" aria-label="${esc(o.navn)}"` : ''}><svg class="ds-segl-l" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts}" fill="${c[2]}" stroke="${c[2]}" stroke-width="5" stroke-linejoin="round"/><polygon points="${pts}" fill="${c[1]}" stroke="${c[1]}" stroke-width="2" stroke-linejoin="round" transform="translate(0 -2.500)"/><circle cx="50" cy="47.500" r="33" fill="${c[1]}" stroke="${c[2]}" stroke-width="2"/><circle cx="50" cy="47.500" r="28" fill="none" stroke="${c[0]}" stroke-width="1" opacity=".5"/><ellipse cx="38" cy="30" rx="20" ry="9" fill="${c[0]}" opacity=".7" transform="rotate(-28 38 30)"/></svg>${o.t ? `<b>${esc(o.t)}</b>` : ikon(o.ikon || 'stjerne', { s: Math.round((o.s || 56) * 0.46) })}</span>`;
  }
  /* lapp(n, { pluss }): prislappen av papir = selges. naal() = beholdes. */
  const lapp = (n, o = {}) => `<span class="ds-lapp${o.cls ? ' ' + o.cls : ''}"><i class="ds-mynt-m" aria-hidden="true"></i>${o.pluss ? '+' : ''}${nb(n)}</span>`;
  const naal = (o = {}) => `<span class="ds-naal${o.cls ? ' ' + o.cls : ''}" style="--s:${o.s || 26}px" role="img" aria-label="${esc(o.navn || 'Kept')}">${ikon('naal')}</span>`;
  const prikk = (o = {}) => `<i class="ds-prikk${o.cls ? ' ' + o.cls : ''}" role="img" aria-label="${esc(o.navn || 'New')}"></i>`;
  const merke = (o = {}) => `<i class="ds-merke${o.cls ? ' ' + o.cls : ''}"${o.s ? ` style="--s:${o.s}px"` : ''} role="img" aria-label="${esc(o.navn || (o.t != null ? o.t : 'Waiting'))}">${o.t != null ? esc(o.t) : '!'}</i>`;
  /* skive(ikon, { s }): lagtypen som ikon i månestål · brikke(t): et tall på rav · stat(tall, ord): et tall med ett ord under · mot(0 | 1 | 2): laget mot
     akkurat denne motstanderen, grønt med hake, gult med strek, rødt med kryss. */
  const skive = (ik, o = {}) => `<span class="ds-skive${o.cls ? ' ' + o.cls : ''}"${o.s ? ` style="--s:${o.s}px"` : ''} aria-hidden="true">${ikon(ik)}</span>`;
  const brikke = (t, o = {}) => `<b class="ds-brikke${o.cls ? ' ' + o.cls : ''}">${esc(t)}</b>`;
  const stat = (tall, ord, o = {}) => `<span class="ds-stat${o.cls ? ' ' + o.cls : ''}"><b>${typeof tall === 'number' ? nb(tall) : esc(tall)}</b><span>${esc(ord)}</span></span>`;
  const mot = (n, o = {}) => `<i class="ds-mot ds-mot-${n}${o.cls ? ' ' + o.cls : ''}" role="img" aria-label="${['Strong', 'Even', 'Weak'][n] || ''}">${ikon(['sjekk', 'minus', 'kryss'][n] || 'minus')}</i>`;
  /* topp({ venstre, midt, hoyre }): 56 px under hakket. topp({ tilbake: 'a', skilt: { … }, mynter: n, tannhjul: 'a' }) gir de fire faste plassene. */
  const topp = (o = {}) => { const tom = '<span class="ds-topp-tom"></span>', v = o.venstre || (o.tilbake ? rund({ ikon: 'tilbake', a: o.tilbake, navn: 'Back' }) : tom), m = o.midt || (o.skilt ? skilt(Object.assign({ tittel: 1 }, o.skilt)) : ''), h = o.hoyre || `${o.mynter != null ? kapsel({ mynt: o.mynter, cls: 'ds-topp-mynt' }) : ''}${o.tannhjul ? rund({ ikon: 'tannhjul', a: o.tannhjul, navn: 'Settings' }) : o.mynter != null ? '' : tom}`; return `<header class="ds-topp${o.cls ? ' ' + o.cls : ''}">${v}<div class="ds-topp-m">${m}</div><div class="ds-topp-h">${h}</div></header>`; };
  /* medalje({ bilde: SVG-innhold (viewBox 0 0 64 64) | lerret: true, v, tall, navn, s, a, k }): framgangen i en modus som et lite bilde der lysene er
     framgangen. Med a er den også døra inn. Ett ord under tallet. */
  function medalje(o = {}) {
    const r = 48, C = 2 * Math.PI * r, v = kl(o.v == null ? 0 : o.v), tag = o.a ? 'button' : 'div';
    return `<${tag}${o.a ? ' type="button"' : ''} class="ds-med${o.cls ? ' ' + o.cls : ''}"${at(o)}${o.del != null ? ` data-ds-del="${o.del}"` : ''}><span class="ds-med-b" style="--s:${o.s || 92}px"><svg class="ds-med-r" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(6,10,34,.75)" stroke-width="3.500"/>${o.v == null ? '' : `<circle cx="50" cy="50" r="${r}" fill="none" stroke="#ffe2a4" stroke-width="3.500" stroke-linecap="round" stroke-dasharray="${Math.max(0.1, v * C).toFixed(1)} 999"/>`}</svg>${o.lerret ? `<canvas class="ds-med-bilde" data-med="${esc(o.lerret)}" aria-hidden="true"></canvas>` : `<svg class="ds-med-bilde" viewBox="0 0 64 64" aria-hidden="true">${o.bilde || ''}</svg>`}</span>${o.tall != null ? `<b>${o.tall}</b>` : ''}${o.navn ? `<span>${esc(o.navn)}</span>` : ''}</${tag}>`;
  }

  /* ---------- Tabellen uten rutenett, forklaringen, tom og låst, sideveksleren, flisa, navneplata ---------- */
  /* tabell({ tittel, rader: [{ ikon, t, v, d, s }], stolpe }): tall i rader. v = tallet, d = endringen (+38, −12 eller 0), s = stolpe 0–1. Ingen linjer. */
  const tabell = (o = {}) => { const st = o.stolpe !== false && (o.rader || []).some(r => r.s != null); return `<div class="ds-tab${st ? '' : ' ds-tab-utenstolpe'}${o.cls ? ' ' + o.cls : ''}" role="table"${o.navn ? ` aria-label="${esc(o.navn)}"` : ''}>${o.tittel ? `<div class="ds-tab-h">${esc(o.tittel)}</div>` : ''}${(o.rader || []).map(r => `<div class="ds-tab-r" role="row"><span class="ds-tab-i" aria-hidden="true">${r.ikon ? ikon(r.ikon) : ''}</span><span class="ds-tab-t" role="cell">${esc(r.t)}</span><span>${st && r.s != null ? stolpe({ v: r.s, v2: r.s2, h: 8, farge: r.farge }) : ''}</span><b role="cell">${r.v == null ? '' : typeof r.v === 'number' ? nb(r.v) : esc(r.v)}</b><em role="cell" class="${r.d == null || r.d === 0 ? 'lik' : r.d < 0 ? 'ned' : ''}">${r.d == null ? '' : r.d === 0 ? '=' : (r.d > 0 ? '+' : '−') + nb(Math.abs(r.d))}</em></div>`).join('')}</div>`; };
  /* hvorfor({ styrker: [{ ikon, tall, t }], svakheter: [...] }): høyst tre styrker og to svakheter, hver med ikon, tall og to til fire ord. */
  const hvorfor = (o = {}) => { const rad = (r, svak) => `<div class="ds-hvorfor-r${svak ? ' svak' : ''}"><span class="ds-hvorfor-i" aria-hidden="true">${ikon(r.ikon || (svak ? 'svak' : 'god'), { s: 20 })}</span>${r.tall != null ? `<b>${esc(r.tall)}</b>` : ''}<span>${esc(r.t)}</span></div>`; return `<div class="ds-hvorfor${o.cls ? ' ' + o.cls : ''}">${(o.styrker || []).slice(0, 3).map(r => rad(r, 0)).join('')}${(o.svakheter || []).slice(0, 2).map(r => rad(r, 1)).join('')}</div>`; };
  /* tom({ ikon, tittel, tekst, knapp }) · laast({ tittel, krav, lykter: { n, paa }, ikon }): en tegnet ting i dempet lys, én linje og høyst én knapp. */
  const tom = (o = {}) => `<div class="ds-tom${o.cls ? ' ' + o.cls : ''}"><span class="ds-tom-b" aria-hidden="true">${o.bilde || ikon(o.ikon || 'lykt')}</span>${o.tittel ? `<h3>${esc(o.tittel)}</h3>` : ''}${o.tekst ? `<p>${esc(o.tekst)}</p>` : ''}${o.inn || ''}${o.knapp ? knapp(o.knapp) : ''}</div>`;
  const laast = (o = {}) => tom(Object.assign({}, o, { cls: 'ds-laast' + (o.cls ? ' ' + o.cls : ''), ikon: o.ikon || 'laas', inn: o.krav || o.lykter ? `<span class="ds-laast-krav">${o.lykter ? lykter(o.lykter) : ''}${o.krav ? `<span>${esc(o.krav)}</span>` : ''}</span>` : '' }));
  /* sider({ n, paa, a }): ‹ prikker ›. Knappene sender data-k = siden de går til. */
  const sider = (o = {}) => { const n = o.n || 1, p = o.paa || 0, kn = (d, ik, navn) => `<button type="button" class="ds-sider-k" data-a="${esc(o.a || 'side')}" data-k="${kl(p + d, 0, n - 1)}" aria-label="${navn}"${p + d < 0 || p + d > n - 1 ? ' disabled' : ''}>${ikon(ik, { s: 22 })}</button>`; return `<nav class="ds-sider${o.cls ? ' ' + o.cls : ''}" aria-label="${esc(o.navn || 'Pages')}">${kn(-1, 'tilbake', 'Previous')}<span class="ds-sider-p" role="img" aria-label="Page ${p + 1} of ${n}">${Array.from({ length: n }, (_, i) => `<i${i === p ? ' class="paa"' : ''}></i>`).join('')}</span>${kn(1, 'frem', 'Next')}</nav>`; };
  /* flis({ t, under, ikon, type, styrke, x, best, hoy, paa, a, k }): steinflis. Med type: typekant, typesteinen med ikonet i mørk strek, styrken og ×2/×4. */
  const flis = (o = {}) => `<button type="button" class="ds-flis${o.type != null ? ' ds-flis-type' : ''}${o.best ? ' ds-flis-best' : ''}${o.hoy ? ' ds-flis-hoy' : ''}${o.paa ? ' ds-flis-paa' : ''}${o.cls ? ' ' + o.cls : ''}"${at(o)}${o.type != null ? ` style="--c:var(--ds-t${o.type})"` : ''}${o.av ? ' disabled' : ''}><span class="ds-flis-f">${o.type != null ? typ(o.type, { s: o.typS || 30, navn: o.typNavn }) : o.ikon ? ikon(o.ikon) : ''}<span class="ds-flis-t"><b>${esc(o.t || '')}</b>${o.styrke != null || o.under || o.x ? `<i>${o.styrke != null ? `<span>${nb(o.styrke)}</span>` : o.under ? `<span>${esc(o.under)}</span>` : ''}${o.x ? `<em class="ds-flis-x">${esc(o.x)}</em>` : ''}</i>` : ''}</span></span></button>`;
  /* plate({ navn, lv, hp, tall: [nå, full] }): navneplata med HP (grønn over halv, gul over en femtedel, ellers rød). */
  const plate = (o = {}) => `<span class="ds-plate${o.cls ? ' ' + o.cls : ''}"><span><b>${esc(o.navn || '')}</b>${o.lv != null ? `<u>Lv ${esc(o.lv)}</u>` : ''}</span>${stolpe({ v: o.hp == null ? 1 : o.hp, farge: (o.hp == null ? 1 : o.hp) > 0.5 ? 'ok' : o.hp > 0.2 ? 'obs' : 'fare', h: 9, navn: `HP ${Math.round((o.hp == null ? 1 : o.hp) * 100)} percent` })}${o.tall ? `<em>${nb(o.tall[0])} / ${nb(o.tall[1])}</em>` : ''}</span>`;

  /* ---------- Bevegelsen ----------
     an(el, bilder, valg) er grunnlaget: Web Animations uten fill som blir stående (backwards = startbildet gjelder i ventetiden, ingenting etterpå). */
  const an = (e, kf, o) => e && e.animate ? e.animate(kf, Object.assign({ fill: 'backwards' }, o)) : null;
  const ferdig = l => Promise.all(l.filter(Boolean).map(a => a.finished.catch(() => 0)));
  const loefte = L => { const p = ferdig(L); p.anim = L.filter(Boolean); p.hopp = () => p.anim.forEach(a => { try { a.finish(); } catch (_) {} }); return p; };
  /* inn(el, { fra, vent }): 0,30 s. Tingen kommer nedenfra og lander med fjær. ut(el, { til, behold }): 0,20 s, synker og blekner; etterpå er den hidden. */
  function inn(el, o = {}) { const r = rolig(); return loefte([an(el, r ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: `${o.x || 0}px ${o.fra == null ? 26 : o.fra}px`, scale: o.skala || 0.97 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: r ? TID.rolig : o.ms || TID.inn, delay: o.vent || 0, easing: r ? 'linear' : E.myk })]); }
  function ut(el, o = {}) { const r = rolig(), a = an(el, r ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, translate: '0 0', scale: 1 }, { opacity: 0, translate: `${o.x || 0}px ${o.til == null ? 20 : o.til}px`, scale: o.skala || 0.97 }], { duration: r ? TID.rolig : o.ms || TID.ut, easing: E.ut, fill: 'forwards' });
    const p = (a ? a.finished.catch(() => 0) : Promise.resolve()).then(() => { if (el && !o.behold) el.hidden = true; if (a) try { a.cancel(); } catch (_) {} }); p.anim = a ? [a] : []; return p; }
  /* bytt(ut, inn, { type: 'inn' | 'ut' | 'ton' }): 'inn' = du går innover (det gamle vokser forbi deg og blekner, det nye kommer nedenfra og lander),
     'ut' = du går tilbake (det gamle synker og blekner, det nye kommer tilbake ovenfra). Inn 0,3 s, ut 0,2 s. Gir et løfte og animasjonene (.anim). */
  function bytt(u, i, o = {}) {
    const r = rolig() || o.type === 'ton', L = [], bak = o.type === 'ut';
    if (u) { const a = an(u, r ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, translate: '0 0', scale: 1 }, { opacity: 0, translate: bak ? '0 22px' : '0 0', scale: bak ? 0.97 : 1.05 }], { duration: r ? TID.rolig : TID.ut, easing: E.ut, fill: 'forwards' }); if (a) { L.push(a); a.finished.catch(() => 0).then(() => { u.hidden = true; try { a.cancel(); } catch (_) {} }); } }
    if (i) L.push(an(i, r ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: bak ? '0 0' : '0 26px', scale: bak ? 1.05 : 0.97 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: r ? TID.rolig : TID.inn, easing: r ? 'linear' : E.myk, delay: o.vent || 0 }));
    return loefte(L);
  }
  /* del(vert, { ms, steg, fra, vent }): tingene med data-ds-del deles ut gruppevis (likt tall = samme gruppe, 40 ms mellom gruppene) og lander med tyngde.
     Hele utdelingen er ferdig på ms (0,3 s). Bruker translate, rotate og scale: plasseringen til tingen (også med transform) røres ikke. */
  function del(vert, o = {}) {
    const els = [...(vert ? vert.querySelectorAll('[data-ds-del]') : [])], r = rolig(), L = [], gr = [...new Set(els.map(e => +e.dataset.dsDel))].sort((a, b) => a - b), steg = o.steg == null ? TID.steg : o.steg, ms = Math.max(180, (o.ms || TID.inn) - Math.min(gr.length - 1, 3) * steg);
    els.forEach(e => { const g = gr.indexOf(+e.dataset.dsDel), v = (g % 2 ? 1 : -1) * (1.2 + (g * 37 % 5) * 0.3);
      L.push(an(e, r ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: `0 ${o.fra == null ? 34 : o.fra}px`, rotate: `${v}deg`, scale: 0.94 }, { opacity: 1, translate: '0 0', rotate: '0deg', scale: 1 }], { duration: r ? TID.rolig : ms, delay: (o.vent || 0) + (r ? 0 : g * steg), easing: r ? 'linear' : E.land })); });
    return loefte(L);
  }
  /* skyv(ut, inn, { retning: 1 | -1 }): to sider ved siden av hverandre (Laget og Ideas). 1 = den nye kommer fra høyre. */
  function skyv(u, i, o = {}) { const r = rolig(), d = (o.retning || 1) * (o.w || 90), L = [];
    if (u) { const a = an(u, r ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `${-d}px 0` }], { duration: r ? TID.rolig : 140, easing: E.ut, fill: 'forwards' }); if (a) { L.push(a); a.finished.catch(() => 0).then(() => { u.hidden = true; try { a.cancel(); } catch (_) {} }); } }
    if (i) L.push(an(i, r ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: `${d}px 0` }, { opacity: 1, translate: '0 0' }], { duration: r ? TID.rolig : TID.inn - 70, delay: r ? 0 : 70, easing: r ? 'linear' : E.myk }));
    return loefte(L); }
  /* loft(ut, inn): kameraet løftes (til profilen): det gamle synker ned og blekner, det nye kommer ovenfra. */
  function loft(u, i, o = {}) { const r = rolig(), L = [], ned = o.ned ? -1 : 1;
    if (u) { const a = an(u, r ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, translate: '0 0', scale: 1 }, { opacity: 0, translate: `0 ${44 * ned}px`, scale: 0.96 }], { duration: r ? TID.rolig : TID.ut, easing: E.ut, fill: 'forwards' }); if (a) { L.push(a); a.finished.catch(() => 0).then(() => { u.hidden = true; try { a.cancel(); } catch (_) {} }); } }
    if (i) L.push(an(i, r ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: `0 ${-40 * ned}px`, scale: 1.03 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: r ? TID.rolig : TID.inn, easing: r ? 'linear' : E.myk }));
    return loefte(L); }
  /* vend(kort, { ms, hver }): kort som ligger med baksiden opp (kort({ bak, bakside })), vendes ett og ett. Alle er vendt på ms (0,9 s). */
  function vend(els, o = {}) { els = els && els.length != null && !els.tagName ? [...els] : [els]; const r = rolig(), n = els.length, tot = o.ms || TID.vend, en = Math.min(420, tot), steg = n > 1 ? (tot - en) / (n - 1) : 0, L = [];
    els.forEach((e, i) => { if (!e) return; const k = e.querySelector('.ds-kort-k') || e, var_ = () => { e.classList.remove('ds-kort-bakside'); if (o.hver) o.hver(e, i); };
      if (r) { var_(); L.push(an(e, [{ opacity: 0 }, { opacity: 1 }], { duration: TID.rolig })); return; }
      setTimeout(var_, i * steg);
      L.push(an(k, [{ rotate: 'y 180deg', translate: '0 0', scale: 1 }, { rotate: 'y 90deg', translate: '0 -12px', scale: 1.06, offset: 0.5 }, { rotate: 'y 0deg', translate: '0 0', scale: 1 }], { duration: en, delay: i * steg, easing: E.tung })); });
    return loefte(L); }
  /* tenn(els, { steg, hver }): én om gangen (160 ms mellom, 120–200 er lov). hver(el, i) gjør selve endringen; elementet får et kort lysskjær. */
  function tenn(els, o = {}) { els = [...els]; const r = rolig(), steg = r ? 0 : o.steg == null ? TID.tenn : o.steg; let av = 0;
    const p = new Promise(res => { if (!els.length) return res(); els.forEach((e, i) => setTimeout(() => { if (av) return; if (o.hver) o.hver(e, i); if (e && !r) { e.classList.remove('ds-tent'); void e.offsetWidth; e.classList.add('ds-tent'); setTimeout(() => e.classList.remove('ds-tent'), 460); const gl = e.querySelector && e.querySelector('.ds-kort-gl'); if (gl) an(gl, [{ opacity: 0, translate: '-10% 0' }, { opacity: 1, translate: '50% 0', offset: 0.4 }, { opacity: 0, translate: '130% 0' }], { duration: 460, easing: 'ease-out' }); } if (i === els.length - 1) res(); }, i * steg)); });
    p.hopp = () => { if (av) return; av = 1; }; return p; }
  /* flyTil(el, maal, { ms, skala, behold }): tingen flyr i en bue til målet (de solgte til myntene), krymper og er borte. 0,3 s. */
  function flyTil(el, maal, o = {}) { if (!el || !maal) return Promise.resolve(); const r = rolig(), a = el.getBoundingClientRect(), b = maal.getBoundingClientRect ? maal.getBoundingClientRect() : maal, dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, s = o.skala == null ? 0.22 : o.skala;
    el.style.zIndex = 9; const A = an(el, r ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, translate: '0 0', scale: 1, rotate: '0deg' }, { opacity: 1, translate: `${(dx * 0.42).toFixed(1)}px ${(dy * 0.42 - 34).toFixed(1)}px`, scale: 1.04 - (1 - s) * 0.3, rotate: `${dx > 0 ? 6 : -6}deg`, offset: 0.45 }, { opacity: 0.2, translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px`, scale: s, rotate: '0deg' }], { duration: r ? TID.rolig : o.ms || TID.fly, delay: o.vent || 0, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
    const p = (A ? A.finished.catch(() => 0) : Promise.resolve()).then(() => { if (!o.behold) el.hidden = true; el.style.zIndex = ''; if (A) try { A.cancel(); } catch (_) {} }); p.anim = A ? [A] : []; return p; }
  /* flip(el, fra, { ms }): el står der det skal ende. Det flyr dit fra rektangelet fra (skiltet fra huset til tittelplassen) og lander med litt overskyting. */
  function flip(el, fra, o = {}) { if (!el || !fra || rolig()) return loefte([]); const b = el.getBoundingClientRect(); if (!b.width || !fra.width) return loefte([]); const s = o.h ? fra.height / b.height : fra.width / b.width;
    return loefte([an(el, [{ translate: `${(fra.left + fra.width / 2 - b.left - b.width / 2).toFixed(1)}px ${(fra.top + fra.height / 2 - b.top - b.height / 2).toFixed(1)}px`, scale: s.toFixed(3) }, { translate: '0 0', scale: 1 }], { duration: o.ms || TID.inn, delay: o.vent || 0, easing: o.easing || E.myk })]); }
  /* flytt(el, transform, { ms }): plassen til el byttes (kameraet i byen, et kort som åpner seg). Den nye plassen settes som stil, og bevegelsen går fra den
     gamle, så ingenting står igjen å rydde opp. */
  function flytt(el, til, o = {}) { if (!el) return loefte([]); const fra = o.fra || getComputedStyle(el).transform; el.style.transform = til; if (rolig()) return loefte([]);
    return loefte([an(el, [{ transform: fra === 'none' ? 'translate(0,0)' : fra }, { transform: til }], { duration: o.ms || TID.inn, delay: o.vent || 0, easing: o.easing || E.tung, fill: 'none' })]); }
  /* kameraT({ vw, vh, bw, bh, k, dy, x, y, z }): transformen for et bilde (bw × bh, origo øverst til venstre) som dekker vinduet (vw × vh) i skala k og
     flytting dy, zoomet z mot punktet (x, y) i bildet. Utsnittet holdes alltid innenfor bildet, så kanten aldri synes. */
  function kameraT(o) { const s = o.k * (o.z || 1); if (!(o.z > 1)) return `translate(0px,${(o.dy || 0).toFixed(1)}px) scale(${o.k.toFixed(4)})`;
    const tx = kl(o.vw / 2 - o.x * s, o.vw - o.bw * s, 0), ty = kl(o.vh * (o.fy == null ? 0.45 : o.fy) - o.y * s, Math.min(0, o.vh - o.bh * s), 0); return `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${s.toFixed(4)})`; }
  /* sving(el, { k, ms }): skiltet svinger ±4° rundt sitt eget feste i 0,5 s og roer seg. Svinger det indre elementet, aldri plassen. */
  const sving = (el, o = {}) => { if (!el || rolig()) return null; const i = el.querySelector ? el.querySelector('.ds-skilt-i') || el : el; return an(i, [0, -4, 3, -1.8, 0.8, 0].map(d => ({ rotate: `${d * (o.k || 1)}deg` })), { duration: o.ms || TID.sving, easing: 'ease-out', fill: 'none' }); };
  /* glod(vert, { x, y, d, farge }): lyset i døra. En myk, rund glød på høyst 40 % av bredden, 0,3 s. Aldri lys over hele skjermen. */
  function glod(vert, o = {}) { if (!vert || rolig()) return null; const e = document.createElement('i'), d = Math.min(o.d || 150, (vert.clientWidth || 390) * 0.4); e.className = 'ds-glod'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = `--x:${o.x}px;--y:${o.y}px;--d:${d}px${o.farge ? ';--c:' + o.farge : ''}`; vert.appendChild(e);
    const a = an(e, [{ opacity: 0, scale: 0.5 }, { opacity: o.styrke || 0.7, scale: 0.9, offset: 0.45 }, { opacity: 0, scale: 1.15 }], { duration: o.ms || TID.inn, easing: 'ease-out', fill: 'both' }); (a ? a.finished : Promise.resolve()).catch(() => 0).then(() => e.remove()); return a; }
  /* feiring(vert, { x, y, farge: 'gull' | 'fiolett', segl: { t | ikon, farge, s } | false, gnister }): den ene feiringen i appen. Fyrstråler som feier ut
     fra punktet, en ring, noen stjerner, og et segl som slår ned. 0,7 s, så ro: bare seglet står igjen til stopp(). Strålene er smale, så det blinker aldri. */
  function feiring(vert, o = {}) {
    if (!vert) return { el: null, ferdig: Promise.resolve(), stopp() {} };
    const el = document.createElement('div'), r = rolig(), n = r ? 0 : (o.gnister == null ? 10 : o.gnister), x = o.x == null ? '50%' : o.x + 'px', y = o.y == null ? '50%' : o.y + 'px', fi = o.farge === 'fiolett', L = [], T = o.ms || TID.feiring;
    const vink = o.vinkler || [-162, -128, -52, -18, 22, 158], sg = o.segl === false ? '' : `<span class="ds-feir-segl">${segl(Object.assign({ farge: fi ? 'fiolett' : 'gull', ikon: 'stjerne', s: 64, rot: -10 }, o.segl || {}))}</span>`;
    el.className = 'ds-feir' + (fi ? ' ds-feir-fiolett' : '') + (o.cls ? ' ' + o.cls : ''); el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="ds-feir-p" style="--x:${x};--y:${y}"><i class="ds-feir-glod"></i>${r ? '' : vink.map((a, i) => `<span class="ds-feir-s" style="--a:${a}deg;--l:${o.lengde || 460}px;--b:${i % 2 ? 46 : 78}px"><i></i></span>`).join('')}${r ? '' : '<i class="ds-feir-ring"></i>'}${Array.from({ length: n }, (_, i) => `<i class="ds-feir-g ds-stj-${fi ? 'f' : i % 4 === 3 ? 's' : 'g'}" style="--s:${8 + (i * 53 % 8)}px"></i>`).join('')}${sg}</div>`;
    vert.appendChild(el); const q = s => el.querySelector(s), G = q('.ds-feir-glod'), S = q('.ds-feir-segl');
    L.push(an(G, [{ opacity: 0, scale: 0.4 }, { opacity: 0.9, scale: 1, offset: 0.3 }, { opacity: 0, scale: 1.2 }], { duration: r ? TID.rolig : T, easing: 'ease-out', fill: 'both' }));
    if (!r) { el.querySelectorAll('.ds-feir-s>i').forEach((s, i) => L.push(an(s, [{ opacity: 0, scale: '0.15 1', rotate: `${i % 2 ? 10 : -10}deg` }, { opacity: 1, scale: '1 1', rotate: '0deg', offset: 0.35 }, { opacity: 0, scale: '1.08 0.7', rotate: `${i % 2 ? -7 : 7}deg` }], { duration: T - 90, delay: i * 18, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' })));
      L.push(an(q('.ds-feir-ring'), [{ opacity: 0.95, scale: 0.3 }, { opacity: 0, scale: o.ring || 2.6 }], { duration: T * 0.75, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'both' }));
      el.querySelectorAll('.ds-feir-g').forEach((g, i) => { const a = (i / n) * Math.PI * 2 + (i * 1.7 % 1), d = 70 + (i * 97 % 90), dx = Math.cos(a) * d, dy = Math.sin(a) * d * 0.8 - 30, rot = (i % 2 ? 1 : -1) * (120 + i * 31 % 200);
        L.push(an(g, [{ opacity: 0, translate: '0 0', scale: 0.3, rotate: '0deg' }, { opacity: 1, translate: `${(dx * 0.7).toFixed(0)}px ${(dy * 0.7).toFixed(0)}px`, scale: 1.1, rotate: `${(rot * 0.5).toFixed(0)}deg`, offset: 0.35 }, { opacity: 0, translate: `${dx.toFixed(0)}px ${(dy + 70).toFixed(0)}px`, scale: 0.7, rotate: `${rot}deg` }], { duration: T - 90 - (i * 61 % 120), delay: 10 + (i * 13 % 80), easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' })); });
      if (S) L.push(an(S, [{ opacity: 0, scale: 2.4, rotate: '-18deg' }, { opacity: 1, scale: 1, rotate: '0deg' }], { duration: 320, delay: 110, easing: E.land })); }
    let borte = 0; const stopp = () => { if (borte) return; borte = 1; const a = an(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); (a ? a.finished : Promise.resolve()).catch(() => 0).then(() => el.remove()); };
    const p = ferdig(L).then(() => { el.querySelectorAll('.ds-feir-s,.ds-feir-glod,.ds-feir-ring,.ds-feir-g').forEach(e => e.remove()); if (!S) { borte = 1; el.remove(); } else if (o.behold === false) stopp(); });
    return { el, anim: L.filter(Boolean), ferdig: p, stopp };
  }
  /* fest(vert, { x, y, farge, gnister, ring }): det gamle navnet på feiringen, uten segl. Gir { el, anim, stopp }. */
  const fest = (vert, o = {}) => feiring(vert, Object.assign({ segl: false, gnister: 12 }, o, { gnister: o.gnister == null ? 12 : Math.min(14, o.gnister) }));
  /* meld(vert, { t, ikon, ms, bunn }): meldingen (toast). En liten treplate som kommer ned under toppen, sier én ting i 2,2 s og går igjen. Én om gangen. */
  function meld(vert, o = {}) { if (!vert) return { lukk() {} }; vert.querySelectorAll(':scope>.ds-meld').forEach(e => e.remove()); const e = document.createElement('div'), r = rolig(), d = o.bunn ? 14 : -14; e.className = 'ds-meld' + (o.bunn ? ' ds-meld-bunn' : '') + (o.cls ? ' ' + o.cls : ''); e.setAttribute('role', 'status');
    e.innerHTML = `${o.ikon ? ikon(o.ikon) : ''}<span>${esc(o.t || '')}</span>`; vert.appendChild(e); an(e, r ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: `0 ${d}px`, scale: 0.96 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: r ? TID.rolig : TID.inn, easing: r ? 'linear' : E.land });
    let av = 0; const lukk = () => { if (av) return; av = 1; const a = an(e, r ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `0 ${d}px` }], { duration: r ? TID.rolig : TID.ut, easing: E.ut, fill: 'forwards' }); (a ? a.finished : Promise.resolve()).catch(() => 0).then(() => e.remove()); };
    const t = setTimeout(lukk, o.ms || 2200); return { el: e, lukk() { clearTimeout(t); lukk(); } }; }

  /* ---------- Trykk, glans og sveip ----------
     start(rot): ett sett lyttere. pointerdown setter .ds-ned i samme bilde (svaret kommer før klikket), og et kort får glansen dit fingeren er.
     data-ds-ned="#velger" lar en trykkflate (huset) trykke ned en annen ting (skiltet). Uten start virker :active som reserve. */
  const TR = '.ds-knapp,.ds-rund,.ds-rute-t,.ds-skilt,.ds-kort,.ds-bryter,.ds-flis,.ds-med[data-a],.ds-kapsel[data-a],.ds-sider-k,[data-ds-trykk],[data-ds-ned]';
  function start(rot) {
    rot = rot || document; if (rot.__ds) return; rot.__ds = 1; let paa = null, med = null;
    const glans = (k, e) => { const b = k.getBoundingClientRect(), u = kl((e.clientX - b.left) / b.width), v = kl((e.clientY - b.top) / b.height); k.style.setProperty('--ry', ((u - 0.5) * 16).toFixed(1) + 'deg'); k.style.setProperty('--rx', ((0.5 - v) * 12).toFixed(1) + 'deg'); k.style.setProperty('--gx', ((u - 0.5) * 90).toFixed(0) + '%'); k.style.setProperty('--go', '1'); };
    const slipp = () => { if (med) { med.classList.remove('ds-ned'); med = null; } if (!paa) return; paa.classList.remove('ds-ned'); if (paa.classList.contains('ds-kort')) { for (const p of ['--rx', '--ry', '--gx', '--go']) paa.style.removeProperty(p); } paa = null; };
    rot.addEventListener('pointerdown', e => { const t = e.target.closest && e.target.closest(TR); slipp(); if (!t || t.disabled) return; paa = t; t.classList.add('ds-ned'); if (t.dataset.dsNed) { try { med = (rot.querySelector ? rot : document).querySelector(t.dataset.dsNed); } catch (_) { med = null; } if (med) med.classList.add('ds-ned'); } if (t.classList.contains('ds-kort') && !rolig()) glans(t, e); }, { passive: true });
    rot.addEventListener('pointermove', e => { if (paa && paa.classList.contains('ds-kort') && !rolig()) glans(paa, e); }, { passive: true });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) rot.addEventListener(n, slipp, { passive: true });
  }
  /* sveip(rot, fn): et sveip fra venstre kant gjør det samme som ‹. fn() kalles når fingeren har gått 64 px mot høyre fra de ytterste 24. */
  function sveip(rot, fn) { let x0 = -1, y0 = 0; rot.addEventListener('pointerdown', e => { x0 = e.clientX <= 24 ? e.clientX : -1; y0 = e.clientY; }, { passive: true });
    rot.addEventListener('pointerup', e => { if (x0 >= 0 && e.clientX - x0 > 64 && Math.abs(e.clientY - y0) < 60) fn(e); x0 = -1; }, { passive: true }); rot.addEventListener('pointercancel', () => { x0 = -1; }, { passive: true }); }

  /* ---------- Materialene: malt én gang til små bilder (årer i treet, fiber i papiret, børstet stål, dybde i emaljen, snø, lykter) ----------
     mal() er trygg å kalle flere ganger, og kalles av seg selv i ledig tid etter at siden er lastet. Bildene legges i --ds-tx-… på roten; ds.css har rene
     CSS-flater under, så appen ser hel ut også før (og uten) dem. Ingen bilder hentes utenfra. */
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const stoy = (fro, P) => { const r = rng(fro), v = Array.from({ length: P }, () => r()); return x => { const i = Math.floor(x), t = x - i, s = t * t * (3 - 2 * t); return v[((i % P) + P) % P] * (1 - s) + v[(((i + 1) % P) + P) % P] * s; }; };
  let MALT = 0, MSTEG = null, MTID = 0;
  function mal(ett) {
    if (MALT || !HAR) return MALT; const t0 = performance.now(), D = 2, R = document.documentElement.style;
    if (MSTEG) { try { do { MSTEG.shift()(); } while (MSTEG.length && !ett); } catch (_) { MSTEG = []; MTID = -1e9; } MTID += performance.now() - t0; if (!MSTEG.length) MALT = MTID < 0 ? -1 : Math.max(0.1, +MTID.toFixed(1)); return MALT; }
    const steg = [], Rsett = (n, f) => steg.push(() => R.setProperty(n, f()));
    const bilde = (w, h, f, d = D) => { const c = document.createElement('canvas'); c.width = Math.round(w * d); c.height = Math.round(h * d); const g = c.getContext('2d'); g.scale(d, d); g.lineCap = g.lineJoin = 'round'; f(g, w, h); return `url(${c.toDataURL('image/png')})`; };
    const flis9 = (g, W, H, f) => { for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { g.save(); g.translate(dx, dy); f(); g.restore(); } };
    const rad = (g, x, y, R0, c0, c1) => { const q = g.createRadialGradient(x, y, 0, x, y, R0); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.fillRect(x - R0, y - R0, 2 * R0, 2 * R0); };
    {
      /* treet: årer som bølger, lyse og mørke bånd, porer og en kvist. Gjennomsiktig, så fargen kommer fra flaten under (lyst skilt, mørk planke, fiolett). */
      Rsett('--ds-tx-tre', () => bilde(320, 64, (g, W, H) => { const r = rng(71), n = stoy(11, 16), n2 = stoy(5, 32);
        for (let i = 0; i < 6; i++) { const y = r() * H, h = 4 + r() * 8, lys = i % 2; flis9(g, W, H, () => { const q = g.createLinearGradient(0, y - h, 0, y + h); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.5, lys ? 'rgba(255,220,170,.11)' : 'rgba(26,10,3,.2)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, y - h, W, 2 * h); }); }
        const kv = [[84 + r() * 30, 20 + r() * 20], [236 + r() * 40, 40 + r() * 14]];
        for (let j = 0.8; j < H; j += 2.5) { const a = 0.2 + r() * 0.24, w = 0.45 + r() * 0.4, sk = Math.round(r() * 16), lys = r() < 0.16;
          flis9(g, W, H, () => { g.beginPath(); for (let x = -4; x <= W + 4; x += 4) { let y = j + (n(x / W * 16 + sk) - 0.5) * 3.4 + (n2(x / W * 32 + sk * 3) - 0.5) * 1.1; for (const [kx, ky] of kv) { const dx = x - kx, dy = y - ky, d2 = dx * dx / 90 + dy * dy / 14; if (d2 < 6) y += (dy > 0 ? 1 : -1) * 3.2 * Math.exp(-d2); } x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokeStyle = lys ? `rgba(255,224,176,${a * 0.5})` : `rgba(38,16,6,${a})`; g.lineWidth = w; g.stroke(); }); }
        for (const [kx, ky] of kv) { g.beginPath(); g.ellipse(kx, ky, 4.6, 2, 0, 0, 7); g.fillStyle = 'rgba(30,12,4,.42)'; g.fill(); g.beginPath(); g.ellipse(kx - 0.6, ky - 0.4, 2.2, 0.9, 0, 0, 7); g.fillStyle = 'rgba(18,6,2,.5)'; g.fill(); g.beginPath(); g.ellipse(kx, ky, 7, 3.2, 0, 0, 7); g.strokeStyle = 'rgba(30,12,4,.3)'; g.lineWidth = 0.6; g.stroke(); }
        for (let i = 0; i < 150; i++) { const x = r() * W, y = r() * H, l = 2 + r() * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (r() - 0.5) * 0.6); g.strokeStyle = `rgba(24,9,3,${0.12 + r() * 0.16})`; g.lineWidth = 0.5; g.stroke(); } }));
      /* papiret: fiber i alle retninger, skjolder og små prikker */
      Rsett('--ds-tx-papir', () => bilde(128, 128, (g, W, H) => { const r = rng(29);
        for (let i = 0; i < 16; i++) { const x = r() * W, y = r() * H, q = 14 + r() * 26, m = r() < 0.5; flis9(g, W, H, () => rad(g, x, y, q, m ? 'rgba(150,110,50,.09)' : 'rgba(255,255,255,.14)', 'rgba(255,255,255,0)')); }
        for (let i = 0; i < 300; i++) { const x = r() * W, y = r() * H, a = (r() - 0.5) * 2.4, l = 3 + r() * 9, b = (r() - 0.5) * 3, lys = r() < 0.4; flis9(g, W, H, () => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l / 2 + b, y + Math.sin(a) * l / 2 + b, x + Math.cos(a) * l, y + Math.sin(a) * l); g.strokeStyle = lys ? `rgba(255,255,255,${0.2 + r() * 0.2})` : `rgba(110,78,36,${0.1 + r() * 0.16})`; g.lineWidth = 0.4 + r() * 0.4; g.stroke(); }); }
        for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(90,60,26,${0.1 + r() * 0.18})`; g.fillRect(r() * W, r() * H, 0.7, 0.7); } }));
      /* stålet: børstet på langs, med lyse og mørke hår */
      Rsett('--ds-tx-stal', () => bilde(240, 52, (g, W, H) => { const r = rng(53); for (let i = 0; i < 230; i++) { const y = r() * H, x = r() * W, l = 20 + r() * 110, lys = r() < 0.55; for (const dx of [-W, 0, W]) { g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x + dx + l, y + (r() - 0.5) * 0.5); g.strokeStyle = lys ? `rgba(255,255,255,${0.04 + r() * 0.09})` : `rgba(4,8,30,${0.05 + r() * 0.1})`; g.lineWidth = 0.4 + r() * 0.5; g.stroke(); } } }));
      /* skiva i medaljen: dreid stål (ringer) med et lysskjær der månen treffer og et svakere motlys nede til høyre */
      Rsett('--ds-tx-skive', () => bilde(72, 72, (g, W) => { const r = rng(17), c = W / 2; g.save(); g.beginPath(); g.arc(c, c, c, 0, 7); g.clip();
        for (let i = 0; i < 130; i++) { const q = 2 + r() * (c - 2), a = r() * 7, l = 0.5 + r() * 2.4; g.beginPath(); g.arc(c, c, q, a, a + l); g.strokeStyle = r() < 0.55 ? `rgba(255,255,255,${0.05 + r() * 0.12})` : `rgba(4,8,30,${0.05 + r() * 0.12})`; g.lineWidth = 0.4 + r() * 0.5; g.stroke(); }
        if (g.createConicGradient) { const q = g.createConicGradient(0, c, c); for (const [o, a] of [[0, 0], [0.09, 0.16], [0.16, 0], [0.56, 0], [0.63, 0.3], [0.7, 0], [1, 0]]) q.addColorStop(o, `rgba(255,255,255,${a})`); g.fillStyle = q; g.fillRect(0, 0, W, W); } g.restore(); }, 3));
      /* emaljen: dybde. Store, myke skyer av lys og mørke, strøk etter penselen på skrå, og støv */
      Rsett('--ds-tx-emalje', () => bilde(256, 256, (g, W, H) => { const r = rng(97);
        for (let i = 0; i < 30; i++) { const x = r() * W, y = r() * H, q = 30 + r() * 70, lys = r() < 0.5; flis9(g, W, H, () => rad(g, x, y, q, lys ? 'rgba(130,160,255,.06)' : 'rgba(2,4,22,.13)', lys ? 'rgba(130,160,255,0)' : 'rgba(2,4,22,0)')); }
        for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * H, l = 40 + r() * 90, w = 5 + r() * 12, lys = r() < 0.5, a = -0.42 + (r() - 0.5) * 0.3; flis9(g, W, H, () => { const q = g.createLinearGradient(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l); const c = lys ? '170,195,255' : '2,4,22'; q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.5, `rgba(${c},${lys ? 0.045 : 0.07})`); q.addColorStop(1, `rgba(${c},0)`); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.strokeStyle = q; g.lineWidth = w; g.stroke(); }); }
        for (let i = 0; i < 110; i++) { g.fillStyle = `rgba(210,225,255,${0.05 + r() * 0.12})`; const s = 0.5 + r() * 0.7; g.fillRect(r() * W, r() * H, s, s); } }));
      /* ravet: mørkere honning i dypet, lyse årer der lyset går ut nederst, og små bobler */
      Rsett('--ds-tx-rav', () => bilde(220, 52, (g, W, H) => { const r = rng(41);
        for (let i = 0; i < 11; i++) { const x = r() * W, y = 8 + r() * (H - 14), q = 8 + r() * 16; for (const dx of [-W, 0, W]) rad(g, x + dx, y, q, 'rgba(160,74,10,.2)', 'rgba(160,74,10,0)'); }
        for (let i = 0; i < 7; i++) { const x = r() * W, y = H - 14 + r() * 8, l = 16 + r() * 30; for (const dx of [-W, 0, W]) { g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + l / 2, y - 5 - r() * 5, x + dx + l, y + (r() - 0.5) * 3); g.strokeStyle = `rgba(255,250,222,${0.06 + r() * 0.07})`; g.lineWidth = 2.4 + r() * 3; g.stroke(); } }
        for (let i = 0; i < 16; i++) { const x = r() * W, y = 6 + r() * (H - 14), q = 0.6 + r() * 1.1; g.beginPath(); g.arc(x, y, q, 0, 7); g.strokeStyle = `rgba(255,252,236,${0.25 + r() * 0.25})`; g.lineWidth = 0.5; g.stroke(); } }));
      /* ametysten: fasetter */
      Rsett('--ds-tx-ametyst', () => bilde(220, 52, (g, W, H) => { const r = rng(67); for (let i = 0; i < 22; i++) { const x = r() * W, y = r() * H, lys = i % 2, a = r() * 7, q = 5 + r() * 9, p = [0, 2.2, 4.3].map(d => [x + Math.cos(a + d) * q * (0.7 + r() * 0.6), y + Math.sin(a + d) * q * (0.7 + r() * 0.6)]); for (const dx of [-W, 0, W]) { g.beginPath(); p.forEach(([px, py], j) => j ? g.lineTo(px + dx, py) : g.moveTo(px + dx, py)); g.closePath(); g.fillStyle = lys ? 'rgba(255,255,255,.07)' : 'rgba(40,10,110,.09)'; g.fill(); } } }));
      /* snøen: en pute med humper, lys der månen treffer og blå i skyggen under */
      Rsett('--ds-tx-sno', () => bilde(120, 11, (g, W, H) => { const r = rng(9), p = []; for (let i = 0; i <= 9; i++) p.push([i * W / 9, 1.2 + r() * 2.6]); g.beginPath(); g.moveTo(1.5, H - 3.4);
        g.quadraticCurveTo(0, p[0][1] + 1, (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2); for (let i = 1; i < 9; i++) g.quadraticCurveTo(p[i][0], p[i][1] - 1.6, (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.quadraticCurveTo(W, p[9][1] + 1, W - 1.5, H - 3.4);
        for (let i = 8; i >= 1; i--) { const x = i * W / 9 + (r() - 0.5) * 5, drypp = i === 2 || i === 6; g.quadraticCurveTo(x + 5, H - 3 + (drypp ? 3 : r() * 1.2), x, H - 3.2 + (drypp ? 2.4 : r() * 1)); } g.closePath();
        const q = g.createLinearGradient(0, 0, W * 0.3, H); q.addColorStop(0, '#ffffff'); q.addColorStop(0.55, '#e2ecfb'); q.addColorStop(1, '#a9bfe4'); g.fillStyle = q; g.fill(); g.strokeStyle = 'rgba(96,126,190,.5)'; g.lineWidth = 0.7; g.stroke();
        g.globalCompositeOperation = 'source-atop'; const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, 'rgba(255,255,255,.9)'); s.addColorStop(0.4, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(0, 0, W, H); }, 3));
      /* lyktene: byens lykt (mørk ramme, glass, tak med snø), tent, halvt tent, slukket og fiolett */
      const lykt = (glass, glod) => bilde(32, 32, g => { const A = (c, a) => c.replace('rgb', 'rgba').replace(')', `,${a})`);
        if (glod) { rad(g, 16, 17, 15.5, A(glod, 0.5), A(glod, 0)); rad(g, 16, 17, 7, 'rgba(255,246,214,.55)', 'rgba(255,246,214,0)'); }
        g.beginPath(); g.roundRect(11.8, 10.4, 8.4, 12.2, 1.4); g.fillStyle = '#141a2c'; g.fill(); g.strokeStyle = 'rgba(176,196,240,.6)'; g.lineWidth = 0.7; g.stroke();
        const q = g.createLinearGradient(0, 11.6, 0, 21.4); q.addColorStop(0, glass[0]); q.addColorStop(1, glass[1]); g.beginPath(); g.roundRect(13.2, 11.8, 5.6, 9.4, 0.8); g.fillStyle = q; g.fill();
        g.beginPath(); g.moveTo(10.2, 10.6); g.lineTo(21.8, 10.6); g.lineTo(17.8, 6.6); g.lineTo(14.2, 6.6); g.closePath(); g.fillStyle = '#1b2236'; g.fill(); g.strokeStyle = 'rgba(176,196,240,.5)'; g.lineWidth = 0.6; g.stroke();
        g.beginPath(); g.moveTo(11, 9.6); g.bezierCurveTo(11, 5.2, 13.5, 5.6, 16, 5.8); g.bezierCurveTo(18.5, 5.2, 21, 5.8, 21, 9.6); g.closePath(); const s = g.createLinearGradient(10, 5, 21, 10); s.addColorStop(0, '#ffffff'); s.addColorStop(0.6, '#dbe7fa'); s.addColorStop(1, '#a9bfe4'); g.fillStyle = s; g.fill();
        g.beginPath(); g.arc(16, 5, 1.3, Math.PI, 0); g.strokeStyle = '#141a2c'; g.lineWidth = 0.9; g.stroke(); }, 3);
      Rsett('--ds-tx-lykt-paa', () => lykt(['#fff6d6', '#ffbf63'], 'rgb(255,181,92)')); Rsett('--ds-tx-lykt-halv', () => lykt(['#c9a868', '#8a6630'], null));
      Rsett('--ds-tx-lykt-av', () => lykt(['#3a4468', '#1c2238'], null)); Rsett('--ds-tx-lykt-fi', () => lykt(['#f6eeff', '#a57bff'], 'rgb(165,123,255)'));
      steg.push(() => R.setProperty('--ds-snor', '0'));
      MSTEG = steg; return mal(ett);
    }
  }
  /* blekk(src, { w, h, farge }): blekksilhuetten («Who is it?»). Figuren males opp glatt og svart én gang til et lerret: ingen levende filter.
     Gir et løfte om lerretet (w × h skjermpunkter, føttene på underkanten). Bildet må kunne leses (samme opphav eller CORS). */
  const BLEKK = new Map();
  function blekk(src, o = {}) {
    const w = o.w || 300, h = o.h || 280, key = `${src}|${w}x${h}|${o.farge || ''}`; if (BLEKK.has(key)) return BLEKK.get(key);
    const p = new Promise((res, rej) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onerror = () => rej(new Error('blekk: ' + src)); im.onload = () => { try {
      const D = 2, c = document.createElement('canvas'), W = c.width = w * D, H = c.height = h * D, g = c.getContext('2d', { willReadFrequently: true }), k = Math.min((W * 0.94) / im.naturalWidth, (H * 0.96) / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k, x = (W - iw) / 2, y = H - ih - H * 0.01;
      const t = document.createElement('canvas'); t.width = W; t.height = H; const q = t.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(im, x, y, iw, ih);
      /* mykt først (13 lag lagt oppå hverandre, radius etter pikselstørrelsen), så en skarp terskel: trappene i pikslene blir glatte buer */
      const R0 = Math.max(2, k * 0.62); g.globalCompositeOperation = 'lighter'; const tap = [[0, 0, 0.16]]; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; tap.push([Math.cos(a) * R0, Math.sin(a) * R0, 0.09], [Math.cos(a + 0.52) * R0 * 1.9, Math.sin(a + 0.52) * R0 * 1.9, 0.05]); }
      for (const [dx, dy, wt] of tap) { g.globalAlpha = wt; g.drawImage(t, dx, dy); }
      const d = g.getImageData(0, 0, W, H), a = d.data, f = (o.farge || '#06070f').match(/\w\w/g).map(v => parseInt(v, 16));
      for (let i = 0; i < a.length; i += 4) { const v = a[i + 3] / 255, s = v <= 0.4 ? 0 : v >= 0.54 ? 1 : (v - 0.4) / 0.14; a[i] = f[0]; a[i + 1] = f[1]; a[i + 2] = f[2]; a[i + 3] = Math.round(s * s * (3 - 2 * s) * 255); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.putImageData(d, 0, 0); c.style.width = w + 'px'; c.style.height = h + 'px'; c.setAttribute('aria-hidden', 'true'); res(c); } catch (e) { rej(e); } }; im.src = src; });
    BLEKK.set(key, p); return p;
  }
  /* kontrast(a, b): kontrasten mellom to farger (#rrggbb) etter WCAG. Tekst skal ha minst 4,5. */
  const kontrast = (a, b) => { const L = h => { const c = h.replace('#', '').match(/\w\w/g).map(v => { const x = parseInt(v, 16) / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }, x = L(a), y = L(b); return +((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)).toFixed(2); };

  /* Stjernebildene legges inn én gang som CSS (ett bilde per slag), så hundre rader ikke blir hundre tegninger. Materialene males i ledig tid. */
  try { if (HAR && document.head && !document.getElementById('ds-stil')) { const st = document.createElement('style'); st.id = 'ds-stil'; st.textContent = ['g', 's', 'd', 'f'].map(k => `.ds-stj>.ds-stj-${k},.ds-fest-g.ds-stj-${k},.ds-feir-g.ds-stj-${k}{background-image:${uri(stjSvg(k))}}`).join('') + `.ds-stj>.ds-stj-t{background-image:${uri(stjSvg('-'))}}`; document.head.appendChild(st); } } catch (_) {}
  try { if (HAR) { const ledig = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 600 }) : f => setTimeout(f, 30), lat = () => ledig(() => { if (!mal(1)) lat(); }); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lat, { once: true }); else lat(); } } catch (_) {}

  return { v: 2, IKON, KAR, E, TID, esc, nb, rolig, ikon, tall, tell, mynt, kapsel, pluss, knapp, rund, linje, linjeBytt, rute, skilt, pass, karakter, karI, karSett, karPar, ring, stolpe, maane, maaneSett, lykter, fremdrift, stjerner, stjSvg, typ, kort, kortBak, staa, ark, arkInn, arkUt, spak, spakSett, bryter, segl, lapp, naal, prikk, merke, topp, medalje, tabell, hvorfor, tom, laast, sider, flis, plate, skive, brikke, stat, mot,
    an, inn, ut, bytt, del, skyv, loft, vend, tenn, flyTil, flip, flytt, kameraT, sving, glod, feiring, fest, meld, start, sveip, mal, blekk, kontrast, get malt() { return MALT; } };
})();
