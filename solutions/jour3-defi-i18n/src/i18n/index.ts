import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { fr, type Translation } from "./fr";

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

// Seul le français (langue par défaut et de repli) est dans le bundle principal.
// Les autres langues sont des imports dynamiques : Vite en fait des fichiers séparés.
const loaders: Record<Exclude<Language, "fr">, () => Promise<Translation>> = {
  en: () => import("./en").then((m) => m.en),
};

async function loadLanguage(lng: Language): Promise<void> {
  if (lng === "fr" || i18n.hasResourceBundle(lng, "translation")) return;
  i18n.addResourceBundle(lng, "translation", await loaders[lng]());
}

void i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr } },
  lng: "fr",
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

/** Charge la langue si besoin (une seule fois), puis bascule. */
export async function changeLanguage(lng: Language): Promise<void> {
  await loadLanguage(lng);
  await i18n.changeLanguage(lng);
}

/** Langue enregistrée chargée : main.tsx attend cette promesse avant le premier rendu (pas de flash en français). */
export const i18nReady = changeLanguage(savedLanguage());

export default i18n;
