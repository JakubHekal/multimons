// Otázky: tým Ing. Smíška (počítačová cvičení). UTF-8, čeština.
window.MMQ = window.MMQ || {}
Object.assign(window.MMQ, {
  pcardo: [
    { q: "Z jaké matice se v PCA počítají vlastní čísla a vlastní vektory?",
      options: [
        "Přímo z matice původních, necentrovaných dat",
        "Z korelační nebo kovarianční matice příznaků",
        "Z matice euklidovských vzdáleností mezi objekty",
        "Z konfuzní matice klasifikačního modelu"
      ],
      correct: 1,
      why: "Vlastní čísla a vektory počítáme spektrálním rozkladem korelační nebo kovarianční matice, která zachycuje rozptyl a vzájemné vztahy příznaků." },
    { q: "Co určují vlastní vektory a co vlastní čísla kovarianční matice v kontextu PCA?",
      options: [
        "Vlastní vektory určují směry hlavních komponent, vlastní čísla jejich rozptyly",
        "Vlastní vektory určují rozptyly komponent a vlastní čísla směry nových os v PCA",
        "Vlastní vektory určují počet objektů a vlastní čísla počet příznaků",
        "Vlastní vektory určují třídy objektů a vlastní čísla jejich štítky"
      ],
      correct: 0,
      why: "Vlastní vektory kovarianční matice určují směry (osy) hlavních komponent a vlastní čísla rozptyly, tedy důležitost těchto směrů." },
    { q: "Jaké je správné pořadí kroků výpočtu PCA podle počítačového cvičení?",
      options: [
        "Spektrální rozklad → výpočet korelační matice → stanovení počtu komponent K → výpočet hlavních komponent",
        "Stanovení počtu komponent K → výpočet korelační matice → spektrální rozklad → výpočet hlavních komponent",
        "Výpočet korelační matice → spektrální rozklad → stanovení počtu komponent K → výpočet hlavních komponent",
        "Výpočet korelační matice → výpočet hlavních komponent → spektrální rozklad → stanovení počtu komponent K"
      ],
      correct: 2,
      why: "Nejdříve spočítáme korelační (kovarianční) matici, provedeme její spektrální rozklad, podle vlastních čísel stanovíme počet komponent K a nakonec projekcí spočítáme hlavní komponenty." },
    { q: "PCA se počítá přes korelační matici devíti standardizovaných příznaků. Čemu se rovná součet všech devíti vlastních čísel?",
      options: [
        "1",
        "9",
        "25",
        "44,13"
      ],
      correct: 1,
      why: "Po standardizaci má každý příznak rozptyl 1, takže celkový rozptyl a tedy i součet vlastních čísel se rovná počtu příznaků, tedy 9." },
    { q: "Vlastní čísla korelační matice jsou postupně 3,97 | 1,64 | 1,14 | 0,96 | 0,47 a dále menší. Kolik hlavních komponent ponecháme podle Kaiserova kritéria?",
      options: [
        "2",
        "4",
        "5",
        "3"
      ],
      correct: 3,
      why: "Kaiserovo kritérium na korelační matici ponechává komponenty s vlastním číslem větším než 1, tedy zde první tři (3,97 | 1,64 | 1,14)." },
    { q: "Objekt má souřadnice x = [0,6 | 1,4] a první transformační vektor je v1 = [0,7071 | 0,7071]. Jaká je hodnota první hlavní komponenty tohoto objektu?",
      options: [
        "1,4",
        "0,6",
        "2,0",
        "-1,4"
      ],
      correct: 0,
      why: "Skóre první komponenty je skalární součin 0,6·0,7071 + 1,4·0,7071 = 2·0,7071 ≈ 1,4." },
    { q: "Při ověření ortonormality vlastních vektorů v PCA: jaký je vzájemný skalární součin dvou různých vlastních vektorů a jakou mají velikost?",
      options: [
        "Skalární součin 1 a velikost 0",
        "Skalární součin 0 a velikost 0",
        "Skalární součin 1 a velikost 1",
        "Skalární součin 0 a velikost 1"
      ],
      correct: 3,
      why: "Vlastní vektory jsou navzájem kolmé, takže jejich skalární součin je 0, a jsou normalizované, takže mají velikost 1." },
    { q: "Kdy v PCA pracujeme s korelační maticí místo kovarianční?",
      options: [
        "Vždy, protože bez korelační matice nelze PCA vůbec spočítat",
        "Jen když jsou všechny příznaky kategoriální a nemají číselné hodnoty",
        "Když je objektů méně než příznaků, matice je pak čtvercová",
        "Při nesrovnatelném měřítku nebo rozptylu příznaků po standardizaci dat"
      ],
      correct: 3,
      why: "Při nesrovnatelném měřítku nebo rozptylu příznaků pracujeme se standardizovanými daty. Kovarianční matice standardizovaných dat je korelační maticí původních dat." },
    { q: "Co rozkládáme v Kernel PCA místo kovarianční matice?",
      options: [
        "Původní necentrovanou matici dat X s původními příznaky",
        "Centrovanou kernelovou matici podobností objektů",
        "Korelační matici standardizovaných příznaků bez jádra",
        "Matici euklidovských vzdáleností pouze testovacích objektů"
      ],
      correct: 1,
      why: "V Kernel PCA se místo kovarianční matice rozkládá centrovaná kernelová matice, která zachycuje podobnosti mezi body v transformovaném prostoru." },
    { q: "Trénovací data byla v Kernel PCA zpracovaná metodou fit_transform. Jak v knihovně scikit-learn zpracujeme nové testovací body?",
      options: [
        "Stejně: fit_transform i na testovacích datech",
        "Vytvoříme nový vlastní rozklad pouze z testovacích dat",
        "Metodou transform, která použije již naučený model",
        "Nové body do naučeného prostoru vložit nelze"
      ],
      correct: 2,
      why: "Metoda transform použije naučený model (hlavní směry a parametry jádra), zatímco fit_transform by se znovu učil na nových datech." },
    // celkem přesně 10 položek
  ],
  kmeansk: [
    { q: "Jaké je správné pořadí kroků algoritmu k-means?",
      options: [
        "Inicializovat těžiště → přiřadit body k nejbližším těžištím → přepočítat těžiště → opakovat do ustálení",
        "Přiřadit body k nejbližším těžištím → zvolit počáteční těžiště → přepočítat těžiště → skončit po první iteraci",
        "Přepočítat těžiště → přiřadit body k nejbližším těžištím → zvolit počáteční těžiště → skončit po první iteraci",
        "Zvolit počáteční těžiště → přepočítat těžiště → přiřadit body k nejbližším těžištím → skončit po první iteraci"
      ],
      correct: 0,
      why: "K-means začíná volbou počátečních těžišť, přiřazuje body k nejbližšímu těžišti, přepočítává těžiště a iteruje, dokud se jejich poloha významně nemění." },
    { q: "Která metoda hierarchického shlukování spojuje shluky podle nejmenší vzdálenosti mezi dvojicí bodů a snadno tak vytváří řetězení (chaining effect)?",
      options: [
        "Complete linkage",
        "Average linkage",
        "Wardova metoda",
        "Single linkage"
      ],
      correct: 3,
      why: "Single linkage měří vzdálenost shluků podle nejbližší dvojice bodů, takže se i vzdálené skupiny spojí přes jedinou blízkou dvojici a vzniká řetězení." },
    { q: "Proč se před shlukováním spojitých příznaků doporučuje data standardizovat?",
      options: [
        "Standardizace automaticky odstraní odlehlé hodnoty i šum v datech",
        "Změna měřítka jednoho příznaku mění vzdálenosti a výsledek shlukování",
        "Standardizace sníží počet dimenzí dat na počet hlavních komponent",
        "Bez standardizace nelze pro žádná data sestavit dendrogram"
      ],
      correct: 1,
      why: "Vynásobení jediného příznaku číslem 100 změní geometrické vzdálenosti, ačkoli jde o stejná pozorování. Standardizace vrátí příznakům srovnatelné měřítko." },
    { q: "Co sleduje elbow metoda při volbě počtu shluků k-means?",
      options: [
        "Jak roste silhouette skóre s rostoucím počtem shluků k a kdy se zastaví",
        "Shodu nalezených shluků se skutečnými diagnózami pacientů v datech",
        "Jak klesá vnitroshlukový součet čtverců s rostoucím k, hledáme ohyb",
        "Vzdálenost dvou posledních spojení shluků v dendrogramu i její výšku"
      ],
      correct: 2,
      why: "Elbow metoda sleduje, jak rychle klesá inertia s rostoucím k, a optimální k hledáme v ohybu (loktu) křivky, která klesá i po přidání zbytečných centroidů." },
    { q: "Co porovnává silhouette skóre a v jakém rozsahu hodnot se pohybuje?",
      options: [
        "Shodu nalezených shluků se skutečnými štítky pacientů, rozsah 0 až 100",
        "Výšku dendrogramu vůči původním vzdálenostem bodů, rozsah -1 až 1",
        "Soudržnost vlastního shluku a oddělení od nejbližšího cizího, rozsah -1 až 1",
        "Podíl šumových bodů v datech a počet iterací, rozsah 0 až 1"
      ],
      correct: 2,
      why: "Silhouette skóre z intervalu -1 až 1 porovnává soudržnost bodu ve vlastním shluku s jeho oddělením od nejbližšího cizího shluku." },
    { q: "Proč k-means typicky špatně rozděluje dva jasně odlišné půlměsíce?",
      options: [
        "Protože k-means dělí data kolem centroidů a neumí sledovat nelineární tvary",
        "Protože půlměsíce obsahují příliš mnoho odlehlých hodnot a šumových bodů",
        "Protože k-means funguje spolehlivě pouze na kategoriálních datech bez měřítka",
        "Protože u půlměsíců nelze spočítat euklidovskou vzdálenost mezi jejich body"
      ],
      correct: 0,
      why: "K-means dělí data podle blízkosti centroidů, takže nelineárně tvarované skupiny, jako jsou půlměsíce, typicky přeřízne." },
    { q: "Co představuje jedno pozorování při kvantování barev obrázku shlukováním?",
      options: [
        "Celý obrázek jako jediný objekt s průměrnou barvou",
        "Jeden řádek pixelů reprezentující jednu barvu",
        "Jeden barevný kanál obrázku (R, G nebo B)",
        "Jeden pixel popsaný třemi příznaky R, G, B"
      ],
      correct: 3,
      why: "Obrázek se převede na matici, kde každý pixel je jedno pozorování se třemi hodnotami RGB. Souřadnice pixelu se do příznaků nezahrnují." },
    { q: "Dva body jsou v původním prostoru od sebe vzdáleny 1,2 jednotky a v dendrogramu se jejich větve poprvé spojí ve výšce 1,5. Jaká je jejich kophenetická vzdálenost?",
      options: [
        "1,2",
        "1,35",
        "2,7",
        "1,5"
      ],
      correct: 3,
      why: "Kophenetická vzdálenost dvojice bodů je výška, v níž se jejich větve v dendrogramu poprvé spojí do společného shluku, tedy zde 1,5." },
    { q: "Obrázek má 200 × 200 pixelů. Přibližně kolik párových vzdáleností vznikne, když bychom chtěli sestavit hierarchii ze všech pixelů?",
      options: [
        "Téměř 800 milionů",
        "Přibližně 40 000",
        "Přibližně 80 000",
        "Přibližně 6,4 milionu"
      ],
      correct: 0,
      why: "Pro N pixelů vzniká N(N−1)/2 párových vzdáleností, pro 40 000 pixelů tedy téměř 800 milionů, proto se hierarchie počítá jen z náhodného vzorku barev." },
    { q: "Co určují parametry eps a min_samples u DBSCAN?",
      options: [
        "eps je minimální počet sousedů v okolí bodu a min_samples poloměr tohoto okolí",
        "eps je poloměr okolí bodu a min_samples minimální počet bodů v okolí včetně bodu",
        "eps je požadovaný počet shluků v datech a min_samples maximální počet iterací",
        "eps je práh pro šumové body a min_samples maximální počet shluků v datech"
      ],
      correct: 1,
      why: "Parametr eps určuje poloměr okolí bodu a min_samples minimální počet pozorování v tomto okolí, přičemž se počítá i samotný středový bod." },
    // celkem přesně 10 položek
  ],
  umapetak: [
    { q: "Co je hlavním cílem metody UMAP?",
      options: [
        "Zachovat pouze globální vzdálenosti všech objektů jako lineární projekci",
        "Zachovat lokální sousedství a část globální struktury v nízké dimenzi",
        "Určit optimální počet shluků k a jejich počáteční centroidy",
        "Vypočítat vlastní čísla a vektory kovarianční matice příznaků"
      ],
      correct: 1,
      why: "UMAP aproximuje fuzzy topologický graf (manifold) a hledá nízkodimenzionální projekci, která zachová lokální sousedství i užitečnou část globální struktury." },
    { q: "Podobnostní rozdělení jednoho objektu je rovnoměrné přes 12 dalších objektů. Jaká je perplexita tohoto rozdělení?",
      options: [
        "4",
        "24",
        "12",
        "36"
      ],
      correct: 2,
      why: "Při rovnoměrném rozdělení přes k objektů je perplexita rovna k, tedy zde 12. Perplexita je odhad počtu vlivných sousedů." },
    { q: "V jakém rozsahu se obvykle doporučuje nastavovat perplexitu t-SNE?",
      options: [
        "1 až 3",
        "Alespoň 100",
        "Přibližně polovina počtu objektů",
        "5 až 50"
      ],
      correct: 3,
      why: "Doporučovaná perplexita je zhruba 5 až 50 a různé hodnoty mohou odhalovat strukturu dat v různých měřítkách." },
    { q: "Jaké je správné pořadí kroků výpočtu t-SNE?",
      options: [
        "Náhodná inicializace Y → nastavení hyperparametrů → výpočet podobností → jediná úprava Y gradientem ztráty",
        "Nastavení hyperparametrů → náhodná inicializace Y → výpočet podobností p a q → iterativní úprava Y gradientem",
        "Výpočet podobností p → nastavení hyperparametrů → náhodná inicializace Y → opakování bez výpočtu gradientu",
        "Nastavení hyperparametrů → výpočet podobností q → náhodná inicializace Y → konec po první iteraci bez gradientu"
      ],
      correct: 1,
      why: "t-SNE nastaví hyperparametry, náhodně inicializuje Y, spočítá podobnosti p v původním a q v novém prostoru a poté iterativně upravuje Y podle gradientu ztrátové funkce." },
    { q: "Jak interpretovat velikosti shluků a vzdálenosti mezi shluky ve výsledné mapě t-SNE?",
      options: [
        "Obě mají přímý význam: větší shluk je více početný a vzdálenější shluky jsou opravdu vzdálenější",
        "Nemají spolehlivý význam: t-SNE přednostně zachovává blízká sousedství, ne globální vzdálenosti",
        "Velikost shluku je relevantní, ale vzdálenost mezi shluky spolehlivý význam nemá",
        "Vzdálenost mezi shluky je relevantní, ale velikost shluku spolehlivý význam nemá"
      ],
      correct: 1,
      why: "t-SNE roztahuje hustší shluky a stlačuje rozsáhlejší, takže velikosti shluků i vzdálenosti mezi nimi ve výsledné mapě nemusí být relevantní." },
    { q: "Jaké rozdělení používá t-SNE pro měření podobností ve výsledné (nízko dimenzionální) mapě a jaký problém tím řeší?",
      options: [
        "Gaussovo rozdělení: problém pomalé konvergence gradientního sestupu",
        "Gaussovo rozdělení: problém přílišné citlivosti na odlehlé hodnoty",
        "Studentovo t rozdělení s 1 stupněm volnosti: řeší natlačení bodů (crowding)",
        "Rovnoměrné rozdělení: problém uvíznutí v lokálních minimech ve mapě"
      ],
      correct: 2,
      why: "t-SNE měří podobnost ve výsledné mapě Studentovým t rozdělením s jedním stupněm volnosti, které nabízí sousedům více místa a řeší tak problém natlačení bodů do mála dimenzí." },
    { q: "Váha hrany mezi dvěma objekty je z pohledu prvního objektu 0,8 a z pohledu druhého 0,5. Jakou váhu má hrana ve výsledném fuzzy grafu UMAP?",
      options: [
        "0,4",
        "0,9",
        "1,3",
        "0,65"
      ],
      correct: 1,
      why: "Fuzzy algebraický součet vah je w = 0,8 + 0,5 − 0,8·0,5 = 0,9." },
    { q: "Co se stane, když v UMAP zvýšíme počet nejbližších sousedů (n_neighbors, k)?",
      options: [
        "Lepší globální struktura, ale zanedbané lokální detaily",
        "Detailnější lokální struktura na úkor globální topologie dat",
        "Výsledná mapa bude vždy přesnější bez ohledu na data",
        "Mapa se automaticky zmenší na méně dimenzí než dříve"
      ],
      correct: 0,
      why: "Větší počet sousedů k propojí více sousedních objektů, takže se lépe zachová globální struktura, ale zanedbají se lokální detaily." },
    { q: "Co určuje parametr min_dist u UMAP?",
      options: [
        "Počet nejbližších sousedů v původním vícerozměrném prostoru",
        "Minimální počet bodů potřebný k vytvoření jednoho shluku",
        "Minimální vzdálenost mezi objekty ve výsledné mapě",
        "Krok učení (learning rate) gradientního sestupu"
      ],
      correct: 2,
      why: "MinDist je minimální vzdálenost mezi objekty ve výsledném prostoru a jeho větší hodnota vede k dilatovaným, méně hustým shlukům." },
    { q: "Jak UMAP pracuje s novým, dříve neviděným objektem?",
      options: [
        "Nový objekt se vloží na zcela náhodné místo hotové mapy bez další optimalizace polohy",
        "Musí se vždy znovu natrénovat zcela nová mapa na celém zvětšeném souboru dat",
        "UMAP nové objekty zpracovat neumí, stejně jako metoda t-SNE bez úprav",
        "Najde sousedy nového bodu, převezme jejich polohy z mapy a optimalizuje jeho polohu"
      ],
      correct: 3,
      why: "UMAP najde sousedy nového bodu v původním prostoru, převezme jejich polohy z již vytvořené mapy a polohu nového bodu optimalizuje stejnou ztrátovou funkcí." },
    // celkem přesně 10 položek
  ],
})
