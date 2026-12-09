// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import React from "react";
import { createConsentStore, type ConsentStorage } from "../src/consent/index.js";
import { CookieBanner, CookieSettingsButton } from "../src/consent/react.js";

afterEach(() => {
  cleanup();
});

function memoryStorage(): ConsentStorage {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
}

function setup() {
  const store = createConsentStore({ storage: memoryStorage(), storageKey: "test-consent" });
  render(
    <CookieBanner
      store={store}
      appName="Civiku"
      policyUrl="https://gurisitos.games/privacy"
      lang="es"
    />,
  );
  return store;
}

describe("CookieBanner", () => {
  it("appears before a choice and accepts analytics", async () => {
    const store = setup();
    expect(await screen.findByText(/analítica opcional/i)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Aceptar" }));
    expect(store.allowsAnalytics()).toBe(true);
    expect(screen.queryByText(/analítica opcional/i)).toBeNull();
  });

  it("rejects without opening preferences", async () => {
    const store = setup();
    await screen.findByText(/analítica opcional/i);
    fireEvent.click(screen.getByRole("button", { name: "Rechazar" }));
    expect(store.allowsAnalytics()).toBe(false);
    expect(screen.queryByText(/analítica opcional/i)).toBeNull();
  });

  it("reopens preferences and saves a toggle", async () => {
    const store = setup();
    await screen.findByText(/analítica opcional/i);
    act(() => store.openPreferences());
    const toggle = screen.getByRole("switch", { name: "Analítica" });
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole("button", { name: "Guardar preferencias" }));
    expect(store.allowsAnalytics()).toBe(true);
  });

  it("is a labelled region with equal-weight choices and an on-demand preferences panel", async () => {
    setup();
    const region = await screen.findByRole("region", { name: "Analítica opcional" });
    const accept = screen.getByRole("button", { name: "Aceptar" });
    const reject = screen.getByRole("button", { name: "Rechazar" });
    expect(accept.className).toBe(reject.className);
    expect(accept.getAttribute("style")).toBeNull();

    const preferences = screen.getByRole("button", { name: "Preferencias" });
    expect(preferences.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("switch")).toBeNull();
    fireEvent.click(preferences);
    expect(preferences.getAttribute("aria-expanded")).toBe("true");
    const panel = document.getElementById(preferences.getAttribute("aria-controls") ?? "");
    expect(panel && region.contains(panel)).toBe(true);
  });

  it("maps the theme onto custom properties", async () => {
    const store = createConsentStore({ storage: memoryStorage(), storageKey: "test-consent-theme" });
    render(
      <CookieBanner
        store={store}
        appName="Trucoshi"
        policyUrl="https://example.test/privacy"
        lang="en"
        theme={{ background: "#0b0e0c", ink: "#f2efe6", accent: "#67d68b", fontFamily: "serif" }}
      />,
    );
    const region = await screen.findByRole("region", { name: "Optional analytics" });
    expect(region.style.getPropertyValue("--consent-bg")).toBe("#0b0e0c");
    expect(region.style.getPropertyValue("--consent-accent")).toBe("#67d68b");
    expect(region.style.getPropertyValue("--consent-font")).toBe("serif");
    expect(region.style.getPropertyValue("--consent-line")).toBe("");
  });
});

describe("CookieSettingsButton", () => {
  it("opens the banner in preferences mode", async () => {
    const store = createConsentStore({ storage: memoryStorage(), storageKey: "test-consent-2" });
    render(
      <>
        <CookieBanner store={store} appName="Civiku" policyUrl="https://example.test/privacy" lang="es" />
        <CookieSettingsButton store={store}>Cookies</CookieSettingsButton>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Cookies" }));
    expect(await screen.findByText(/analítica opcional/i)).toBeTruthy();
    expect(screen.getByRole("switch", { name: "Analítica" })).toBeTruthy();
  });
});
