// MULTIMONS data — trenéři, tvorové, týmy, evoluce. UTF-8.
// shortcut: player attacks use time/streak scaling; trainer power = damage on wrong answer.

const GYM_THEMES = {
  lab:        "Laboratoř průzkumu",
  observatory:"Ordinační observatoř",
  cave:       "Jeskyně dat",
  temple:     "Chrám matic",
};

const ACCENTS = {
  aleksandrenko: "#6d9ec9",
  smisek:       "#4fa79b",
  plesinger:    "#c98a4b",
  filipenska:   "#8b6bb1",
};

const CREATURES = {
  // tým Aleksandrenka (cvičení: průzkum, předzpracování, testy)
  korelacka:  { name: "Korelačka",  topic: "průzkumová analýza a vztahy příznaků", hp: 150, sprite: "assets/sprites/korelacka.png",  accent: "#4fa79b", cry: "Korelace není náhoda!" },
  standardak: { name: "Z-skorec",     topic: "výpočty: standardizace a normalizace",  hp: 150, sprite: "assets/sprites/standardak.png", accent: "#6d9ec9", cry: "Z-skóre tě dostane na kolena!" },
  manovalek:  { name: "Mantova",      topic: "ANOVA a MANOVA",                       hp: 150, sprite: "assets/sprites/manovalek.png",  accent: "#7aa860", cry: "Skupiny se liší — to ti potvrdí ANOVA!" },
  // tým Smíška (cvičení: ordinační a shluková analýza)
  pcardo:     { name: "PéCépÁv",    topic: "PCA a Kernel PCA prakticky",          hp: 165, sprite: "assets/sprites/pcardo.png",     accent: "#4fa79b", cry: "Hlavní komponenta míří na tebe!" },
  kmeansk:    { name: "Kmejval",    topic: "k-means, DBSCAN, hierarchie",         hp: 165, sprite: "assets/sprites/kmeansk.png",    accent: "#d9a441", cry: "Kolik shluků? Uhodni k!" },
  umapetak:   { name: "UMAPuma",    topic: "t-SNE a UMAP prakticky",               hp: 165, sprite: "assets/sprites/umapetak.png",   accent: "#8b6bb1", cry: "Sousedství se nezapomíná!" },
  // tým Plešingera (teorie předzpracování a shlukování)
  transformon:{ name: "Boxcox",     topic: "transformace a převody dat",          hp: 180, sprite: "assets/sprites/transformon.png", accent: "#c98a4b", cry: "Tvoje data čeká transformace!" },
  nulohlav:   { name: "NaNdu",      topic: "chybějící data a odlehlé hodnoty",     hp: 180, sprite: "assets/sprites/nulohlav.png",   accent: "#8a7a6a", cry: "Chybí ti něco? Chybí ti hodnota!" },
  shlukosaur: { name: "Shlukosaur", topic: "shluková analýza: metriky a validace", hp: 180, sprite: "assets/sprites/shlukosaur.png", accent: "#7aa860", cry: "Dendrogram tě rozdělí!" },
  // BOSS tým Filipenské (nejtěžší)
  eigenvalor: { name: "Eigenbýk",   topic: "PCA, rozklady matic, vlastní čísla",   hp: 185, sprite: "assets/sprites/eigenvalor.png", accent: "#8b6bb1", cry: "Vlastní vektor, vlastní směr, vlastní výhra!" },
  faktorak:   { name: "Faktorožec", topic: "faktorová analýza",                    hp: 185, sprite: "assets/sprites/faktorak.png",   accent: "#d9a441", cry: "Rotací faktorů tě odzbrojím!" },
  tsnezka:    { name: "t-SNEžka",   topic: "t-SNE a manifold learning",            hp: 185, sprite: "assets/sprites/tsnezka.png",    accent: "#9cc9d9", cry: "Perplexita ti zamotá hlavu!" },
  multivarion:{ name: "Multivaran", topic: "mix celého kurzu — zkouškový styl",    hp: 190, sprite: "assets/sprites/multivarion.png",accent: "#b8860b", cry: "Zkouškový mix. Všechno najednou!" },
};

const TRAINERS = [
  {
    id: "aleksandrenko",
    name: "Ing. Borys Aleksandrenko",
    title: "Laboratoř průzkumu",
    sprite: "assets/trainers/aleksandrenko.png",
    theme: "lab",
    accent: ACCENTS.aleksandrenko,
    power: 14,
    intro: "Tak ty chceš zkoumat data? Nejdřív si promluvme o průzkumu!",
    winLine: "Průzkum zvládnutý. Jdi dál, než tě přejede ANOVA.",
    loseLine: "Základy jsou základ. Vrať se k histogramům a zkus to znovu!",
    team: ["korelacka", "standardak", "manovalek"],
  },
  {
    id: "smisek",
    name: "Ing. Radovan Smíšek, Ph.D.",
    title: "Ordinační observatoř",
    sprite: "assets/trainers/smisek.png",
    theme: "observatory",
    accent: ACCENTS.smisek,
    power: 17,
    intro: "Počítačová cvičení jsou můj svět. Ukaž, co si pamatuješ!",
    winLine: "Cvičení zvládnuté — matice se ti nerozsypou.",
    loseLine: "Vrať se k cvičením a zkus to znovu!",
    team: ["pcardo", "kmeansk", "umapetak"],
  },
  {
    id: "plesinger",
    name: "Ing. Filip Plešinger, Ph.D.",
    title: "Jeskyně dat",
    sprite: "assets/trainers/plesinger.png",
    theme: "cave",
    accent: ACCENTS.plesinger,
    power: 20,
    intro: "Data musíš nejdřív pořádně předzpracovat. Jinak nemáš šanci!",
    winLine: "Předzpracování i shluky dobré. Jsi připravený dál.",
    loseLine: "Bez předzpracování to nepůjde. Zkus to znovu!",
    team: ["transformon", "nulohlav", "shlukosaur"],
  },
  {
    id: "filipenska",
    name: "Ing. Marina Filipenská, Ph.D.",
    title: "Chrám matic — FINÁLNÍ SOUBOJ",
    sprite: "assets/trainers/filipenska.png",
    theme: "temple",
    accent: ACCENTS.filipenska,
    power: 26,
    intro: "Gratuluji, došel jsi až ke mně. Tady už žádné slitování nenajdeš.",
    winLine: "Gratuluji, zvládl jsi celý kurz. U ústní zkoušky se uvidíme.",
    loseLine: "Ještě ne. Vrať se k rozkladům a faktorům a přijď znovu.",
    team: ["eigenvalor", "faktorak", "tsnezka", "multivarion"],
    boss: true,
  },
];

const EVO = [
  { name: "Datmínek",  sprite: "assets/sprites/datminek1.png", back: "assets/sprites/back_datminek1.png", maxHp: 100 },
  { name: "Datmir",    sprite: "assets/sprites/datminek2.png", back: "assets/sprites/back_datminek2.png", maxHp: 110 },
  { name: "Datmoudrý", sprite: "assets/sprites/datminek3.png", back: "assets/sprites/back_datminek3.png", maxHp: 120 },
  { name: "Datmistr",  sprite: "assets/sprites/datminek4.png", back: "assets/sprites/back_datminek4.png", maxHp: 130 },
];

// Overworld map of Brno: gym nodes carry a trainer id, the rest are landmarks with a quip.
// x/y are percentages of the map image (see tools/make_map.py); lab = label above/below icon.
// Landmarks (no trainer) are sightseeing stops: exploring one adds a pixel postcard ("Pohlednice z Brna")
// with a fun fact about the place to the collection. NO gameplay bonuses, NO study tips — just Brno.
const MAP_PLACES = [
  { id: "prehrada", label: "Přehrada", x: 12.2, y: 9,   lab: "bottom", quip: "Brněnská přehrada — letní koupání, lodě a výlet na hrad Veveří.", fact: "Přehradu na řece Svratce postavili v roce 1940. Na hladině dodnes jezdí historická osobní loď a v létě se tu koupe celé Brno." },
  { id: "fekt", label: "FEKT", x: 29, y: 25, lab: "top", trainer: "aleksandrenko", quip: "FEKT VUT na Technické — laboratoře, kde se z dat těží znalosti." },
  { id: "luzanky", label: "Lužánky", x: 60, y: 25, lab: "bottom", quip: "Lužánky — nejstarší veřejný park v Brně. Stromy, lavičky a klid na učení.", fact: "Lužánky jsou nejstarší veřejný park na Moravě — založili je v roce 1786. Kdysi tu bývalo jezuitské gymnázium a dnes je park oblíbeným místem studentů." },
  { id: "tugendhat", label: "Tugendhat", x: 81.1, y: 34, lab: "bottom", trainer: "smisek", quip: "Vila Tugendhat — funkcionalistická perla a památka UNESCO." },
  { id: "joszt", label: "Jošt", x: 42, y: 36, lab: "top", quip: "Socha Jošta Moravského na Moravském náměstí. Prý se na ni nedá dívat moc dlouho.", fact: "Jošt Moravský byl vzdělaný markrabě a římský král. Jeho socha na Moravském náměstí měří přes 7 metrů a z náměstí prý umí „pohlídat“ celé město." },
  { id: "radnice", label: "Radnice", x: 53.9, y: 41, lab: "top", quip: "Stará radnice — visí tu vycpaný krokodýl. Brňáci mu říkají drak.", fact: "V průjezdu Staré radnice visí vycpaný krokodýl, kterého Brňáci po staletí vydávají za draka. Je to jedna z nejstarších turistických atrakcí ve městě." },
  { id: "divadlo", label: "Divadlo", x: 65.6, y: 42, lab: "bottom", quip: "Mahenovo divadlo — jedno z prvních elektricky osvětlených divadel v Evropě.", fact: "Mahenovo divadlo bylo svého času první elektricky osvětlené divadlo na Moravě — Edisonovy žárovky tu svítily už pár let po vynálezu žárovky." },
  { id: "orloj", label: "Orloj", x: 45.6, y: 51, lab: "bottom", quip: "Brněnský orloj na Náměstí Svobody — černý kamenný stroj, který čas ukazuje po svém.", fact: "Brněnský orloj je černý kamenný stroj z černé žuly z roku 2010. Každý den v 11 hodin z něj vypadne skleněná kulička — kdo ji chytí, může si ji nechat." },
  { id: "zelny_trh", label: "Zelný trh", x: 57, y: 57, lab: "bottom", quip: "Zelný trh — trh s ovocem, zeleninou a květinami pod Petrovem.", fact: "Zelný trh je nejstarší brněnské náměstí. Pod jeho dlažbou se skrývá rozsáhlé podzemí s kostnicí a alchymistickou laboratoří." },
  { id: "spilberk", label: "Špilberk", x: 25.6, y: 53.5, lab: "top", trainer: "plesinger", quip: "Hrad Špilberk — kasematy, vězení a nejlepší výhled na Brno." },
  { id: "petrov", label: "Petrov", x: 40.5, y: 68, lab: "bottom", trainer: "filipenska", quip: "Katedrála sv. Petra a Pavla — dominanta města s poledním zvoněním." },
  { id: "nadrazi", label: "Nádraží", x: 69, y: 61, lab: "bottom", quip: "Brno hlavní nádraží — secesní budova, ze které se vydává vlak do světa.", fact: "Secesní budova brněnského hlavního nádraží z počátku 20. století patří k nejkrásnějším nádražním budovám u nás. Odjíždí odsud vlaky do celé Evropy." },
  { id: "anthropos", label: "Anthropos", x: 16.7, y: 76, lab: "bottom", quip: "Anthropos — pavilon s mamutem, který hlídá Pisárky.", fact: "V pavilonu Anthropos je vystavena replika mamuta v životní velikosti a expozice o vývoji člověka a jeho předků." },
];

// damage rules
const RULES = {
  timerSeconds: 30,
  baseDamage: 13,
  timeBonusMax: 10,   // + ceil(timeFrac * 10)
  streakBonus: 5,     // when streak >= 3
  koHeal: 20,
  drawPerCreature: 6,
  weakWeight: 3,      // draw weight multiplier for weak questions
};
