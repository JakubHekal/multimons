# Multimons

Učení Vícerozměrné analýzy dat (MPC-VMM) formou Pokémon-style bitev. Student bojuje s týmy bytostí čtyř vyučujících, odpovídá na české MCQ otázky z přednášek a cvičení. Rychlejší odpověď = větší poškození.

**Opakování chyb je součástí hry, ne samostatný mód:** každá špatná odpověď zapíše otázku do „slabých míst“ (uloženo v prohlížeči). Slabé otázky se vracejí častěji (váha ×3), v každém souboji jsou až 2 slabé otázky garantované v úvodní čtveřici a chybná otázka se v témže souboji ještě jednou zopakuje. V bitvě jsou označené štítkem „Slabé místo“. Dvě správné odpovědi za sebou otázku vyčistí (po první se ukáže „Ještě 1 správně“, po druhé „Slabé místo vyčištěno!“). Na konci souboje je seznam chyb s vysvětlením a tlačítko „Odveta na chyby“ pro okamžitý rematch. Pořadí otázek i pořadí odpovědí se míchá. Naposledy viděné otázky dostávají nižší váhu, takže se často neopakují.

- 100 % statické (žádný build, žádný backend), PC + mobil. Každá obrazovka se vejde do jednoho viewportu bez scrollování (na nízkých mobilech se mapa dá posunout tažením, stránka se nescrolluje)
- celé UI je pixel-art (čitelný pixelový font **Jersey 15** s plnou českou diakritikou, kreslené ikony, vlastní mapa Brna): žádné emoji. Tlačítko „Aa“ přepne na běžný bezpatkový font
- bytosti mají vtipná jména podle zvířat, míst a metod VMM: Korelačka, Z-skorec, Mantova, PéCépÁv (PCA), Kmejval, UMAPuma, Boxcox, NaNdu, Shlukosaur, Eigenbýk, Faktorožec, t-SNEžka a boss Multivaran
- startér Datmínek se vyvíjí po vítězstvích (4 stádia)
- **mapa Brna**: 4 gymy (trenéři) + 9 zastávek s **pohlednicí z Brna** (Orloj, Radnice, Jošt, Divadlo, Zelný trh, Lužánky, Nádraží, Anthropos, Přehrada). Prozkoumání zastávky nic nebuffuje: přidá do sbírky pixelovou pohlednici se zajímavostí o daném místě (hero ukazuje `X/9 pohlednic`)
- **před každým soubojem** se zobrazí karta „VS“ s tématy (okruhy 1-11), kterými trenérův tým studenta provede, a s trenérovou hláškou. Kliknutím se karta přeskočí. Přehled témat je i v panelu gymu na mapě
- **čitelný font**: tlačítko „Aa“ v horní liště přepíná pixelový font na běžný bezpatkový (stav se ukládá)
- boss (Petrov) se otevře až po 3 odznacích
- **pokrytí ústní zkoušky**: 227 otázek pokrývá všech 11 okruhů (typy dat → předzpracování → vztahy a testy → shlukování → PCA/Kernel PCA → maticové rozklady → faktorová analýza → t-SNE → UMAP) a 9 typů zadání: Teorie, Výpočet, Tabulka, Scénář, Interpretace, Postup, Najdi chybu, Porovnání a Graf. Typ úlohy i okruh jsou vidět u každé otázky v bitvě. `?debug=1` ověřuje, že každý okruh má ≥ 6 a každý typ ≥ 5 otázek
- otázky mohou mít přiložený graf (`img: "assets/plots/..."`), celkem 10 vizuálních otázek (ne u každého tvora). `js/questions/exam.js` obsahuje okruhovou banku s explicitními značkami `okruh` a `type`
- hudba + zvuky generované skriptem, jediné tlačítko mute (stav vypnutého zvuku se ukládá a drží i po reloadu)
- horní lišta ukazuje postup: „Odznaky N/4“ + 4 políčka odznaků (získaný = barva trenéra + ikona, neporažený = šedé) a tlačítka Aa / zvuk / reset
- **Multidex** je součást mapy (knižní tlačítko v hlavičce mapy, ne v horní liště): přehled 13 tvorů s celkovým počtem otázek a barevným pruhem postupu (zeleně správně, červeně chybně/čeká na vyčištění, šedě neobjeveno) + textově „X správně · Y chybně · Z zbývá“. Po kliknutí na potkaného tvora si projdeš **otázky, které jsi viděl v soubojích, jednu po druhé** se zvýrazněnou správnou odpovědí, vysvětlením a počítadlem „Otázka X / N“ (Předchozí / Další). Viděné otázky se ukládají trvale do `save.asked`
- postup a statistiky v `localStorage`. `?debug=1` načte diagnostiku otázek
- assety: monstra z CC0 balíčku „50+ Monsters Pack 2D“ (isaiah658), zbytek generovaný skripty v `tools/`, font Pixelify Sans (OFL), viz `assets/credits.md`

## Spuštění lokálně

Otevřete `index.html` (funguje i z `file://`), nebo:

```bash
python -m http.server 8000
# http://localhost:8000
```

## Nasazení na GitHub Pages

```bash
git init
git add index.html css js assets README.md
git commit -m "Multimons v1"
git branch -M main
git remote add origin https://github.com/<uzivatel>/<repo>.git
git push -u origin main
```

Poté na GitHubu: **Settings → Pages → Source: Deploy from branch → main / (root) → Save**. Hotovo po ~1 minutě.

> Složku `materials/` (PDF přednášek, cvičení, fotky) do repa nahrávat nemusíte: je velká a obsahuje cizí materiály.

## Výměna fotek vyučujících

1. Nahraďte `materials/images/*.jpg` (stejná jména souborů: `borys_aleksandrenko.jpg`, `radovan_smisek.jpg`, `filip_plesinger.jpg`, `marina_filipenska.jpg`).
2. `pip install Pillow numpy opencv-python` a spusťte `python tools/pixelate.py`: skript odstraní pozadí fotky (GrabCut), pixelizuje hlavu a dokreslí k ní pixel-artové tělo (jako `assets/trainers/*.png`, 48×76, průhledné pozadí).
   Barvu saka a střih (sako vs. laboratorní plášť) lze změnit v mapě `PHOTOS` na začátku skriptu.

## Přidání/úprava otázek

Otázky jsou v `js/questions/<ucitel>.js`, formát:

```js
window.MMQ = window.MMQ || {}
Object.assign(window.MMQ, {
  jmenoBytosti: [
    { q: "text otázky", options: ["a", "b", "c", "d"], correct: 0, why: "krátké vysvětlení" },
    // volitelně graf k otázce (viz js/questions/plots.js):
    { q: "Co ukazuje graf?", img: "assets/plots/korelacka_corr.png", imgAlt: "popis grafu", options: ["…"], correct: 0, why: "…" },
  ],
})
```

Po změně spusťte hru s `?debug=1`: ověří schéma, počty, cestu k obrázkům, pokrytí okruhů/typů a rozdělení správných indexů. Dále `node tools/audit_lengths.js --strict` hlídá, že správná odpověď není systematicky nejdelší (per soubor: correct-longest ≤ 30 %, maxRatio ≤ 1,35, avgRatio ≤ 1,08).

## Struktura

```
index.html            obrazovky: titulka → intro → mapa → bitva → konec / multidex
js/data.js            bytosti, trenéři, evoluce, pravidla bitev, místa na mapě Brna (+ studijní rady)
js/app.js             engine, ukládání postupu, opakování slabých míst v boji, posuv mapy, debug
js/questions/*.js     banka otázek (per vyučující) + plots.js (otázky s grafy) + exam.js (okruhy 1-11, typy úloh)
tools/*.py            generátory assetů:
  pixelate.py         trenéři: výřez hlavy z fotky (GrabCut) + dokreslené pixel-art tělo
  make_map.py         pixel-art mapa Brna + 13 ikon zastávek
  make_icons.py       16×16 UI ikony
  make_plots.py       grafy k vizuálním otázkám (potřebuje matplotlib)
  make_audio.py       hudba a jingl (potřebuje numpy)
  import_monsters.py  import CC0 monster z balíčku (stažený zip jako argument)
assets/               spritey, trenéři, mapa, ikony, grafy, font Pixelify Sans, audio
materials/            zdrojové PDF/cvika/fotky (nepatří do deploye)
```

## Licence

Kód a generované assety CC0. Monstra z CC0 balíčku „50+ Monsters Pack 2D“ od isaiah658 (OpenGameArt). Font Pixelify Sans pod SIL OFL 1.1. Fotky vyučujících: pixelizované portréty z `materials/images/`, před veřejným sdílením je potřeba jejich souhlas. Viz `assets/credits.md`.

## Co je nového (v9)

- **Boss gate**: Petrov (Filipenská) se odemkne až po 3 odznacích **a** sesbírání všech 9 pohlednic z Brna; důvod zamčení se zobrazí v panelu gymu.
- **Spaced repetition**: vyčištěná otázka se po 5 dalších soubojích znovu připomene (váha ×2,5), správná odpověď časovač resetuje, chyba ji vrací mezi slabá místa.
- **Multidex rozšířen**: tlačítko „Slabá místa (N)“ otevře jeden průchod všemi slabými otázkami napříč tvory (se správnou odpovědí a vysvětlením) a tlačítko „Statistiky“ zobrazí úspěšnost po okruzích 1–11, trenérech a typech úloh (pruhy správně / chybně / zbývá).
- **Export / Import postupu**: ve Statistikách kódem (base64 JSON) pro přenos mezi zařízeními.
- **Přístupnost**: `aria-live` hlášení otázek, správných/špatných odpovědí a výsledku; `:focus-visible` obrysy; `prefers-reduced-motion` vypne animace.
- **Battle flavour**: vstupní hláška každého tvora (`cry`), štítek „Rychlá odpověď +X“ při rychlé správné odpovědi, počet zbývajících tvorů `N/M` u týmových teček, hlášky trenérů po výhře/prohře na konci souboje.
- **PWA**: `manifest.webmanifest`, `sw.js` (network-first + offline cache), ikony `app-192/512.png` — hru lze nainstalovat a hrát offline.
- **Otázky**: 237 celkem; 15 vizuálních otázek (přibyly kumulativní rozptyl, heatmapa zátěží, korelační heatmapa, srovnání perplexity a `n_neighbors`) a 5 vícekrokových výpočtů/tabulek (k-means krok, z-skóre dvojice, vzdálenostní tabulka, σ→λ, Hotelling F). `node tools/audit_questions.js` hlídá schéma, přesné i přibližné duplicity kořenů otázek (Jaccard ≥ 0,6) a pokrytí okruhů/typů; `node tools/audit_lengths.js --strict` délkovou zaujatost.

## Co je nového (v10)

- **Desktop využívá šířku obrazovky**: na ≥900 px je aplikace široká 1020 px (na ≥1280 px 1160 px), bitva má bojiště vlevo a otázkovou kartu vpravo, mapa má mapu vlevo a detail zastávky vpravo, Multidex je 4sloupcový a Statistiky dvousloupcové.
- **Bojiště nezaniká u grafů/tabulek na PC**: slim HP pruh (skryté bojiště) se používá **jen na telefonech/tabletech <900 px**; na desktopu zůstává celé bojiště i u vizuálních otázek a graf/tabulka se zvětší ve vedlejší kartě. Při dlouhém zadání se na desktopu zmenší typ (třída `.tight`), ne bojiště.
- **PC typografie**: větší písmo (otázka 25 px, odpovědi 21 px, tabulky 20 px, Multidex/Statistiky 16–24 px) a ještě jeden stupeň na monitorech ≥1280 px.
- **Audit přístupnosti (axe-core 4.10, WCAG 2.0/2.1/2.2 A+AA)**: 0 porušení na 13 stavech aplikace při 1280×720 i 390×844. Opraveno: povolené zoomování (viewport bez `user-scalable=no`), kontrast textu (tmavší `--ink-soft`, `--coral-dark`, chipy a tlačítka), `role="img"` u odznaků v liště, fokusovatelné scrollovací oblasti (`tabindex="0"` + viditelný focus), labely mapových pinů s dostatečným kontrastem (ink/paper, vybraný pin gold/ink).
- **Ověřeno**: žádné překryvy/scroll na 1280×720, 1920×1080, 900×700, 390×844, 360×640; všech 237 otázek se vejde do bitvy v pixelovém i čitelném fontu; na telefonu se graf/tabulka stále zobrazí přes celou kartu se slim HP pruhem.

## Co je nového (v11)

- **Delší a těžší souboje**: HP tvorů 150 (1. trenér), 165 (2.), 180 (3.), 185 (boss) a 190 (Multivaran); poškození 13 + ceil(čas×10) + 5 za combo. Rychlá správná odpověď = 6 zásahů na tvora, běžné tempo 7, pomalé 9; boss 7–9. Trenéři také více trestají chyby (síla 14/17/20/26).
- **Žádné opakování otázek v jednom souboji**: odstraněna „revenge“ otázka; opening hand má 6 otázek na tvora a slabá místa se vrací až v dalších soubojích. Minimální poškození zaručuje, že se banka během souboje nevyčerpá, takže se otázka nezopakuje.
- **Multidex je viditelně na mapě**: tlačítko s ikonou, nápisem „Multidex“ a podtitulkem „otázky ze soubojů“; viditelný nadpis „Trenérská mapa Brna“ odstraněn (zůstává skrytý pro čtečky).
- **Delší hudba (35,8 s title i battle, 9 s victory)** s vrstvami (lead, druhý hlas, basa, arpeggio, bicí) a vývojem v částech; **stejná skladba běží dál při přechodu mezi mapou, Multidexem, Statistikami a dalšími menu** — nespouští se znovu od začátku.
- **Testovací režimy lze kombinovat**: `?debug=1` (diagnostika otázek) a `?unlocked=1` (vše odemčené: 4 odznaky, champion, max evoluce, všechny pohlednice, všichni tvorové viděni, všech 237 otázek v Multidexu, vyčištěná slabá místa) — fungují současně: `index.html?debug=1&unlocked=1`.

## Co je nového (v12)

- **Nová sada soupeřů podle slovních hříček**: Korelačka = korál, Z-skorec = špaček, Mantova = manta, PéCépÁv = páv, Kmejval = shluk očí, UMAPuma = puma, Boxcox = box-golem, NaNdu = duch chybějících dat, Shlukosaur = dinosaurus, Eigenbýk = býk, Faktorožec = paroháč, t-SNEžka = sněžka, Multivaran = varan. Startér Datmínek a jeho čtyři evoluce zůstávají beze změny.
- **Hudba se pozastaví, když je prohlížeč na pozadí** (a po návratu se zase rozezní ze stejného místa).
- **KPI čísla na konci souboje a na šampion screenu používají pixelový font** Jersey 15 (dřív byla kvůli čitelnosti nahrazena bezpatkovým).
