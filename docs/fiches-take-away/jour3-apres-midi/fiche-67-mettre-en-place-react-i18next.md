# Fiche - Mettre en place react-i18next

**En une phrase** : i18next associe des clés à des textes par langue, react-i18next fournit `useTranslation` pour les lire dans les composants, et un peu de TypeScript rend les clés vérifiées à la compilation.

## Définitions

- **Ressource** : l'objet des traductions d'une langue (`{ room: { loading: "Chargement…" } }`).
- **Clé** : le chemin vers un texte (`"room.loading"`).
- **`useTranslation()`** : renvoie `t` (traduire une clé) et `i18n` (langue active, `changeLanguage`). Le composant se re-rend quand la langue change.
- **Langue de repli** (`fallbackLng`) : utilisée quand une clé manque dans la langue active.

## L'essentiel en code

```ts
// src/i18n/index.ts
i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en } },
  lng: savedLanguage(), // localStorage, sinon "fr"
  fallbackLng: "fr",
  interpolation: { escapeValue: false }, // React échappe déjà
});

i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
});
```

```tsx
const { t } = useTranslation();
return <p role="status">{t("room.loading")}</p>;
```

Importer la configuration **dans `main.tsx` et dans `src/test/setup.ts`** : sinon `t` renvoie la clé au lieu du texte.

## Des clés vérifiées par TypeScript

```ts
// en.ts : une clé oubliée ou en trop est une erreur de compilation.
export const en = { /* … */ } satisfies Translation;

// i18next.d.ts : t("room.puzle") ne compile plus, et l'éditeur propose les clés.
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: { translation: Translation };
  }
}
```

## Le piège classique

**Détecter la langue du navigateur** sans y penser : les tests e2e tournent souvent dans un navigateur en anglais et attendent des textes français. Dans Argus, la langue vient du choix enregistré, sinon du français.

**Oublier `lang` sur `<html>`** : les lecteurs d'écran prononcent mal, et la césure se trompe de langue.

## Questions fréquentes

**JSON ou TypeScript pour les traductions ?** TypeScript donne le `satisfies` gratuit. Avec des traducteurs ou une plateforme de traduction, on garde du JSON et un test vérifie que toutes les langues ont les mêmes clés.

**Et les autres bibliothèques ?** react-intl (FormatJS) et Lingui sont les principales alternatives. Le principe (clés, pluriels via Intl, formats) est le même.

## À retenir

- Une configuration importée dans l'application **et** dans les tests
- `escapeValue: false` avec React
- `satisfies` et `CustomTypeOptions` : les clés deviennent vérifiées
- Une langue par défaut explicite, et `<html lang>` qui suit
