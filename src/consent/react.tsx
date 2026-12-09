import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import type { ConsentStore } from "./index.js";

type Lang = "es" | "en";

interface Copy {
  message: (appName: string) => string;
  policy: string;
  accept: string;
  reject: string;
  preferences: string;
  analytics: string;
  analyticsDescription: string;
  necessary: string;
  save: string;
  rejectAll: string;
}

const COPY: Record<Lang, Copy> = {
  es: {
    message: (appName) =>
      `Usamos analítica opcional para saber qué funciona y qué no en ${appName}. No es necesaria para usarlo. Podés aceptarla o rechazarla, y cambiarla cuando quieras.`,
    policy: "Política de privacidad y cookies",
    accept: "Aceptar",
    reject: "Rechazar",
    preferences: "Preferencias",
    analytics: "Analítica",
    analyticsDescription:
      "Eventos de uso, páginas visitadas y tipo de dispositivo. Sin grabación de sesiones.",
    necessary:
      "Las cookies necesarias no se pueden desactivar: sin ellas no se recuerda tu elección.",
    save: "Guardar preferencias",
    rejectAll: "Rechazar todo",
  },
  en: {
    message: (appName) =>
      `We use optional analytics to learn what works and what does not in ${appName}. It is not required to use it. You can accept or reject it, and change it at any time.`,
    policy: "Privacy and cookie policy",
    accept: "Accept",
    reject: "Reject",
    preferences: "Preferences",
    analytics: "Analytics",
    analyticsDescription:
      "Usage events, pages visited and device type. No session recording.",
    necessary:
      "Necessary cookies cannot be disabled: without them your choice is not remembered.",
    save: "Save preferences",
    rejectAll: "Reject all",
  },
};

const styles: Record<string, CSSProperties> = {
  banner: {
    position: "fixed",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2147483000,
    background: "var(--consent-bg, #fffdf8)",
    color: "var(--consent-ink, #2b2620)",
    borderTop: "1px solid var(--consent-line, #dcd3c5)",
    boxShadow: "0 -8px 24px rgba(0, 0, 0, 0.10)",
    font: "14px/1.5 ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
  inner: {
    maxWidth: 1080,
    margin: "0 auto",
    padding: "16px 20px",
    display: "flex",
    gap: 16,
    alignItems: "flex-start",
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  text: { margin: 0, maxWidth: 680 },
  link: { color: "var(--consent-accent, #2f6f4f)" },
  actions: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" },
  button: {
    font: "inherit",
    fontSize: 14,
    cursor: "pointer",
    borderRadius: 8,
    padding: "9px 14px",
    border: "1px solid var(--consent-line, #dcd3c5)",
    background: "transparent",
    color: "inherit",
  },
  primary: {
    font: "inherit",
    fontSize: 14,
    cursor: "pointer",
    borderRadius: 8,
    padding: "9px 14px",
    border: "1px solid var(--consent-accent, #2f6f4f)",
    background: "var(--consent-accent, #2f6f4f)",
    color: "var(--consent-accent-ink, #fff)",
  },
  linkButton: {
    font: "inherit",
    fontSize: 14,
    cursor: "pointer",
    border: 0,
    background: "transparent",
    color: "inherit",
    textDecoration: "underline",
    padding: "9px 6px",
  },
  prefs: {
    borderTop: "1px solid var(--consent-line, #dcd3c5)",
    background: "var(--consent-bg, #fffdf8)",
  },
  prefsInner: { maxWidth: 1080, margin: "0 auto", padding: "14px 20px 18px" },
  row: {
    display: "flex",
    gap: 14,
    alignItems: "flex-start",
    justifyContent: "space-between",
    padding: "10px 0",
  },
  rowText: { display: "block" },
  small: { display: "block", opacity: 0.75, fontSize: 13, marginTop: 2 },
  switch: {
    width: 42,
    height: 24,
    borderRadius: 999,
    border: 0,
    padding: 0,
    background: "var(--consent-switch-off, #cfc6b6)",
    position: "relative",
    cursor: "pointer",
    flex: "0 0 auto",
  },
  knob: {
    position: "absolute",
    top: 3,
    width: 18,
    height: 18,
    borderRadius: "50%",
    background: "#fff",
    transition: "left .15s",
  },
};

export interface CookieBannerLabels {
  policy?: string;
  accept?: string;
  reject?: string;
  preferences?: string;
  analytics?: string;
  analyticsDescription?: string;
  necessary?: string;
  save?: string;
  rejectAll?: string;
}

export interface CookieBannerProps {
  store: ConsentStore;
  appName: string;
  policyUrl: string;
  lang?: Lang;
  labels?: CookieBannerLabels;
  className?: string;
  style?: CSSProperties;
}

function resolveLang(lang?: Lang): Lang {
  if (lang) return lang;
  if (typeof document !== "undefined") {
    return document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "es";
  }
  return "es";
}

export function CookieBanner({
  store,
  appName,
  policyUrl,
  lang,
  labels,
  className,
  style,
}: CookieBannerProps) {
  const [visible, setVisible] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    setVisible(store.get() === null);
    setAnalytics(store.allowsAnalytics());
    return store.subscribeOpen(() => {
      setAnalytics(store.allowsAnalytics());
      setPrefsOpen(true);
      setVisible(true);
    });
  }, [store]);

  const close = useCallback(() => {
    setVisible(false);
    setPrefsOpen(false);
  }, []);

  if (!visible) return null;

  const copy = COPY[resolveLang(lang)];
  const text = {
    ...copy,
    ...Object.fromEntries(Object.entries(labels ?? {}).filter(([, value]) => value !== undefined)),
  } as Copy;

  return (
    <div
      className={className}
      style={{ ...styles.banner, ...style }}
      role="region"
      aria-label={text.policy}
    >
      <div style={styles.inner}>
        <p style={styles.text}>
          {text.message(appName)}{" "}
          <a style={styles.link} href={policyUrl}>
            {text.policy}
          </a>
          .
        </p>
        <div style={styles.actions}>
          <button
            type="button"
            style={styles.primary}
            onClick={() => {
              store.setAnalytics(true);
              close();
            }}
          >
            {text.accept}
          </button>
          <button
            type="button"
            style={styles.button}
            onClick={() => {
              store.setAnalytics(false);
              close();
            }}
          >
            {text.reject}
          </button>
          <button type="button" style={styles.linkButton} onClick={() => setPrefsOpen((open) => !open)}>
            {text.preferences}
          </button>
        </div>
      </div>

      {prefsOpen ? (
        <div style={styles.prefs}>
          <div style={styles.prefsInner}>
            <div style={styles.row}>
              <span style={styles.rowText}>
                <b>{text.analytics}</b>
                <small style={styles.small}>{text.analyticsDescription}</small>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={analytics}
                aria-label={text.analytics}
                style={{
                  ...styles.switch,
                  background: analytics
                    ? "var(--consent-accent, #2f6f4f)"
                    : "var(--consent-switch-off, #cfc6b6)",
                }}
                onClick={() => setAnalytics((value) => !value)}
              >
                <span style={{ ...styles.knob, left: analytics ? 21 : 3 }} />
              </button>
            </div>
            <p style={{ ...styles.small, margin: "8px 0 14px" }}>{text.necessary}</p>
            <div style={styles.actions}>
              <button
                type="button"
                style={styles.primary}
                onClick={() => {
                  store.setAnalytics(analytics);
                  close();
                }}
              >
                {text.save}
              </button>
              <button
                type="button"
                style={styles.button}
                onClick={() => {
                  store.setAnalytics(false);
                  close();
                }}
              >
                {text.rejectAll}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export interface CookieSettingsButtonProps {
  store: ConsentStore;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** Permanent entry point to change or withdraw consent, e.g. in a footer. */
export function CookieSettingsButton({
  store,
  children,
  className,
  style,
}: CookieSettingsButtonProps) {
  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={() => store.openPreferences()}
    >
      {children ?? "Cookies"}
    </button>
  );
}
