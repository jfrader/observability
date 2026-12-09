export { createPosthogConsentReporter } from "./posthog.js";
function defaultStorage() {
    try {
        return globalThis.localStorage ?? null;
    }
    catch {
        return null;
    }
}
export function createConsentStore(options = {}) {
    const storageKey = options.storageKey ?? "jfrader-consent";
    const version = options.version ?? 1;
    const storage = options.storage === undefined ? defaultStorage() : options.storage;
    const listeners = new Set();
    const openListeners = new Set();
    let memory = null;
    const read = () => {
        let raw = memory;
        try {
            if (storage)
                raw = storage.getItem(storageKey);
        }
        catch {
            // Storage can be blocked; memory keeps the current page consistent.
        }
        if (!raw)
            return null;
        try {
            const parsed = JSON.parse(raw);
            if (parsed.version !== version ||
                typeof parsed.analytics !== "boolean" ||
                typeof parsed.at !== "string") {
                return null;
            }
            return { analytics: parsed.analytics, version: parsed.version, at: parsed.at };
        }
        catch {
            return null;
        }
    };
    const write = (value) => {
        memory = value;
        try {
            if (!storage)
                return;
            if (value === null)
                storage.removeItem(storageKey);
            else
                storage.setItem(storageKey, value);
        }
        catch {
            // Keep the in-memory value when storage rejects writes.
        }
    };
    const notify = () => {
        const decision = read();
        for (const listener of listeners)
            listener(decision);
    };
    return {
        get: read,
        allowsAnalytics: () => read()?.analytics === true,
        setAnalytics(allowed) {
            const previous = read();
            write(JSON.stringify({ analytics: allowed, version, at: new Date().toISOString() }));
            notify();
            if (previous === null || previous.analytics !== allowed) {
                try {
                    options.onDecision?.({ analytics: allowed, previous });
                }
                catch {
                    // A failed record must never block the choice.
                }
            }
        },
        clear() {
            write(null);
            notify();
        },
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        openPreferences() {
            for (const listener of openListeners)
                listener();
        },
        subscribeOpen(listener) {
            openListeners.add(listener);
            return () => openListeners.delete(listener);
        },
    };
}
/**
 * Analytics facade that never loads the provider before consent. Events fired
 * while the chunk is loading are queued; withdrawing consent disables and
 * resets the provider and clears the queue.
 */
export function createGatedAnalytics(options) {
    const { consent, load } = options;
    const maxQueuedEvents = options.maxQueuedEvents ?? 25;
    let provider;
    let loading;
    let queue = [];
    const loadProvider = () => {
        if (!consent.allowsAnalytics())
            return Promise.resolve();
        if (provider) {
            provider.enable?.();
            return Promise.resolve();
        }
        if (loading)
            return loading;
        loading = load()
            .then((loaded) => {
            if (!loaded)
                return;
            if (!consent.allowsAnalytics()) {
                loaded.disable?.();
                loaded.reset?.();
                return;
            }
            provider = loaded;
            provider.enable?.();
            const pending = queue;
            queue = [];
            for (const run of pending)
                run(loaded);
        })
            .catch(() => {
            queue = [];
        })
            .finally(() => {
            loading = undefined;
        });
        return loading;
    };
    const forward = (run) => {
        if (provider) {
            run(provider);
            return;
        }
        if (!consent.allowsAnalytics())
            return;
        if (queue.length < maxQueuedEvents)
            queue.push(run);
        void loadProvider();
    };
    consent.subscribe((decision) => {
        if (decision?.analytics) {
            void loadProvider();
            return;
        }
        queue = [];
        const current = provider;
        provider = undefined;
        current?.disable?.();
        current?.reset?.();
    });
    if (consent.allowsAnalytics())
        void loadProvider();
    return {
        track(event, properties) {
            forward((active) => active.track(event, properties));
        },
        identify(userId, traits) {
            forward((active) => active.identify(userId, traits));
        },
        page(name, properties) {
            forward((active) => active.page?.(name, properties));
        },
        reset() {
            queue = [];
            provider?.reset?.();
        },
        async flush() {
            await provider?.flush?.();
        },
    };
}
//# sourceMappingURL=index.js.map