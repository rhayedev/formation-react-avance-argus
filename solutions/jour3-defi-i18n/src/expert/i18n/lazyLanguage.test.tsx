import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { LanguageSwitcher } from "../../components/LanguageSwitcher";
import i18n, { changeLanguage } from "../../i18n";
import { formatRelativeTime } from "../../i18n/relativeTime";
// Le texte du fichier, tel quel (import ?raw de Vite) : pour vérifier comment en.ts est importé.
import i18nSource from "../../i18n/index.ts?raw";

// Ne modifiez pas ces tests : faites-les passer.

afterEach(async () => {
  await changeLanguage("fr");
});

describe("Défi i18n, partie 1 : charger l'anglais à la demande", () => {
  it("1. au démarrage, seul le français est chargé", () => {
    expect(i18n.hasResourceBundle("fr", "translation")).toBe(true);
    expect(i18n.hasResourceBundle("en", "translation")).toBe(false);
  });

  it("2. en.ts n'est pas importé statiquement (sinon il reste dans le bundle principal)", () => {
    expect(i18nSource).not.toMatch(/^import\s+(?!type\b)[^;]*from\s+["']\.\/en["']/m);
  });

  it("3. changeLanguage('en') charge l'anglais, puis bascule l'interface et l'attribut lang", async () => {
    await changeLanguage("en");
    expect(i18n.hasResourceBundle("en", "translation")).toBe(true);
    expect(i18n.t("feed.empty")).toBe("No events yet.");
    expect(document.documentElement.lang).toBe("en");
  });

  it("4. le sélecteur de langue passe par le chargement à la demande", async () => {
    const user = userEvent.setup();
    render(<LanguageSwitcher />);
    await user.selectOptions(screen.getByRole("combobox"), "en");
    expect(await screen.findByText(/Language/)).toBeInTheDocument();
  });
});

describe("Défi i18n, partie 2 : des dates relatives avec Intl", () => {
  const now = Date.UTC(2026, 11, 16, 14, 0, 0);

  it("5. en français", () => {
    expect(formatRelativeTime(now, now, "fr")).toBe("maintenant");
    expect(formatRelativeTime(now - 30_000, now, "fr")).toBe("il y a 30 secondes");
    expect(formatRelativeTime(now - 2 * 60_000, now, "fr")).toBe("il y a 2 minutes");
    expect(formatRelativeTime(now - 2 * 3_600_000, now, "fr")).toBe("il y a 2 heures");
  });

  it("6. en anglais", () => {
    expect(formatRelativeTime(now - 2 * 60_000, now, "en")).toBe("2 minutes ago");
    expect(formatRelativeTime(now - 2 * 3_600_000, now, "en")).toBe("2 hours ago");
  });
});
