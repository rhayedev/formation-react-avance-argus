# Fiche - Charger une langue à la demande, dater en relatif

**En une phrase** : un `import()` dynamique sort une langue du bundle principal et ne la charge qu'au premier besoin ; `Intl.RelativeTimeFormat` écrit « il y a 2 minutes » dans chaque langue sans clé de traduction.

## Charger l'anglais au premier passage en anglais

```ts
// Seul le français (défaut et repli) est dans le bundle principal.
const loaders: Record<Exclude<Language, "fr">, () => Promise<Translation>> = {
  en: () => import("./en").then((m) => m.en), // Vite en fait un fichier séparé
};

async function loadLanguage(lng: Language) {
  if (lng === "fr" || i18n.hasResourceBundle(lng, "translation")) return;
  i18n.addResourceBundle(lng, "translation", await loaders[lng]());
}

export async function changeLanguage(lng: Language) {
  await loadLanguage(lng);
  await i18n.changeLanguage(lng);
}

// La langue enregistrée est chargée avant le premier rendu : pas d'instant en français.
export const i18nReady = changeLanguage(savedLanguage());
```

```tsx
// main.tsx
void i18nReady.then(() => createRoot(root).render(<App />));
```

- Le sélecteur de langue appelle `changeLanguage`, jamais `i18n.changeLanguage` directement : sinon la langue n'est pas chargée.
- `import type { … } from "./en"` reste permis : il disparaît à la compilation.
- Vérification : `npm run build` affiche un fichier `en-….js`.

**Mesuré sur Argus** : `en-….js` pèse 1 kB, le bundle principal passe de 296 à 295 kB. Le gain est symbolique pour deux petites langues ; il compte avec de nombreuses langues ou de gros fichiers de traduction.

**Les tests.** Un test qui lisait l'anglais dans les ressources chargées au démarrage casse : il doit passer par `changeLanguage`, ou comparer les fichiers `fr.ts` et `en.ts` directement.

## Des dates relatives

```ts
export function formatRelativeTime(timestamp: number, now: number, lng: string) {
  const elapsed = timestamp - now; // négatif : dans le passé
  const format = new Intl.RelativeTimeFormat(lng, { numeric: "auto" });
  for (const [unit, ms] of [["hour", 3_600_000], ["minute", 60_000], ["second", 1_000]] as const) {
    if (Math.abs(elapsed) >= ms) return format.format(Math.round(elapsed / ms), unit);
  }
  return format.format(0, "second");
}
```

| Appel | fr | en |
|---|---|---|
| 0 s | maintenant | now |
| il y a 30 s | il y a 30 secondes | 30 seconds ago |
| il y a 2 min | il y a 2 minutes | 2 minutes ago |
| il y a 2 h | il y a 2 heures | 2 hours ago |

Pièges vérifiés : une valeur positive donne « dans 2 minutes » ; sans `numeric: "auto"`, on obtient « dans 0 seconde » au lieu de « maintenant ».

## À retenir

- `import()` dynamique : un fichier séparé au build, chargé au premier besoin
- `hasResourceBundle`, `addResourceBundle`, puis `changeLanguage`
- Attendre la langue enregistrée avant le premier rendu
- `Intl.RelativeTimeFormat` connaît la grammaire de chaque langue : pas de clé « il y a {{n}} »
