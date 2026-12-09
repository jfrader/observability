import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from "react";
const COPY = {
    es: {
        message: (appName) => `Analítica opcional en ${appName}. No es necesaria para usarlo.`,
        policy: "Política",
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
        message: (appName) => `Optional analytics in ${appName}. It is not required to use it.`,
        policy: "Policy",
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
const styles = {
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
        font: "13px/1.45 ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
    },
    inner: {
        maxWidth: 1080,
        margin: "0 auto",
        padding: "10px 16px",
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
        justifyContent: "space-between",
        flexWrap: "wrap",
    },
    text: { margin: 0, maxWidth: 620 },
    link: { color: "var(--consent-accent, #2f6f4f)" },
    actions: { display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" },
    button: {
        font: "inherit",
        fontSize: 13,
        cursor: "pointer",
        borderRadius: 7,
        padding: "7px 11px",
        border: "1px solid var(--consent-line, #dcd3c5)",
        background: "transparent",
        color: "inherit",
    },
    primary: {
        font: "inherit",
        fontSize: 13,
        cursor: "pointer",
        borderRadius: 7,
        padding: "7px 11px",
        border: "1px solid var(--consent-accent, #2f6f4f)",
        background: "var(--consent-accent, #2f6f4f)",
        color: "var(--consent-accent-ink, #fff)",
    },
    linkButton: {
        font: "inherit",
        fontSize: 13,
        cursor: "pointer",
        border: 0,
        background: "transparent",
        color: "inherit",
        textDecoration: "underline",
        padding: "7px 4px",
    },
    prefs: {
        borderTop: "1px solid var(--consent-line, #dcd3c5)",
        background: "var(--consent-bg, #fffdf8)",
    },
    prefsInner: { maxWidth: 1080, margin: "0 auto", padding: "10px 16px 14px" },
    row: {
        display: "flex",
        gap: 14,
        alignItems: "flex-start",
        justifyContent: "space-between",
        padding: "6px 0",
    },
    rowText: { display: "block" },
    small: { display: "block", opacity: 0.75, fontSize: 12, marginTop: 2 },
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
function resolveLang(lang) {
    if (lang)
        return lang;
    if (typeof document !== "undefined") {
        return document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "es";
    }
    return "es";
}
export function CookieBanner({ store, appName, policyUrl, lang, labels, variant = "card", theme, className, style, }) {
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
    if (!visible)
        return null;
    const copy = COPY[resolveLang(lang)];
    const text = {
        ...copy,
        ...Object.fromEntries(Object.entries(labels ?? {}).filter(([, value]) => value !== undefined)),
    };
    const isCard = variant === "card";
    const cardStyle = isCard
        ? {
            left: "50%",
            right: "auto",
            bottom: 16,
            width: "calc(100% - 32px)",
            maxWidth: 560,
            transform: "translateX(-50%)",
            border: "1px solid var(--consent-line, #dcd3c5)",
            borderRadius: "var(--consent-radius, 16px)",
            boxShadow: "var(--consent-shadow, 0 12px 40px rgba(0, 0, 0, 0.18))",
            overflow: "hidden",
        }
        : {};
    const themeStyle = {
        ...(theme?.background ? { "--consent-bg": theme.background } : {}),
        ...(theme?.ink ? { "--consent-ink": theme.ink } : {}),
        ...(theme?.line ? { "--consent-line": theme.line } : {}),
        ...(theme?.accent ? { "--consent-accent": theme.accent } : {}),
        ...(theme?.accentInk ? { "--consent-accent-ink": theme.accentInk } : {}),
        ...(theme?.radius ? { "--consent-radius": theme.radius } : {}),
        ...(theme?.shadow ? { "--consent-shadow": theme.shadow } : {}),
        ...(theme?.fontFamily ? { fontFamily: theme.fontFamily } : {}),
    };
    const innerStyle = isCard ? { ...styles.inner, padding: "13px 15px", gap: 10 } : styles.inner;
    const textStyle = isCard ? { ...styles.text, flex: "1 1 260px" } : styles.text;
    const actionsStyle = isCard ? { ...styles.actions, flex: "0 0 auto" } : styles.actions;
    return (_jsxs("div", { className: className, style: { ...styles.banner, ...cardStyle, ...themeStyle, ...style }, role: "region", "aria-label": text.policy, children: [_jsxs("div", { style: innerStyle, children: [_jsxs("p", { style: textStyle, children: [text.message(appName), " ", _jsx("a", { style: styles.link, href: policyUrl, children: text.policy }), "."] }), _jsxs("div", { style: actionsStyle, children: [_jsx("button", { type: "button", style: styles.primary, onClick: () => {
                                    store.setAnalytics(true);
                                    close();
                                }, children: text.accept }), _jsx("button", { type: "button", style: styles.button, onClick: () => {
                                    store.setAnalytics(false);
                                    close();
                                }, children: text.reject }), _jsx("button", { type: "button", style: styles.linkButton, onClick: () => setPrefsOpen((open) => !open), children: text.preferences })] })] }), prefsOpen ? (_jsx("div", { style: styles.prefs, children: _jsxs("div", { style: styles.prefsInner, children: [_jsxs("div", { style: styles.row, children: [_jsxs("span", { style: styles.rowText, children: [_jsx("b", { children: text.analytics }), _jsx("small", { style: styles.small, children: text.analyticsDescription })] }), _jsx("button", { type: "button", role: "switch", "aria-checked": analytics, "aria-label": text.analytics, style: {
                                        ...styles.switch,
                                        background: analytics
                                            ? "var(--consent-accent, #2f6f4f)"
                                            : "var(--consent-switch-off, #cfc6b6)",
                                    }, onClick: () => setAnalytics((value) => !value), children: _jsx("span", { style: { ...styles.knob, left: analytics ? 21 : 3 } }) })] }), _jsx("p", { style: { ...styles.small, margin: "8px 0 14px" }, children: text.necessary }), _jsxs("div", { style: styles.actions, children: [_jsx("button", { type: "button", style: styles.primary, onClick: () => {
                                        store.setAnalytics(analytics);
                                        close();
                                    }, children: text.save }), _jsx("button", { type: "button", style: styles.button, onClick: () => {
                                        store.setAnalytics(false);
                                        close();
                                    }, children: text.rejectAll })] })] }) })) : null] }));
}
/** Permanent entry point to change or withdraw consent, e.g. in a footer. */
export function CookieSettingsButton({ store, children, className, style, }) {
    return (_jsx("button", { type: "button", className: className, style: style, onClick: () => store.openPreferences(), children: children ?? "Cookies" }));
}
//# sourceMappingURL=react.js.map