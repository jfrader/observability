import { describe, expect, it, vi } from "vitest";
import { createConsentStore, createGatedAnalytics, type ConsentStorage } from "../src/consent/index.js";
import type { AnalyticsProvider } from "../src/types.js";

function memoryStorage(): ConsentStorage {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
}

function fakeProvider(): AnalyticsProvider & {
  track: ReturnType<typeof vi.fn>;
  enable: ReturnType<typeof vi.fn>;
  disable: ReturnType<typeof vi.fn>;
  reset: ReturnType<typeof vi.fn>;
} {
  return {
    track: vi.fn(),
    identify: vi.fn(),
    reset: vi.fn(),
    enable: vi.fn(),
    disable: vi.fn(),
    flush: vi.fn(async () => {}),
  } as unknown as AnalyticsProvider & {
    track: ReturnType<typeof vi.fn>;
    enable: ReturnType<typeof vi.fn>;
    disable: ReturnType<typeof vi.fn>;
    reset: ReturnType<typeof vi.fn>;
  };
}

describe("consent store", () => {
  it("starts undecided and stores an explicit choice", () => {
    const store = createConsentStore({ storage: memoryStorage(), storageKey: "app-consent" });
    expect(store.get()).toBeNull();
    expect(store.allowsAnalytics()).toBe(false);

    store.setAnalytics(true);
    expect(store.allowsAnalytics()).toBe(true);
    expect(store.get()).toMatchObject({ analytics: true, version: 1 });

    store.setAnalytics(false);
    expect(store.allowsAnalytics()).toBe(false);
  });

  it("ignores a decision from an older policy version", () => {
    const storage = memoryStorage();
    storage.setItem(
      "app-consent",
      JSON.stringify({ analytics: true, version: 0, at: "2026-01-01T00:00:00.000Z" }),
    );
    const store = createConsentStore({ storage, storageKey: "app-consent", version: 1 });
    expect(store.get()).toBeNull();
    expect(store.allowsAnalytics()).toBe(false);
  });

  it("reports the first decision and later changes, not repeats", () => {
    const onDecision = vi.fn();
    const store = createConsentStore({ storage: memoryStorage(), onDecision });

    store.setAnalytics(true);
    expect(onDecision).toHaveBeenCalledWith({ analytics: true, previous: null });

    store.setAnalytics(true);
    expect(onDecision).toHaveBeenCalledTimes(1);

    store.setAnalytics(false);
    expect(onDecision).toHaveBeenLastCalledWith({
      analytics: false,
      previous: expect.objectContaining({ analytics: true }),
    });
  });

  it("notifies subscribers and opens preferences", () => {
    const store = createConsentStore({ storage: memoryStorage() });
    const changes = vi.fn();
    const open = vi.fn();
    store.subscribe(changes);
    store.subscribeOpen(open);

    store.setAnalytics(true);
    store.openPreferences();

    expect(changes).toHaveBeenCalledWith(expect.objectContaining({ analytics: true }));
    expect(open).toHaveBeenCalledOnce();
  });
});

describe("gated analytics", () => {
  it("does not load the provider before consent", async () => {
    const store = createConsentStore({ storage: memoryStorage() });
    const load = vi.fn(async () => fakeProvider());
    const analytics = createGatedAnalytics({ consent: store, load });

    analytics.track("pageview");
    await Promise.resolve();
    expect(load).not.toHaveBeenCalled();

    store.setAnalytics(true);
    await Promise.resolve();
    await Promise.resolve();
    expect(load).toHaveBeenCalledOnce();
  });

  it("flushes events queued while the provider loads", async () => {
    const store = createConsentStore({ storage: memoryStorage() });
    const provider = fakeProvider();
    let resolveLoad: ((value: AnalyticsProvider) => void) | undefined;
    const load = vi.fn(
      () =>
        new Promise<AnalyticsProvider>((resolve) => {
          resolveLoad = resolve;
        }),
    );
    const analytics = createGatedAnalytics({ consent: store, load });

    store.setAnalytics(true);
    analytics.track("queued_event", { ok: true });
    resolveLoad?.(provider);
    await Promise.resolve();
    await Promise.resolve();

    expect(provider.track).toHaveBeenCalledWith("queued_event", { ok: true });
  });

  it("disables and clears the provider when consent is withdrawn", async () => {
    const store = createConsentStore({ storage: memoryStorage() });
    const provider = fakeProvider();
    const analytics = createGatedAnalytics({ consent: store, load: async () => provider });

    store.setAnalytics(true);
    await Promise.resolve();
    await Promise.resolve();
    expect(provider.enable).toHaveBeenCalled();

    store.setAnalytics(false);
    expect(provider.disable).toHaveBeenCalledOnce();
    expect(provider.reset).toHaveBeenCalledOnce();

    analytics.track("after_withdraw");
    expect(provider.track).not.toHaveBeenCalledWith("after_withdraw", undefined);
  });
});
