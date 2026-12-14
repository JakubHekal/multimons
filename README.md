# Multimons

Učení Vícerozměrné analýzy dat (MPC-VMM) formou Pokémon-style bitev. Student bojuje s týmy bytostí čtyř vyučujících, odpovídá na české MCQ otázky z přednášek a cvičení. Rychlejší odpověď = větší poškození.

**Opakování chyb je součástí hry, ne samostatný mód:** každá špatná odpověď zapíše otázku do „slabých míst“ (uloženo v prohlížeči). Slabé otázky se vracejí častěji (váha ×3), v každém souboji jsou až 2 slabé otázky garantované v úvodní čtveřici a chybná otázka se v témže souboji ještě jednou zopakuje. V bitvě jsou označené štítkem „Slabé místo“; dvě správné odpovědi za sebou otázku vyčistí (po první se ukáže „Ještě 1 správně“, po druhé „Slabé místo vyčištěno!“). Na konci souboje je seznam chyb s vysvětlením a tlačítko „Odveta na chyby“ pro okamžitý rematch. Pořadí otázek i pořadí odpovědí se míchá; naposledy viděné otázky dostávají nižší váhu, takže se často neopakují.

- 100 % statické (žádný build, žádný backend), PC + mobil; každá obrazovka se vejde do jednoho viewportu bez scrollování (na nízkých mobilech se mapa dá posunout tažením, stránka se nescrolluje)
- celé UI je pixel-art (font Pixelify Sans, kreslené ikony, vlastní mapa Brna) — žádné emoji
- startér Datmínek se vyvíjí po vítězstvích (4 stádia)
- **mapa Brna**: 4 gymy (trenéři) + 9 zastávek s odměnou. Prozkoumání zastávky dá trvalou výhodu do bitev: Orloj +3 s k časovači, Lužánky +10 max HP, Radnice „Drakova nápověda“ (1× za boj vyřadí 2 špatné možnosti), Jošt (první správná = kritická), Divadlo (kritická už po 2 správných), Zelný trh (+8 k léčení po KO), Nádraží (+2 k bonusu za rychlost), Anthropos (+3 základní poškození), Přehrada (první chyba v boji za poloviční poškození)
- boss (Petrov) se otevře až po 3 odznacích
- **pokrytí ústní zkoušky**: 227 otázek pokrývá všech 11 okruhů (typy dat → předzpracování → vztahy a testy → shlukování → PCA/Kernel PCA → maticové rozklady → faktorová analýza → t-SNE → UMAP) a 9 typů zadání: Teorie, Výpočet, Tabulka, Scénář, Interpretace, Postup, Najdi chybu, Porovnání a Graf. Typ úlohy i okruh jsou vidět u každé otázky v bitvě; `?debug=1` ověřuje, že každý okruh má ≥ 6 a každý typ ≥ 5 otázek
- otázky mohou mít přiložený graf (`img: "assets/plots/..."`) — 13 vizuálních otázek, jedna na každého tvora; `js/questions/exam.js` obsahuje okruhovou banku s explicitními značkami `okruh` a `type`
- hudba + zvuky generované skriptem, jediné tlačítko mute (stav vypnutého zvuku se ukládá a drží i po reloadu)
- horní lišta ukazuje postup: „Odznaky N/4“ + 4 políčka odznaků (získaný = barva trenéra + ikona, neporažený = šedé)
- postup a statistiky v `localStorage`; `?debug=1` načte diagnostiku otázek
- assety: monstra z CC0 balíčku „50+ Monsters Pack 2D“ (isaiah658), zbytek generovaný skripty v `tools/`, font Pixelify Sans (OFL) — viz `assets/credits.md`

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

> Složku `materials/` (PDF přednášek, cvičení, fotky) do repa nahrávat nemusíte — je velká a obsahuje cizí materiály.

## Výměna fotek vyučujících

1. Nahraďte `materials/images/*.jpg` (stejná jména souborů: `borys_aleksandrenko.jpg`, `radovan_smisek.jpg`, `filip_plesinger.jpg`, `marina_filipenska.jpg`).
2. `pip install Pillow numpy opencv-python` a spusťte `python tools/pixelate.py` — skript odstraní pozadí fotky (GrabCut), pixelizuje hlavu a dokreslí k ní pixel-artové tělo (jako `assets/trainers/*.png`, 48×76, průhledné pozadí).
   Barvu saka a střih (sako vs. laboratorní plášť) lze změnit v mapě `PHOTOS` na začátku skriptu.

## Přidání/úprava otázek

Otázky jsou v `js/questions/<ucitel>.js`, formát:

```js
window.MMQ = window.MMQ || {};
Object.assign(window.MMQ, {
  jmenoBytosti: [
    { q: "text otázky", options: ["a", "b", "c", "d"], correct: 0, why: "krátké vysvětlení" },
    // volitelně graf k otázce (viz js/questions/plots.js):
    { q: "Co ukazuje graf?", img: "assets/plots/korelacka_corr.png", imgAlt: "popis grafu", options: ["…"], correct: 0, why: "…" },
  ],
});
```

Po změně spusťte hru s `?debug=1` — ověří schéma, počty, cestu k obrázkům a rozdělení správných indexů.

## Struktura

```
index.html            obrazovky: titulka → intro → mapa → bitva → konec / trénink / multidex
js/data.js            bytosti, trenéři, evoluce, pravidla bitev, místa na mapě Brna (+ výhody)
js/app.js             engine, ukládání postupu, trénink slabých míst, posuv mapy, debug
js/questions/*.js     banka otázek (per vyučující) + plots.js (otázky s grafy) + exam.js (okruhy 1–11, typy úloh)
tools/*.py            generátory assetů:
  pixelate.py         trenéři — výřez hlavy z fotky (GrabCut) + dokreslené pixel-art tělo
  make_map.py         pixel-art mapa Brna + 13 ikon zastávek
  make_icons.py       16×16 UI ikony
  make_plots.py       grafy k vizuálním otázkám (potřebuje matplotlib)
  make_audio.py       hudba a jingl (potřebuje numpy)
  import_monsters.py  import CC0 monster z balíčku (stažený zip jako argument)
assets/               spritey, trenéři, mapa, ikony, grafy, font Pixelify Sans, audio
materials/            zdrojové PDF/cvika/fotky (nepatří do deploye)
```

## Licence

Kód a generované assety CC0; monstra z CC0 balíčku „50+ Monsters Pack 2D“ od isaiah658 (OpenGameArt); font Pixelify Sans pod SIL OFL 1.1. Fotky vyučujících: pixelizované portréty z `materials/images/` — před veřejným sdílením je potřeba jejich souhlas. Viz `assets/credits.md`.
