// MULTIMONS: vizuální otázky s grafem (assets/plots/*.png, generuje tools/make_plots.py).
// Načítá se před questions/index.js, který pole připojí k bankám podle creature id.
window.MMQ_PLOT_QUESTIONS = {
  korelacka: [
    {
      q: "Co nejlépe vystihuje vztah mezi proměnnými x a y na bodovém grafu?",
      img: "assets/plots/korelacka_corr.png",
      imgAlt: "Bodový graf x vs y s klesajícím pásem bodů",
      options: [
        "Silná negativní lineární korelace (ρ blízko −1)",
        "Silná pozitivní lineární korelace (ρ blízko +1)",
        "Žádná korelace (ρ blízko 0)",
        "Dokonalá nelineární závislost bez lineárního trendu"
      ],
      correct: 0,
      why: "Body tvoří úzký klesající pás: s rostoucím x y systematicky klesá, korelační koeficient se blíží −1."
    }
  ],
  standardak: [
    {
      q: "Na krabicovém grafu je vidět jedna výrazně odlehlá hodnota. Která míra polohy je vůči ní robustnější?",
      img: "assets/plots/standardak_outlier.png",
      imgAlt: "Krabicový graf s jedním odlehlým bodem vysoko nad krabicí",
      options: [
        "Průměr",
        "Medián",
        "Rozptyl",
        "Směrodatná odchylka"
      ],
      correct: 1,
      why: "Medián je pořadová statistika: extrémy ho posunou jen minimálně. Průměr, rozptyl i směrodatná odchylka odlehlou hodnotou silně trpí."
    }
  ],
  manovalek: [
    {
      q: "Krabicové grafy tří skupin A, B a C se navzájem nepřekrývají. Co je nejlepší závěr?",
      img: "assets/plots/manovalek_box.png",
      imgAlt: "Tři krabicové grafy A, B, C výrazně oddělené",
      options: [
        "Všechny tři skupiny mají prakticky stejný medián i rozptyl, rozdíl je jen náhodný",
        "Skupiny A a B se neliší, odlišná je pouze skupina C, proto stačí porovnat A s B",
        "Skupiny se liší, ANOVA by pravděpodobně zamítla H0 o shodě středních hodnot",
        "ANOVU nelze použít, protože skupiny jsou příliš odlišné a rozptyly se překrývají"
      ],
      correct: 2,
      why: "Krabice se nepřekrývají a mediány jsou daleko od sebe: meziskupinová variabilita výrazně převyšuje vnitřní, test shody středních hodnot H0 zamítne."
    }
  ],
  pcardo: [
    {
      q: "Na scree plotu jsou vlastní čísla korelační matice (4,2 | 2,1 | 0,9 | 0,5 | 0,3 | 0,2). Kolik komponent ponechá Kaiserovo kritérium?",
      img: "assets/plots/pcardo_scree.png",
      imgAlt: "Sloupcový scree plot vlastních čísel s čárkovanou hranicí 1",
      options: [
        "6 komponent",
        "1 komponentu",
        "4 komponenty",
        "2 komponenty"
      ],
      correct: 3,
      why: "Kaiserovo kritérium ponechává komponenty s vlastním číslem větším než 1. Nad hranicí jsou jen hodnoty 4,2 a 2,1, tedy 2 komponenty."
    }
  ],
  kmeansk: [
    {
      q: "Graf WCSS (součet čtverců v rámci shluků) v závislosti na počtu shluků k. Jaké k doporučuje metoda lokte?",
      img: "assets/plots/kmeansk_elbow.png",
      imgAlt: "Čárový graf WCSS s výrazným loktem při k = 3",
      options: [
        "k = 3",
        "k = 1",
        "k = 4",
        "k = 6"
      ],
      correct: 0,
      why: "Loket grafu je v místě, kde další zvyšování k už výrazně nesnižuje WCSS, zlom je při k = 3."
    }
  ],
  shlukosaur: [
    {
      q: "Na dendrogramu je čárkovaně vyznačen řez ve výšce 4. Kolik shluků tímto řezem vznikne?",
      img: "assets/plots/shlukosaur_dendro.png",
      imgAlt: "Dendrogram šesti objektů s řezem ve výšce 4",
      options: [
        "1 shluk",
        "6 shluků",
        "2 shluky",
        "3 shluky"
      ],
      correct: 2,
      why: "Vodorovná čára ve výšce 4 protne právě dvě svislé větve (levá spojuje a, b, c, d a pravá e, f). Vzniknou 2 shluky."
    }
  ],
  eigenvalor: [
    {
      q: "Biplot PCA: šipky představují proměnné. Která proměnná nejvíce přispívá k první komponentě (ose PC1)?",
      img: "assets/plots/eigenvalor_biplot.png",
      imgAlt: "Biplot se třemi šipkami proměnných x1, x2, x3 v rovině PC1 a PC2",
      options: [
        "x2",
        "x1",
        "x3",
        "Žádná, všechny mají na PC1 nulovou zátěž"
      ],
      correct: 1,
      why: "První komponenta odpovídá ose x: šipka x1 je nejdelší a míří téměř podél PC1, takže má největší zátěž. x2 míří hlavně podél PC2."
    }
  ],
  nulohlav: [
    {
      q: "Heatmapa chybějících hodnot (tmavé pole = chybějící hodnota). Který sloupec má nejvíce chybějících hodnot?",
      img: "assets/plots/nulohlav_missing.png",
      imgAlt: "Heatmapa 8 řádků a 5 sloupců A-E, sloupec B je převážně tmavý",
      options: [
        "Sloupec A",
        "Sloupec C",
        "Sloupec E",
        "Sloupec B"
      ],
      correct: 3,
      why: "Sloupec B je tmavý v 6 z 8 řádků, ostatní sloupce mají jen ojedinělé tmavé buňky."
    }
  ],
  tsnezka: [
    {
      q: "Graf je výstupem t-SNE. Které tvrzení o něm platí?",
      img: "assets/plots/tsnezka_scatter.png",
      imgAlt: "t-SNE bodový graf se třemi oddělenými ostrůvky bodů",
      options: [
        "Vzdálenosti mezi shluky přesně odpovídají vzdálenostem v původních datech",
        "t-SNE zachovává globální strukturu dat výrazně lépe než lineární metoda PCA",
        "Blízké body jsou podobné, vzdálenosti mezi shluky se neinterpretují",
        "t-SNE je lineární projekce dat, tedy obdoba metody PCA s jinou metrikou"
      ],
      correct: 2,
      why: "t-SNE zachovává lokální sousedství (podobné objekty daleko od sebe být nemohou), ale vzdálenosti mezi jednotlivými ostrůvky nemají přímý význam. Je nelineární."
    }
  ],
  transformon: [
    {
      q: "Histogram ukazuje výrazně zprava zešikmená data (dlouhý ocas doprava). Která transformace je typicky vhodná?",
      img: "assets/plots/transformon_hist.png",
      imgAlt: "Histogram hodnot s dlouhým pravým ocasem",
      options: [
        "Umocnění na druhou",
        "Logaritmická transformace",
        "Žádná, šikmost nemá na analýzu vliv",
        "Přičtení konstanty beze změny tvaru"
      ],
      correct: 1,
      why: "Logaritmus stlačí vysoké hodnoty a protáhne nízké, čímž pravostranné zešikmení vyrovná. Umocnění by ocas ještě prodloužilo."
    }
  ]
}

// second wave of visual questions (higher circuits: PCA, matrices, relation heatmap, t-SNE, UMAP)
window.MMQ_PLOT_QUESTIONS.pcardo.push({
  okruh: 6, type: "graf",
  q: "Graf ukazuje vysvětlený rozptyl jednotlivých komponent a jeho kumulativní součet. Kolik komponent stačí k vysvětlení alespoň 80 % rozptylu?",
  img: "assets/plots/pcardo_cumvar.png",
  imgAlt: "Sloupcový graf vysvětleného rozptylu s kumulativní čárou a linií 80 %",
  options: ["3 komponenty", "2 komponenty", "4 komponenty", "5 komponent"],
  correct: 0,
  why: "Kumulativní čára dosáhne 80 % přesně u třetí komponenty (40 + 24 + 16 = 80 %)."
});
window.MMQ_PLOT_QUESTIONS.eigenvalor.push({
  okruh: 8, type: "graf",
  q: "Heatmapa zátěží pěti příznaků na PC1 a PC2. Který příznak má nejvyšší zátěž na PC1?",
  img: "assets/plots/eigenvalor_loadings.png",
  imgAlt: "Heatmapa zátěží příznaků Věk, HR, QRSd, AreaQRS, EDYS na PC1 a PC2",
  options: ["QRSd", "AreaQRS", "Věk", "EDYS"],
  correct: 0,
  why: "Na PC1 mají nejvyšší zátěže QRSd (0,85) a AreaQRS (0,80); nejvyšší jednotlivě je QRSd. Věk a HR sytí hlavně PC2."
});
window.MMQ_PLOT_QUESTIONS.korelacka.push({
  okruh: 4, type: "graf",
  q: "Korelační matice čtyř příznaků. Která dvojice má nejsilnější zápornou korelaci?",
  img: "assets/plots/korelacka_heatmap.png",
  imgAlt: "Heatmapa korelační matice příznaků A, B, C a D",
  options: ["C a D", "A a B", "A a C", "B a D"],
  correct: 0,
  why: "Hodnota −0,74 mezi C a D je jediná výrazně záporná; A a B mají naopak silnou kladnou korelaci 0,82."
});
window.MMQ_PLOT_QUESTIONS.tsnezka.push({
  okruh: 10, type: "graf",
  q: "Dvě mapy t-SNE téhož souboru s různou perplexitou. Co platí o levé mapě (perplexita = 3)?",
  img: "assets/plots/tsnezka_perplexity.png",
  imgAlt: "Dvě mapy t-SNE vedle sebe: levá s perplexitou 3, pravá s perplexitou 40",
  options: ["Roztříštěné ostrůvky — příliš lokální", "Hladké velké shluky — globální pohled", "Lineární projekce původních dat", "Perplexita výsledek neovlivní"],
  correct: 0,
  why: "Malá perplexita (3) se dívá jen na velmi blízké sousedy, proto se mapa rozpadá na mnoho malých ostrůvků. Pravá mapa s perplexitou 40 je plynulejší."
});
window.MMQ_PLOT_QUESTIONS.umapetak = window.MMQ_PLOT_QUESTIONS.umapetak || [];
window.MMQ_PLOT_QUESTIONS.umapetak.push({
  okruh: 11, type: "graf",
  q: "Dvě mapy UMAP téhož souboru. Levá vznikla s n_neighbors = 5, pravá s n_neighbors = 50. Které tvrzení platí?",
  img: "assets/plots/umapetak_neighbors.png",
  imgAlt: "Dvě mapy UMAP vedle sebe: levá s n_neighbors 5, pravá s n_neighbors 50",
  options: ["Levá zdůrazňuje lokální strukturu a ostrůvky", "Levá je plynulejší a globálnější než pravá", "Obě mapy jsou lineární projekce vstupu", "n_neighbors je počet shluků, které UMAP najde"],
  correct: 0,
  why: "Malé n_neighbors (5) se dívá na úzké okolí: vzniká víc drobných ostrůvků a lokálních vztahů. Velké n_neighbors (50) vede k plynulejšímu, globálnějšímu obrazu."
});
