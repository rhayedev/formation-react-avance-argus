import { useTranslation } from "react-i18next";
import { languages, type Language } from "../i18n";

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();

  return (
    <label className="language-switcher">
      {t("app.language")}{" "}
      <select
        value={i18n.resolvedLanguage}
        onChange={(e) => void i18n.changeLanguage(e.target.value)}
      >
        {(Object.keys(languages) as Language[]).map((lng) => (
          <option key={lng} value={lng}>
            {languages[lng]}
          </option>
        ))}
      </select>
    </label>
  );
}
