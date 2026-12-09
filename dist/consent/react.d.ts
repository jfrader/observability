import { type CSSProperties, type ReactNode } from "react";
import type { ConsentStore } from "./index.js";
type Lang = "es" | "en";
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
export declare function CookieBanner({ store, appName, policyUrl, lang, labels, variant, theme, className, style, }: CookieBannerProps): import("react").JSX.Element | null;
export interface CookieSettingsButtonProps {
    store: ConsentStore;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
}
/** Permanent entry point to change or withdraw consent, e.g. in a footer. */
export declare function CookieSettingsButton({ store, children, className, style, }: CookieSettingsButtonProps): import("react").JSX.Element;
export {};
