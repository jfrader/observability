import type { AnalyticsProvider } from "../types.js";
export { createPosthogConsentReporter } from "./posthog.js";
export type { PosthogConsentReporterOptions } from "./posthog.js";
/** Persisted consent decision. Versioning lets a new policy re-ask. */
export interface ConsentDecision {
    readonly analytics: boolean;
    readonly version: number;
    readonly at: string;
}
export interface ConsentStorage {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
}
export interface ConsentDecisionChange {
    readonly analytics: boolean;
    readonly previous: ConsentDecision | null;
}
export interface ConsentStoreOptions {
    /** localStorage key. Use one per app so two apps on one origin stay independent. */
    storageKey?: string;
    /** Bump when the policy or the providers change and consent must be asked again. */
    version?: number;
    /** Inject for tests; defaults to `globalThis.localStorage` when available. */
    storage?: ConsentStorage | null;
    /** Called once per explicit decision or change; never for the same value. */
    onDecision?: (change: ConsentDecisionChange) => void;
}
export interface ConsentStore {
    get(): ConsentDecision | null;
    allowsAnalytics(): boolean;
    setAnalytics(allowed: boolean): void;
    clear(): void;
    subscribe(listener: (decision: ConsentDecision | null) => void): () => void;
    /** Ask a mounted banner to reopen in its preferences view. */
    openPreferences(): void;
    subscribeOpen(listener: () => void): () => void;
}
export declare function createConsentStore(options?: ConsentStoreOptions): ConsentStore;
export interface GatedAnalyticsOptions {
    consent: ConsentStore;
    /** Called only after analytics consent. Import the provider SDK here. */
    load: () => Promise<AnalyticsProvider | undefined>;
    /** Cap for events fired before the provider chunk resolves. */
    maxQueuedEvents?: number;
}
/**
 * Analytics facade that never loads the provider before consent. Events fired
 * while the chunk is loading are queued; withdrawing consent disables and
 * resets the provider and clears the queue.
 */
export declare function createGatedAnalytics(options: GatedAnalyticsOptions): AnalyticsProvider;
