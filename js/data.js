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
  korelacka:  { name: "Korelačka",  topic: "průzkumová analýza a vztahy příznaků", hp: 70, sprite: "assets/sprites/korelacka.png",  accent: "#4fa79b" },
  standardak: { name: "Standarďák", topic: "výpočty: standardizace a normalizace",  hp: 70, sprite: "assets/sprites/standardak.png", accent: "#6d9ec9" },
  manovalek:  { name: "Manoválek",  topic: "ANOVA a MANOVA",                       hp: 70, sprite: "assets/sprites/manovalek.png",  accent: "#7aa860" },
  // tým Smíška (cvičení: ordinační a shluková analýza)
  pcardo:     { name: "PCÁrdo",     topic: "PCA a Kernel PCA prakticky",          hp: 70, sprite: "assets/sprites/pcardo.png",     accent: "#4fa79b" },
  kmeansk:    { name: "K-Meansk",   topic: "k-means, DBSCAN, hierarchie",         hp: 70, sprite: "assets/sprites/kmeansk.png",    accent: "#d9a441" },
  umapetak:   { name: "UMApeťák",   topic: "t-SNE a UMAP prakticky",               hp: 70, sprite: "assets/sprites/umapetak.png",   accent: "#8b6bb1" },
  // tým Plešingera (teorie předzpracování a shlukování)
  transformon:{ name: "Transformon",topic: "transformace a převody dat",          hp: 80, sprite: "assets/sprites/transformon.png", accent: "#c98a4b" },
  nulohlav:   { name: "Nulohlav",  topic: "chybějící data a odlehlé hodnoty",     hp: 80, sprite: "assets/sprites/nulohlav.png",   accent: "#8a7a6a" },
  shlukosaur: { name: "Shlukosaur", topic: "shluková analýza: metriky a validace", hp: 80, sprite: "assets/sprites/shlukosaur.png", accent: "#7aa860" },
  // BOSS tým Filipenské (nejtěžší)
  eigenvalor: { name: "Eigenvalor", topic: "PCA, rozklady matic, vlastní čísla",   hp: 90, sprite: "assets/sprites/eigenvalor.png", accent: "#8b6bb1" },
  faktorak:   { name: "Faktorak",   topic: "faktorová analýza",                    hp: 90, sprite: "assets/sprites/faktorak.png",   accent: "#d9a441" },
  tsnezka:    { name: "t-Snežka",   topic: "t-SNE a manifold learning",            hp: 90, sprite: "assets/sprites/tsnezka.png",    accent: "#9cc9d9" },
  multivarion:{ name: "Multivarion",topic: "mix celého kurzu — zkouškový styl",    hp: 95, sprite: "assets/sprites/multivarion.png",accent: "#b8860b" },
};

const TRAINERS = [
  {
    id: "aleksandrenko",
    name: "Ing. Borys Aleksandrenko",
    title: "Laboratoř průzkumu",
    sprite: "assets/trainers/aleksandrenko.png",
    theme: "lab",
    accent: ACCENTS.aleksandrenko,
    power: 12,
    intro: "Tak ty chceš zkoumat data? Nejdřív si promluvme o průzkumu!",
    team: ["korelacka", "standardak", "manovalek"],
  },
  {
    id: "smisek",
    name: "Ing. Radovan Smíšek, Ph.D.",
    title: "Ordinační observatoř",
    sprite: "assets/trainers/smisek.png",
    theme: "observatory",
    accent: ACCENTS.smisek,
    power: 15,
    intro: "Počítačová cvičení jsou můj svět. Ukaž, co si pamatuješ!",
    team: ["pcardo", "kmeansk", "umapetak"],
  },
  {
    id: "plesinger",
    name: "Ing. Filip Plešinger, Ph.D.",
    title: "Jeskyně dat",
    sprite: "assets/trainers/plesinger.png",
    theme: "cave",
    accent: ACCENTS.plesinger,
    power: 18,
    intro: "Data musíš nejdřív pořádně předzpracovat. Jinak nemáš šanci!",
    team: ["transformon", "nulohlav", "shlukosaur"],
  },
  {
    id: "filipenska",
    name: "Ing. Marina Filipenská, Ph.D.",
    title: "Chrám matic — FINÁLNÍ SOUBOJ",
    sprite: "assets/trainers/filipenska.png",
    theme: "temple",
    accent: ACCENTS.filipenska,
    power: 24,
    intro: "Gratuluji, došel jsi až ke mně. Tady už žádné slitování nenajdeš.",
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
// Landmarks (no trainer) are discovery stops: exploring one reveals a short study tip for the oral exam.
// They give NO gameplay bonuses — only notes to remember.
const MAP_PLACES = [
  { id: "prehrada", label: "Přehrada", x: 12.2, y: 9,   lab: "bottom", quip: "Brněnská přehrada — letní koupání, lodě a výlet na hrad Veveří.", tip: "Než začneš cokoli počítat, podívej se na data: histogram, boxplot a chybějící hodnoty odhalí problémy rychleji než tabulka." },
  { id: "fekt", label: "FEKT", x: 29, y: 25, lab: "top", trainer: "aleksandrenko", quip: "FEKT VUT na Technické — laboratoře, kde se z dat těží znalosti." },
  { id: "luzanky", label: "Lužánky", x: 60, y: 25, lab: "bottom", quip: "Lužánky — nejstarší veřejný park v Brně. Stromy, lavičky a klid na učení.", tip: "Standardizační koeficienty (průměr, σ) počítej vždy jen z trénovací množiny. Na validační a testovací data je pouze použij." },
  { id: "tugendhat", label: "Tugendhat", x: 81.1, y: 34, lab: "bottom", trainer: "smisek", quip: "Vila Tugendhat — funkcionalistická perla a památka UNESCO." },
  { id: "joszt", label: "Jošt", x: 42, y: 36, lab: "top", quip: "Socha Jošta Moravského na Moravském náměstí. Prý se na ni nedá dívat moc dlouho.", tip: "Zkouška je ústní. Ke každé metodě uměj jednou větou říct, co řeší, jaké má předpoklady a kdy ji použiješ." },
  { id: "radnice", label: "Radnice", x: 53.9, y: 41, lab: "top", quip: "Stará radnice — visí tu vycpaný krokodýl. Brňáci mu říkají drak.", tip: "VIF pod 5 je v pořádku, 5–10 vyžaduje pozornost a nad 10 značí vysokou multikolinearitu, kterou je třeba řešit." },
  { id: "divadlo", label: "Divadlo", x: 65.6, y: 42, lab: "bottom", quip: "Mahenovo divadlo — jedno z prvních elektricky osvětlených divadel v Evropě.", tip: "Korelace neznamená kauzalitu. Ke každému silnému r zdůvodni, čím může být způsobeno (společný faktor, náhoda, odlehlé body)." },
  { id: "orloj", label: "Orloj", x: 45.6, y: 51, lab: "bottom", quip: "Brněnský orloj na Náměstí Svobody — černý kamenný stroj, který čas ukazuje po svém.", tip: "ED patří čtvercovým maticím (symetrické rozkládá ortonormálně), SVD zvládne i obdélníkové. Pro velká, řídká nebo šikmá data je bezpečnější SVD." },
  { id: "zelny_trh", label: "Zelný trh", x: 57, y: 57, lab: "bottom", quip: "Zelný trh — trh s ovocem, zeleninou a květinami pod Petrovem.", tip: "Chybějící hodnoty: u kategorií nahraď modulem, u spojitých veličin mediánem. Při velkém podílu chybění ve sloupci zvaž jeho odstranění." },
  { id: "spilberk", label: "Špilberk", x: 25.6, y: 53.5, lab: "top", trainer: "plesinger", quip: "Hrad Špilberk — kasematy, vězení a nejlepší výhled na Brno." },
  { id: "petrov", label: "Petrov", x: 40.5, y: 68, lab: "bottom", trainer: "filipenska", quip: "Katedrála sv. Petra a Pavla — dominanta města s poledním zvoněním." },
  { id: "nadrazi", label: "Nádraží", x: 69, y: 61, lab: "bottom", quip: "Brno hlavní nádraží — secesní budova, ze které se vydává vlak do světa.", tip: "Zkouška se skládá ze dvou částí po 40 bodech a je ústní. Cvičně vysvětluj nahlas — nejen tiše v hlavě." },
  { id: "anthropos", label: "Anthropos", x: 16.7, y: 76, lab: "bottom", quip: "Anthropos — pavilon s mamutem, který hlídá Pisárky.", tip: "Kaiserovo kritérium: ponech komponenty s λ > 1. U korelační matice se celkový rozptyl rovná počtu příznaků p, takže PC1 s λ = 3,5 z p = 8 vysvětlí 43,75 %." },
];

// damage rules
const RULES = {
  timerSeconds: 30,
  baseDamage: 15,
  timeBonusMax: 12,   // + ceil(timeFrac * 12)
  streakBonus: 6,     // when streak >= 3
  koHeal: 20,
  drawPerCreature: 4,
  weakWeight: 3,      // draw weight multiplier for weak questions
};
