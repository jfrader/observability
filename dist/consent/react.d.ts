import { type CSSProperties, type ReactNode } from "react";
import type { ConsentStore } from "./index.js";
type Lang = "es" | "en";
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
export declare function CookieBanner({ store, appName, policyUrl, lang, labels, className, style, }: CookieBannerProps): import("react").JSX.Element | null;
export interface CookieSettingsButtonProps {
    store: ConsentStore;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
}
/** Permanent entry point to change or withdraw consent, e.g. in a footer. */
export declare function CookieSettingsButton({ store, children, className, style, }: CookieSettingsButtonProps): import("react").JSX.Element;
export {};
