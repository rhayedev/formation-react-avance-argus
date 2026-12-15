# Fiche - Pluriels, dates et nombres avec Intl

**En une phrase** : les règles de pluriel et les formats de date ou de nombre dépendent de la langue ; le navigateur les connaît déjà via `Intl`, et i18next s'en sert pour choisir la bonne forme.

## Les pluriels

```ts
// fr.ts
events_one: "{{count}} événement",
events_other: "{{count}} événements",
```

```tsx
t("room.events", { count: room.events.length });
```

i18next demande la forme du nombre à `Intl.PluralRules`, puis lit la clé suffixée.

| Nombre | `Intl.PluralRules("fr")` | `Intl.PluralRules("en")` |
|---|---|---|
| 0 | `one` : « 0 événement » | `other` : « 0 events » |
| 1 | `one` | `one` |
| 2 | `other` | `other` |

**En français, 0 est au singulier.** Personne n'a à le coder : la règle vient de la langue. D'autres langues ont jusqu'à six formes (`zero`, `one`, `two`, `few`, `many`, `other`) ; seules les ressources s'allongent.

## Les dates

```tsx
const { i18n } = useTranslation();
const timeFormat = useMemo(
  () => new Intl.DateTimeFormat(i18n.resolvedLanguage, { timeStyle: "medium" }),
  [i18n.resolvedLanguage],
);
// fr : 14:05:12   en : 2:05:12 PM
```

`toLocaleTimeString()` sans argument suit la langue **du navigateur**, pas celle de l'interface.

## Les durées relatives et les nombres

```ts
new Intl.RelativeTimeFormat("fr", { numeric: "auto" }).format(-2, "minute"); // "il y a 2 minutes"
new Intl.NumberFormat("fr").format(1234.5); // "1 234,5"
```

## Le piège classique

**« énigme(s) »** : ni du français correct, ni traduisible. Toujours une clé par forme, et `count`.

**Créer un formateur `Intl` à chaque rendu** dans une longue liste : il se construit une fois par langue (`useMemo`, ou une fonction mise en cache).

## À retenir

- `count` + suffixes `_one` / `_other` : la forme vient d'`Intl.PluralRules`
- 0 est au singulier en français, au pluriel en anglais
- Passer la langue de l'interface à `Intl.DateTimeFormat`, `RelativeTimeFormat`, `NumberFormat`
