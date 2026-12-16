import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { en } from "./en";
import { fr } from "./fr";

export const languages = { fr: "Français", en: "English" } as const;
export type Language = keyof typeof languages;

const STORAGE_KEY = "argus.lang";

function savedLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "fr" || saved === "en") return saved;
  } catch {
    // localStorage indisponible (navigation privée, tests) : on garde la langue par défaut.
  }
  // Pas de détection du navigateur : l'application et ses tests e2e restent en français par défaut.
  return "fr";
}

i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en } },
  lng: savedLanguage(),
  fallbackLng: "fr",
  // React échappe déjà le texte : inutile (et nuisible) de le faire deux fois.
  interpolation: { escapeValue: false },
});

i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
  try {
    localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    // Préférence non enregistrée : sans conséquence.
  }
});
document.documentElement.lang = i18n.language;

/**
 * Défi i18n : pour l'instant, les deux langues sont chargées au démarrage.
 * Objectif : ne charger en.ts qu'au premier passage en anglais (import dynamique),
 * puis basculer. Les tests : npm run test:defis -- i18n
 */
export async function changeLanguage(lng: Language): Promise<void> {
  await i18n.changeLanguage(lng);
}

export default i18n;
