/**
 * Every piece of page text, in the languages of our team.
 * Door content is translated separately, next to each door's Markdown.
 *
 * Translations were drafted with AI: native speakers, please review!
 */

export const LANGS = ['fi', 'en', 'sv', 'fr'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'en';

export interface Messages {
  /** Language name in the language itself, for the switcher. */
  nativeName: string;
  /** BCP 47 locale for dates. */
  locale: string;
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
  legendLabel: string;
  today: string;
  readyToOpen: string;
  openedByYou: string;
  notYet: string;
  footer: string;
  whoWeAre: string;
  whoWeAreTitle: string;
  whoWeAreIntro: string;
  mixUsUp: string;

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
}

const en: Messages = {
  nativeName: 'English',
  locale: 'en-GB',
  inLanguage: { fi: 'in Finnish', en: 'in English', sv: 'in Swedish', fr: 'in French' },
  languagePicker: 'Language',

  eyebrow: 'Quality Engineering Finland presents',
  slogan: 'Fully automated, deeply human',
  intro:
    '24 days of insights, inspiration and software intelligence from our AI Application Testing team and the CGI quality engineering community in Finland. A new door opens every midnight, Finnish time.',
  languages: 'In the languages of our team:',
  adventDoors: 'Advent doors, 1 to 24 December',
  newYearSection: 'New year door, 1 January',
  christmas: 'Christmas',
  newYear: 'New Year',
  afterChristmas: 'After Christmas, wait for it… bar-b-QE for the new year!',
  legendLabel: 'Door colours',
  today: 'Today',
  readyToOpen: 'Ready to open',
  openedByYou: 'Opened by you',
  notYet: 'Not yet',
  footer: 'Made with care by CGI Quality Engineering Finland',
  whoWeAre: 'Who we are',
  whoWeAreTitle: 'Who we are',
  whoWeAreIntro: 'The people who made this calendar. In random order, and mixed up again every time you look.',
  mixUsUp: 'Mix us up again',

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
};

const fi: Messages = {
  nativeName: 'Suomi',
  locale: 'fi-FI',
  inLanguage: { fi: 'suomeksi', en: 'englanniksi', sv: 'ruotsiksi', fr: 'ranskaksi' },
  languagePicker: 'Kieli',

  eyebrow: 'Quality Engineering Finland esittää',
  slogan: 'Täysin automatisoitu, syvästi inhimillinen',
  intro:
    '24 päivää oivalluksia, inspiraatiota ja ohjelmistoälyä AI Application Testing -tiimiltämme ja CGI:n quality engineering -yhteisöltä Suomessa. Uusi luukku aukeaa joka keskiyö Suomen aikaa.',
  languages: 'Tiimimme kielillä:',
  adventDoors: 'Joulukalenterin luukut 1.–24. joulukuuta',
  newYearSection: 'Uudenvuoden luukku, 1. tammikuuta',
  christmas: 'Joulu',
  newYear: 'Uusi vuosi',
  afterChristmas: 'Joulun jälkeen malta vielä hetki… uutena vuonna bar-b-QE!',
  legendLabel: 'Luukkujen värit',
  today: 'Tänään',
  readyToOpen: 'Avattavissa',
  openedByYou: 'Avaamasi',
  notYet: 'Ei vielä',
  footer: 'Huolella tehnyt CGI Quality Engineering Finland',
  whoWeAre: 'Keitä olemme',
  whoWeAreTitle: 'Keitä olemme',
  whoWeAreIntro: 'Tämän kalenterin tekijät. Satunnaisessa järjestyksessä, ja uudelleen sekoitettuna joka kerta kun katsot.',
  mixUsUp: 'Sekoita meidät uudelleen',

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
};

const sv: Messages = {
  nativeName: 'Svenska',
  locale: 'sv-FI',
  inLanguage: { fi: 'på finska', en: 'på engelska', sv: 'på svenska', fr: 'på franska' },
  languagePicker: 'Språk',

  eyebrow: 'Quality Engineering Finland presenterar',
  slogan: 'Helt automatiserad, djupt mänsklig',
  intro:
    '24 dagar av insikter, inspiration och mjukvaruintelligens från vårt AI Application Testing-team och CGI:s quality engineering-community i Finland. En ny lucka öppnas varje midnatt, finsk tid.',
  languages: 'På vårt teams språk:',
  adventDoors: 'Julkalenderns luckor, 1–24 december',
  newYearSection: 'Nyårsluckan, 1 januari',
  christmas: 'Jul',
  newYear: 'Nyår',
  afterChristmas: 'Efter julen, vänta lite till… bar-b-QE till nyår!',
  legendLabel: 'Luckornas färger',
  today: 'I dag',
  readyToOpen: 'Redo att öppnas',
  openedByYou: 'Öppnad av dig',
  notYet: 'Inte än',
  footer: 'Gjord med omsorg av CGI Quality Engineering Finland',
  whoWeAre: 'Vilka vi är',
  whoWeAreTitle: 'Vilka vi är',
  whoWeAreIntro: 'Människorna bakom den här kalendern. I slumpmässig ordning, och omblandade varje gång du tittar.',
  mixUsUp: 'Blanda om oss igen',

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
};

const fr: Messages = {
  nativeName: 'Français',
  locale: 'fr-FR',
  inLanguage: { fi: 'en finnois', en: 'en anglais', sv: 'en suédois', fr: 'en français' },
  languagePicker: 'Langue',

  eyebrow: 'Quality Engineering Finland présente',
  slogan: 'Entièrement automatisé, profondément humain',
  intro:
    "24 jours d'idées, d'inspiration et d'intelligence logicielle de notre équipe AI Application Testing et de la communauté quality engineering de CGI en Finlande. Une case s'ouvre chaque jour à minuit, heure de Finlande.",
  languages: 'Dans les langues de notre équipe :',
  adventDoors: "Cases du calendrier de l'Avent, du 1er au 24 décembre",
  newYearSection: 'Case du Nouvel An, 1er janvier',
  christmas: 'Noël',
  newYear: 'Nouvel An',
  afterChristmas: 'Après Noël, patience… un bar-b-QE pour la nouvelle année !',
  legendLabel: 'Couleurs des cases',
  today: "Aujourd'hui",
  readyToOpen: 'Prête à ouvrir',
  openedByYou: 'Ouverte par vous',
  notYet: 'Pas encore',
  footer: 'Fait avec soin par CGI Quality Engineering Finland',
  whoWeAre: 'Qui sommes-nous',
  whoWeAreTitle: 'Qui sommes-nous ?',
  whoWeAreIntro: 'Les personnes derrière ce calendrier, dans un ordre aléatoire, remélangé à chaque fois que vous regardez.',
  mixUsUp: 'Mélangez-nous encore',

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
};

export const MESSAGES: Record<Lang, Messages> = { fi, en, sv, fr };
