import type { ConsentDecisionChange } from "./index.js";
export interface PosthogConsentReporterOptions {
    /** The app's existing PostHog project key. */
    key: string;
    /** Defaults to `https://us.i.posthog.com`. */
    host?: string;
    /** App name stored on the event. */
    app: string;
    /** Consent policy version stored on the event. */
    version?: number;
    /** Inject for tests. */
    fetchImpl?: typeof fetch;
}
/**
 * Reports one anonymous consent decision to the app's PostHog project.
 *
 * This is a consent record, not product analytics: no cookie, no persistent
 * identifier, no person profile and no client IP. It is safe to call on reject.
 */
export declare function createPosthogConsentReporter(options: PosthogConsentReporterOptions): (change: ConsentDecisionChange) => void;
