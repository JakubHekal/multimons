// Otázky: tým Ing. Plešingera (teorie předzpracování a shlukování). UTF-8, čeština.
window.MMQ = window.MMQ || {}
Object.assign(window.MMQ, {
  transformon: [
    { q: "Čím se liší standardizace dat od normalizace dat?",
      options: [
        "Standardizace odčítá průměr a dělí směrodatnou odchylkou, normalizace mění rozsah na 0-1.",
        "Standardizace mění rozsah dat na 0-1, normalizace odčítá průměr a dělí směrodatnou odchylkou.",
        "Standardizace i normalizace jsou tentýž postup a liší se pouze použitou knihovnou nebo pořadím kroků.",
        "Normalizace odstraňuje odlehlé hodnoty a standardizace je naopak zvýrazní a zvětší jejich vliv."
      ],
      correct: 0,
      why: "Standardizace odčítá průměr a dělí směrodatnou odchylkou, normalizace lineárně roztáhne data do intervalu 0-1." },
    { q: "Který vzorec odpovídá standardizaci hodnoty xi?",
      options: [
        "xi,norm = (xi − min(x)) / (max(x) − min(x))",
        "xi,std = (xi − μx) / σx",
        "xi,std = (xi − μx) · σx",
        "xi,std = xi / σx"
      ],
      correct: 1,
      why: "Standardizace odčítá aritmetický průměr μx a dělí směrodatnou odchylkou σx." },
    { q: "Čím se liší one-hot-encoding od prostého převodu kategorického příznaku na jediné číslo?",
      options: [
        "One-hot-encoding nahradí každou kategorii průměrem sousedních číselných sloupců v celé tabulce.",
        "One-hot-encoding všechna číselná i kategorická data automaticky standardizuje na rozsah 0-1.",
        "One-hot-encoding vytvoří pro každou kategorii vlastní binární sloupec bez zcestné číselné řady.",
        "One-hot-encoding odstraní všechny řádky, v nichž daná kategorie chybí, a sloupec nahradí nulami."
      ],
      correct: 2,
      why: "Prosté číslování kategorií zavádí zcestnou číselnou řadu, kterou one-hot-encoding vytvořením binárních sloupců vylučuje." },
    { q: "Co je výhodou LabelEncoderu oproti ručnímu převodu kategorií na čísla?",
      options: [
        "Automaticky standardizuje převedené hodnoty na rozsah 0-1.",
        "Zruší potřebu ošetřovat chybějící hodnoty v datech.",
        "Vytvoří pro každou kategorii samostatný binární sloupec.",
        "Umožní zpětnou transformaci číselných kódů na kategorie."
      ],
      correct: 3,
      why: "LabelEncoder si pamatuje přiřazení kategorií, takže umožní i zpětnou transformaci kódů." },
    { q: "Která skupina metod strojového učení standardizaci dat nepotřebuje?",
      options: [
        "Metody založené na rozhodovacích stromech.",
        "Neuronové sítě a hluboké neuronové modely.",
        "Metoda podpůrných vektorů (SVM) s RBF jádrem.",
        "Lineární a logistická regrese s regularizací."
      ],
      correct: 0,
      why: "Metody založené na rozhodovacích stromech standardizaci nepotřebují, na rozdíl od neuronových sítí, SVM nebo lineární regrese." },
    { q: "Kde spočívá úskalí normalizace dat?",
      options: [
        "Normalizace nemůže pracovat s chybějícími hodnotami.",
        "Normalizace může být nepříznivě ovlivněna odlehlými hodnotami.",
        "Normalizace je použitelná jen na kategorické příznaky.",
        "Normalizace vždy zlepší přesnost všech metod strojového učení."
      ],
      correct: 1,
      why: "Extrémy posouvají minimum i maximum, takže normalizovaný rozsah všech ostatních hodnot se zúží." },
    { q: "Který z uvedených důvodů patří mezi důvody pro standardizaci dat?",
      options: [
        "Odstraní multikolinearitu mezi vstupními příznaky a zmenší počet sloupců v matici dat.",
        "Nahradí chybějící hodnoty v datasetu typickou hodnotou daného číselného sloupce.",
        "U lineární regrese jsou koeficienty srovnatelné a optimalizace rychleji konverguje.",
        "Zvýší počet příznaků v datasetu a tím i kapacitu modelu pro složité vztahy."
      ],
      correct: 2,
      why: "Po standardizaci jsou koeficienty lineární regrese srovnatelné a optimalizace rychleji konverguje." },
    { q: "Co ukázal experiment, v němž byl jeden vstupní příznak transformován vztahem x0×1000+500?",
      options: [
        "Rozhodovací stromy se ze všech testovaných metod zhoršily úplně nejvíce.",
        "Metoda podpůrných vektorů s RBF jádrem dosáhla výrazně lepšího skóre F1.",
        "Všechny testované metody zůstaly bez měřitelné změny skóre F1.",
        "Lineární regrese přestala konvergovat a její F1 výrazně kleslo."
      ],
      correct: 3,
      why: "V nevhodném rozsahu vstupu lineární regrese nekonvergovala a její F1 kleslo přibližně na 0,245." },
    { q: "Soubor dat má minimum −10, maximum 0, aritmetický průměr −5 a směrodatnou odchylku 3,2. Jakých hodnot nabude prvek x = −5 po standardizaci a po normalizaci do rozsahu 0-1?",
      options: [
        "Po standardizaci 0, po normalizaci 0,5.",
        "Po standardizaci 0,5, po normalizaci 0.",
        "Po standardizaci −1,6, po normalizaci 0,5.",
        "Po standardizaci 0, po normalizaci −0,5."
      ],
      correct: 0,
      why: "Standardizace dává (−5−(−5))/3,2 = 0 a normalizace (−5−(−10))/(0−(−10)) = 0,5." },
    { q: "Co říká pravidlo tří sigma (68-95-99,7) u normálně rozložených dat?",
      options: [
        "99,7 % hodnot leží v intervalu ±1σ kolem průměru, zbytek jsou odlehlé hodnoty.",
        "Přibližně 68 % v ±1σ, 95 % v ±2σ a 99,7 % v ±3σ kolem průměru.",
        "Pravidlo určuje optimální počet shluků v datech podle rozptylu hodnot.",
        "Hodnoty mimo ±3σ tvoří přibližně polovinu všech naměřených dat."
      ],
      correct: 1,
      why: "U normálního rozdělení připadá přibližně 68 % hodnot na ±1σ, 95 % na ±2σ a 99,7 % na ±3σ." }
    // celkem přesně 10 položek
  ],
  nulohlav: [
    { q: "Jaké jsou základní přístupy k ošetření chybějících hodnot v datasetu?",
      options: [
        "Vždy odstranit celý dataset a data znovu nasbírat od začátku.",
        "Ponechat je, většina metod strojového učení je automaticky ignoruje.",
        "Odstranit řádky či sloupce, nebo chybějící hodnoty vhodně nahradit.",
        "Převést všechny chybějící hodnoty na novou kategorii nazvanou neznámý."
      ],
      correct: 2,
      why: "Přednáška uvádí dva základní přístupy: hromadné odstranění záznamů nebo nahrazení chybějících hodnot." },
    { q: "Jak hodnotit hromadné nahrazení všech chybějících hodnot jedinou konstantou?",
      options: [
        "Je jednoduché, ale nepříliš praktické.",
        "Je nejpřesnější dostupnou metodou nahrazení.",
        "Je jedinou správnou cestou u zdravotnických dat.",
        "Vyžaduje jak trénovací, tak testovací data."
      ],
      correct: 0,
      why: "Jednotná náhrada všech sloupců stejnou hodnotou je sice nejjednodušší, ale nepříliš praktická." },
    { q: "Proč nemusí být vhodné hromadně odstranit všechny řádky s chybějícími záznamy?",
      options: [
        "Odstraněním řádků se vždy zvyšuje míra multikolinearity mezi příznaky.",
        "Chybějící záznamy nelze v knihovně pandas odstranit ani filtrovat.",
        "Odstranění řádků vždy způsobí přecenění modelu na trénovacích datech.",
        "Ne vždy si lze dovolit ztratit data. U 50 příznaků by zbylo jen málo."
      ],
      correct: 3,
      why: "Například v úloze predikce sepse s cca 50 příznaky by po odstranění neúplných záznamů zbývalo jen málo dat." },
    { q: "Čím se liší odstranění řádků s chybějícími hodnotami od jejich nahrazení?",
      options: [
        "Odstranění zachovává počet záznamů, nahrazení počet záznamů snižuje.",
        "Odstranění snižuje počet záznamů, nahrazení počet záznamů zachovává.",
        "Odstranění i nahrazení jsou v knihovně pandas zcela totožné postupy.",
        "Nahrazení je možné jen u kategorických příznaků, nikoli u číselných."
      ],
      correct: 1,
      why: "Odstranění přichází o data, zatímco nahrazení počet záznamů zachovává." },
    { q: "Jak StandardScaler zachází při výpočtu parametrů a transformaci s hodnotami NaN?",
      options: [
        "Při fit je ignoruje, při transformaci zachová.",
        "Při výpočtu parametrů i při transformaci je nahradí nulou.",
        "Řádek s hodnotou NaN vždy odstraní.",
        "Sloupec s hodnotou NaN vždy odstraní."
      ],
      correct: 0,
      why: "StandardScaler při výpočtu průměru a rozptylu hodnoty NaN ignoruje a při transformaci je ponechá beze změny. Nahradit je musí samostatná imputace." },
    { q: "Která z uvedených vlastností NENÍ výhodou StandardScaleru?",
      options: [
        "Ošetří všechny sloupce při jednom volání.",
        "Objekt si pamatuje průměr a směrodatnou odchylku pro opakované použití.",
        "Sám rozhodne, zda je pro daný sloupec lepší normalizace.",
        "Lze jej automatizovaně používat v pipelines."
      ],
      correct: 2,
      why: "Volbu mezi standardizací a normalizací musí udělat analytik, StandardScaler ji neprovádí automaticky." },
    { q: "Čím se liší Pearsonův korelační koeficient od Spearmanova z hlediska odlehlých hodnot?",
      options: [
        "Spearman je na odlehlé hodnoty výrazně citlivý, Pearson je díky pořadí méně citlivý.",
        "Pearson počítá přímo s hodnotami a je citlivý na odlehlé hodnoty, Spearman s pořadím.",
        "Oba koeficienty jsou na odlehlé hodnoty stejně citlivé a jejich hodnota se nemění.",
        "Odlehlé hodnoty ovlivňují pouze Spearmanův koeficient, protože pracuje s pořadím hodnot."
      ],
      correct: 1,
      why: "Pearson počítá přímo s hodnotami a je na odlehlé hodnoty citlivý, Spearman využívá jen pořadí a je méně citlivý." },
    { q: "Jak lze chybějící hodnoty nahradit správněji než jedinou konstantou pro celý dataset?",
      options: [
        "Hodnotou typickou pro daný sloupec, například jeho průměrem.",
        "Průměrem všech číselných sloupců datasetu vypočteným přes celou tabulku.",
        "Maximem celého datasetu bez ohledu na rozložení jednotlivých sloupců.",
        "Náhodnou hodnotou bez ohledu na rozložení a typ daného sloupce."
      ],
      correct: 0,
      why: "Náhrada typickou hodnotou daného sloupce respektuje jeho rozložení, na rozdíl od jediné konstanty pro celý dataset." },
    { q: "Která metoda dokáže identifikovat odlehlé případy jako šum?",
      options: [
        "K-means.",
        "K-medoids.",
        "DBSCAN.",
        "Wardova metoda."
      ],
      correct: 2,
      why: "DBSCAN dokáže identifikovat odlehlé případy jako šum, na rozdíl od K-means." },
    { q: "Co může znamenat, když euklidovská vzdálenost dvou různých vzorků je 0?",
      options: [
        "Jeden ze vzorků je odlehlá hodnota, a měl by být z datasetu odstraněn.",
        "Data nebyla před výpočtem vzdálenosti standardizována na rozsah 0-1.",
        "Shlukování selhalo, a proto je nutné zvýšit počet klastrů na vyšší K.",
        "Oba vzorky mají ve všech rozměrech shodné hodnoty, jsou duplicitní."
      ],
      correct: 3,
      why: "Nulová euklidovská vzdálenost znamená, že se vzorky shodují ve všech příznacích." }
    // celkem přesně 10 položek
  ],
  shlukosaur: [
    { q: "Co vyjadřuje euklidovská vzdálenost (L2)?",
      options: [
        "Součet absolutních rozdílů souřadnic měřený po ortogonálách.",
        "Délku přímky mezi dvěma body.",
        "Úhlovou odchylku bodů v prostoru.",
        "Počet dimenzí, v nichž se dva body liší."
      ],
      correct: 1,
      why: "Euklidovská vzdálenost je geometrická délka spojnice dvou bodů v prostoru." },
    { q: "Čím se liší manhattanská vzdálenost od euklidovské?",
      options: [
        "Manhattanská je délkou přímky mezi body, euklidovská se měří po ortogonálách mřížky.",
        "Manhattanská se používá jen ve dvou dimenzích, euklidovská v libovolném počtu dimenzí.",
        "Manhattanská vyžaduje standardizaci dat, euklidovská funguje bez standardizace.",
        "Manhattanská měří vzdálenost po ortogonálách (L1), euklidovská je přímka (L2)."
      ],
      correct: 3,
      why: "Manhattanská vzdálenost sčítá rozdíly souřadnic po osách (L1), euklidovská měří přímkou (L2)." },
    { q: "Kde nachází kosinová vzdálenost typické uplatnění?",
      options: [
        "Při konstrukci dendrogramu v hierarchickém shlukování a jeho řezu.",
        "V K-means, kde je kosinová vzdálenost implicitní metrikou shluku.",
        "V analýze textu, protože hodnotí jen úhlovou odchylku bodů.",
        "Při zjišťování multikolinearity mezi číselnými znaky v datech."
      ],
      correct: 2,
      why: "Kosinová vzdálenost hodnotí jen úhlovou odchylku, což se hodí například v analýze textu." },
    { q: "Čím se liší hierarchické metody shlukování od nehierarchických?",
      options: [
        "Hierarchické slučují nejbližší klastry do dendrogramu, nehierarchické jako K-means přiřazují body k těžištím.",
        "Hierarchické vyžadují předem znalost skutečných tříd, nehierarchické naopak pracují bez nich.",
        "Hierarchické lze použít jen na kategorická data, nehierarchické zase jen na číselná.",
        "Nehierarchické metody nemohou pracovat se standardizovanými daty a neumí stavět dendrogram."
      ],
      correct: 0,
      why: "Aglomerativní shlukování slučuje postupně dva nejbližší klastry a dává dendrogram, K-means pracuje s pevným počtem těžišť." },
    { q: "Čím se vyznačuje Wardova metoda shlukování?",
      options: [
        "Slučuje vždy dva nejvzdálenější klastry.",
        "Minimalizuje rozptyl uvnitř klastrů.",
        "Posuzuje pouze vzdálenosti nejbližších bodů klastrů.",
        "Vytváří shluky se shodným počtem prvků."
      ],
      correct: 1,
      why: "Wardova metoda při slučování klastrů minimalizuje rozptyl uvnitř klastrů." },
    { q: "Který z uvedených kroků NEODPOVÍDÁ algoritmu K-means?",
      options: [
        "Každý bod se přiřadí do shluku s nejbližším těžištěm.",
        "Těžiště shluků se přepočítají podle přiřazených bodů.",
        "Dva nejbližší klastry se sloučí do nového klastru.",
        "Pokud se poloha některého těžiště změní více než tolerance, algoritmus se opakuje."
      ],
      correct: 2,
      why: "Slučování nejbližších klastrů je princip aglomerativního shlukování, nikoli K-means." },
    { q: "Jak se pomocí elbow metody (metody lokte) určuje počet klastrů K?",
      options: [
        "Sleduje se WSS pro různá K a správné K se odhadne v lokti křivky.",
        "Volí se K s nejvyšší hodnotou WSS přes všechny možné hodnoty K.",
        "Volí se K, při němž WSS poprvé klesne přesně na nulovou hodnotu.",
        "Počet klastrů určí maximální kosinová vzdálenost dvou bodů datasetu."
      ],
      correct: 0,
      why: "Správný počet klastrů se odhadne v ohybu (lokti) křivky celkové vnitroshlukové vzdálenosti WSS." },
    { q: "Co platí o metodě DBSCAN?",
      options: [
        "Počet klastrů K je jejím povinným vstupem zadaným před spuštěním.",
        "Zvládá pouze konvexní tvary shluků a neumí rozpoznat šum v datech.",
        "Je zhruba desetkrát rychlejší než K-means a vždy najde stejné shluky.",
        "Nepotřebuje znát počet klastrů, jen ε a minimální počet bodů."
      ],
      correct: 3,
      why: "DBSCAN nevyžaduje počet klastrů předem, ale potřebuje ε a minimální počet bodů, a zvládne i konkávní tvary." },
    { q: "Co měří silhouette koeficient?",
      options: [
        "Shodu výsledného rozdělení s předem známými třídami.",
        "Vzdálenosti uvnitř klastru a k nejbližšímu dalšímu klastru.",
        "Hranice mezi klastry, přičemž nižší hodnota je lepší.",
        "Celkovou variabilitu datasetu bez ohledu na členění do klastrů."
      ],
      correct: 1,
      why: "Průměrné skóre silhouette posuzuje vzdálenosti uvnitř klastru a vzdálenosti k nejbližšímu dalšímu klastru." },
    { q: "Co platí pro Adjusted Rand Index (ARI)?",
      options: [
        "Ideální skóre je 1, náhodné rozdělení má průměrně hodnotu 0 a na označení skupin nezáleží.",
        "Hodnota 0 znamená ideální shodu rozdělení a hodnota 1 naopak úplný nesoulad tříd.",
        "Hodnoty ARI vždy leží v rozsahu 0 až 100 podobně jako procenta úspěšnosti modelu.",
        "ARI lze počítat pouze bez znalosti skutečných tříd, jinak není vůbec definován."
      ],
      correct: 0,
      why: "ARI se používá při znalosti skutečných tříd, ideální skóre je 1 a náhodné rozdělení dává průměrně hodnotu 0. Záporné hodnoty znamenají horší shodu než náhoda." }
    // celkem přesně 10 položek
  ],
})
