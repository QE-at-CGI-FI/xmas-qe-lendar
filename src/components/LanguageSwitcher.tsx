import { LANGS, MESSAGES, useI18n, type Lang } from '../lib/i18n';

export function LanguageSwitcher() {
  const { lang, t, setLang } = useI18n();
  // A hidden language (?lang=savo) shows up as an extra button only while it is in use.
  const codes: readonly Lang[] = (LANGS as readonly Lang[]).includes(lang) ? LANGS : [...LANGS, lang];
  return (
    <div className="lang-switcher" role="group" aria-label={t.languagePicker}>
      {codes.map((code) => (
        <button
          key={code}
          type="button"
          lang={MESSAGES[code].htmlLang}
          className="lang-switcher__option"
          aria-pressed={code === lang}
          aria-label={MESSAGES[code].nativeName}
          title={MESSAGES[code].nativeName}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
