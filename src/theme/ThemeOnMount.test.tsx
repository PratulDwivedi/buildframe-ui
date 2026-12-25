import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { ThemeOnMount } from "./ThemeOnMount";

const dark = () => document.documentElement.classList.contains("dark");
afterEach(() => { cleanup(); document.documentElement.classList.remove("dark"); window.localStorage.clear(); });

it("follows the visitor's choice, else the site's default", () => {
  render(<ThemeOnMount themeKey="t" />);
  expect(dark()).toBe(false);
  render(<ThemeOnMount themeKey="t" mode="dark" />);
  expect(dark()).toBe(true);
  document.documentElement.classList.remove("dark");
  window.localStorage.setItem("t", "light");
  render(<ThemeOnMount themeKey="t" mode="dark" />);
  expect(dark()).toBe(false);
});
