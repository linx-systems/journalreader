import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useThemeStore } from "../themeStore";
import { LIGHT_THEME, createCustomTheme } from "../../lib/theme";

const initialState = useThemeStore.getState();
const NOW = new Date("2024-01-01T00:00:00Z");

beforeEach(() => {
  localStorage.clear();
  useThemeStore.setState(initialState, true);
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

it("follows the system colour scheme by default", () => {
  const state = useThemeStore.getState();
  expect(state.followSystem).toBe(true);
  expect(state.currentThemeId).toBe("dark");
});

it("setTheme updates currentThemeId and disables followSystem", () => {
  const store = useThemeStore.getState();
  store.setFollowSystem(true);
  store.setTheme("light");

  const state = useThemeStore.getState();
  expect(state.currentThemeId).toBe("light");
  expect(state.followSystem).toBe(false);
});

it("followSystem uses system dark theme preference", () => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: true,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
    addListener: () => {},
    removeListener: () => {},
  }));

  const store = useThemeStore.getState();
  store.setFollowSystem(true);

  const theme = store.getCurrentTheme();
  expect(theme.id).toBe("dark");
});

it("followSystem uses system light theme preference", () => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
    addListener: () => {},
    removeListener: () => {},
  }));

  const store = useThemeStore.getState();
  store.setFollowSystem(true);

  const theme = store.getCurrentTheme();
  expect(theme.id).toBe("light");
});

it("adds and updates custom themes", () => {
  const store = useThemeStore.getState();
  const custom = createCustomTheme(LIGHT_THEME, { id: "custom-1", name: "Custom" });
  store.addCustomTheme(custom);
  store.updateCustomTheme("custom-1", { name: "Updated" });

  const updated = store.getAllThemes().find((t) => t.id === "custom-1");
  expect(updated?.name).toBe("Updated");
  expect(updated?.isBuiltIn).toBe(false);
});

it("deleteCustomTheme removes custom themes and resets current theme", () => {
  const store = useThemeStore.getState();
  const custom = createCustomTheme(LIGHT_THEME, { id: "custom-2", name: "Custom 2" });
  store.addCustomTheme(custom);
  store.setTheme("custom-2");

  store.deleteCustomTheme("custom-2");

  const state = useThemeStore.getState();
  expect(state.customThemes).toHaveLength(0);
  expect(state.currentThemeId).toBe("dark");
});

it("duplicateTheme creates a copy", () => {
  const store = useThemeStore.getState();
  const duplicated = store.duplicateTheme("light");

  expect(duplicated).not.toBeNull();
  expect(duplicated?.id).toBe(`custom-${Date.now()}`);
  expect(duplicated?.name).toBe("Light (Copy)");
  const state = useThemeStore.getState();
  expect(state.customThemes).toContainEqual(duplicated);
});

it("importTheme adds a validated theme with a new id", () => {
  const store = useThemeStore.getState();
  store.importTheme(LIGHT_THEME);

  const state = useThemeStore.getState();
  const imported = state.customThemes.find((t) => t.id === `imported-${Date.now()}`);
  expect(imported).toBeDefined();
  expect(imported?.isBuiltIn).toBe(false);
});

it("getCurrentTheme falls back to dark theme when current theme not found", () => {
  const store = useThemeStore.getState();
  // Set an invalid theme ID
  useThemeStore.setState({ currentThemeId: "non-existent-theme", followSystem: false });

  const theme = store.getCurrentTheme();
  expect(theme.id).toBe("dark");
});

it("addCustomTheme does nothing when theme validation fails", () => {
  const store = useThemeStore.getState();
  const invalidTheme = { id: "invalid" } as never;
  store.addCustomTheme(invalidTheme);

  const state = useThemeStore.getState();
  expect(state.customThemes).toHaveLength(0);
});

it("deleteCustomTheme does nothing when trying to delete built-in theme", () => {
  const store = useThemeStore.getState();
  // Try to delete a built-in theme by ID - should do nothing
  store.deleteCustomTheme("light");

  const themes = store.getAllThemes();
  expect(themes.find((t) => t.id === "light")).toBeDefined();
});

it("deleteCustomTheme does nothing when theme not found", () => {
  const store = useThemeStore.getState();
  const custom = createCustomTheme(LIGHT_THEME, { id: "custom-to-delete", name: "Will Delete" });
  store.addCustomTheme(custom);

  // Try to delete non-existent theme
  store.deleteCustomTheme("non-existent");

  const state = useThemeStore.getState();
  expect(state.customThemes).toHaveLength(1);
});

it("duplicateTheme returns null when theme not found", () => {
  const store = useThemeStore.getState();
  const result = store.duplicateTheme("non-existent-theme");
  expect(result).toBeNull();
});

it("importTheme does nothing when theme validation fails", () => {
  const store = useThemeStore.getState();
  const invalidTheme = { id: "invalid" } as never;
  store.importTheme(invalidTheme);

  const state = useThemeStore.getState();
  expect(state.customThemes).toHaveLength(0);
});
