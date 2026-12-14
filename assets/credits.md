# Credits / Licence zdrojů

Všechny herní assety jsou buď **vygenerované skripty v `tools/`** (CC0), **CC0 third-party balíček** (monstra), nebo odvozené z fotografií poskytnutých pro projekt. Žádný asset nepochází od Nintendo / Game Freak / The Pokémon Company — žádné oficiální spritey, mapa ani jména Pokémonů nejsou použita. Herní styl (soubojový layout, overworld mapa) je vlastní kresba v pixel-artovém žánru.

| Asset | Zdroj | Licence |
|---|---|---|
| `sprites/*.png` (13 bytostí, Datmínek 1–4, `back_datminek1-4`, `unknown`) | **50+ Monsters Pack 2D** od *isaiah658* — https://opengameart.org/content/50-monsters-pack-2d (front + back sprite 64×64; monstra #26 a #47 podle návrhů *j0j0n4th4n*, obojí CC0). Import a mapování ID na tvory: `tools/import_monsters.py`. `unknown.png` = silueta generovaná skriptem. | CC0 1.0 |
| `trainers/*.png` (4 trenéři, celé postavy 48×76) | hlava vyříznutá z fotky vyučujícího (odstranění pozadí GrabCut) a pixelizovaná, tělo dokreslené pixel-artem v `tools/pixelate.py`; fotky (`materials/images/*.jpg`) poskytnuté uživatelem pro studijní účely | fotky: před veřejným nasazením potvrďte souhlas vyučujících |
| `map/brno_map.png`, `map/*.png` (13 ikon zastávek) | generováno `tools/make_map.py` (Pillow, vlastní kresba, bez externích předloh) | CC0 |
| `icons/*.png` (16×16 UI ikony) | generováno `tools/make_icons.py` (Pillow) | CC0 |
| `plots/*.png` (10 grafů k otázkám) | generováno `tools/make_plots.py` (Matplotlib, syntetická data, žádná reálná data studentů) | CC0 |
| `fonts/jersey15-*.woff2` | font **Jersey 15** (Sarah Cadigan-Fried) přes Google Fonts — zvolen pro čitelnost a plnou českou diakritiku | SIL Open Font License 1.1 |
| `audio/*.wav` (title / battle / victory) | generováno `tools/make_audio.py` (syntéza, NumPy) | CC0 |
| UI, CSS, JavaScript, texty otázek | napsáno pro projekt; otázky odvozeny z přednášek a cvičení předmětu MPC-VMM (materiály poskytnuté uživatelem) | projektové |

## Poznámky

- Jména bytostí jsou vlastní české slovní hříčky (Koreláčka, Standardak, …) — nejde o jména chráněná třetí stranou.
- Před veřejným nasazením potvrďte u vyučujících souhlas s použitím jejich pixelizovaných portrétů.
- Výměna fotek: nahraďte `materials/images/*.jpg` (stejná jména souborů) a spusťte `python tools/pixelate.py`.
- Obnova assetů: `python tools/make_map.py`, `python tools/make_icons.py`, `python tools/make_plots.py`, `python tools/make_audio.py`, `python tools/import_monsters.py` (potřebuje stažený zip balíčku monster v temp složce, viz README).
