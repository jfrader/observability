import { useCallback, useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import type { ConsentStore } from "./index.js";

type Lang = "es" | "en";

interface Copy {
  title: string;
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
    title: "Analítica opcional",
    message: (appName) => `Medimos el uso de ${appName} para mejorarlo.`,
    policy: "Política de privacidad",
    accept: "Aceptar",
    reject: "Rechazar",
    preferences: "Preferencias",
    analytics: "Analítica",
    analyticsDescription: "Eventos de uso y páginas visitadas. Sin grabación de sesiones.",
    necessary: "Las cookies necesarias no se pueden desactivar.",
    save: "Guardar preferencias",
    rejectAll: "Rechazar todo",
  },
  en: {
    title: "Optional analytics",
    message: (appName) => `We measure how ${appName} is used to improve it.`,
    policy: "Privacy policy",
    accept: "Accept",
    reject: "Reject",
    preferences: "Preferences",
    analytics: "Analytics",
    analyticsDescription: "Usage events and pages visited. No session recording.",
    necessary: "Necessary cookies cannot be disabled.",
    save: "Save preferences",
    rejectAll: "Reject all",
  },
};

const ROOT = "jfo-consent";

/** Theme values arrive as `--consent-*` custom properties on the root element. */
const CSS = `
.${ROOT}{--c-bg:var(--consent-bg,#fffdf8);--c-ink:var(--consent-ink,#2b2620);--c-accent:var(--consent-accent,#2f6f4f);--c-line:var(--consent-line,color-mix(in srgb,var(--c-ink) 18%,transparent));--c-muted:color-mix(in srgb,var(--c-ink) 74%,var(--c-bg));--c-radius:var(--consent-radius,14px);--c-gutter:16px;position:fixed;z-index:2147483000;box-sizing:border-box;left:16px;bottom:max(16px,env(safe-area-inset-bottom));width:min(400px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;padding:16px 18px 16px calc(18px + var(--c-gutter));background:var(--c-bg);color:var(--c-ink);border:1px solid var(--c-line);border-radius:var(--c-radius);box-shadow:var(--consent-shadow,0 1px 2px rgb(0 0 0/.04),0 12px 32px -18px rgb(0 0 0/.4));font-family:var(--consent-font,inherit);font-size:14px;line-height:1.55;text-align:start;animation:${ROOT}-in .2s ease-out}
.${ROOT} *{box-sizing:border-box}
.${ROOT} p{margin:0}
.${ROOT}__title{position:relative;font-size:15px;font-weight:600;line-height:1.4}
.${ROOT}__title::before{content:"";position:absolute;left:calc(-1 * var(--c-gutter));top:calc(.7em - 3.5px);width:7px;height:7px;border-radius:50%;background:var(--c-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--c-accent) 22%,transparent)}
.${ROOT}__body{margin-top:4px;color:var(--c-muted)}
.${ROOT}__body a{color:inherit;text-decoration:underline 1px var(--c-accent);text-underline-offset:3px}
.${ROOT}__actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:14px}
.${ROOT}__choice{display:flex;flex:1 1 auto;flex-wrap:wrap;gap:8px}
.${ROOT}__btn{flex:1 1 6.5rem;min-width:max-content;min-height:38px;padding:0 14px;font:inherit;font-weight:500;color:inherit;background:transparent;border:1px solid color-mix(in srgb,var(--c-ink) 30%,transparent);border-radius:calc(var(--c-radius) * .55);cursor:pointer;transition:background-color .15s,border-color .15s}
.${ROOT}__btn:hover{background:color-mix(in srgb,var(--c-ink) 7%,transparent);border-color:color-mix(in srgb,var(--c-ink) 48%,transparent)}
.${ROOT}__more{min-height:38px;padding:0 2px;font:inherit;color:var(--c-muted);background:none;border:0;cursor:pointer;text-decoration:underline 1px var(--c-line);text-underline-offset:3px}
.${ROOT}__more:hover,.${ROOT}__more[aria-expanded=true]{color:var(--c-ink);text-decoration-color:currentColor}
.${ROOT} :is(button,a):focus-visible{outline:2px solid var(--c-accent);outline-offset:2px}
.${ROOT}__prefs{margin-top:16px;padding-top:14px;border-top:1px solid var(--c-line)}
.${ROOT}__row{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}
.${ROOT}__label{font-weight:600}
.${ROOT}__small{display:block;margin-top:2px;font-size:13px;color:var(--c-muted)}
.${ROOT}__prefs>.${ROOT}__small{margin-top:12px}
.${ROOT}__switch{position:relative;flex:0 0 auto;width:38px;height:22px;margin-top:1px;padding:0;border:0;border-radius:999px;background:color-mix(in srgb,var(--c-ink) 26%,transparent);cursor:pointer;transition:background-color .15s}
.${ROOT}__switch[aria-checked=true]{background:var(--c-accent)}
.${ROOT}__switch>span{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:var(--c-bg);transition:transform .15s}
.${ROOT}__switch[aria-checked=true]>span{transform:translateX(16px);background:var(--consent-accent-ink,var(--c-bg))}
.${ROOT}[data-variant=bar]{left:0;bottom:0;width:100%;border-width:1px 0 0;border-radius:0;box-shadow:none;padding:12px max(16px,calc(50vw - 540px)) max(12px,env(safe-area-inset-bottom)) calc(max(16px,calc(50vw - 540px)) + var(--c-gutter))}
.${ROOT}[data-variant=bar] .${ROOT}__main{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 32px}
.${ROOT}[data-variant=bar] .${ROOT}__main>.${ROOT}__actions{flex:0 1 auto;margin-top:0}
@media (max-width:480px){.${ROOT}[data-variant=card]{left:12px;bottom:max(12px,env(safe-area-inset-bottom));width:calc(100vw - 24px);max-height:calc(100dvh - 24px);padding:14px 16px 16px calc(16px + var(--c-gutter))}}
@keyframes ${ROOT}-in{from{opacity:0;transform:translateY(6px)}}
@media (prefers-reduced-motion:reduce){.${ROOT},.${ROOT} *{animation:none;transition:none}}
`;

export interface CookieBannerLabels {
  title?: string;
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

/** Any CSS color or length; omitted values fall back to neutral defaults. */
export interface CookieBannerTheme {
  /** Card surface. */
  background?: string;
  /** Text color; muted text, borders and the switch track derive from it. */
  ink?: string;
  /** Hairline borders; defaults to `ink` at low opacity. */
  line?: string;
  /** Status dot, link underline, focus ring and the active switch. */
  accent?: string;
  /** Switch knob when on; defaults to `background`. */
  accentInk?: string;
  /** Defaults to the font inherited from the app. */
  fontFamily?: string;
  /** Card radius as a CSS length; buttons use about half of it. */
  radius?: string;
  shadow?: string;
}

export interface CookieBannerProps {
  store: ConsentStore;
  appName: string;
  policyUrl: string;
  lang?: Lang;
  labels?: CookieBannerLabels;
  /** `card` floats a compact card; `bar` is the full-width strip. */
  variant?: "card" | "bar";
  theme?: CookieBannerTheme;
  className?: string;
  style?: CSSProperties;
}

const THEME_VARS: Record<keyof CookieBannerTheme, string> = {
  background: "--consent-bg",
  ink: "--consent-ink",
  line: "--consent-line",
  accent: "--consent-accent",
  accentInk: "--consent-accent-ink",
  fontFamily: "--consent-font",
  radius: "--consent-radius",
  shadow: "--consent-shadow",
};

function themeStyle(theme?: CookieBannerTheme): CSSProperties {
  return Object.fromEntries(
    (Object.keys(THEME_VARS) as (keyof CookieBannerTheme)[])
      .filter((key) => theme?.[key] !== undefined)
      .map((key) => [THEME_VARS[key], theme?.[key]]),
  ) as CSSProperties;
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
  variant = "card",
  theme,
  className,
  style,
}: CookieBannerProps) {
  const [visible, setVisible] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const id = useId();
  const titleId = `${id}-title`;
  const prefsId = `${id}-prefs`;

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

  const decide = (allowAnalytics: boolean) => {
    store.setAnalytics(allowAnalytics);
    close();
  };

  return (
    <div
      className={className ? `${ROOT} ${className}` : ROOT}
      data-variant={variant}
      style={{ ...themeStyle(theme), ...style }}
      role="region"
      aria-labelledby={titleId}
    >
      <style>{CSS}</style>
      <div className={`${ROOT}__main`}>
        <div>
          <p id={titleId} className={`${ROOT}__title`}>
            {text.title}
          </p>
          <p className={`${ROOT}__body`}>
            {text.message(appName)} <a href={policyUrl}>{text.policy}</a>
          </p>
        </div>
        <div className={`${ROOT}__actions`}>
          <div className={`${ROOT}__choice`}>
            <button type="button" className={`${ROOT}__btn`} onClick={() => decide(true)}>
              {text.accept}
            </button>
            <button type="button" className={`${ROOT}__btn`} onClick={() => decide(false)}>
              {text.reject}
            </button>
          </div>
          <button
            type="button"
            className={`${ROOT}__more`}
            aria-expanded={prefsOpen}
            aria-controls={prefsId}
            onClick={() => setPrefsOpen((open) => !open)}
          >
            {text.preferences}
          </button>
        </div>
      </div>

      {prefsOpen ? (
        <div id={prefsId} className={`${ROOT}__prefs`}>
          <div className={`${ROOT}__row`}>
            <span>
              <span className={`${ROOT}__label`}>{text.analytics}</span>
              <small className={`${ROOT}__small`}>{text.analyticsDescription}</small>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={analytics}
              aria-label={text.analytics}
              className={`${ROOT}__switch`}
              onClick={() => setAnalytics((value) => !value)}
            >
              <span />
            </button>
          </div>
          <small className={`${ROOT}__small`}>{text.necessary}</small>
          <div className={`${ROOT}__actions`}>
            <div className={`${ROOT}__choice`}>
              <button type="button" className={`${ROOT}__btn`} onClick={() => decide(analytics)}>
                {text.save}
              </button>
              <button type="button" className={`${ROOT}__btn`} onClick={() => decide(false)}>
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
