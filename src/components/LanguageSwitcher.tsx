import { LANGS, MESSAGES, useI18n } from '../lib/i18n';

export function LanguageSwitcher() {
  const { lang, t, setLang } = useI18n();
  return (
    <div className="lang-switcher" role="group" aria-label={t.languagePicker}>
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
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
