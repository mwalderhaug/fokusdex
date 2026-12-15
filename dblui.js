'use strict';
/* ---------- DOBLE KAMPER PÅ SKJERMEN: SKJERMPRØVEN (steg 7, område 7, økt 1) ----------
   To måter å vise doble kamper på en telefon (390 px), så Jazz kan velge før motoren bygges:
   A  ekte to mot to: fire figurer, fire smale HP-bokser, to valg etter hverandre (med tilbake) og målvalget 2 × 2 på den nederste skjermen.
      Kampen går gjennom pekerlaget i dbl.js, så treff, skade, evner og tekst er motorens egne.
   B  partneren fra benken (reserven fra designet, i enklere form): vanlig én mot én, og den neste på laget kan hoppe inn og gjøre én ting før angrepet
      ditt (Helping Hand ×1,5, Heal Pulse ½ HP, eller sitt beste angrep med halv styrke), hver tredje runde.
   PRØVE: dbl.js og denne fila hentes bare når Sandbox starter prøven (dblLoad i show.js, bare admin), og står ikke i index.html eller sw.js.
   Ingenting i bui.js eller battle.js er endret. Krokene under (drawMenu, hudDraw, BA.bmove og playOne) legges på først når prøven startes, og gjør
   bare noe annet enn før når kampen er en prøve (B.dbl for A, B.tagp for B).
   Hvordan den gamle hendelsesspilleren (playOne) brukes til fire figurer uten å endres: «pekerlaget på skjermen». Figurene og boksene har faste
   data-p (plassen), og id-ene #s-me / #s-foe og #b-me / #b-foe flyttes til plassen hendelsen gjelder før den spilles (dblAimTo), med BT.v[side]
   på samme vis. Motorens hendelser har plassene med seg (pm og pf, se dbl.js). */

let DB = null;
const DBLO = {};
/* Plassene på banen (spillpiksler i 256 × 192): føttene. Motstanderens to oppe til høyre (den bakerste litt høyere), dine to nede til venstre bak tekstboksen. */
const DBLPOS = { foe: [[156, 93], [215, 83]], me: [[50, 186], [126, 192]] };
/* Størrelsen i doble, ganget med den vanlige (din egen er 1,9 i enkeltkamp, så 0,64 gir rundt 1,2). */
const DBLDK = { foe: 0.9, me: 0.64 };
/* C, som i Black/White (Jazz 8.12: «De må stå likt på plattformen, begge pokemonene … Ikke over, ikke bak, ikke under, ved siden av»): de to på hver side
   står side om side med føttene i samme høyde. Motstanderens plass 0 står til høyre (speilet, som i spillet), dine to fra venstre. */
const DBLPOSC = { foe: [[218, 86], [160, 86]], me: [[50, 194], [120, 194]] };
const DBLDKC = { foe: 0.8, me: 0.7 };
const dblPos = B => B && B.dblv === 'c' ? DBLPOSC : DBLPOS, dblDk = B => B && B.dblv === 'c' ? DBLDKC : DBLDK;
/* C2: plassene målt på BW-bildet «Wild Double Battle» (256 × 192): Amoonguss (din venstre) står med midten ved x ≈ 8 og bunnen ved ≈ 201 i dobbel størrelse,
   Karrablast (din høyre) ved x ≈ 107; Liepard og Duosion med føttene på plattformens midtlinje (≈ 92). Begge på hver side står på samme linje (Jazz). */
const DBLC2 = { foe: [[214, 95], [156, 95]], me: [[10, 206], [112, 206]] };
/* C og C2 (C2 = C med figurene i størrelsen fra generasjon 5, Jazz 8.12 kl. 15.5x). */
const dblIsC = B => !!B && (B.dblv === 'c' || B.dblv === 'c2' || B.dblv === 'c3' || B.dblv === 'c4' || B.dblv === 'c5');
/* C2 og C3 har størrelsene fra generasjon 5; C3 har i tillegg kameraet under angrepene og motstanderen 4 px lenger fram (Jazz 8.12 kl. 16.1x). */
const dblIs2 = B => !!B && (B.dblv === 'c2' || B.dblv === 'c3' || B.dblv === 'c4' || B.dblv === 'c5');
const dblFoeY = B => B && (B.dblv === 'c3' || B.dblv === 'c4' || B.dblv === 'c5') ? 99 : 95;
/* C5 (Jazz 8.12 kl. 16.5x: «health baren tar for mye plass … Charizard i dette eksempelet er for mye dekt»): dine bokser slanke, som i BW-bildene: navn og
   HP-tall over en tynn HP-linje og en tynn EXP-linje under (104 × 24 mot 113 × 27 med den tunge platen), lavere til høyre. Det samme i én mot én (s6). */
const dblSlim = B => !!B && (B.dblv === 'c5' || !!B.s6);
/* C4 (Jazz 8.12 kl. 16.3x: «pokemon til høyre (mine) skal stå bittelitt på skrå … dekke litt av motsatt pokemon der de koliderer»): målt på BW-bildet med
   Toxicroak og Amoonguss står din høyre ≈ 16 spillpiksler lavere (nærmere kameraet) enn den venstre, og foran den der de møtes. */
const DBLC4 = { me: [[8, 212], [116, 228]] };
/* C5 som i Black/White (steg-7-kamp, Jazz 11.12), målt på BW-bildene «BW Wild Double Battle» og «Wild double battle BW» (work/steg7/kamp/README.md):
   rammens midte og bakkelinja for plass 0 og 1. Motstanderens venstre står 5 piksler lenger bak enn den høyre; din høyre står 30 lavere (nærmere) enn
   den venstre og foran den. Størrelsen: motstanderne 1 skjermpiksel per bildepiksel; dine 1,87 (BW har 2; Jazz 9.12: «bittelitt mindre»), som på en
   iPhone på 390 px blir 8 hele enhetspiksler mot motstanderens 4. */
const DBLBW = { foe: [[219, 100], [160, 95]], me: [[29, 193], [116, 223]] }, DBLBWK = { foe: 1, me: 1.87 };
const DBLCSS = `
.arena.dbl .cam{transform:none}
.arena.dbl:not(.px) .bs .spr{transform:translateX(-50%) scale(calc(var(--z)*var(--k,1)*var(--dk,1)))}
.arena.dbl .bs.foe{--dk:${DBLDK.foe}}
.arena.dbl .bs.me{--dk:${DBLDK.me}}
${['foe', 'me'].map(s => DBLPOS[s].map(([x, y], p) => `.arena.dbl .bs.${s}[data-p="${p}"]{left:${(x / 2.56).toFixed(2)}%;top:calc(${(y / 1.92).toFixed(2)}% - var(--dly,0%))}`).join('\n')).join('\n')}
.arena.dbl .hpb.pk canvas{width:calc(var(--u,1.5px)*110)}
.arena.dbl .hpb.pk.foe[data-p="0"]{left:calc(var(--u,1.5px)*-3);top:calc(var(--u,1.5px)*3)}
.arena.dbl .hpb.pk.foe[data-p="1"]{left:calc(var(--u,1.5px)*-3);top:calc(var(--u,1.5px)*27)}
.arena.dbl .hpb.pk.me[data-p="0"]{right:calc(var(--u,1.5px)*-3);bottom:calc(26.5% + var(--u,1.5px)*24)}
.arena.dbl .hpb.pk.me[data-p="1"]{right:calc(var(--u,1.5px)*-3);bottom:26.5%}
.arena.dbl .hpb .tyb,.arena.dbl .btap{display:none}
.arena.dbl .hpb:not(.pk){width:46%;padding:4px 18px 4px 8px;font-size:10px}
.arena.dbl .hpb:not(.pk) .xpr,.arena.dbl .hpb:not(.pk) .dots{display:none}
.arena.dbl .hpb.foe:not(.pk)[data-p="1"]{top:calc(9% + 40px)}
.arena.dbl .hpb.me:not(.pk)[data-p="0"]{bottom:calc(27% + 44px)}
.arena.dbl .bs.dsel .sprb{animation:dblBob .56s steps(1) infinite}
@keyframes dblBob{50%{translate:0 calc(var(--u,1.5px)*-2)}}
.arena.dbl .hpb.dsel canvas{filter:drop-shadow(0 0 calc(var(--u,1.5px)*1.2) #fff) drop-shadow(0 0 calc(var(--u,1.5px)*3) #ffd84a)}
.arena.dbl .hpb.dsel:not(.pk){box-shadow:0 0 0 2px #ffd84a}
@media (prefers-reduced-motion:reduce){.arena.dbl .bs.dsel .sprb{animation:none}}
/* Målvalget: 2 × 2, motstanderne øverst og dine nederst, som de står på banen. */
.bw button.dbl-t{width:calc(var(--u)*124);height:calc(var(--u)*56);--c:#d8483a;background:none!important;border-radius:0!important;text-align:left;font-family:var(--dsf);font-weight:var(--fw)}
.bw button.dbl-t.f0,.bw button.dbl-t.m0{left:calc(var(--u)*2)}
.bw button.dbl-t.f1,.bw button.dbl-t.m1{left:calc(var(--u)*130)}
.bw button.dbl-t.f0,.bw button.dbl-t.f1{top:calc(var(--u)*19)}
.bw button.dbl-t.m0,.bw button.dbl-t.m1{top:calc(var(--u)*80);--c:#3a8ee0}
.bw button.dbl-t:disabled{filter:grayscale(1) brightness(.45)}
.bw button.dbl-t.on{animation:dblOn .7s ease-in-out infinite alternate}
@keyframes dblOn{from{filter:brightness(1)}to{filter:brightness(1.35)}}
.dbl-t .ic{position:absolute;left:calc(var(--u)*12);top:calc(var(--u)*5);width:calc(var(--u)*34);height:calc(var(--u)*34);overflow:hidden}
.dbl-t .ic .sprb{position:absolute;inset:0;width:auto;height:auto;display:block}
.dbl-t .ic .spr{position:absolute;left:50%;top:50%;width:calc(var(--u)*44);height:calc(var(--u)*44);object-fit:contain;transform:translate(-50%,-50%);image-rendering:pixelated;max-width:none}
.dbl-t b{position:absolute;left:calc(var(--u)*48);right:calc(var(--u)*12);top:calc(var(--u)*7);font-size:calc(var(--u)*12.5*var(--fz));line-height:calc(var(--u)*14);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:calc(var(--u)*1) calc(var(--u)*1) 0 rgba(0,0,0,.85)}
.dbl-t .hpl{position:absolute;left:calc(var(--u)*48);top:calc(var(--u)*24);display:block;width:calc(var(--u)*58);height:calc(var(--u)*5);background:#202020;box-shadow:0 0 0 calc(var(--u)*1) #f8f8f8;border-radius:calc(var(--u)*1)}
.dbl-t .hpl i{display:block;height:100%}
.dbl-t .mfx{position:absolute;left:calc(var(--u)*13);right:calc(var(--u)*13);top:calc(var(--u)*39.5);text-align:center;font-size:calc(var(--u)*10*var(--fz));line-height:calc(var(--u)*11);white-space:nowrap;text-shadow:calc(var(--u)*1) calc(var(--u)*1) 0 rgba(0,0,0,.85)}
.dbl-t .mfx i{font-style:normal;font-weight:900;margin-right:calc(var(--u)*3)}
.dbl-t .mfx.s{color:#8dfca0}.dbl-t .mfx.w{color:#ffc27a}.dbl-t .mfx.n{color:#cfcfda}.dbl-t .mfx.x{color:#9fd3ff}
.bw .dbl-head{position:absolute;left:0;right:0;top:calc(var(--u)*7.5);margin:0;text-align:center;font-family:var(--dsf);font-size:calc(var(--u)*9.5*var(--fz));color:#fff;text-shadow:calc(var(--u)*1) calc(var(--u)*1) 0 rgba(0,0,0,.8)}
.bw .dbl-head b{color:#f8e060;font-weight:var(--fw)}
/* Hvem som velger nå, på hovedmenyen og angrepsmenyen: de to små, den som velger med ring og hopp, den som har valgt med hake. */
.bw .dbl-who{position:absolute;left:50%;top:calc(var(--u)*3);transform:translateX(-50%);display:flex;gap:calc(var(--u)*4);z-index:3}
.bw-moves .dbl-who{top:auto;bottom:calc(var(--u)*7);left:calc(var(--u)*36);transform:none}
.bw-moves.mg .dbl-who{left:50%;bottom:calc(var(--u)*6);transform:translateX(-50%)}
.dbl-who i{position:relative;width:calc(var(--u)*22);height:calc(var(--u)*22);border-radius:50%;background:rgba(0,0,0,.35);box-shadow:0 0 0 calc(var(--u)*1) rgba(255,255,255,.35);overflow:hidden;opacity:.55}
.dbl-who i.on{opacity:1;background:rgba(255,216,74,.25);box-shadow:0 0 0 calc(var(--u)*1.5) #ffd84a;animation:dblBob .56s steps(1) infinite}
.dbl-who i.ok::after{content:"✓";position:absolute;right:0;bottom:0;font-style:normal;font-size:calc(var(--u)*9);color:#8dfca0;text-shadow:0 0 calc(var(--u)*2) #000}
.dbl-who .sprb{position:absolute;inset:0;width:auto;height:auto;display:block}
.dbl-who .spr{position:absolute;left:50%;top:50%;width:calc(var(--u)*30);height:calc(var(--u)*30);object-fit:contain;transform:translate(-50%,-50%);image-rendering:pixelated;max-width:none}
.bw .bw-b.dbl-undo,.bw button.dbl-undo{left:50%;margin-left:calc(var(--u)*-39)!important;right:auto;bottom:calc(var(--u)*6)}
.bw-moves .mfx.x{color:#9fd3ff}
/* B: partneren på benken. Knappen står der Mega står (nederst til venstre), med partnerens bilde og tre prikker som fylles én per runde. */
.bw button.dbl-tagt{left:calc(var(--u)*4);bottom:calc(var(--u)*8);width:calc(var(--u)*86);height:calc(var(--u)*30);border-radius:calc(var(--u)*7);background:#15161b;box-shadow:0 0 0 calc(var(--u)*1.5) #0b0b0d,inset 0 0 0 calc(var(--u)*2) #3ccf9a;display:flex;align-items:center;gap:calc(var(--u)*2);padding-left:calc(var(--u)*2)}
.bw button.dbl-tagt.top{left:50%;bottom:auto;top:calc(var(--u)*3);transform:translateX(-50%);height:calc(var(--u)*26);z-index:3}
.bw button.dbl-tagt.on{background:linear-gradient(110deg,#2fbf8a,#8df0c4);color:#10201a}
.bw button.dbl-tagt:disabled{filter:grayscale(.6) brightness(.7)}
.dbl-tagt .ic{position:relative;width:calc(var(--u)*24);height:calc(var(--u)*24);overflow:hidden;flex:none}
.dbl-tagt .ic .sprb{position:absolute;inset:0;width:auto;height:auto;display:block}
.dbl-tagt .ic .spr{position:absolute;left:50%;top:50%;width:calc(var(--u)*32);height:calc(var(--u)*32);object-fit:contain;transform:translate(-50%,-50%);image-rendering:pixelated;max-width:none}
.dbl-tagt span{display:flex;flex-direction:column;align-items:flex-start;font-family:var(--dsf);font-weight:var(--fw);font-size:calc(var(--u)*10.5*var(--fz));line-height:1.05;text-shadow:calc(var(--u)*1) calc(var(--u)*1) 0 rgba(0,0,0,.7)}
.dbl-tagt.on span{text-shadow:none}
.dbl-tagt em{display:flex;gap:calc(var(--u)*2);margin-top:calc(var(--u)*2)}
.dbl-tagt em i{width:calc(var(--u)*5);height:calc(var(--u)*5);border-radius:50%;background:#3a3b42;box-shadow:0 0 0 calc(var(--u)*.8) #0b0b0d}
.dbl-tagt em i.f{background:#3ccf9a}
.bw-list button.dbl-tk{top:calc(var(--u)*(var(--r)*40 + 28));height:calc(var(--u)*36);--c:#2fbf8a}
.bw-list button.dbl-tk b{display:block;text-align:left;padding-left:calc(var(--u)*14)}
.bw-list button.dbl-tk small{position:absolute;left:calc(var(--u)*14);right:calc(var(--u)*10);bottom:calc(var(--u)*3);text-align:left;font-size:calc(var(--u)*9*var(--fz));color:#cfe9df;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bw-list .dbl-tk b{position:absolute;left:0;top:calc(var(--u)*4);font-size:calc(var(--u)*13*var(--fz))}
.bw-list .dbl-head{top:calc(var(--u)*9)}
/* Partneren hopper inn fra venstre kant, litt mindre, og ut igjen. */
#arena .bs.me[data-p="tag"]{left:15%;top:90%;--dk:.6}
#arena .bs.me[data-p="tag"] .spr{transform:translateX(-50%) scale(calc(var(--z)*var(--k,1)*var(--dk,1)))}
.arena .bs.me.tagin{animation:dblTagIn .42s cubic-bezier(.2,.8,.3,1.1) both}
.arena .bs.me.tagout{animation:dblTagOut .36s ease-in both}
@keyframes dblTagIn{from{translate:calc(var(--u,1.5px)*-90) 0;opacity:0}to{translate:0 0;opacity:1}}
@keyframes dblTagOut{to{translate:calc(var(--u,1.5px)*-90) 0;opacity:0}}
/* C: som i Black/White. Boksene dine i full stil (navn, nivå, HP-linje med tall og EXP), stablet ned mot tekstboksen; motstanderens oppe til venstre. */
.arena.dbl.dblc .bs.foe{--dk:${DBLDKC.foe}}
.arena.dbl.dblc .bs.me{--dk:${DBLDKC.me}}
${['foe', 'me'].map(s => DBLPOSC[s].map(([x, y], p) => `.arena.dbl.dblc .bs.${s}[data-p="${p}"]{left:${(x / 2.56).toFixed(2)}%;top:calc(${(y / 1.92).toFixed(2)}% - var(--dly,0%))}`).join('\n')).join('\n')}
.arena.dbl.dblc .hpb.pk.me canvas{width:calc(var(--u,1.5px)*119)}
.arena.dbl.dblc .hpb.pk.foe[data-p="0"]{left:calc(var(--u,1.5px)*-3);top:calc(var(--u,1.5px)*5)}
.arena.dbl.dblc .hpb.pk.foe[data-p="1"]{left:calc(var(--u,1.5px)*-3);top:calc(var(--u,1.5px)*31)}
.arena.dbl.dblc .hpb.pk.me[data-p="0"]{right:calc(var(--u,1.5px)*-3);bottom:auto;top:calc(var(--u,1.5px)*86)}
.arena.dbl.dblc .hpb.pk.me[data-p="1"]{right:calc(var(--u,1.5px)*-3);bottom:auto;top:calc(var(--u,1.5px)*114)}
.arena.dbl.dblc .hpb.me:not(.pk)[data-p="0"]{bottom:calc(27% + 44px)}
/* Laget som seks baller i starten (frisk, besvimt, tom), som i Black 2 og White 2: motstanderens oppe til venstre, ditt nede til høyre. */
.arena .dbl-line{position:absolute;z-index:3;display:flex;gap:calc(var(--u,1.5px)*3);padding:calc(var(--u,1.5px)*3.5) calc(var(--u,1.5px)*8);background:linear-gradient(#34363f,#17181d);box-shadow:0 0 0 calc(var(--u,1.5px)*1) #0b0b0d,inset 0 calc(var(--u,1.5px)*1) 0 rgba(255,255,255,.16);transition:transform .4s cubic-bezier(.2,.8,.3,1)}
.arena .dbl-line.foe{left:0;top:calc(var(--u,1.5px)*16);border-radius:0 calc(var(--u,1.5px)*9) calc(var(--u,1.5px)*9) 0;transform:translateX(-105%)}
.arena .dbl-line.me{right:0;top:calc(var(--u,1.5px)*122);border-radius:calc(var(--u,1.5px)*9) 0 0 calc(var(--u,1.5px)*9);transform:translateX(105%)}
.arena .dbl-line.on{transform:none}
.dbl-line i{width:calc(var(--u,1.5px)*10);height:calc(var(--u,1.5px)*10);border-radius:50%;background:linear-gradient(#ee5540 0 43%,#1c1c20 43% 57%,#f6f6f8 57%);box-shadow:0 0 0 calc(var(--u,1.5px)*1) #0b0b0d}
.dbl-line i.out{background:linear-gradient(#6e6e75 0 43%,#2a2a2e 43% 57%,#8a8a91 57%)}
.dbl-line i.st{background:linear-gradient(#f0b830 0 43%,#1c1c20 43% 57%,#f6f6f8 57%)}
.dbl-line i.no{background:rgba(0,0,0,.25);box-shadow:inset 0 0 0 calc(var(--u,1.5px)*1.2) #55565e}
/* C2 og én mot én «Gen 5» (Jazz 8.12 kl. 15.5x: «Pokemonene er alt for liten … hvor nærme og hvor store de er»; «Motstanderens pokemon står ikke på bakken»).
   Målt på skjermbilder fra Black/White: dine står bakfra i dobbel pikselstørrelse (2 spillpiksler per pikselen i spriten), lavt og til venstre, og kuttes av
   tekstboksen; motstanderens står i enkel størrelse med føttene på fremre del av plattformen. Spritene fra PokeAPI er beskåret helt ned til føttene. */
.arena.dbl.dblc.dblc2:not(.px) .bs .spr,#arena.s5:not(.px) .bs.me .spr{transform:translateX(-50%) scale(calc(var(--z)*var(--s5,1.25)))}
.arena.dbl.dblc.dblc2 .bs.foe[data-p="0"]{left:${(DBLC2.foe[0][0] / 2.56).toFixed(2)}%;top:${(DBLC2.foe[0][1] / 1.92).toFixed(2)}%}
.arena.dbl.dblc.dblc2 .bs.foe[data-p="1"]{left:${(DBLC2.foe[1][0] / 2.56).toFixed(2)}%;top:${(DBLC2.foe[1][1] / 1.92).toFixed(2)}%}
.arena.dbl.dblc.dblc2 .bs.me[data-p="0"]{left:${(DBLC2.me[0][0] / 2.56).toFixed(2)}%;top:${(DBLC2.me[0][1] / 1.92).toFixed(2)}%}
.arena.dbl.dblc.dblc2 .bs.me[data-p="1"]{left:${(DBLC2.me[1][0] / 2.56).toFixed(2)}%;top:${(DBLC2.me[1][1] / 1.92).toFixed(2)}%}
#arena.s5:not(.px) .bs.me{left:25%;top:${(204 / 1.92).toFixed(2)}%;transition:none}
.arena.dbl.dblc.dblc2.dblc3 .bs.foe[data-p]{top:${(99 / 1.92).toFixed(2)}%}
/* C3: kameraet under angrepene (som i Black/White): hele banen forstørres og flyttes med scale og translate (shake bruker transform, så de legges oppå
   hverandre), og rammen rundt (.bscreen) skjærer bort det som havner utenfor. HP-boksene glir ut mens kameraet står, og inn igjen når HP-en tappes. */
.arena.c3{transform-origin:0 0!important}
.arena.c3 .hpb{transition:transform .26s cubic-bezier(.4,0,.2,1)}
.arena.c3.camoff .hpb.foe{transform:translateX(-112%)}
.arena.c3.camoff .hpb.me{transform:translateX(112%)}
.arena.c3.camoff .dbl-line{opacity:0}
/* C4: dine to på skrå (den høyre lavere og foran), motstanderens bokser med luften fra BW (navnene ≈ 19 og 43), og en tett tekstboks, så det som står bak
   den, ikke skinner gjennom (Jazz: «clean og ikke så sykt rotete»). Boksene står litt høyere enn i BW (navnene ≈ 15 og 39 mot 21 og 45), og dine to litt lavere
   (y 212 og 228), så den nederste boksen ikke dekker hodet til en høy venstre (Garchomp). */
.arena.dbl.dblc.dblc2.dblc4 .bs.me[data-p="0"]{left:${(DBLC4.me[0][0] / 2.56).toFixed(2)}%;top:${(DBLC4.me[0][1] / 1.92).toFixed(2)}%}
.arena.dbl.dblc.dblc2.dblc4 .bs.me[data-p="1"]{left:${(DBLC4.me[1][0] / 2.56).toFixed(2)}%;top:${(DBLC4.me[1][1] / 1.92).toFixed(2)}%}
.arena.dbl.dblc.dblc2.dblc4 .hpb.pk.foe[data-p="0"]{top:calc(var(--u,1.5px)*12)}
.arena.dbl.dblc.dblc2.dblc4 .hpb.pk.foe[data-p="1"]{top:calc(var(--u,1.5px)*36)}
.arena.c4t~.btext{background:linear-gradient(rgba(20,28,50,.93),rgba(8,12,26,.97))}
/* C5: dine slanke bokser (110 × 31 med kantene), lavere til høyre, og i én mot én (c5s) på samme sted som den nederste. */
.arena.dbl.dblc.dblc2.dblc4.dblc5 .hpb.pk.me canvas,#arena.c5s .hpb.pk.me canvas{width:calc(var(--u,1.5px)*110)}
.arena.dbl.dblc.dblc2.dblc4.dblc5 .hpb.pk.me[data-p="0"]{top:calc(var(--u,1.5px)*92)}
.arena.dbl.dblc.dblc2.dblc4.dblc5 .hpb.pk.me[data-p="1"]{top:calc(var(--u,1.5px)*117)}
.arena.dbl.dblc.dblc2.dblc4.dblc5 .bs.me[data-p="1"]{left:${(106 / 2.56).toFixed(2)}%}
#arena.c5s .hpb.pk.me{right:calc(var(--u,1.5px)*-3);bottom:auto;top:calc(var(--u,1.5px)*116)}
`;
function dblCss() { if (document.getElementById('dblcss')) return; const st = document.createElement('style'); st.id = 'dblcss'; st.textContent = DBLCSS; document.head.append(st); }

/* ---------- Krokene: legges på én gang, når prøven startes ---------- */
function dblHook() {
  if (DBLO.on) return; DBLO.on = 1;
  DBLO.drawMenu = drawMenu; DBLO.hudDraw = hudDraw; DBLO.playOne = playOne; DBLO.bmove = BA.bmove;
  drawMenu = function () { const B = BT.B; if (B && B.dbl && BT.menu !== 'pause' && BT.menu !== 'types') return dblMenu(); if (B && B.tagp && BT.menu === 'tag') return tagPanel(); DBLO.drawMenu.apply(this, arguments); if (B && B.tagp) tagUI(); if (B && B.s5) s5Mark(); };
  hudDraw = function (side) { const B = BT.B; return B && (B.dbl || (B.s6 && side === 'me')) ? dblHud(side) : DBLO.hudDraw.apply(this, arguments); };
  playOne = function (B, e) { if (B && B.cam && CAM.on && e.t !== 'anim') camEnd(e.t === 'hit' && !e.quiet ? 170 : 0); return B && B.tagp ? tagOne(B, e) : DBLO.playOne.apply(this, arguments); };
  /* C3: kameraet følger angrepet (camStart), står på målet i det det treffer (camHit), og går tilbake ved neste hendelse (camEnd i playOne over). */
  DBLO.playAnim = playAnim;
  playAnim = async function (B, e) {
    if (!(B && B.cam) || calm() || KAMV.kam >= 2) return DBLO.playAnim.apply(this, arguments);   /* v2: det nye kameraet (kamStart i bui.js) */
    camStart(B, e); const r = await DBLO.playAnim.apply(this, arguments); if (!e.self && !e.charge) camHit(); return r;
  };
  /* C2 og én mot én «Gen 5»: størrelsen settes i det figuren tegnes (før den dukker opp). */
  DBLO.paintSprite = paintSprite;
  paintSprite = function (side) { const r = DBLO.paintSprite.apply(this, arguments), B = BT.B; if (dblIs2(B)) dblSeatAll(); else if (B && B.s5 && side === 'me') { const el = $('#s-me'); if (el) dblSeat(el, 'me', 0, 204); } return r; };
  BA.bmove = (el, use) => { const B = BT.B; if (B && B.tagp && BT.tagq && !BT.busy && !B.over && !(BT.info && use !== true)) return tagGo(+el.dataset.k); return DBLO.bmove(el, use); };
  Object.assign(BA, DBA);
}

/* ---------- A: de smale boksene, tegnet fra arket i pakken (hud.png) ----------
   Den smale boksen (motstanderens i enkeltkamp) for alle fire: navn og nivå over HP-linja. På dine står HP-tallene der nivået står. */
function dblHud(side) {
  const H = PACK.hud, cv = document.querySelector('#b-' + side + ' canvas'); if (!H || !cv) return false;
  const B = BT.B, v = BT.v[side], b = teamOf(side)[v.i]; if (!b) return false;
  /* C: din boks er den vanlige (navn, nivå, HP med tall, EXP), uten kulene under. */
  if (dblIsC(B) && side === 'me' && !dblSlim(B)) { const ok = DBLO.hudDraw.call(this, side); cv.getContext('2d').clearRect(0, 31, 119, 8); return ok; }
  const me = side === 'me', M = HUDM, W = 104 + 2 * M, big = false, HH = (big ? 30 : me && dblSlim(B) ? 25 : 21) + 2 * M, R = H.r, py = 9 + M, hp = v.sh != null ? v.sh : v.hp;
  const g = typeof hudFit === 'function' ? hudFit(cv, W, HH) : cv.getContext('2d'), put = (n, x, y) => { const r = R[n]; if (!r) return 0; g.drawImage(H.im, r[0], r[1], r[2], r[3], x + M, y, r[2], r[3]); return r[4] || r[2]; };
  g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, HH);   /* skarpe bokser: hudFit i bui.js (hele multipler) */
  put('foe', 0, py);
  const bx = 38 + M, f = Math.max(0, Math.min(1, hp / b.max)), wf = hp > 0 ? Math.max(1, v.sh != null ? 48 * f : Math.round(48 * f)) : 0, w = Math.floor(wf);
  let r = R.hp_empty; g.drawImage(H.im, r[0] + 1, r[1] + 1, 48, 3, bx, py + 2, 48, 3);
  if (v.gh != null && v.gh > hp) { const gw = Math.min(48, Math.ceil(48 * v.gh / b.max)); if (gw > w) { g.globalAlpha = 0.92; g.fillStyle = '#fff'; g.fillRect(bx + w, py + 2, gw - w, 3); g.globalAlpha = 1; } }
  r = R[f > 0.5 ? 'hp_green' : f > 0.2 ? 'hp_yellow' : 'hp_red']; if (w) g.drawImage(H.im, r[0] + 1, r[1] + 1, w, 3, bx, py + 2, w, 3);
  if (wf - w > 0.03 && w < 48) { g.globalAlpha = wf - w; g.drawImage(H.im, r[0] + 1 + Math.min(w, 46), r[1] + 1, 1, 3, bx + w, py + 2, 1, 3); g.globalAlpha = 1; }
  /* HP-tallene (dine): sifrene fra navnebokstavene og en skråstrek tegnet i samme stil, høyrestilt mot enden av boksen. */
  let xe = 100;
  /* (Jazz 9.12, presisert: i doble står navn, kjønn og tall på samme linje med HP-linja under, som C5; den med nivået og tallene under linja er én mot én,
     hudSlim i bui.js. Grenen under brukes ikke lenger, big = false.) */
  if (big) {
    const s1 = String(Math.max(0, Math.round(hp))), s2 = String(b.max); let x = 101 - 8 * (s1.length + s2.length) - 6;
    for (const c of s1) { put('h' + c, x, py + 6); x += 8; }
    for (const [col, d] of [['#18181c', 1], ['#f8f8f8', 0]]) { g.fillStyle = col; for (const [dx, dy] of [[4, 0], [4, 1], [3, 2], [3, 3], [2, 4], [2, 5], [1, 6], [1, 7]]) g.fillRect(x + M + dx - d, py + 6 + dy - d, 1 + 2 * d, 1 + 2 * d); }
    x += 6; for (const c of s2) { put('h' + c, x, py + 6); x += 8; }
    const gl = [...(b.short || b.name)].map(ch => ch === ' ' ? 4 : R['n' + ch] ? 'n' + ch : 2); let xn = 14; for (const q of gl) xn += q > 0 ? q : put(q, xn, py - 9);
    if (b.g < 2 && !((b.id === 29 || b.id === 32) && !b.src.nn)) put(b.g ? 'female' : 'male', Math.min(xn + 1, 70), py - 10);
    put('lv', 78, py - 7); xn = 86; for (const ch of String(b.lv)) xn += put('l' + ch, xn, py - 9);
    if (v.st && R['st_' + v.st]) put('st_' + v.st, 4, py + 3);
    if (R.xp_empty) { r = R.xp_empty; g.drawImage(H.im, r[0], r[1], r[2], r[3], 22 + M, py + 15, r[2], r[3]); }
    return true;
  }
  if (me) {
    const dg = c => R['n' + c] ? 'n' + c : 'l' + c, s1 = String(Math.max(0, Math.round(hp))), s2 = String(b.max), wd = c => R[dg(c)] ? (R[dg(c)][4] || R[dg(c)][2]) : 5;
    const tot = [...s1].reduce((a, c) => a + wd(c), 0) + 5 + [...s2].reduce((a, c) => a + wd(c), 0); xe = 101 - tot;
    let x = xe; for (const c of s1) x += put(dg(c), x, py - 9);
    g.fillStyle = '#18181c'; for (const [dx, dy] of [[3, 1], [3, 2], [2, 3], [2, 4], [2, 5], [1, 6], [1, 7]]) g.fillRect(x + M + dx - 1, py - 9 + dy - 1, 3, 3);
    g.fillStyle = '#f8f8f8'; for (const [dx, dy] of [[3, 1], [3, 2], [2, 3], [2, 4], [2, 5], [1, 6], [1, 7]]) g.fillRect(x + M + dx, py - 9 + dy, 1, 1);
    x += 5; for (const c of s2) x += put(dg(c), x, py - 9);
  }
  const gl = [...(b.short || b.name)].map(ch => ch === ' ' ? 4 : R['n' + ch] ? 'n' + ch : 2), wid = gl.reduce((a, q) => a + (q > 0 ? q : R[q][4]), 0), room = (me ? xe - 3 : 76) - 14, tight = wid > room ? 1 : 0;
  let x = 14; for (const q of gl) x += q > 0 ? q : put(q, x, py - 9) - tight;
  if (b.g < 2 && !((b.id === 29 || b.id === 32) && !b.src.nn) && x + 9 <= (me ? xe - 1 : 78)) put(b.g ? 'female' : 'male', Math.min(x + 1, (me ? xe : 78) - 8), py - 10);
  if (!me) { put('lv', 78, py - 7); x = 86; for (const ch of String(b.lv)) x += put('l' + ch, x, py - 9); }
  if (v.st && R['st_' + v.st]) put('st_' + v.st, 4, py + 3);
  /* C5: en tynn EXP-linje under HP-linja, som i BW (fylt bare i ligaen og ekspedisjonen, som den vanlige). */
  if (me && dblSlim(B) && R.xp_empty) { const xa = xpAt(b.lv), xb = xpAt(b.lv + 1), xw = b.src.u && b.src.xp != null && (B.mode === 'league' || B.mode === 'wk') ? Math.round(80 * Math.max(0, Math.min(1, (b.src.xp - xa) / (xb - xa)))) : 0;
    r = R.xp_empty; g.drawImage(H.im, r[0], r[1], r[2], r[3], 22 + M, py + 13, r[2], r[3]); r = R.xp; if (xw && r) g.drawImage(H.im, r[0], r[1], 1 + xw, 4, 22 + M, py + 13, 1 + xw, 4); }
  return true;
}

/* ---------- A: pekerlaget på skjermen ---------- */
/* Flytter id-ene og BT.v til plassene p (din side) og q (motstanderens). null = den siden står som den står. */
function dblAimTo(p, q) {
  if (!DB || !DB.el) return;
  for (const [s, i] of [['me', p], ['foe', q]]) {
    if (i == null || i === DB.aim[s] || !DB.el[s][i]) continue;
    DB.v[s][DB.aim[s]] = BT.v[s];
    DB.el[s].forEach((el, k) => { el.id = k === i ? 's-' + s : 's-' + s + 'x' + k; });
    DB.bx[s].forEach((el, k) => { el.id = k === i ? 'b-' + s : 'b-' + s + 'x' + k; });
    BT.v[s] = DB.v[s][i]; DB.aim[s] = i;
  }
}
const dblSync = () => { if (DB && DB.el) for (const s of ['me', 'foe']) DB.v[s][DB.aim[s]] = BT.v[s]; };
/* De to nye figurene og boksene settes inn ved siden av de vanlige (som blir plass 0). Motstanderens plass 1 står bak plass 0, og din plass 1 foran. */
function dblDom() {
  const ar = $('#arena'); if (!ar) return; ar.classList.add('dbl'); ar.classList.toggle('dblc', dblIsC(BT.B)); ar.classList.toggle('dblc2', dblIs2(BT.B)); ar.classList.toggle('dblc3', !!(BT.B && ['c3', 'c4', 'c5'].includes(BT.B.dblv))); ar.classList.toggle('dblc4', !!(BT.B && (BT.B.dblv === 'c4' || BT.B.dblv === 'c5'))); ar.classList.toggle('c4t', !!(BT.B && (BT.B.dblv === 'c4' || BT.B.dblv === 'c5'))); ar.classList.toggle('dblc5', !!(BT.B && BT.B.dblv === 'c5')); ar.classList.toggle('px', !!(BT.B && BT.B.dblv === 'c5'));
  /* Ballen ved utsendelse flyr til den vanlige plassen (74 % og 24 % av bredden, style.css): her forskyves den til plassen den skal til. */
  const fx = $('#fx'); if (fx && typeof MutationObserver !== 'undefined') new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.classList && n.classList.contains('pball')) {
    const sd = n.classList.contains('foe') ? 'foe' : 'me', el = $('#s-' + sd); if (el && ar.clientWidth) n.style.translate = (el.offsetLeft - ar.clientWidth * (sd === 'foe' ? 0.74 : 0.24)).toFixed(1) + 'px 0'; } }).observe(fx, { childList: true });
  if (BT.airO) BT.airO.dbl = 1;   /* lgd1b: arenaen lyssetter ikke figurene (arena.js) */
  const sf = $('#s-foe'), sm = $('#s-me'), bf = $('#b-foe'), bm = $('#b-me');
  const mk = (cls, s, p, hid) => { const d = document.createElement('div'); d.className = cls; d.id = s + 'x' + p; d.dataset.p = p; if (hid) d.hidden = true; return d; };
  [sf, sm, bf, bm].forEach(e => { e.dataset.p = '0'; });
  const sf1 = mk('bs foe gone', 's-foe', 1), sm1 = mk('bs me gone', 's-me', 1), bf1 = mk('hpb foe', 'b-foe', 1, 1), bm1 = mk('hpb me', 'b-me', 1, 1);
  sf.before(sf1); if (dblIs2(BT.B) && BT.B.dblv !== 'c4' && BT.B.dblv !== 'c5') sm.before(sm1); else sm.after(sm1);   /* C4: din høyre foran den venstre */ bf.after(bf1); bm.after(bm1);
  DB.el = { me: [sm, sm1], foe: [sf, sf1] }; DB.bx = { me: [bm, bm1], foe: [bf, bf1] }; DB.aim = { me: 0, foe: 0 };
}
/* Dine to står lavt, bak tekstboksen. En liten løftes så langt at godt over halve kroppen synes. */
/* C2 og én mot én «Gen 5»: størrelsen per figur (--s5, ganger --z, som er 0,8 spillpiksler per bildepiksel). Dine: 2 spillpiksler per piksel (2,5),
   høyst 176 høye. Motstanderens: 1 per piksel (1,25), men aldri utenfor høyre kant eller over toppen. Regnes når bildet er lastet. */
function dblSeat(el, side, x, feet) {
  const im = el && el.querySelector('img.spr'); if (!im) return;
  /* px: C5 står som i Black/White i hele enhetspiksler (sprSnap i bui.js); én mot én (g5) settes av seat i bui.js. */
  { const ar = $('#arena'); if (ar && ar.classList.contains('px')) { if (ar.classList.contains('g5')) return;
    const q = DBLBW[side][+el.dataset.p || 0], go = () => { if (im.naturalWidth && im.isConnected) sprSnap(el, im, DBLBWK[side], q[0], q[1], { me: side === 'me' }); };
    if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true }); return; } }
  const go = () => { if (!im.naturalWidth || !im.isConnected) return; const w = im.naturalWidth * 0.8, h = im.naturalHeight * 0.8;
    const c5 = BT.B && BT.B.dblv === 'c5', k = side === 'me' ? (c5 ? Math.min(2.3, 162 / h) : Math.min(2.5, 176 / h)) : Math.min(1.25, (2 * (256 - x) - 4) / w, (feet - 4) / h);   /* C5 (Jazz 9.12): dine litt mindre */
    el.style.setProperty('--s5', k.toFixed(3));
    const ar = $('#arena'), cz = ar ? parseFloat(ar.style.getPropertyValue('--cz')) || 1.1 : 1.1; el.style.setProperty('--k', (k / cz).toFixed(3)); };
  if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true });
}
function dblSeatAll() {
  const B = BT.B; if (!dblIs2(B) || !DB || !DB.el) return;
  DB.el.foe.forEach((el, p) => dblSeat(el, 'foe', DBLC2.foe[p][0], dblFoeY(B))); DB.el.me.forEach((el, p) => { el.style.setProperty('--dly', '0%'); dblSeat(el, 'me', 0, DBLC2.me[p][1]); });
}
function dblLift() {
  if (!DB || !DB.el) return;
  if (dblIs2(BT.B)) return dblSeatAll();
  const B = BT.B, P = dblPos(B), K = dblDk(B), c = !!(B && B.dblv === 'c'), up = DB.el.me.map((el, p) => {
    const im = el.querySelector('img.spr'); if (!im || !im.naturalHeight || !dblAt(B, 'me', p)) return 0;
    const k = parseFloat(el.style.getPropertyValue('--k')) || 1.9, H = im.naturalHeight * 0.8 * k * K.me, hide = Math.max(0, P.me[p][1] - 144);
    return Math.max(0, hide - (c ? 0.45 : 0.4) * H);
  });
  /* C: begge løftes like mye, så føttene står i samme høyde (Jazz 8.12). */
  const both = Math.max(...up);
  DB.el.me.forEach((el, p) => el.style.setProperty('--dly', ((c ? both : up[p]) / 1.92).toFixed(2) + '%'));
}
/* C: laget som seks baller i starten. on = inn, ellers ut (og borte). */
function dblLine(B, on) {
  const ar = $('#arena'); if (!ar) return;
  if (!on) { ar.querySelectorAll('.dbl-line').forEach(e => { e.classList.remove('on'); setTimeout(() => e.remove(), 450); }); return; }
  const row = T => Array.from({ length: 6 }, (_, i) => { const b = T[i]; return `<i class="${!b ? 'no' : b.hp <= 0 ? 'out' : b.status ? 'st' : ''}"></i>`; }).join('');
  ar.insertAdjacentHTML('beforeend', `<div class="dbl-line foe">${row(B.foe)}</div><div class="dbl-line me">${row(B.me)}</div>`);
  requestAnimationFrame(() => requestAnimationFrame(() => ar.querySelectorAll('.dbl-line').forEach(e => e.classList.add('on'))));
}
/* Den som velger nå, hopper litt, og boksen dens lyser. -1 = ingen. */
function dblSel(i) {
  if (!DB || !DB.el) return;
  DB.el.me.forEach((el, k) => el.classList.toggle('dsel', k === i));
  DB.bx.me.forEach((el, k) => el.classList.toggle('dsel', k === i));
}
/* To besvimer i samme angrep: de faller samtidig (de vanlige hendelsene spilles ellers én og én). */
async function dblFaint(B, list) {
  for (const e of list) { dblAimTo(e.pm, e.pf); const sp = $('#s-' + e.side), v = BT.v[e.side]; cry(teamOf(e.side)[v.i].id, 0, 0.3); clearMot(sp); sp.classList.remove('ace'); sp.classList.add('faint'); }
  if (!PACK.sfx('In-Battle Faint No Health')) BSFX.faint(); buzz([40, 30, 40]);
  await bwait(850); if (BT.B !== B || !$('#arena')) return;
  for (const e of list) { dblAimTo(e.pm, e.pf); paintBox(e.side); $('#b-' + e.side).hidden = true; }
}
/* Spiller hendelsene fra dbl.js: som playEv i bui.js, men med plassene. Et treff på et nytt mål midt i et spredningsangrep (samme angriper) beholder
   scenen, så angrepet ser ut som ett. */
async function dblRunEv(B, ev) {
  if (typeof flowOn === 'function' && flowOn(B)) ev = flowEv(B, ev);   /* v2-kamp: mindre stopp (bui.js) */
  for (let i = 0; i < ev.length; i++) {
    const e = ev[i];
    if (BT.B !== B || !$('#arena')) return false;
    const K = BT.atk, same = K && e.t === 'hit' && (K.side === 'me' ? e.pm === DB.aim.me : e.pf === DB.aim.foe);
    if (K && ((e.t !== 'hit' && !e.mid) || (e.pm != null && (e.pm !== DB.aim.me || e.pf !== DB.aim.foe) && !same))) await stageOff();
    if (e.t === 'faint' && ev[i + 1] && ev[i + 1].t === 'faint') {
      const list = [e]; while (ev[i + 1] && ev[i + 1].t === 'faint') list.push(ev[++i]);
      await dblFaint(B, list); dblSync(); continue;
    }
    if (e.pm != null) dblAimTo(e.pm, e.pf);
    if (e.t === 'anim') { e.keep = []; for (let j = i + 1; j < ev.length && ev[j].t !== 'anim'; j++) if ((ev[j].t === 'vanish' && ev[j].on) || ev[j].t === 'recall') e.keep.push(ev[j].side); }
    if (e.t === 'vanish' && !e.on) { let j = i + 1; while (j < ev.length && ev[j].t === 'msg') j++; if (j < ev.length && ev[j].t === 'anim' && ev[j].side === e.side && !ev[j].charge) { ev[j].away = 1; continue; } }
    if (typeof skyRel === 'function' && skyRel(ev, i)) continue;   /* sky1 (bui.js): Sky Drop slipper begge først når kula treffer */
    if (e.t === 'anim' && e.charge && !e.sw && ev[i + 1] && ev[i + 1].t === 'msg') { const m2 = ev[i + 1]; m2.hold = 200; e.sw = 1; ev[i + 1] = e; ev[i] = m2; i--; continue; }
    if (e.t === 'msg' && ev[i + 1] && ev[i + 1].t === 'anim') e.hold = 260;
    await playOne(B, e); dblSync(); if (e.t === 'send') dblLift();
  }
  await stageOff();
  if (KAMV.kam >= 2) await kamDone();   /* v2-kamp: kameraet står hjemme før menyen kommer */
  return BT.B === B && !!$('#arena');
}
async function dblPlay(ev) {
  const B = BT.B; BT.busy = true; if (B && B.mode !== 'lab') liveSave(B); dblSel(-1); drawMenu();
  if (!(await dblRunEv(B, ev))) return;
  BT.busy = false;
  if (B.over) return endBattle();
  dblNext(B);
}
/* Etter en runde: tomme plasser fylles (du velger), og så velger dine to etter hverandre. */
function dblNext(B) {
  DB.need = dblNeed(B);
  if (DB.need.length) { DB.cur = DB.need[0]; DB.menu = 'need'; dblSel(-1); setText(dblIsC(B) ? 'Battle using which Pokémon?' : `Choose a Pokémon for the ${DB.cur ? 'right' : 'left'}.`); return drawMenu(); }
  DB.acts = [null, null]; dblAsk(B, 0);
}
function dblAsk(B, i) {
  for (; i < 2; i++) { const b = dblAt(B, 'me', i); if (!b) { DB.acts[i] = null; continue; } const f = dblForced(B, i); if (f) { DB.acts[i] = f; continue; } break; }
  if (i >= 2) return dblGo(B);
  DB.cur = i; DB.menu = DB.mvNext ? 'moves' : 'main'; DB.mv = -1;
  dblAimTo(i, null); dblSel(i); setText(`What will ${dblAt(B, 'me', i).name} do?`); drawMenu();
}
function dblGo(B) {
  const acts = DB.acts.slice(); DB.cur = -1; BT.mega = 0;
  if (B.mode !== 'lab' && acts.some(a => a && a.t === 'item')) { for (const a of acts) if (a && a.t === 'item') { if (S.items[a.k] > 0) S.items[a.k]--; else a.t = 'none'; } save(true); }
  dblPlay(dblTurn(B, acts));
}
/* lgd1: veska i doble. Det den første alt har valgt, er holdt av (én gjenstand og én bruk), og ingen får to på seg i samme runde. */
const dblHeld = (k) => DB && DB.cur === 1 && DB.acts[0] && DB.acts[0].t === 'item' && (k == null || DB.acts[0].k === k) ? 1 : 0;
const dblBagOn = B => B.bag != null && B.mode !== 'fac' && !(B.mode === 'lab' && B.rent);
const dblBagLeft = B => (B.bag || 0) - dblHeld();
const dblOwn = (B, k) => B.mode === 'lab' ? 1 : (S.items[k] || 0) - dblHeld(k);
const dblItemOk = (B, k, i) => itemOk(B, k, i) && !(DB.cur === 1 && DB.acts[0] && DB.acts[0].t === 'item' && DB.acts[0].i === i);

/* ---------- A: menyen på den nederste skjermen ---------- */
const dblCancel = (a, t) => `<button type="button" class="bw-cancel bback" data-a="${a}" aria-label="${t || 'Back'}" style="--c:#2f84e6">${MFR}${RET}</button>`;
const dblIc = b => spr(b.id, { sh: b.sh, mega: b.mega });
function dblWho(B) {
  return `<span class="dbl-who">${[0, 1].map(i => { const b = dblAt(B, 'me', i); return b ? `<i class="${i === DB.cur ? 'on' : DB.acts[i] && i < DB.cur ? 'ok' : ''}">${dblIc(b)}</i>` : ''; }).join('')}</span>`;
}
function dblMenu() {
  const el = $('#bmenu'), B = BT.B; if (!el || !B || !DB) return;
  const pk = PACK.menu ? ' pk' : '';
  if (BT.busy || B.over || DB.cur < 0) { el.innerHTML = `<div class="bw bw-main bw-idle${pk}" style="${mim('ball')}"></div>`; return; }
  const i = DB.cur, u = dblAt(B, 'me', i);
  if (DB.menu === 'need') {
    const n = DB.need[0];
    el.innerHTML = `<div class="bw bw-party bsw${pk}" style="${mim('pbg')}">${B.me.map((b, k) => partyPanel(b, k, 'dblsend', b.hp > 0 && !B.sl.me.some((x, j) => x === k && dblAt(B, 'me', j)), B.sl.me.some((x, j) => x === k && dblAt(B, 'me', j)))).join('')}<p class="bw-tip">${dblIsC(B) ? 'Battle using which Pokémon?' : `Choose a Pokémon for the ${n ? 'right' : 'left'}.`}</p></div>`;
    return;
  }
  if (!u) { el.innerHTML = `<div class="bw bw-main bw-idle${pk}" style="${mim('ball')}"></div>`; return; }
  dblPt(B, 'me', i, dblAt(B, 'foe', 0) ? 0 : 1);
  const myTy = `<button type="button" class="tyb bw-ty" data-a="btypes" data-s="me" aria-label="What hits your Pokémon hard">${tyBadge(u)}</button>`;
  if (DB.menu === 'team') {
    const other = DB.acts[0] && i === 1 && DB.acts[0].t === 'switch' ? DB.acts[0].i : -1;
    el.innerHTML = `<div class="bw bw-party bsw${pk}" style="${mim('pbg')}">${B.me.map((b, k) => { const on = B.sl.me.some((x, j) => x === k && dblAt(B, 'me', j)); return partyPanel(b, k, 'dblsw', b.hp > 0 && !on && k !== other, B.sl.me[i] === k); }).join('')}<p class="bw-tip">${dblIsC(B) ? 'Battle using which Pokémon?' : `Switch ${esc(u.name)} for which Pokémon?`}</p>${dblCancel('dblback')}</div>`;
    return;
  }
  if (DB.menu === 'bag') {
    const have = Object.keys(BAG).filter(k => !BAG[k].all && dblOwn(B, k) > 0), free = B.mode === 'lab';
    el.innerHTML = `<div class="bw bw-bag">${MVBG2}<p class="bw-tip">Bag · ${dblBagLeft(B)} use${dblBagLeft(B) === 1 ? '' : 's'} left${free ? ' · free here' : ''}</p><div class="bw-items">${have.length ? have.map(k => `<button type="button" class="bw-m it" data-a="dblitem" data-k="${k}" style="--c:var(--b${BAG[k].rev ? 12 : BAG[k].cure ? 11 : 13})"${B.me.some((_, j) => dblItemOk(B, k, j)) ? '' : ' disabled'}>${MFR}<b>${esc(SHOP[k].n)}</b><span class="mty">${BAG[k].rev ? 'Revive' : BAG[k].cure ? 'Status' : 'Heal'}</span><span class="pp tn">${free ? '∞' : '× ' + dblOwn(B, k)}</span></button>`).join('') : '<p class="bw-tip">Your Bag is empty. Potions and Revives are sold in the Shop.</p>'}</div>${dblCancel('dblback')}</div>`;
    return;
  }
  if (DB.menu === 'bagt') {
    const k = DB.item;
    el.innerHTML = `<div class="bw bw-party bsw${pk}" style="${mim('pbg')}">${B.me.map((b, j) => partyPanel(b, j, 'dbltgti', dblItemOk(B, k, j), B.sl.me.some((x, q) => x === j && dblAt(B, 'me', q)))).join('')}<p class="bw-tip">${esc(SHOP[k].n)} · on who?</p>${dblCancel('dblback')}</div>`;
    return;
  }
  if (DB.menu === 'moves') {
    const any = u.mv.some((x, k) => moveOk(B, k)), tag = m => { const sp = dblSpread(m); return sp ? `<span class="mfx x">${sp === 'a3' ? 'Hits all around' : 'Hits both foes'}</span>` : ''; };
    const mg = canMega(B, 'me') && !(i === 1 && DB.acts[0] && DB.acts[0].mega); if (!mg) BT.mega = 0;
    const mgb = mg ? `<button type="button" class="bw-mega${BT.mega ? ' on' : ''}" data-a="bmega" aria-pressed="${!!BT.mega}" aria-label="${MEGA[u.mg - 1][1] === 'Primal' ? 'Primal Reversion' : 'Mega Evolve'} with the next move"><span>${MEGA[u.mg - 1][1] === 'Primal' ? 'PRIMAL' : 'MEGA'}</span></button>` : '';
    const mvb = (k, m, pp, ok) => `<button type="button" class="bw-m${TYN[m[1]].length > 6 ? ' lg' : ''}" data-a="dblmove" data-k="${k}" style="--c:var(--b${m[1]})"${ok ? '' : ' disabled'}>${MFR}<b>${esc(m[0])}</b><span class="mty">${TYN[m[1]]}</span><span class="pp tn">${pp}</span>${k >= 0 ? tag(m) : ''}</button>`;
    const anyTag = u.mv.some(x => dblSpread(MOVES[x.i]));
    el.innerHTML = `<div class="bw bw-moves bmv${anyTag ? ' hfx' : ''}${mgb ? ' mg' : ''}">${MVBG}<span class="mv-foe">${B.foe.map((b, k) => `<i class="${b.hp <= 0 ? 'out' : B.sl.foe.includes(k) ? 'on' : ''}"></i>`).join('')}</span>
      ${any ? u.mv.map((x, k) => mvb(k, mvEff(B, u, MOVES[x.i]), `<em>PP</em>${x.pp}/${x.max}`, moveOk(B, k))).join('') : mvb(-1, ['Struggle', 0], '<em>No PP left</em>', true)}
      <span class="mv-balls">${Array.from({ length: 6 }, (_, k) => { const b = B.me[k]; return `<i class="${!b ? 'no' : b.hp <= 0 ? 'out' : b.status ? 'st' : ''}${B.sl.me[i] === k ? ' cur' : ''}"></i>`; }).join('')}</span>${myTy}${dblWho(B)}${mgb}${dblCancel('dblback')}</div>`;
    return;
  }
  if (DB.menu === 'target') {
    const m = DB.mv >= 0 ? mvEff(B, u, MOVES[u.mv[DB.mv].i]) : STRUGGLE, sp = dblSpread(m);
    const cell = (s, j, col) => {
      const b = dblAt(B, s, j), cls = (s === 'foe' ? 'f' : 'm') + col; if (!b) return `<button type="button" class="dbl-t ${cls}" disabled>${MFR}<b>—</b></button>`;
      const f = Math.max(0, b.hp / b.max), foe = s === 'foe';
      let ok = foe, tagx = '', on = false;
      if (foe) {
        const e = m[4] > 0 ? effX(B, u, b, m[1]) : null, fixed = (typeof FIXED !== 'undefined' && FIXED[m[0]]) || m[6] === 9;
        if (e === 0 && m[4] > 0) { ok = false; tagx = '<span class="mfx n"><i>0×</i>No effect</span>'; }
        else if (e != null && e !== 1 && !fixed) tagx = `<span class="mfx ${effC(e).split(' ')[0]}"><i>${effN(e)}</i>${effW(e)}</span>`;
        on = !!sp;
      } else if (j === i) tagx = '<span class="mfx n">Choosing</span>';
      return `<button type="button" class="dbl-t ${cls}${on ? ' on' : ''}" data-a="dbltgt" data-k="${j}"${ok ? '' : ' disabled'} aria-label="${esc(b.name)}">${MFR}<span class="ic">${dblIc(b)}</span><b>${esc(b.short || b.name)}</b><span class="hpl"><i style="width:${(f * 100).toFixed(1)}%;background:${hpCol(f)}"></i></span>${tagx}</button>`;
    };
    el.innerHTML = `<div class="bw bw-list bsw">${MVBG2}<p class="dbl-head">${esc(u.name)} · <b>${esc(m[0])}</b>${sp ? ' · hits both foes' : ' · which one?'}</p>${dblIsC(B) ? cell('foe', 1, 0) + cell('foe', 0, 1) : cell('foe', 0, 0) + cell('foe', 1, 1)}${cell('me', 0, 0)}${cell('me', 1, 1)}<p class="bw-tip">${sp ? 'Tap a foe to use it on both.' : 'Choose the target.'}</p>${dblCancel('dblback')}</div>`;
    return;
  }
  /* Hovedmenyen. For den andre står tilbake (til den første) der RUN står. */
  const second = i === 1 && [0].some(k => DB.acts[k] && dblAt(B, 'me', k) && !dblForced(B, k));
  el.innerHTML = `<div class="bw bw-main${pk}" style="${mim('ball')}"><button type="button" class="bw-fight bm-fight" data-a="dblfight" aria-label="Fight"><i style="${mim('fight')}"></i><span>FIGHT</span></button>
    <button type="button" class="bw-b bw-bag bm-bag" data-a="dblbag" style="${mim('bag')}"${dblBagOn(B) && dblBagLeft(B) > 0 ? '' : ' disabled'}><span>BAG</span></button>${second ? `<button type="button" class="bw-cancel bback dbl-undo" data-a="dblundo" aria-label="Back to the first Pokémon" style="--c:#2f84e6">${MFR}${RET}</button>` : `<button type="button" class="bw-b bw-run bm-pa" data-a="bpause" style="${mim('run')}"><span>RUN</span></button>`}<button type="button" class="bw-b bw-pk bm-pk" data-a="dblpk" style="${mim('pkmn')}"${dblBench(B).length ? '' : ' disabled'}><span>POKÉMON</span></button>
    <span class="bw-balls">${B.me.map(b => `<i class="${b.hp <= 0 ? 'out' : b.status ? 'st' : ''}"></i>`).join('')}</span>${myTy}${dblWho(B)}</div>`;
}
/* Handlingene (lagt inn i BA av dblHook, så klikkene i ui.js finner dem). */
const DBA = {
  dblfight: () => { if (!DB || BT.busy) return; DB.menu = 'moves'; drawMenu(); },
  dblpk: () => { if (!DB || BT.busy) return; DB.menu = 'team'; drawMenu(); },
  dblback: () => { if (!DB || BT.busy) return; DB.menu = DB.menu === 'target' ? 'moves' : DB.menu === 'bagt' ? 'bag' : 'main'; if (DB.menu === 'main') BT.mega = 0; DB.mvNext = 0; drawMenu(); },
  dblbag: () => { const B = BT.B; if (!DB || BT.busy || !B || !dblBagOn(B) || dblBagLeft(B) <= 0) return; DB.menu = 'bag'; drawMenu(); },
  dblitem: el => { const B = BT.B, k = el.dataset.k; if (!DB || BT.busy || !B || !BAG[k] || BAG[k].all || dblOwn(B, k) <= 0) return; DB.item = k; DB.menu = 'bagt'; drawMenu(); },
  dbltgti: el => { const B = BT.B, k = DB && DB.item, j = +el.dataset.k; if (!DB || BT.busy || !B || DB.menu !== 'bagt' || !dblItemOk(B, k, j) || dblBagLeft(B) <= 0) return; DB.acts[DB.cur] = { t: 'item', k, i: j }; DB.menu = 'main'; DB.mvNext = 0; buzz(12); dblAsk(B, DB.cur + 1); },
  dblundo: () => { const B = BT.B; if (!DB || BT.busy || DB.cur !== 1 || !DB.acts[0]) return; DB.acts[0] = null; DB.mvNext = 0; DB.cur = 0; DB.menu = 'main'; dblAimTo(0, null); dblSel(0); setText(`What will ${dblAt(B, 'me', 0).name} do?`); drawMenu(); },
  dblmove: el => {
    const B = BT.B; if (!DB || BT.busy || !B || B.over) return;
    const i = DB.cur, u = dblAt(B, 'me', i), k = +el.dataset.k; if (!u) return;
    const m = k >= 0 ? mvEff(B, u, MOVES[u.mv[k].i]) : STRUGGLE, live = [0, 1].filter(j => dblAt(B, 'foe', j));
    /* Ingen mål å velge: angrep på seg selv eller laget, eller bare én motstander igjen. */
    const mega = BT.mega && canMega(B, 'me') ? 1 : 0; BT.mega = 0;
    if (!dblAtFoe(m) || (!dblSpread(m) && live.length < 2)) { DB.acts[i] = { t: 'move', k, tg: live[0] || 0, mega }; DB.mvNext = 1; return dblAsk(B, i + 1); }
    DB.mv = k; DB.mg = mega; DB.menu = 'target'; drawMenu();
  },
  dbltgt: el => { const B = BT.B; if (!DB || BT.busy || DB.menu !== 'target') return; DB.acts[DB.cur] = { t: 'move', k: DB.mv, tg: +el.dataset.k, mega: DB.mg ? 1 : 0 }; DB.mg = 0; DB.mvNext = 1; buzz(12); dblAsk(B, DB.cur + 1); },
  dblsw: el => { const B = BT.B; if (!DB || BT.busy) return; DB.acts[DB.cur] = { t: 'switch', i: +el.dataset.k }; DB.mvNext = 0; dblAsk(B, DB.cur + 1); },
  dblsend: el => { const B = BT.B; if (!DB || BT.busy || DB.menu !== 'need') return; const i = DB.need[0], n = +el.dataset.k; DB.menu = 'main'; DB.cur = -1; DB.mvNext = 0; dblPlay(dblSend(B, i, n)); },
  dbltagm: () => { const B = BT.B; if (!B || !B.tagp || BT.busy) return; if (BT.tagq) { BT.tagq = null; return drawMenu(); } if (tagReady(B) < 3) return toast('The partner needs a rest. It is ready again soon.'); BT.menu = 'tag'; drawMenu(); },
  dbltagk: el => { if (!BT.B || !BT.B.tagp || BT.busy) return; BT.tagq = { k: el.dataset.k }; BT.menu = 'moves'; drawMenu(); },
  dbltagx: () => { if (!BT.B || BT.busy) return; BT.menu = 'moves'; drawMenu(); },
};

/* ---------- A: starten ----------
   lgd1: også ligaens doble (B.mode 'league', B.lgd). Da gjøres det startBattle gjør før en ekte kamp (klokka, kampen på en annen enhet, lagringen per runde),
   trenerens arena hentes mens introen går, bossene får den store introen, og «X wants to battle!» er byttet med merket «DOUBLE BATTLE!» (lgdBanner). */
async function dblRun(B) {
  if (BT.busy && BT.B && !BT.B.over) return;
  dblCss(); dblHook();
  if (B.mode !== 'lab') { if (typeof fairGate === 'function' && fairGate()) return; if (S.live && !liveMine()) return liveOther(); liveBegin(B); }
  BT.B = B; BT.menu = 'main'; BT.res = null; BT.ty = 0; BT.busy = true; BT.mvNext = 0; BT.mega = 0; BT.tagq = null;
  const vv = (s, i) => { const n = B.sl[s][i], b = n >= 0 ? dblTeam(B, s)[n] : null; return { i: n >= 0 ? n : 0, hp: b ? b.hp : 0, st: '' }; };
  DB = { B, v: { me: [vv('me', 0), vv('me', 1)], foe: [vv('foe', 0), vv('foe', 1)] }, aim: { me: 0, foe: 0 }, acts: [null, null], cur: -1, menu: 'main', mv: -1, need: [], mvNext: 0 };
  BT.v = { me: DB.v.me[0], foe: DB.v.foe[0] };
  const prep = PACK.prep(B).catch(() => {}), first = s => B.sl[s].filter(n => n >= 0).map(n => dblTeam(B, s)[n]);
  const pre = Promise.all(first('me').map(b => preSpr(b.id, { ani: 1, back: 1, sh: b.sh, mega: b.mega })).concat(first('foe').map(b => preSpr(b.id, { ani: 1, sh: b.sh, mega: b.mega }))));
  B.me.forEach(b => preSpr(b.id, { ani: 1, back: 1, sh: b.sh, mega: b.mega })); B.foe.forEach(b => preSpr(b.id, { ani: 1, sh: b.sh, mega: b.mega }));
  /* Trenerens arena (tarn1 i startBattle): fila og 3D-scenen hentes mens introen går. */
  const tarn0 = B.lgd && !B.tr.wild && typeof G3C !== 'undefined' && G3C.tHas && G3C.tHas(B.tr) ? G3C.tLoad(B.tr).then(() => { const k = G3C.tKey(B.tr); return k && !calm() && G3D.can() && G3D.has('c3:' + k + 'a') ? G3D.ready('c3:' + k + 'a') : 0; }).catch(() => 0) : null;
  await PACK.introPrep(B); if (BT.B !== B) return;
  await bossIntro(B, B.lgd && B.tr.boss ? {} : { quick: 1, until: prep });
  await prep; await Promise.race([pre, new Promise(r => setTimeout(r, 2000))]);
  if (tarn0) await Promise.race([tarn0, new Promise(r => setTimeout(r, 3000))]);
  if (BT.B !== B) return;
  drawBattle(); dblDom(); drawMenu(); if (B.lgd) packHint();
  if (dblIsC(B)) dblLine(B, 1);
  await bwait(350);
  if (B.lgd) await lgdBanner(B); else await say(`${who(B.tr)} wants to battle!`);
  if (BT.B !== B || !$('#arena')) return;
  if (dblIsC(B)) { await bwait(B.lgd ? 150 : 500); dblLine(B, 0); }
  if ($('#trn')) $('#trn').classList.add('out');
  const ok = () => BT.B === B && !!$('#arena');
  const fs = first('foe'), ms = first('me');
  for (let i = 0; i < fs.length; i++) { dblAimTo(null, i); await playOne(B, { t: 'send', side: 'foe', i: B.sl.foe[i], hp: fs[i].hp, st: '', txt: i ? `And ${fs[i].name}!` : `${B.tr.n} sent out ${fs[i].name}!` }); dblSync(); dblLift(); if (!ok()) return; }
  for (let i = 0; i < ms.length; i++) { dblAimTo(i, null); await playOne(B, { t: 'send', side: 'me', i: B.sl.me[i], hp: ms[i].hp, st: '', txt: i ? `And ${ms[i].name}!` : `Go! ${ms[i].name}!` }); dblSync(); dblLift(); if (!ok()) return; }
  const ev0 = dblStartAb(B); if (B.mode !== 'lab') liveSave(B);
  if (!(await dblRunEv(B, ev0))) return;
  BT.busy = false;
  if (B.over) return endBattle();
  dblNext(B);
}
/* MERKET (lgd1, Jazz 15.12: «man må få info tydelig»): et kort, stort «DOUBLE BATTLE!» over banen med de to motstanderne, før de sendes ut. Ingen tekstboks å
   vente på: det står LGDBAN ms (i kampfarten) og går av seg selv. */
const LGDBAN = 1500, LGDBANMIN = 1100;   /* i rask kampfart står det LGDBANMIN ms, så det rekker å leses */
async function lgdBanner(B) {
  const ar = $('#arena'); if (!ar) return;
  const fs = [0, 1].map(i => dblAt(B, 'foe', i)).filter(Boolean);
  const el = document.createElement('div'); el.className = 'lgdban'; el.setAttribute('role', 'status'); el.setAttribute('aria-label', 'Double battle: ' + fs.map(b => b.name).join(' and '));
  el.innerHTML = `<div class="lgdb-band" aria-hidden="true"></div><div class="lgdb-in"><b class="lgdb-t">${LGDIC}Double Battle!</b><div class="lgdb-ms">${fs.map(b => `<span class="lgdb-m">${spr(b.id, { sh: b.sh, mega: b.mega, s: '60px' })}<small>${esc(b.name)}</small></span>`).join('')}</div><span class="lgdb-s">${esc(who(B.tr))} · two against two</span></div>`;
  ar.append(el); buzz([30, 40, 30]);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); el.classList.add('on');
  await new Promise(r => setTimeout(r, Math.max(LGDBANMIN, LGDBAN / spdF()))); el.classList.add('out'); await bwait(320); el.remove();
}
/* ---------- Gjenopptak (lgd1): en dobbel som ble forlatt, tegnes slik den sto (som resumeBattle i bui.js), uten intro og utsendelse ---------- */
async function dblResume(B) {
  dblCss(); dblHook();
  BT.B = B; BT.menu = 'main'; BT.res = null; BT.ty = 0; BT.busy = true; BT.live = null; BT.mvNext = 0; BT.mega = 0;
  const vv = (s, i) => { const n = B.sl[s][i], b = n >= 0 ? dblTeam(B, s)[n] : null; return { i: n >= 0 ? n : 0, hp: b ? b.hp : 0, st: b ? b.status : '' }; };
  DB = { B, v: { me: [vv('me', 0), vv('me', 1)], foe: [vv('foe', 0), vv('foe', 1)] }, aim: { me: 0, foe: 0 }, acts: [null, null], cur: -1, menu: 'main', mv: -1, need: [], mvNext: 0 };
  BT.v = { me: DB.v.me[0], foe: DB.v.foe[0] };
  ov('<div class="mid"><p class="mut">Back to the battle…</p></div>', 'battle');
  try { await Promise.race([PACK.prep(B), new Promise(r => setTimeout(r, 4000))]); } catch (_) {}
  if (BT.B !== B) return;
  drawBattle(); dblDom(); drawMenu(); packHint();
  if ($('#trn')) $('#trn').classList.add('out');
  for (const s of ['foe', 'me']) for (let i = 0; i < 2; i++) {
    const b = dblAt(B, s, i); if (!b) continue;
    dblAimTo(s === 'me' ? i : null, s === 'foe' ? i : null); BT.v[s] = { i: B.sl[s][i], hp: b.hp, st: b.status };
    paintSprite(s, ''); const sp = $('#s-' + s); if (sp) sp.className = 'bs ' + s + ' in'; if (b.v && b.v.sub && sp) sp.classList.add('subd');
    paintBox(s); const bx = $('#b-' + s); if (bx) bx.hidden = false;
  }
  dblSync(); dblLift();
  const ar = $('#arena'); if (ar && B.wx && B.wx.k) ar.dataset.wx = B.wx.k;
  battleMusic(B);
  await bwait(350); if (BT.B !== B || !$('#arena')) return;
  BT.busy = false;
  if (B.over) return endBattle();
  dblNext(B);
}

/* ---------- B: partneren fra benken ---------- */
const TAGN = { hh: 'Helping Hand', hp: 'Heal Pulse', st: 'Strike' };
/* Partneren: den neste på laget som lever og ikke står inne. */
const tagMate = B => { for (let d = 1; d < B.me.length; d++) { const b = B.me[(B.a + d) % B.me.length]; if (b.hp > 0) return b; } return null; };
/* Hvor klar partneren er: 0–3 prikker, én per runde siden sist (klar ved 3). */
const tagReady = B => Math.max(0, Math.min(3, B.turn - (B.tagt == null ? -9 : B.tagt)));
/* Partnerens beste angrep mot den som står ute (med halv styrke i B). */
function tagBest(B, p, t) {
  let best = -1, bd = -1;
  p.mv.forEach((x, k) => { const m = MOVES[x.i]; if (m[4] > 0 && x.pp > 0 && m[2]) { const d = estDmg(B, p, t, m); if (d > bd) { bd = d; best = k; } } });
  return best;
}
/* Knappen på angrepsmenyen og hovedmenyen (lagt til etter den vanlige menyen). */
function tagUI() {
  const B = BT.B, el = $('#bmenu'); if (!B || !el || BT.busy || B.over || B.need) return;
  const p = tagMate(B), w = el.querySelector('.bw'); if (!p || !w || (BT.menu !== 'moves' && BT.menu !== 'main')) return;
  dblTagEl();
  const r = tagReady(B), q = BT.tagq, dots = [0, 1, 2].map(k => `<i class="${k < r ? 'f' : ''}"></i>`).join('');
  if (BT.menu === 'main') return w.insertAdjacentHTML('beforeend', `<button type="button" class="dbl-tagt top${q ? ' on' : ''}" data-a="dbltagm"${r < 3 && !q ? ' disabled' : ''} aria-label="Partner from the bench: ${esc(p.name)}"><span class="ic">${dblIc(p)}</span><span>${q ? esc(TAGN[q.k]) : 'PARTNER'}<em>${q ? '' : dots}</em></span></button>`);
  w.insertAdjacentHTML('beforeend', `<button type="button" class="dbl-tagt${q ? ' on' : ''}" data-a="dbltagm"${r < 3 && !q ? ' disabled' : ''} aria-label="Partner from the bench: ${esc(p.name)}"><span class="ic">${dblIc(p)}</span><span>${q ? esc(TAGN[q.k]) : 'PARTNER'}<em>${q ? '' : dots}</em></span></button>`);
}
/* Panelet med de tre valgene. */
function tagPanel() {
  const el = $('#bmenu'), B = BT.B; if (!el || !B) return;
  const p = tagMate(B), u = B.me[B.a], t = B.foe[B.b]; if (!p) { BT.menu = 'moves'; return DBLO.drawMenu(); }
  const k = tagBest(B, p, t), sm = k >= 0 ? MOVES[p.mv[k].i] : null;
  const row = (n, key, title, sub, c, ok) => `<button type="button" class="bw-row dbl-tk" data-a="dbltagk" data-k="${key}" style="--r:${n};--c:${c}"${ok ? '' : ' disabled'}>${MFR}<b>${title}</b><small>${sub}</small></button>`;
  el.innerHTML = `<div class="bw bw-list bsw">${MVBG2}<p class="dbl-head">${esc(p.name)} jumps in before ${esc(u.name)} moves</p>
    ${row(0, 'hh', 'Helping Hand', `${esc(u.name)}'s move hits 1.5× as hard`, '#e0a030', true)}
    ${row(1, 'hp', 'Heal Pulse', `Heals ${esc(u.name)} by half`, '#2fbf8a', u.hp < u.max)}
    ${row(2, 'st', sm ? `Strike · ${esc(sm[0])}` : 'Strike', sm ? `Hits ${esc(t.name)} at half power` : 'No attack', sm ? `var(--b${sm[1]})` : '#666', !!sm)}
    ${dblCancel('dbltagx')}</div>`;
}
/* Figuren til partneren: en egen plass ved venstre kant, som bare brukes mens den hopper inn. */
function dblTagEl() { const ar = $('#arena'), sm = $('#s-me'); if (!ar || !sm || ar.querySelector('[data-p="tag"]')) return; const d = document.createElement('div'); d.className = 'bs me gone'; d.id = 's-mex-tag'; d.dataset.p = 'tag'; sm.after(d); }
/* Runden med partneren: den hopper inn, gjør sitt, går ut igjen, og så kommer runden som vanlig (runTurn). Helping Hand gjelder bare angrepet ditt
   denne runden (skaden ×1,5 i dmgOf mens runden regnes). Slås motstanderen ut av partneren, kommer den neste inn, og angrepet ditt er brukt opp. */
function tagGo(k) {
  const B = BT.B, q = BT.tagq, p = tagMate(B), u = B.me[B.a], t = B.foe[B.b]; BT.tagq = null; if (!p) return DBLO.bmove({ dataset: { k } }, true);
  BT.info = 0; BT.mega = 0; BT.menu = 'main'; BT.mvNext = 1;
  const ev = [], pi = B.me.indexOf(p), mvi = n => MOVES.findIndex(m => m[0] === n), say = (s, x) => ev.push(Object.assign({ t: 'msg', s }, x || {}));
  B.tagt = B.turn + 1;
  ev.push({ t: 'dbltag', on: 1, i: pi, tagp: 1 }); say(`${p.name} jumps in from the bench!`, { tagp: 1 });
  let hh = null;
  if (q.k === 'hh') { ev.push({ t: 'anim', side: 'me', mi: mvi('Helping Hand'), self: 1, tagp: 1 }); say(`${p.name} is ready to help ${u.name}!`, { tagp: 1 }); hh = u; }
  else if (q.k === 'hp') { ev.push({ t: 'anim', side: 'me', mi: mvi('Heal Pulse'), self: 1, tagp: 1 }); u.hp = Math.min(u.max, u.hp + Math.ceil(u.max / 2)); ev.push({ t: 'heal', side: 'me', hp: u.hp }); say(`${u.name}'s HP was restored!`); }
  else {
    const j = tagBest(B, p, t), m = j >= 0 ? MOVES[p.mv[j].i] : null;
    if (m) {
      const e = effX(B, p, t, m[1]); let d = e === 0 ? 0 : Math.max(1, Math.floor(dmgOf(B, p, t, m, powOf(B, p, t, m, 0), false, true) * 0.5));
      say(`${p.name} used ${m[0]}!`, { tagp: 1 }); ev.push({ t: 'anim', side: 'me', mi: p.mv[j].i, self: 0, tagp: 1 });
      if (d) { d = Math.min(t.hp, d); t.hp -= d; ev.push({ t: 'hit', side: 'foe', hp: t.hp, e, tagp: 1 }); if (e > 1) say("It's super effective!", { tagp: 1 }); else if (e < 1) say("It's not very effective…", { tagp: 1 }); }
      else say(`It doesn't affect ${lc(nmOf('foe', t))}…`, { tagp: 1 });
    }
  }
  settle(B, ev);
  ev.push({ t: 'dbltag', on: 0, tagp: 1 });
  if (!B.over && t.hp <= 0) { B.turn++; afterTurn(B, ev); }
  else if (!B.over) { const d0 = dmgOf; if (hh) dmgOf = (B2, u2, ...r) => { const d = d0(B2, u2, ...r); return u2 === hh ? Math.max(1, Math.floor(d * 1.5)) : d; }; try { ev.push(...runTurn(B, { t: 'move', k, mega: 0 })); } finally { dmgOf = d0; } }
  playEv(ev);
}
/* Hendelsene i B: partnerens hendelser (tagp) spilles med partnerens figur som #s-me, resten som før. */
async function tagOne(B, e) {
  const ar = $('#arena'), tg = ar && ar.querySelector('[data-p="tag"]'), sm = ar && ar.querySelector('.bs.me:not([data-p="tag"])');
  if (!tg || !sm) return DBLO.playOne(B, e);
  const want = e.tagp ? 1 : 0, now = tg.id === 's-me' ? 1 : 0;
  if (want !== now) {
    if (BT.atk) await stageOff();
    if (want) { DB = DB && DB.B === B ? DB : { B }; DB.vme = BT.v.me; BT.v.me = DB.vtag || { i: B.me.indexOf(tagMate(B)), hp: 0, st: '' }; sm.id = 's-mex-act'; tg.id = 's-me'; }
    else { DB.vtag = BT.v.me; BT.v.me = DB.vme; tg.id = 's-mex-tag'; sm.id = 's-me'; }
  }
  if (e.t !== 'dbltag') return DBLO.playOne(B, e);
  if (e.on) {
    const p = B.me[e.i]; BT.v.me = { i: e.i, hp: p.hp, st: p.status };
    paintSprite('me', 'gone'); await sprReady('me', 1200); if (BT.B !== B) return;
    tg.className = 'bs me tagin'; cry(p.id, 120, 0.35); BSFX.ball(); await bwait(480); tg.classList.remove('tagin');
  } else { tg.classList.add('tagout'); await bwait(380); tg.className = 'bs me gone'; }
}

/* ---------- C3: kameraet under angrepene (Jazz 8.12 kl. 16.1x: «En forbedring er moveanimation … De fjerner healthbarene») ----------
   Som i Black/White: kameraet går inn mot den som angriper, glir mot målet mens angrepet går, står på målet i det det treffer, og går tilbake mens HP-en
   tappes. HP-boksene glir ut så lenge. Hele banen (#arena) forstørres med scale og translate rundt øvre venstre hjørne, holdt innenfor rammen, og .bscreen
   skjærer bort resten. Effektene (bfx, pakken, EBDX) ligger på lerreter inne i banen og følger med. Med redusert bevegelse står kameraet stille. */
const CAM = { on: 0, tm: 0, b: null };
function camSet(fx, fy, s, ms) {
  const ar = $('#arena'); if (!ar) return;
  const W = ar.clientWidth, H = ar.clientHeight, u = W / 256, px = fx * u, py = fy * u, Tx = px + (W * 0.5 - px) * 0.55, Ty = py + (H * 0.42 - py) * 0.55;
  const tx = Math.min(0, Math.max(W - W * s, Tx - px * s)), ty = Math.min(0, Math.max(H - H * s, Ty - py * s));
  ar.style.transition = `scale ${Math.round(ms)}ms cubic-bezier(.3,.6,.2,1),translate ${Math.round(ms)}ms cubic-bezier(.3,.6,.2,1)`;
  ar.style.scale = s.toFixed(3); ar.style.translate = `${tx.toFixed(1)}px ${ty.toFixed(1)}px`;
}
/* Midten av dem som står på en side (et spredningsangrep i doble ser på begge). */
function camMid(side) {
  const ar = $('#arena'), A = ar.getBoundingClientRect(), k = 256 / A.width;
  const pts = [...ar.querySelectorAll('.bs.' + side + ':not(.gone):not(.faint) img.spr')].map(i => { const r = i.getBoundingClientRect(); return { x: (r.left + r.width / 2 - A.left) * k, y: (r.top + r.height * 0.55 - A.top) * k }; });
  return pts.length ? { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length } : fxPos(side);
}
function camStart(B, e) {
  const ar = $('#arena'); if (!ar) return;
  clearTimeout(CAM.tm); CAM.on = 1; ar.classList.add('c3', 'camoff');
  const f = spdF(), a = fxPos(e.side), sp = B.dbl && e.mi >= 0 && MOVES[e.mi] && dblSpread(MOVES[e.mi]), b = e.self ? a : sp ? camMid(opp(e.side)) : fxPos(opp(e.side));
  CAM.b = b; camSet(a.x, a.y, 1.32, 360 / f);
  if (!e.self) CAM.tm = setTimeout(() => { if (CAM.on) camSet((a.x + b.x) / 2, (a.y + b.y) / 2, 1.2, 650 / f); }, 520 / f);
}
function camHit() { if (!CAM.on || !CAM.b) return; clearTimeout(CAM.tm); camSet(CAM.b.x, CAM.b.y, 1.34, 220 / spdF()); }
function camEnd(delay) {
  if (!CAM.on) return; CAM.on = 0; clearTimeout(CAM.tm);
  const f = spdF();
  CAM.tm = setTimeout(() => { const ar = $('#arena'); if (!ar) return; camSet(128, 96, 1, 420 / f); ar.classList.remove('camoff');
    setTimeout(() => { if (!CAM.on && ar.isConnected) { ar.style.scale = ''; ar.style.translate = ''; ar.style.transition = ''; } }, 450 / f + 40); }, (delay || 0) / f);
}

/* ---------- Én mot én «Gen 5» (prøve): din Pokémon som i Black/White ---------- */
/* Arenaen får klassen s5, og din figur får størrelsen sin når den er tegnet. Motstanderen står som i dag. */
function s5Mark() { const ar = $('#arena'); if (ar && !ar.classList.contains('s5')) ar.classList.add('s5'); if (ar && BT.B && BT.B.s4) ar.classList.add('c4t'); if (ar && BT.B && BT.B.s6) ar.classList.add('c5s'); }

/* ---------- Inngangen fra Sandbox ---------- */
/* Lagene i prøven (nivå 50): dine fire mot fire som er laget så både spredning og to som besvimer samtidig kan vises. o.me / o.foe = [[id, lv, [angrep]], …]. */
const DBLDEMO = {
  me: [[445, 52, ['Rock Slide', 'Dragon Claw', 'Crunch', 'Protect']], [6, 52, ['Heat Wave', 'Air Slash', 'Dragon Pulse', 'Roost']],
    [282, 50, ['Hyper Voice', 'Psychic', 'Thunderbolt', 'Calm Mind']], [131, 50, ['Blizzard', 'Surf', 'Thunderbolt', 'Ice Shard']]],
  foe: [[212, 48, ['Bullet Punch', 'X-Scissor', 'Swords Dance', 'Protect']], [598, 48, ['Gyro Ball', 'Power Whip', 'Rock Slide', 'Protect']],
    [464, 50, ['Rock Slide', 'Earthquake', 'Megahorn', 'Protect']], [376, 50, ['Meteor Mash', 'Zen Headbutt', 'Earthquake', 'Bullet Punch']]],
};
function dblTeamOf(list) {
  const mi = n => { const i = MOVES.findIndex(m => m[0] === n); if (i < 0) throw new Error('no move ' + n); return i; };
  return list.map(([id, lv, mv]) => ({ id, lv, sh: 0, iv: [20, 20, 20, 20, 20, 20], ev: [0, 0, 0, 0, 0, 0], nat: 0, g: id === 6 || id === 445 || id === 464 ? 0 : 1, mv: mv.map(mi) }));
}
/* kind = 'a' (to mot to) eller 'b' (partneren fra benken). */
function dblTest(kind, o = {}) {
  if (!isAdmin()) return;
  dblCss(); dblHook();
  const me = dblTeamOf(o.me || DBLDEMO.me), foe = dblTeamOf(o.foe || DBLDEMO.foe), pi = POOL.trainer.findIndex(d => d[1] === 'acetrainer');
  if (o.lead > 0 && me[o.lead]) me.unshift(me.splice(o.lead, 1)[0]);   /* o.lead: hvem som går først (sammenligningen i én mot én) */
  const T = trainerOf('trainer', pi >= 0 ? pi : 0, { skill: 0.75 }), x = { mode: 'lab', st: TCL.trainer, k: 'trainer', rd: 0, n: 0, lap: 0, ti: 0, bag: 0, xm: 1, sm: 1, boost: { mode: '', m: 1, xp: 1 }, tag: kind === 'b' ? 'Screen test B · Partner' : kind === 'c' ? 'Screen test C · Like the games' : kind === 'c2' ? 'Screen test C2 · Gen 5 size' : kind === 'c3' ? 'Screen test C3 · Camera' : kind === 'c4' ? 'Screen test C4' : kind === 'c5' ? 'Screen test C5' : 'Screen test A · Doubles', dblv: ['c', 'c2', 'c3', 'c4', 'c5'].includes(kind) ? kind : '', cam: ['c3', 'c4', 'c5'].includes(kind) ? 1 : 0 };
  closeSheet(); closeOv(); BT.B = null; BT.busy = false; BT.tagq = null; DB = null;
  if (kind === 'b') { const B = mkBattle(me, foe, T, Object.assign(x, { tagp: 1, tagt: -9 })); return startBattle(B); }
  /* Én mot én med det samme laget: s1 = slik kampskjermen er i dag, s5 = din Pokémon som i Black/White. */
  if (kind === 's1' || kind === 's5' || kind === 's3' || kind === 's4' || kind === 's6') { const B = mkBattle(me, foe, T, Object.assign(x, { tag: kind === 's6' ? 'Single · C5' : kind === 's4' ? 'Single · C4' : kind === 's3' ? 'Single · C3 camera' : kind === 's5' ? 'Single · Gen 5 size' : 'Single · today', s5: kind === 's1' ? 0 : 1, cam: kind === 's3' || kind === 's4' || kind === 's6' ? 1 : 0, s4: kind === 's4' || kind === 's6' ? 1 : 0, s6: kind === 's6' ? 1 : 0 })); return startBattle(B); }
  return dblRun(dblNew(me, foe, T, x));
}
