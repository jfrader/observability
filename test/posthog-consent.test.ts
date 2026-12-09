import { describe, expect, it, vi } from "vitest";
import { createPosthogConsentReporter } from "../src/consent/posthog.js";

describe("PostHog consent reporter", () => {
  it("sends one anonymous consent record, not a product event", async () => {
    const fetchImpl = vi.fn(async () => new Response("", { status: 200 }));
    const report = createPosthogConsentReporter({
      key: "phc_test",
      host: "https://us.i.posthog.com/",
      app: "Civiku",
      version: 1,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    report({ analytics: false, previous: null });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://us.i.posthog.com/e/");
    expect(init.credentials).toBe("omit");
    const body = JSON.parse(String(init.body));
    expect(body.api_key).toBe("phc_test");
    expect(body.batch).toHaveLength(1);
    expect(body.batch[0]).toMatchObject({
      event: "consent_decision",
      properties: {
        app: "Civiku",
        choice: "rejected",
        previous_choice: null,
        consent_version: 1,
        distinct_id: "consent-anonymous",
        $process_person_profile: false,
        $ip: "0.0.0.0",
        $geoip_disable: true,
      },
    });
  });

  it("records a change from accepted to rejected", async () => {
    const fetchImpl = vi.fn(async () => new Response("", { status: 200 }));
    const report = createPosthogConsentReporter({
      key: "phc_test",
      app: "Civiku",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    report({ analytics: false, previous: { analytics: true, version: 1, at: "2026-01-01T00:00:00.000Z" } });

    const body = JSON.parse(String((fetchImpl.mock.calls[0] as [string, RequestInit])[1].body));
    expect(body.batch[0].properties).toMatchObject({
      choice: "rejected",
      previous_choice: "accepted",
    });
  });
});
