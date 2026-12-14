import "@testing-library/jest-dom/vitest"; // matchers toBeInTheDocument, toHaveFocus, toHaveValue...
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup(); // démonte les composants rendus entre deux tests
});
