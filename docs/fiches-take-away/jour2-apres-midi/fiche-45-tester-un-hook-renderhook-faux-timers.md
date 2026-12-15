# Fiche - Tester un hook : `renderHook`, faux timers et `act`

**En une phrase** : un hook ne s'appelle qu'à l'intérieur d'un composant, donc `renderHook` crée un composant hôte minimal pour l'exécuter, les faux timers de Vitest contrôlent le temps, et `act` garantit que les mises à jour de state sont traitées avant l'assertion.

## Définitions

- **`renderHook(() => useX(...))`** : exécute le hook dans un composant hôte et expose son résultat dans `result.current`.
- **Faux timers** : `vi.useFakeTimers()` remplace `setTimeout` et `setInterval` par des horloges contrôlées manuellement.
- **`vi.advanceTimersByTime(ms)`** : avance l'horloge simulée.
- **`act(...)`** : exécute du code et attend que React ait traité les mises à jour de state qui en découlent.

## Exemple : `useCountdown`

```tsx
import { renderHook, act } from "@testing-library/react";
import { vi, describe, it, expect, afterEach } from "vitest";

describe("useCountdown", () => {
  afterEach(() => { vi.useRealTimers(); });   // ne pas contaminer les tests suivants

  it("décrémente chaque seconde et s'arrête à 0", () => {
    vi.useFakeTimers();
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(2, onExpire));

    expect(result.current).toBe(2);

    act(() => { vi.advanceTimersByTime(1000); });
    expect(result.current).toBe(1);

    act(() => { vi.advanceTimersByTime(1000); });
    expect(result.current).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });
});
```

## Le piège classique : une seconde par `act`

`useCountdown` arme son timer suivant **une fois le rendu fait**, quand `secondsLeft` a changé. Un seul `act(() => vi.advanceTimersByTime(2000))` ne fait avancer le décompte que d'**une seconde** : le deuxième timer n'existe pas encore pendant ce bloc. On avance **une seconde à la fois**, dans des `act` séparés, comme ci-dessus.

Autres pièges :

- **Oublier `vi.useRealTimers()`** dans un `afterEach` : les timers simulés fuient dans les tests suivants.
- **Lire `result.current` hors de `act`** après une mise à jour : valeur non à jour ou avertissement de React.
- **Passer un callback instable** (`onExpire` recréé) : avec `useEffectEvent` (fiche 15) ce n'est pas un problème pour le hook, mais pour le test il suffit de passer une `vi.fn()` créée une fois.

## Pourquoi des faux timers

Sans eux, tester un minuteur de 2 secondes prendrait réellement 2 secondes, et un minuteur de 10 minutes rendrait le test inutilisable. Le temps devient une **donnée du test**, pas une attente.

## Questions fréquentes

**Peut-on tester un hook via un composant ?** Oui, et c'est parfois préférable quand le hook n'a de sens qu'avec une interface. `renderHook` convient quand la logique est autonome.

**`rerender` ?** `renderHook` retourne `rerender(nouveauxArguments)` pour simuler un changement de props du hook.

## À retenir

- `renderHook` exécute un hook dans un composant hôte, résultat dans `result.current`
- `vi.useFakeTimers()` + `vi.advanceTimersByTime` contrôlent le temps
- `act` autour de tout ce qui provoque des mises à jour de state
- Une seconde par `act` pour `useCountdown`, et `vi.useRealTimers()` en `afterEach`
