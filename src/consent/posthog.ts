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
export function createPosthogConsentReporter(
  options: PosthogConsentReporterOptions,
): (change: ConsentDecisionChange) => void {
  const host = (options.host ?? "https://us.i.posthog.com").replace(/\/$/, "");
  return ({ analytics, previous }) => {
    const now = new Date().toISOString();
    const body = JSON.stringify({
      api_key: options.key,
      batch: [
        {
          event: "consent_decision",
          properties: {
            token: options.key,
            distinct_id: "consent-anonymous",
            app: options.app,
            choice: analytics ? "accepted" : "rejected",
            previous_choice: previous
              ? previous.analytics
                ? "accepted"
                : "rejected"
              : null,
            consent_version: options.version ?? 1,
            $process_person_profile: false,
            $ip: "0.0.0.0",
            $geoip_disable: true,
          },
          timestamp: now,
        },
      ],
      sent_at: now,
    });
    const fetcher = options.fetchImpl ?? fetch;
    void fetcher(`${host}/e/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      credentials: "omit",
      keepalive: true,
      referrerPolicy: "no-referrer",
    }).catch(() => undefined);
  };
}
