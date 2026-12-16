import "i18next";
import type { Translation } from "./fr";

// Les clés deviennent typées : t("room.puzle") est une erreur de compilation, avec autocomplétion.
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: { translation: Translation };
  }
}
