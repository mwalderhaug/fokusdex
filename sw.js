/* Fokusdex – lagrer appen på enheten så den åpner uten nett. Bildene fra PokeAPI og Showdown mellomlagres første gang de vises.
   Øk versjonsnummeret når fillista endres. */
const CACHE = 'fokusdex-v177', IMG = 'fokusdex-img-v1';
/* QUIET = stille oppdatering (v110, 1.12; Jazz: den skal ikke komme som «new update»). Når den er sann, kaller install skipWaiting bare ved den første
   installasjonen (ingen aktiv versjon fra før). En app som står åpen, beholder da versjonen den har: siden får ingen controllerchange, så appen verken lastes på
   nytt eller viser stripa med «Reload» (updReady i ui.js). Den nye versjonen venter og tar over neste gang appen åpnes etter at alle vinduene er lukket.
   clients.claim i activate står: i stille modus blir den nye aktiv først når ingen sider er åpne, og ved den første installasjonen tar den over siden som før.
   Bryteren slår seg av selv: den gjelder bare CACHE-en den nevner, så neste slipp (ny CACHE) er et vanlig slipp med stripa. Et nytt stille slipp skriver sin
   egen CACHE her, og bare når gamle og nye filer tåler å blandes (som bare CSS i v110): mens den nye venter, svarer den gamle fra sin cache og fornyer filene
   én og én i bakgrunnen når de hentes (c3/*.js først når en film trengs), så én åpning kan få nye filer sammen med gamle.
   iPhone (en antakelse, ikke prøvd): lagrer Safari bare aktive versjoner, kan den nye installeres (hele FILES) og vente på nytt ved hver kaldstart, fram til
   et vanlig slipp. */
const QUIET = CACHE === 'fokusdex-v110';
const FILES = ['./', './index.html', './style.css', './ekte.js', './look.js', './steng.js', './data.js', './data2.js', './game.js', './battle.js', './league.js', './week.js', './bfx.js', './ebx.js', './ebxp.js', './raid.js', './raidf.js', './raidx.js', './fxgl.js', './raidk.js', './arena.js', './raid2.js', './raid1.js', './raid3d.js', './raid3c.js', './c3/383.js', './c3/382.js', './c3/144.js', './c3/493.js', './c3/150.js', './c3/491.js', './c3/249.js', './c3/250.js', './c3/386.js', './c3/384.js', './c3/487.js', './c3/483.js', './c3/sp.js', './c3/484.js', './c3/646.js', './c3/251.js', './c3/643.js', './c3/644.js', './bossf.js', './darkf.js', './music.js', './pack.js', './bui.js', './help.js', './show.js', './weekui.js', './pkshow.js', './ui.js', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './eng.js', './c3/649.js', './c3/385.js', './c3/647.js', './c3/492.js', './c3/494.js', './c3/648.js'];
/* cache: 'reload' = hent filene fra nettet, ikke fra nettleserens egen mellomlagring (GitHub Pages kan ellers gi den gamle versjonen i ti minutter). */
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => { if (!QUIET || !self.registration.active) return self.skipWaiting(); })); });
/* De gamle versjonene av appen slettes. Bildene (IMG) og ressurspakken (fokusdex-pack i pack.js: lagret under pakkens egen utgave og ryddet der) står. */
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && /^fokusdex-(demo-)?v\d+$/.test(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.hostname === 'api.github.com') return;
  if (url.origin !== location.origin) {
    if (!/raw\.githubusercontent\.com$|pokemonshowdown\.com$/.test(url.hostname)) return;
    e.respondWith(caches.open(IMG).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  if (e.request.mode === 'navigate' && !/^(index\.html)?$/.test(url.pathname.slice(new URL('./', location).pathname.length))) return;   /* v164: v1/ og demo/ har sine egne sider */
  const key = e.request.mode === 'navigate' ? './index.html' : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request).then(res => { if (res && res.ok) c.put(key, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })));
});
/* Filene i c3/ som flere arter deler, og som G3C.DEPS henter foran artens egen fil: Brendan, personen i introene (c3/br.js; Rayquaza del 3). */
FILES.push('./c3/br.js');
/* Den felles verktøykassa for effekter i 3D (c3/fx.js, G3C.fx; runde 0): hentes av G3C.DEPS foran artens fil når arten står der med 'fx'. */
FILES.push('./c3/fx.js');
/* arn2: arenafilene til Fable-bolk A og B (c3/<nr>.js med bare kamparenaen, G3C.ARN_A og ARN_B i raid3c.js). Én linje per bolk: legg nummeret når fila finnes. */
FILES.push(...[378, 480, 482, 377, 379, 481].map(n => './c3/' + n + '.js'));   /* bolk A */
FILES.push(...[145, 645, 641, 642, 485, 146].map(n => './c3/' + n + '.js'));   /* bolk B */
FILES.push(...[243, 244, 245, 380, 381, 488, 638, 639, 640].map(n => './c3/' + n + '.js'));   /* bolk D (arn3) */
/* tarn1: arenafilene til trenerkampene (bolk C): legg familien (nf, gym, e4, evil, rival, brain, field) her når c3/t_<familie>.js finnes (og i G3C.TARN_C i raid3c.js). */
FILES.push(...['nf', 'gym', 'e4', 'evil', 'rival', 'field', 'brain'].map(n => './c3/t_' + n + '.js'));   /* bolk C */
/* Regigigas i 3D (c3/486.js, v5): hentes av G3C.load(486) når raidet viser seg. v4 (c3/486v4.js) hentes bare med nøkkelen G3D.alt[486] = 'gammel' og er ikke med her. */
FILES.push('./c3/486.js');
/* liga.js (lig1): ligaen på skjermen. På en egen linje, så FILES-linja over ikke kolliderer mellom grenene. */
FILES.push('./liga.js');
/* v2i.js: v2-introen, logoen og valget (bak nøkkelen V2I.on() til v2 slippes). På en egen linje, så FILES-linja ikke kolliderer mellom grenene. */
FILES.push('./v2i.js');
FILES.push('./dbl.js', './dblui.js');   /* lgd1: doble i ligaen (hentes når en dobbel står for tur, lgdStart i bui.js) */
/* uka.js (uka4): uka med én modus per dag og den nye starten på skjermen (bak nøkkelen ukaOn()). På en egen linje, så FILES-linja ikke kolliderer mellom grenene. */
FILES.push('./uka.js');
/* town.js og town.css (kv1): kveldsbyen (bak nøkkelen townOn()). På en egen linje, så FILES-linja ikke kolliderer mellom grenene. */
FILES.push('./town.js', './town.css');
/* v2-layout: figurene og stjernene (fig.js, fig.css; del 3), laget i rommet (lag.js, lag.css; del 1) og Dex-rommet (dex.js, dex.css; del 2). Bak fig2, lag2 og dex2. */
FILES.push('./fig.js', './fig.css', './lag.js', './lag.css', './dex.js', './dex.css');
/* enk.js og enk.css (enk1): enklere å bytte laget og se raidene (bak enkOn()). På en egen linje, så FILES-linja ikke kolliderer mellom grenene. */
FILES.push('./enk.js', './enk.css');
/* NATT (21.12): designsystemet, reglene og de nye skjermene. */
FILES.push('./natt.js', './ds.js', './tegnting.js', './tegnmod.js', './vekst.js', './mega.js', './rate.js', './bygg.js', './gjen.js', './raidn.js', './jakt.js', './modn.js', './rom.js', './romlag.js', './rompakk.js', './romraid.js', './kampn.js', './rommod.js', './ds.css', './rom.css', './romlag.css', './rompakk.css', './romraid.css', './kampn.css', './rommod.css');
/* pix.js og pix.css (22.12): tegneverktøyet for byen og rommene. På en egen linje, så FILES-linja ikke kolliderer mellom grenene. */
FILES.push('./pix.js', './pix.css');
