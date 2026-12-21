'use strict';
/* Fokusdex – NATT · ds: designsystemet («TINGENE», designbanen ds-c 21.12). Stilen står i ds.css.
   Komponentene er rene funksjoner som gir HTML-tekst, uten avhengighet til spillkoden: skjermfilene sender inn navn, tall og figuren (HTML) selv.
   DS.ikon · DS.knapp · DS.rund · DS.linje · DS.rute · DS.skilt · DS.kort · DS.karakter · DS.ring · DS.stolpe · DS.stjerner · DS.typ · DS.tall · DS.mynt · DS.ark ·
   DS.spak · DS.bryter · DS.segl · DS.lapp · DS.prikk · DS.merke · DS.topp · DS.medalje.
   Det som lever: DS.start(rot) (trykk innen ett bilde, og glans som følger fingeren) · DS.tell(el, n) (tall som ruller) · DS.bytt(ut, inn, o) (overgang mellom
   to flater) · DS.del(vert) (ting deles ut og lander) · DS.sving(el) (skiltet svinger) · DS.arkInn/DS.arkUt · DS.fest(vert, o) (stråler, gnister, ring).
   All bevegelse er transform og opacity. Med «reduser bevegelse» (DS.rolig()) blir alt en toning på 0,15 s. Kommentarene er norske, appens tekst engelsk. */
const DS = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nb = n => Math.round(n).toLocaleString('en-US');
  const at = o => `${o && o.a ? ` data-a="${esc(o.a)}"` : ''}${o && o.k != null ? ` data-k="${esc(o.k)}"` : ''}${o && o.id ? ` id="${esc(o.id)}"` : ''}${o && o.navn2 ? ` aria-label="${esc(o.navn2)}"` : ''}`;
  const rolig = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };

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
  const mynt = (n, o = {}) => `<span class="ds-mynt${o.cls ? ' ' + o.cls : ''}"><i class="ds-mynt-m" aria-hidden="true"></i>${o.fast ? `<span>${nb(n)}</span>` : tall(n)}</span>`;

  /* ---------- Knappene ---------- */
  /* knapp({ t, pris, ikon, farge: 'rav' | 'fiolett' | 'kontur' | 'tre', liten, bred, av, a, k }): steinen. Prisen står alltid på steinen når den tar mynter. */
  const knapp = (o = {}) => `<button type="button" class="ds-knapp${o.farge && o.farge !== 'rav' ? ' ds-knapp-' + o.farge : ''}${o.liten ? ' ds-knapp-liten' : ''}${o.bred ? ' ds-knapp-bred' : ''}${o.cls ? ' ' + o.cls : ''}"${at(o)}${o.av ? ' disabled' : ''}><span class="ds-knapp-f">${o.ikon ? ikon(o.ikon, { s: 20 }) : ''}${o.t ? `<span>${esc(o.t)}</span>` : ''}${o.pris != null ? `<span class="ds-knapp-p"><i class="ds-mynt-m" aria-hidden="true"></i>${nb(o.pris)}</span>` : ''}</span></button>`;
  const rund = (o = {}) => `<button type="button" class="ds-rund${o.cls ? ' ' + o.cls : ''}"${at(o)} aria-label="${esc(o.navn || o.ikon)}"><span class="ds-rund-f">${o.inn || ikon(o.ikon || 'tilbake', { s: 22 })}</span></button>`;
  /* linje({ ikon, tittel, under, knapp, knapp2, fiolett }): planken nederst. under kan være HTML (stolpe, lys, mynt). */
  const linje = (o = {}) => `<div class="ds-linje${o.fiolett ? ' ds-linje-fiolett' : ''}${o.cls ? ' ' + o.cls : ''}">${o.ikon === false ? '' : `<span class="ds-linje-i" aria-hidden="true">${o.ikonHtml || ikon(o.ikon || 'frem')}</span>`}<span class="ds-linje-t">${o.midt || `<b>${esc(o.tittel || '')}</b>${o.under ? `<i>${o.under}</i>` : ''}`}</span>${o.knapp2 ? knapp(Object.assign({ farge: o.fiolett ? 'kontur' : 'tre', liten: 1 }, o.knapp2)) : ''}${o.knapp ? knapp(Object.assign({ farge: o.fiolett ? 'fiolett' : 'rav' }, o.knapp)) : ''}</div>`;
  /* rute(inn, { trykk, a, k, cls, stil }): en plate. Med trykk er den en knapp med tykkelse. */
  const rute = (inn, o = {}) => o.trykk ? `<button type="button" class="ds-rute-t${o.cls ? ' ' + o.cls : ''}"${at(o)}${o.del != null ? ` data-ds-del="${o.del}"` : ''}><span class="ds-rute"${o.stil ? ` style="${o.stil}"` : ''}>${inn}</span></button>` : `<div class="ds-rute${o.cls ? ' ' + o.cls : ''}"${o.stil ? ` style="${o.stil}"` : ''}${o.del != null ? ` data-ds-del="${o.del}"` : ''}>${inn}</div>`;
  /* skilt({ ikon, navn, status, tilstand: '' | 'venter' | 'tom' | 'raid', sno, tittel, a, k }): status er HTML (ikon og tall før ord). */
  const skilt = (o = {}) => { const tag = o.a ? 'button' : 'span'; return `<${tag}${o.a ? ' type="button"' : ''} class="ds-skilt${o.tilstand ? ' ds-skilt-' + o.tilstand : ''}${o.sno ? ' ds-skilt-sno' : ''}${o.tittel ? ' ds-skilt-tittel' : ''}${o.cls ? ' ' + o.cls : ''}"${at(o)}><span class="ds-skilt-b">${o.ikon ? ikon(o.ikon) : ''}<b>${esc(String(o.navn || '').toUpperCase())}</b></span>${o.status ? `<span class="ds-skilt-s">${o.status}</span>` : ''}</${tag}>`; };

  /* ---------- Karakteren F–SS+: medaljen med to buer. Innerst og tykk = nå, ytterst og tynn = mulig. Lys er framgang: jo høyere, jo lysere ---------- */
  const KAR = ['F', 'D', 'C', 'B', 'A', 'S', 'SS', 'SS+'];
  const karI = v => typeof v === 'number' ? Math.max(0, Math.min(7, v | 0)) : Math.max(0, KAR.indexOf(String(v).toUpperCase()));
  const bue = (i, r, n = 8, a0 = 135, sv = 270, gl = 7) => { const s = (a0 + i * sv / n + gl / 2) * Math.PI / 180, e = (a0 + (i + 1) * sv / n - gl / 2) * Math.PI / 180, p = a => `${(50 + Math.cos(a) * r).toFixed(2)} ${(50 + Math.sin(a) * r).toFixed(2)}`; return `M${p(s)}A${r} ${r} 0 0 1 ${p(e)}`; };
  function karakter(naa, mulig, o = {}) {
    const a = karI(naa), b = Math.max(a, mulig == null ? a : karI(mulig)), t = KAR[a], trinn = a >= 5 ? 2 : a >= 3 ? 1 : 0;
    const skive = [['#27346a', '#7183ba'], ['#4a5ea6', '#b4c6f4'], ['#f3f6ff', '#ffffff']][trinn], bokst = trinn === 2 ? '#0d1532' : trinn === 1 ? '#ffffff' : '#dbe5ff';
    const seg = Array.from({ length: 8 }, (_, i) => `<path class="ds-kar-spor" d="${bue(i, 36)}" stroke-width="11"/>` + (i <= a ? `<path class="ds-kar-naa${o.tenn ? ' ds-kar-tenn' : ''}" d="${bue(i, 36)}" stroke="var(--ds-k${a})" stroke-width="11"${o.tenn ? ` style="animation-delay:${i * 45}ms"` : ''}/>` : '')
      + (i <= b ? `<path class="ds-kar-mulig" d="${bue(i, 47.300)}" stroke="${i > a ? 'var(--ds-k' + b + ')' : 'rgba(170,190,240,.55)'}" stroke-width="4.400"/>` : '')).join('');
    const ea = (135 + (b + 1) * 270 / 8 - 3.500) * Math.PI / 180, perle = b > a ? `<circle cx="${(50 + Math.cos(ea) * 47.300).toFixed(2)}" cy="${(50 + Math.sin(ea) * 47.300).toFixed(2)}" r="5.200" fill="var(--ds-k${b})"/>` : '';
    const fs = t.length === 1 ? 31 : t.length === 2 ? 24 : 20, tekst = t === 'SS+' ? `SS<tspan font-size="15" dy="-6">+</tspan>` : t;
    return `<span class="ds-kar${a >= 5 ? ' ds-kar-lys' : ''}${o.cls ? ' ' + o.cls : ''}" style="--s:${o.s || 48}px" role="img" aria-label="Grade ${t}${b > a ? ', can reach ' + KAR[b] : ''}"><svg viewBox="0 0 100 100" aria-hidden="true">${seg}${perle}`
      + `<circle cx="50" cy="50" r="25" fill="${skive[0]}" stroke="${skive[1]}" stroke-width="2"/><ellipse cx="43" cy="40" rx="14" ry="8.500" fill="#fff" opacity="${trinn === 2 ? 0.9 : 0.14}" transform="rotate(-24 42 38)"/>`
      + `<text class="ds-kar-b" x="50" y="${t.length === 1 ? 61 : 58.500}" font-size="${fs}" fill="${bokst}">${tekst}</text></svg></span>`;
  }
  /* ring({ v, v2, s, t, inn, f }): v = nå (0–1), v2 = mulig (tynn, lenger ut). Bilde før tall. */
  function ring(o = {}) {
    const s = o.s || 64, t = o.t || 7, r = 50 - t / 2 - 3, C = 2 * Math.PI * r, v = Math.max(0, Math.min(1, o.v || 0)), v2 = o.v2 == null ? null : Math.max(v, Math.min(1, o.v2));
    return `<span class="ds-ring${o.cls ? ' ' + o.cls : ''}" style="--s:${s}px${o.f ? ';--rf:' + o.f : ''}"${o.navn ? ` role="img" aria-label="${esc(o.navn)}"` : ''}><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ds-ring-spor" cx="50" cy="50" r="${r}" stroke-width="${t}"/>`
      + (v2 != null ? `<circle class="ds-ring-v2" cx="50" cy="50" r="${r + t / 2 + 2.200}" stroke-width="2.400" stroke-dasharray="${(v2 * 2 * Math.PI * (r + t / 2 + 2.200)).toFixed(1)} 999"/>` : '')
      + (v > 0 ? `<circle class="ds-ring-v" cx="50" cy="50" r="${r}" stroke-width="${t}" stroke-dasharray="${Math.max(0.1, v * C - (v < 1 ? t * 0.500 : 0)).toFixed(1)} 999"/>` : '') + `</svg><span class="ds-ring-i">${o.inn == null ? '' : o.inn}</span></span>`;
  }
  const stolpe = (o = {}) => `<span class="ds-stolpe${o.farge ? ' ds-stolpe-' + o.farge : ''}${o.cls ? ' ' + o.cls : ''}" style="--v:${o.v || 0}${o.v2 != null ? ';--v2:' + o.v2 : ''}${o.h ? ';--h:' + o.h + 'px' : ''}"${o.navn ? ` role="img" aria-label="${esc(o.navn)}"` : ''}>${o.v2 != null ? '<i class="ds-stolpe-2"></i>' : ''}<i></i></span>`;

  /* ---------- Stjernene: ti fasetter som metall, som i resten av appen. g = født (gull), s = trent (sølv), d = shiny (diamant), - = tom ---------- */
  const stP = (i, r) => { const a = -Math.PI / 2 + i * Math.PI / 5; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; };
  function stjSvg(k) {
    const P = Array.from({ length: 10 }, (_, i) => stP(i, i % 2 ? 22.5 : 49)), f = p => p.map(n => n.toFixed(1)).join(','), o = P.map(f).join(' '), S = b => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 106 106">${b}</svg>`;
    if (k === '-') return S(`<polygon points="${o}" fill="rgba(2,5,22,.5)" stroke="rgba(190,208,255,.4)" stroke-width="5" stroke-linejoin="round"/>`);
    const c = k === 'g' ? ['#fff3c0', '#ffd463', '#eba92c', '#b97410', '#7c4a08'] : k === 's' ? ['#ffffff', '#dfe6f1', '#aeb9cd', '#77839a', '#4b566c'] : ['#ffffff', '#e2f4ff', '#a9d9fb', '#6fb0e8', '#1f4f93'], ild = { 1: '#ffbfe6', 4: '#b6ffe4', 6: '#ffe9a6', 9: '#d2c2ff' };
    return S(`<polygon points="${o}" fill="${c[2]}" stroke="${c[4]}" stroke-width="5.500" stroke-linejoin="round"/>` + P.map((p, i) => {
      const q = P[(i + 1) % 10], a = (i + 0.5) * Math.PI / 5 - Math.PI / 2, l = -(Math.cos(a) * 0.55 + Math.sin(a) * 0.85) + (i % 2 ? -0.34 : 0.34), n = l > 0.75 ? 0 : l > 0.2 ? 1 : l > -0.35 ? 2 : 3, t = `points="50,50 ${f(p)} ${f(q)}"`;
      return `<polygon ${t} fill="${c[n]}"/>` + (k === 'd' && ild[i] ? `<polygon ${t} fill="${ild[i]}" opacity=".42"/>` : '');
    }).join('') + (k === 'd' ? `<polygon points="${[0, 2, 4, 6, 8].map(i => f(stP(i, 13))).join(' ')}" fill="#fff" opacity=".9"/><polygon points="${o}" fill="none" stroke="#fff" stroke-width="1.800" stroke-linejoin="round" opacity=".9"/>` : ''));
  }
  const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const stjerner = (t, o = {}) => `<span class="ds-stj${o.stor ? ' ds-stj-stor' : ''}${o.inn ? ' ds-stj-inn' : ''}${o.cls ? ' ' + o.cls : ''}" style="--s:${o.s || 14}px;--g:${o.g == null ? 2 : o.g}px" role="img" aria-label="${[...t].filter(c => c !== '-').length} of ${t.length} stars">${[...t].map((c, i) => `<i class="ds-stj-${c === '-' ? 't' : c}" style="--k:${i}"></i>`).join('')}</span>`;
  const typ = (i, o = {}) => `<span class="ds-typ${o.x ? ' ds-typ-x' : ''}${o.cls ? ' ' + o.cls : ''}" style="--c:var(--ds-t${i})${o.s ? ';--s:' + o.s + 'px' : ''}" role="img" aria-label="${esc(o.navn || 'Type ' + i)}">${ikon('t' + i)}${o.x ? `<em>${esc(o.x)}</em>` : ''}</span>`;

  /* ---------- Kortet ----------
     kort({ navn, lv, type, fig, stj, kar: [nå, mulig], rolle, item: ikonnavn | '' (tom sokkel) | undefined (ingen sokkel), sh, a, k, del, fot, karS }) */
  function kort(o = {}) {
    return `<button type="button" class="ds-kort${o.cls ? ' ' + o.cls : ''}"${at(o)}${o.del != null ? ` data-ds-del="${o.del}"` : ''} style="--kt:var(--ds-t${o.type || 0})${o.fot ? ';--fot:' + o.fot + 'px' : ''}"><span class="ds-kort-sk" aria-hidden="true"></span><span class="ds-kort-k"><span class="ds-kort-f">`
      + `<span class="ds-kort-v">${o.sh ? '<span class="ds-kort-holo"></span>' : ''}</span><span class="ds-kort-fig">${o.fig || ''}</span>${o.rolle ? `<span class="ds-kort-rolle" aria-hidden="true">${ikon(o.rolle)}</span>` : ''}`
      + (o.navn ? `<span class="ds-kort-n"><b>${esc(o.navn)}</b>${o.lv != null ? `<u>${esc(o.lv)}</u>` : ''}</span>` : '') + `<span class="ds-kort-u">${o.stj ? stjerner(o.stj, { s: o.stjS || 13 }) : '<span></span>'}${o.item === undefined ? '' : `<span class="ds-sokkel${o.item ? '' : ' ds-sokkel-tom'}" ${o.item ? 'aria-hidden="true"' : 'role="img" aria-label="No item"'}>${ikon(o.item || 'pluss')}</span>`}${o.under || ''}</span>`
      + `<span class="ds-kort-gl" aria-hidden="true"></span></span>${o.kar ? `<span class="ds-kort-kar">${karakter(o.kar[0], o.kar[1], { s: o.karS || 54 })}</span>` : ''}${o.paa || ''}</span></button>`;
  }
  const kortBak = (o = {}) => `<span class="ds-kort${o.cls ? ' ' + o.cls : ''}"${o.del != null ? ` data-ds-del="${o.del}"` : ''}><span class="ds-kort-sk" aria-hidden="true"></span><span class="ds-kort-k"><span class="ds-kort-bak">${ikon('lykt', { s: o.s || 30 })}</span></span></span>`;

  /* ---------- Arket, spaken og bryteren ---------- */
  const ark = (o = {}) => `<div class="ds-slor" data-a="${esc(o.lukk || 'arklukk')}"></div><section class="ds-ark${o.cls ? ' ' + o.cls : ''}" role="dialog" aria-modal="true" aria-label="${esc(o.tittel || '')}"><span class="ds-ark-grep" aria-hidden="true"></span>${o.tittel ? `<header class="ds-ark-h"><h2 class="ds-tittel">${esc(o.tittel)}</h2>${o.hode || ''}</header>` : ''}<div class="ds-ark-k">${o.kropp || ''}</div>${o.fot ? `<footer class="ds-ark-fot">${o.fot}</footer>` : ''}</section>`;
  function arkInn(vert) { if (!vert) return; vert.hidden = false; void vert.offsetWidth; vert.querySelectorAll('.ds-slor,.ds-ark').forEach(e => e.classList.add('ds-paa')); }
  function arkUt(vert) { if (!vert) return Promise.resolve(); vert.querySelectorAll('.ds-slor,.ds-ark').forEach(e => e.classList.remove('ds-paa')); return new Promise(r => setTimeout(() => { vert.hidden = true; r(); }, rolig() ? 150 : 210)); }
  /* spak({ valg: [{ t, ikon }], paa, a }): ett valg av flere; knotten flytter seg i sporet. */
  const spak = (o = {}) => `<div class="ds-spak${o.cls ? ' ' + o.cls : ''}" role="group"${o.navn ? ` aria-label="${esc(o.navn)}"` : ''} style="--n:${o.valg.length};--i:${o.paa || 0}"><span class="ds-spak-k" aria-hidden="true"></span>${o.valg.map((v, i) => `<button type="button" data-a="${esc(o.a || 'spak')}" data-k="${i}" aria-pressed="${i === (o.paa || 0)}">${v.ikon ? ikon(v.ikon, { s: 18 }) : ''}${v.t ? `<span>${esc(v.t)}</span>` : ''}</button>`).join('')}</div>`;
  function spakSett(el, i) { if (!el) return; el.style.setProperty('--i', i); el.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }
  const bryter = (o = {}) => `<button type="button" class="ds-bryter" role="switch" aria-checked="${!!o.paa}" aria-label="${esc(o.navn || '')}"${at(o)}><span class="ds-bryter-l"></span><span class="ds-bryter-k"></span></button>`;

  /* ---------- Seglet (lakk), prislappen, prikken og merket ---------- */
  const SEGLF = { rav: ['#ffcf7a', '#e8912c', '#7d3f0c', '#4a2206'], fiolett: ['#c9aaff', '#7f56e6', '#3b2494', '#1d0e3d'], rod: ['#ff8a7a', '#d8402e', '#7c160c', '#3d0703'], gull: ['#fff0b8', '#f0bd4a', '#a56a10', '#4a2c04'] };
  function segl(o = {}) {
    const c = SEGLF[o.farge || 'rod'], n = 11, pts = Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, r = i % 2 ? 44 : 49; return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
    return `<span class="ds-segl${o.inn ? ' ds-segl-inn' : ''}${o.cls ? ' ' + o.cls : ''}" style="--s:${o.s || 56}px;--sc2:${c[3]};--rot:${o.rot == null ? -10 : o.rot}deg"${o.navn ? ` role="img" aria-label="${esc(o.navn)}"` : ''}><svg class="ds-segl-l" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts}" fill="${c[2]}" stroke="${c[2]}" stroke-width="5" stroke-linejoin="round"/><polygon points="${pts}" fill="${c[1]}" stroke="${c[1]}" stroke-width="2" stroke-linejoin="round" transform="translate(0 -2.500)"/><circle cx="50" cy="47.500" r="33" fill="${c[1]}" stroke="${c[2]}" stroke-width="2"/><ellipse cx="38" cy="30" rx="20" ry="9" fill="${c[0]}" opacity=".7" transform="rotate(-28 38 30)"/></svg>${o.t ? `<b>${esc(o.t)}</b>` : ikon(o.ikon || 'stjerne', { s: Math.round((o.s || 56) * 0.46) })}</span>`;
  }
  const lapp = (n, o = {}) => `<span class="ds-lapp${o.cls ? ' ' + o.cls : ''}"><i class="ds-mynt-m" aria-hidden="true"></i>${nb(n)}</span>`;
  const prikk = (o = {}) => `<i class="ds-prikk${o.cls ? ' ' + o.cls : ''}" role="img" aria-label="${esc(o.navn || 'New')}"></i>`;
  const merke = (o = {}) => `<i class="ds-merke${o.cls ? ' ' + o.cls : ''}" role="img" aria-label="${esc(o.navn || 'Waiting')}">!</i>`;
  const topp = (o = {}) => `<header class="ds-topp${o.cls ? ' ' + o.cls : ''}">${o.venstre || '<span style="width:44px"></span>'}<div class="ds-topp-m">${o.midt || ''}</div><div class="ds-topp-h">${o.hoyre || '<span style="width:44px"></span>'}</div></header>`;
  /* medalje({ bilde: SVG-innhold (viewBox 0 0 64 64), v, tall, navn, s }): framgangen i en modus som et lite bilde i en ring. */
  function medalje(o = {}) {
    const r = 48, C = 2 * Math.PI * r, v = Math.max(0, Math.min(1, o.v == null ? 0 : o.v));
    return `<div class="ds-med${o.cls ? ' ' + o.cls : ''}"${o.del != null ? ` data-ds-del="${o.del}"` : ''}><span class="ds-med-b" style="--s:${o.s || 92}px"><svg class="ds-med-r" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(6,10,34,.75)" stroke-width="3.500"/>${o.v == null ? '' : `<circle cx="50" cy="50" r="${r}" fill="none" stroke="#ffe2a4" stroke-width="3.500" stroke-linecap="round" stroke-dasharray="${Math.max(0.1, v * C).toFixed(1)} 999"/>`}</svg><svg class="ds-med-bilde" viewBox="0 0 64 64" aria-hidden="true">${o.bilde || ''}</svg></span>${o.tall != null ? `<b>${o.tall}</b>` : ''}${o.navn ? `<span>${esc(o.navn)}</span>` : ''}</div>`;
  }

  /* ---------- Bevegelsen ---------- */
  const an = (e, kf, o) => e && e.animate ? e.animate(kf, Object.assign({ fill: 'both' }, o)) : null;
  const ferdig = l => Promise.all(l.filter(Boolean).map(a => a.finished.catch(() => 0)));
  /* bytt(ut, inn, { type: 'inn' | 'ut' | 'ton' }): 'inn' = du går innover (det gamle vokser forbi deg og blekner, det nye kommer nedenfra og lander),
     'ut' = du går tilbake (det gamle synker og blekner, det nye kommer tilbake ovenfra). Inn 0,3 s, ut 0,2 s. Gir et løfte og animasjonene (.anim). */
  function bytt(ut, inn, o = {}) {
    const r = rolig() || o.type === 'ton', L = [], bak = o.type === 'ut', E = 'cubic-bezier(.2,.8,.2,1)', U = 'cubic-bezier(.4,0,1,1)';
    if (ut) L.push(an(ut, r ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: bak ? 'translateY(22px) scale(.97)' : 'scale(1.05)' }], { duration: r ? 150 : 200, easing: U }));
    if (inn) L.push(an(inn, r ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: bak ? 'scale(1.05)' : 'translateY(26px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: r ? 150 : 300, easing: E, delay: o.vent || 0 }));
    const p = ferdig(L); p.anim = L.filter(Boolean); return p;
  }
  /* del(vert, { ms, steg, fra }): tingene med data-ds-del deles ut i rekkefølge og lander med tyngde (litt for langt, så på plass). */
  function del(vert, o = {}) {
    const els = [...(vert ? vert.querySelectorAll('[data-ds-del]') : [])].sort((a, b) => (+a.dataset.dsDel) - (+b.dataset.dsDel)), r = rolig(), L = [];
    els.forEach((e, i) => { const v = (i % 2 ? 1 : -1) * (2 + (i * 37 % 5) * 0.6);
      L.push(an(e, r ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateY(${o.fra == null ? 54 : o.fra}px) rotate(${v}deg) scale(.93)` }, { opacity: 1, transform: `translateY(-4px) rotate(${(-v * 0.15).toFixed(2)}deg) scale(1.01)`, offset: 0.62 }, { opacity: 1, transform: 'none' }], { duration: r ? 150 : (o.ms || 420), delay: (o.vent || 0) + i * (r ? 0 : o.steg == null ? 38 : o.steg), easing: 'cubic-bezier(.25,.8,.3,1)' })); });
    const p = ferdig(L); p.anim = L.filter(Boolean); return p;
  }
  /* sving(el): skiltet svinger på kjettingen og roer seg. */
  const sving = (el, o = {}) => rolig() ? null : an(el, [0, -5, 3.6, -2.2, 1.1, -0.4, 0].map(d => ({ transform: `rotate(${d * (o.k || 1)}deg)` })), { duration: o.ms || 900, easing: 'ease-out', fill: 'none' });
  /* fest(vert, { x, y, farge: 'gull' | 'fiolett', gnister, ring }): stråler som dreier sakte, en glød, en ring som slår ut, og gnister som faller.
     Overdådig i 1,2 s, så rolig: strålene blir stående svakt til stopp() kalles. */
  function fest(vert, o = {}) {
    if (!vert) return { stopp() {} }; const el = document.createElement('div'), r = rolig(), n = r ? 0 : (o.gnister == null ? 22 : o.gnister), x = o.x == null ? '50%' : o.x + 'px', y = o.y == null ? '50%' : o.y + 'px';
    el.className = 'ds-fest' + (o.farge === 'fiolett' ? ' ds-fest-fiolett' : ''); el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<i class="ds-fest-straler" style="left:${x};top:${y}"></i><i class="ds-fest-glod" style="left:${x};top:${y}"></i><i class="ds-fest-ring" style="left:${x};top:${y}"></i>` + Array.from({ length: n }, (_, i) => `<i class="ds-fest-g ds-stj-${o.farge === 'fiolett' ? 'd' : i % 5 === 4 ? 's' : 'g'}" style="left:${x};top:${y};--s:${7 + (i * 53 % 9)}px"></i>`).join('');
    vert.appendChild(el); const S = el.querySelector('.ds-fest-straler'), G = el.querySelector('.ds-fest-glod'), R = el.querySelector('.ds-fest-ring'), L = [];
    L.push(an(G, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.35 }, { opacity: 0.55, transform: 'scale(1)' }], { duration: r ? 150 : 900, easing: 'ease-out' }));
    L.push(an(S, [{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0.5 }], { duration: r ? 150 : 1400, easing: 'ease-out' }));
    if (!r) { L.push(an(S, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 52000, iterations: Infinity, fill: 'none' }));
      L.push(an(R, [{ opacity: 0.95, transform: 'scale(.3)' }, { opacity: 0, transform: `scale(${o.ring || 3.4})` }], { duration: 620, easing: 'cubic-bezier(.15,.7,.3,1)' }));
      el.querySelectorAll('.ds-fest-g').forEach((g, i) => { const a = (i / n) * Math.PI * 2 + (i * 1.7 % 1), d = 90 + (i * 97 % 130), dx = Math.cos(a) * d, dy = Math.sin(a) * d * 0.8 - 40, rot = (i % 2 ? 1 : -1) * (120 + i * 31 % 200);
        L.push(an(g, [{ opacity: 0, transform: 'translate(0,0) scale(.3)' }, { opacity: 1, transform: `translate(${(dx * 0.62).toFixed(0)}px,${(dy * 0.62).toFixed(0)}px) scale(1.15) rotate(${(rot * 0.5).toFixed(0)}deg)`, offset: 0.3 }, { opacity: 0, transform: `translate(${dx.toFixed(0)}px,${(dy + 150).toFixed(0)}px) scale(.7) rotate(${rot}deg)` }], { duration: 1050 + (i * 61 % 500), delay: 40 + (i * 13 % 110), easing: 'cubic-bezier(.2,.6,.4,1)' })); }); }
    return { el, anim: L.filter(Boolean), stopp() { const a = an(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 }); (a ? a.finished : Promise.resolve()).then(() => el.remove()).catch(() => el.remove()); } };
  }

  /* ---------- Trykk og glans ----------
     start(rot): ett sett lyttere. pointerdown setter .ds-ned i samme bilde (svaret kommer før klikket), og et kort får glansen dit fingeren er.
     Uten dette virker :active som reserve. Kalles én gang av den som eier roten. */
  const TR = '.ds-knapp,.ds-rund,.ds-rute-t,.ds-skilt,.ds-kort,.ds-bryter,[data-ds-trykk]';
  function start(rot) {
    rot = rot || document; if (rot.__ds) return; rot.__ds = 1; let paa = null;
    const glans = (k, e) => { const b = k.getBoundingClientRect(), u = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)), v = Math.max(0, Math.min(1, (e.clientY - b.top) / b.height)); k.style.setProperty('--ry', ((u - 0.5) * 16).toFixed(1) + 'deg'); k.style.setProperty('--rx', ((0.5 - v) * 12).toFixed(1) + 'deg'); k.style.setProperty('--gx', ((u - 0.5) * 90).toFixed(0) + '%'); k.style.setProperty('--go', '1'); };
    const slipp = () => { if (!paa) return; paa.classList.remove('ds-ned'); if (paa.classList.contains('ds-kort')) { for (const p of ['--rx', '--ry', '--gx', '--go']) paa.style.removeProperty(p); } paa = null; };
    rot.addEventListener('pointerdown', e => { const t = e.target.closest && e.target.closest(TR); slipp(); if (!t || t.disabled) return; paa = t; t.classList.add('ds-ned'); if (t.classList.contains('ds-kort') && !rolig()) glans(t, e); }, { passive: true });
    rot.addEventListener('pointermove', e => { if (paa && paa.classList.contains('ds-kort') && !rolig()) glans(paa, e); }, { passive: true });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) rot.addEventListener(n, slipp, { passive: true });
  }

  /* Stjernebildene legges inn én gang som CSS (ett bilde per slag), så hundre rader ikke blir hundre tegninger. */
  try { if (typeof document !== 'undefined' && document.head && !document.getElementById('ds-stil')) { const st = document.createElement('style'); st.id = 'ds-stil'; st.textContent = ['g', 's', 'd'].map(k => `.ds-stj>.ds-stj-${k},.ds-fest-g.ds-stj-${k}{background-image:${uri(stjSvg(k))}}`).join('') + `.ds-stj>.ds-stj-t{background-image:${uri(stjSvg('-'))}}`; document.head.appendChild(st); } } catch (_) {}

  return { v: 1, IKON, KAR, esc, nb, rolig, ikon, tall, tell, mynt, knapp, rund, linje, rute, skilt, karakter, karI, ring, stolpe, stjerner, stjSvg, typ, kort, kortBak, ark, arkInn, arkUt, spak, spakSett, bryter, segl, lapp, prikk, merke, topp, medalje, bytt, del, sving, fest, start, an };
})();
