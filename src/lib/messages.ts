/**
 * Every piece of page text, in the languages of our team.
 * Door content is translated separately, next to each door's Markdown.
 *
 * Translations were drafted with AI: native speakers, please review!
 */

/** The languages in the language switcher. */
export const LANGS = ['fi', 'en', 'sv', 'fr'] as const;
/** Hidden languages: not in the switcher, only reachable with a link like ?lang=savo. */
export const HIDDEN_LANGS = ['savo'] as const;
export const ALL_LANGS = [...LANGS, ...HIDDEN_LANGS] as const;
export type Lang = (typeof ALL_LANGS)[number];
export const DEFAULT_LANG: Lang = 'en';

/** When a door has no version in a language, try these before the English original. */
export const FALLBACK: Partial<Record<Lang, Lang>> = { savo: 'fi' };

export interface Messages {
  /** Language name in the language itself, for the switcher. */
  nativeName: string;
  /** BCP 47 locale for dates. */
  locale: string;
  /** BCP 47 tag for the lang attribute, so browsers and screen readers know the language. */
  htmlLang: string;
  /** "in English" etc., as used in this language's sentences. */
  inLanguage: Record<Lang, string>;
  languagePicker: string;

  eyebrow: string;
  slogan: string;
  intro: string;
  languages: string;
  adventDoors: string;
  newYearSection: string;
  christmas: string;
  newYear: string;
  afterChristmas: string;
  today: string;
  footer: string;
  whoWeAre: string;
  /** Title of the contributors view; the season's year is added after it. */
  buildersTitle: string;

  door: (n: number) => string;
  doorLocked: (n: number, date: string) => string;
  openedSuffix: string;
  comingSoonSuffix: string;
  lockedTooltip: (date: string) => string;
  newYearDoor: string;
  newYearOpen: string;
  newYearWait: string;

  draft: string;
  close: string;
  wrappingTitle: string;
  wrappingBody: string;
  onlyAvailable: (inLanguage: string) => string;

  firstDoor: string;
  barbqeDoor: string;
  /** Text before and after the countdown time. */
  opensIn: (what: string) => [string, string];
  allOpen: string;
  daysUnit: string;

  /** The Jingle Bells easter egg. */
  eggPlaying: string;
  eggStop: string;
}

const en: Messages = {
  nativeName: 'English',
  locale: 'en-GB',
  htmlLang: 'en',
  inLanguage: { fi: 'in Finnish', en: 'in English', sv: 'in Swedish', fr: 'in French', savo: 'in Savonian' },
  languagePicker: 'Language',

  eyebrow: 'Quality Engineering Finland presents',
  slogan: 'Fully automated, deeply human',
  intro:
    'A December of insights, inspiration and software intelligence from our AI Application Testing team and the CGI quality engineering community in Finland. A new door opens every midnight, Finnish time.',
  languages: 'In the languages of our team:',
  adventDoors: 'Advent doors, 1 to 24 December',
  newYearSection: 'New year door, 1 January',
  christmas: 'Christmas',
  newYear: 'New Year',
  afterChristmas: 'After Christmas, wait for it… bar-b-QE for the new year!',
  today: 'Today',
  footer: 'Made with care by CGI Quality Engineering Finland',
  whoWeAre: 'Who we are',
  buildersTitle: 'Calendar builders',

  door: (n) => `Door ${n}`,
  doorLocked: (n, date) => `Door ${n}, opens ${date} at midnight Finnish time`,
  openedSuffix: ', opened',
  comingSoonSuffix: ', coming soon',
  lockedTooltip: (date) => `Opens ${date} at 00:00 Finnish time`,
  newYearDoor: 'New year door',
  newYearOpen: 'Happy New Year! Open me',
  newYearWait: 'The final door, after the wait',

  draft: 'Draft',
  close: 'Close',
  wrappingTitle: 'The elves are still wrapping this one',
  wrappingBody: "This door is open, but its content isn't here yet. Check back in a little while!",
  onlyAvailable: (inLanguage) => `This door is only available ${inLanguage}.`,

  firstDoor: 'The first door',
  barbqeDoor: 'The bar-b-QE door',
  opensIn: (what) => [`${what} opens in `, ''],
  allOpen: 'All doors are open. Thank you for counting down with us, and happy new year!',
  daysUnit: 'd',
  eggPlaying: 'Jingle Bells, for persistent testers',
  eggStop: 'Stop',
};

const fi: Messages = {
  nativeName: 'Suomi',
  locale: 'fi-FI',
  htmlLang: 'fi',
  inLanguage: { fi: 'suomeksi', en: 'englanniksi', sv: 'ruotsiksi', fr: 'ranskaksi', savo: 'savoksi' },
  languagePicker: 'Kieli',

  eyebrow: 'Quality Engineering Finland esittää',
  slogan: 'Täysin automatisoitu, syvästi inhimillinen',
  intro:
    'Joulukuu täynnä oivalluksia, inspiraatiota ja ohjelmistoälyä AI Application Testing -tiimiltämme ja CGI:n quality engineering -yhteisöltä Suomessa. Uusi luukku aukeaa joka keskiyö Suomen aikaa.',
  languages: 'Tiimimme kielillä:',
  adventDoors: 'Joulukalenterin luukut 1.–24. joulukuuta',
  newYearSection: 'Uudenvuoden luukku, 1. tammikuuta',
  christmas: 'Joulu',
  newYear: 'Uusi vuosi',
  afterChristmas: 'Joulun jälkeen malta vielä hetki… uutena vuonna bar-b-QE!',
  today: 'Tänään',
  footer: 'Huolella tehnyt CGI Quality Engineering Finland',
  whoWeAre: 'Keitä olemme',
  buildersTitle: 'Kalenterin rakentajat',

  door: (n) => `Luukku ${n}`,
  doorLocked: (n, date) => `Luukku ${n}, aukeaa ${date} keskiyöllä Suomen aikaa`,
  openedSuffix: ', avattu',
  comingSoonSuffix: ', tulossa pian',
  lockedTooltip: (date) => `Aukeaa ${date} klo 00.00 Suomen aikaa`,
  newYearDoor: 'Uudenvuoden luukku',
  newYearOpen: 'Hyvää uutta vuotta! Avaa minut',
  newYearWait: 'Viimeinen luukku, odotuksen jälkeen',

  draft: 'Luonnos',
  close: 'Sulje',
  wrappingTitle: 'Tontut paketoivat tätä vielä',
  wrappingBody: 'Luukku on auki, mutta sisältö ei ole vielä täällä. Kurkista hetken päästä uudelleen!',
  onlyAvailable: (inLanguage) => `Tämä luukku on saatavilla vain ${inLanguage}.`,

  firstDoor: 'Ensimmäinen luukku',
  barbqeDoor: 'bar-b-QE-luukku',
  opensIn: (what) => [`${what} aukeaa `, ' kuluttua'],
  allOpen: 'Kaikki luukut ovat auki. Kiitos, että odotit kanssamme, ja hyvää uutta vuotta!',
  daysUnit: 'pv',
  eggPlaying: 'Jingle Bells sinnikkäille testaajille',
  eggStop: 'Pysäytä',
};

const sv: Messages = {
  nativeName: 'Svenska',
  locale: 'sv-FI',
  htmlLang: 'sv',
  inLanguage: { fi: 'på finska', en: 'på engelska', sv: 'på svenska', fr: 'på franska', savo: 'på savolaxiska' },
  languagePicker: 'Språk',

  eyebrow: 'Quality Engineering Finland presenterar',
  slogan: 'Helt automatiserad, djupt mänsklig',
  intro:
    'En december full av insikter, inspiration och mjukvaruintelligens från vårt AI Application Testing-team och CGI:s quality engineering-community i Finland. En ny lucka öppnas varje midnatt, finsk tid.',
  languages: 'På vårt teams språk:',
  adventDoors: 'Julkalenderns luckor, 1–24 december',
  newYearSection: 'Nyårsluckan, 1 januari',
  christmas: 'Jul',
  newYear: 'Nyår',
  afterChristmas: 'Efter julen, vänta lite till… bar-b-QE till nyår!',
  today: 'I dag',
  footer: 'Gjord med omsorg av CGI Quality Engineering Finland',
  whoWeAre: 'Vilka vi är',
  buildersTitle: 'Kalenderbyggarna',

  door: (n) => `Lucka ${n}`,
  doorLocked: (n, date) => `Lucka ${n}, öppnas ${date} vid midnatt finsk tid`,
  openedSuffix: ', öppnad',
  comingSoonSuffix: ', kommer snart',
  lockedTooltip: (date) => `Öppnas ${date} kl. 00.00 finsk tid`,
  newYearDoor: 'Nyårsluckan',
  newYearOpen: 'Gott nytt år! Öppna mig',
  newYearWait: 'Den sista luckan, efter väntan',

  draft: 'Utkast',
  close: 'Stäng',
  wrappingTitle: 'Tomtarna slår fortfarande in den här',
  wrappingBody: 'Luckan är öppen, men innehållet är inte här än. Titta in igen om en stund!',
  onlyAvailable: (inLanguage) => `Den här luckan finns bara ${inLanguage}.`,

  firstDoor: 'Den första luckan',
  barbqeDoor: 'bar-b-QE-luckan',
  opensIn: (what) => [`${what} öppnas om `, ''],
  allOpen: 'Alla luckor är öppna. Tack för att du räknade ner med oss, och gott nytt år!',
  daysUnit: 'd',
  eggPlaying: 'Jingle Bells för envisa testare',
  eggStop: 'Stoppa',
};

const fr: Messages = {
  nativeName: 'Français',
  locale: 'fr-FR',
  htmlLang: 'fr',
  inLanguage: { fi: 'en finnois', en: 'en anglais', sv: 'en suédois', fr: 'en français', savo: 'en savonien' },
  languagePicker: 'Langue',

  eyebrow: 'Quality Engineering Finland présente',
  slogan: 'Entièrement automatisé, profondément humain',
  intro:
    "Un mois de décembre plein d'idées, d'inspiration et d'intelligence logicielle de notre équipe AI Application Testing et de la communauté quality engineering de CGI en Finlande. Une case s'ouvre chaque jour à minuit, heure de Finlande.",
  languages: 'Dans les langues de notre équipe :',
  adventDoors: "Cases du calendrier de l'Avent, du 1er au 24 décembre",
  newYearSection: 'Case du Nouvel An, 1er janvier',
  christmas: 'Noël',
  newYear: 'Nouvel An',
  afterChristmas: 'Après Noël, patience… un bar-b-QE pour la nouvelle année !',
  today: "Aujourd'hui",
  footer: 'Fait avec soin par CGI Quality Engineering Finland',
  whoWeAre: 'Qui sommes-nous',
  buildersTitle: 'Bâtisseurs du calendrier',

  door: (n) => `Case ${n}`,
  doorLocked: (n, date) => `Case ${n}, s'ouvre le ${date} à minuit, heure finlandaise`,
  openedSuffix: ', ouverte',
  comingSoonSuffix: ', bientôt disponible',
  lockedTooltip: (date) => `S'ouvre le ${date} à 00 h 00, heure finlandaise`,
  newYearDoor: 'Case du Nouvel An',
  newYearOpen: 'Bonne année ! Ouvrez-moi',
  newYearWait: "La dernière case, après l'attente",

  draft: 'Brouillon',
  close: 'Fermer',
  wrappingTitle: 'Les lutins emballent encore celle-ci',
  wrappingBody: "Cette case est ouverte, mais son contenu n'est pas encore là. Revenez dans un petit moment !",
  onlyAvailable: (inLanguage) => `Cette case n'est disponible qu'${inLanguage}.`,

  firstDoor: 'La première case',
  barbqeDoor: 'La case bar-b-QE',
  opensIn: (what) => [`${what} s'ouvre dans `, ''],
  allOpen: "Toutes les cases sont ouvertes. Merci d'avoir compté avec nous, et bonne année !",
  daysUnit: 'j',
  eggPlaying: 'Jingle Bells, pour les testeurs persévérants',
  eggStop: 'Arrêter',
};

/** Savo dialect: a hidden language, reachable only with ?lang=savo. Doors fall back to Finnish. */
const savo: Messages = {
  nativeName: 'Savo',
  locale: 'fi-FI',
  htmlLang: 'fi-x-savo',
  inLanguage: { fi: 'suomeksi', en: 'englanniksi', sv: 'ruotsiksi', fr: 'ranskaksi', savo: 'savoksi' },
  languagePicker: 'Kieli',

  eyebrow: 'Quality Engineering Finland pistää esille',
  slogan: 'Täysin automoattinen, syvästi inhimillinen',
  intro:
    'Joulukuu täänä oevalluksija, inspiroatiota ja ohjelmistoälyä meijän AI Application Testing -porukalta ja CGI:n quality engineering -väeltä Suomesta. Uus luukku aukee joka ikinen keskiyö Suomen aekoo.',
  languages: 'Meijän porukan kielillä:',
  adventDoors: 'Joulukalenterin luukut 1.–24. joulukuuta',
  newYearSection: 'Uuvenvuojen luukku, 1. tammikuuta',
  christmas: 'Joulu',
  newYear: 'Uus vuos',
  afterChristmas: 'Joulun jälkeen malta vielä vähäsen… uutena vuonna bar-b-QE!',
  today: 'Tänäpänä',
  footer: 'Huolella väkertännä CGI Quality Engineering Finland',
  whoWeAre: 'Ketä myö ollaan',
  buildersTitle: 'Kalenterin väkertäjät',

  door: (n) => `Luukku ${n}`,
  doorLocked: (n, date) => `Luukku ${n}, aukee ${date} keskiyöllä Suomen aekoo`,
  openedSuffix: ', avattu',
  comingSoonSuffix: ', tulloo kohta',
  lockedTooltip: (date) => `Aukee ${date} kello 00.00 Suomen aekoo`,
  newYearDoor: 'Uuvenvuojen luukku',
  newYearOpen: 'Hyvvee uutta vuotta! Avvoo minut',
  newYearWait: 'Viimeine luukku, oottelun perästä',

  draft: 'Luonnos',
  close: 'Pane kiinni',
  wrappingTitle: 'Tontut kiärii tätä vielä pakettiin',
  wrappingBody: 'Luukku on auki, vuan sisältö ee oo vielä täällä. Kahoppa uuvestaan vähän ajan perästä!',
  onlyAvailable: (inLanguage) => `Tämä luukku löötyy vuan ${inLanguage}.`,

  firstDoor: 'Ensimmäine luukku',
  barbqeDoor: 'bar-b-QE-luukku',
  opensIn: (what) => [`${what} aukee `, ' piästä'],
  allOpen: 'Kaekki luukut on auki. Kiitoksija, jotta ootitte meijän kansa, ja hyvvee uutta vuotta!',
  daysUnit: 'pv',
  eggPlaying: 'Jingle Bells sitkeille testoojille',
  eggStop: 'Seis',
};

export const MESSAGES: Record<Lang, Messages> = { fi, en, sv, fr, savo };
