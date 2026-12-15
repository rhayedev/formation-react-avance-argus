# Fiche - Les pièges de l'internationalisation

**En une phrase** : la plupart des bugs d'i18n ne viennent pas de la bibliothèque mais de trois habitudes : coller des morceaux de phrase, traduire des données, et tester des textes sans fixer la langue.

## 1. Ne jamais concaténer deux traductions

```tsx
// Mauvais : « Supervision desk : 5 rooms running », avec l'espace français avant « : »
{t("app.subtitle")} : {t("app.roomsRunning", { count })}
```

```ts
// Bon : la phrase entière, ponctuation comprise, dans chaque langue
subtitleWithRooms_other: "Poste de supervision : {{count}} salles en cours",
subtitleWithRooms_other: "Supervision desk: {{count}} rooms running",
```

L'ordre des mots, la ponctuation et les espaces appartiennent à chaque langue.

## 2. L'interface se traduit, les données non

Noms de salles, libellés d'énigmes, messages de capteurs : ils viennent du serveur. Dans Argus, interface en anglais, un indice s'affiche « Indice : Look under the rug », parce que le préfixe est écrit par l'API. La bonne pratique : le serveur envoie un **code** et des paramètres, le client traduit.

## 3. Fixer la langue dans les tests

Un test qui cherche « 2 énigme(s) » casse quand le texte devient « 2 énigmes ». Il n'était pas faux : il testait un comportement visible. On le met à jour, et on charge la configuration i18n dans le setup des tests avec une langue fixe, pour que le résultat ne dépende pas de la machine.

```ts
// Vérifier que toutes les langues ont les mêmes clés
expect(keys("en")).toEqual(keys("fr"));
```

## 4. Les petits oublis

- `aria-label`, `placeholder`, `title`, `alt` : ce sont aussi des textes à traduire.
- L'attribut `lang` de `<html>` doit suivre la langue.
- Une clé manquante s'affiche telle quelle (`room.loading`) : les clés typées l'empêchent à la compilation.

## À retenir

- Une phrase = une clé, ponctuation comprise
- On traduit l'interface, pas les données ; le serveur envoie des codes
- Langue fixe dans les tests, et un test qui compare les clés des langues
- Les attributs (`aria-label`, `placeholder`) se traduisent aussi
