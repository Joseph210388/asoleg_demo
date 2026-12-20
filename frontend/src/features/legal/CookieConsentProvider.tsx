"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { CookieBanner } from "@/features/legal/CookieBanner";
import {
  hasSeenPortfolioNotice,
  subscribePortfolioNotice,
} from "@/features/legal/portfolio-notice";
import { CookiePreferencesPanel } from "@/features/legal/CookiePreferencesPanel";
import {
  acceptAllCookies,
  hasCookieConsentChoice,
  readCookieConsent,
  rejectOptionalCookies,
  saveCookieConsent,
  subscribeCookieConsent,
  subscribeOpenCookiePreferences,
  type CookieConsentCategories,
  type CookieConsentState,
} from "@/features/legal/cookie-consent";

type CookieConsentContextValue = {
  consent: CookieConsentState | null;
  hasChoice: boolean;
  hasFunctionalConsent: boolean;
  hasThirdPartyConsent: boolean;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (categories: CookieConsentCategories) => void;
  openPreferences: () => void;
};

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

export function useCookieConsent(): CookieConsentContextValue {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error("useCookieConsent debe usarse dentro de CookieConsentProvider");
  }
  return ctx;
}

type CookieConsentProviderProps = {
  children: React.ReactNode;
};

export function CookieConsentProvider({ children }: CookieConsentProviderProps) {
  const [consent, setConsent] = useState<CookieConsentState | null>(null);
  const [hasChoice, setHasChoice] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  // El banner espera a que se cierre el aviso de portfolio para no apilar dos avisos
  const noticeSeen = useSyncExternalStore(subscribePortfolioNotice, hasSeenPortfolioNotice, () => false);

  const sync = useCallback(() => {
    const stored = readCookieConsent();
    const chosen = hasCookieConsentChoice();
    setConsent(stored);
    setHasChoice(chosen);
    setBannerOpen(!chosen);
  }, []);

  useEffect(() => {
    sync();
    return subscribeCookieConsent(sync);
  }, [sync]);

  useEffect(() => {
    return subscribeOpenCookiePreferences(() => {
      setPanelOpen(true);
      setBannerOpen(false);
    });
  }, []);

  const acceptAll = useCallback(() => {
    setConsent(acceptAllCookies());
    setHasChoice(true);
    setBannerOpen(false);
    setPanelOpen(false);
  }, []);

  const rejectOptional = useCallback(() => {
    setConsent(rejectOptionalCookies());
    setHasChoice(true);
    setBannerOpen(false);
    setPanelOpen(false);
  }, []);

  const savePreferences = useCallback((categories: CookieConsentCategories) => {
    setConsent(saveCookieConsent(categories));
    setHasChoice(true);
    setBannerOpen(false);
    setPanelOpen(false);
  }, []);

  const openPreferences = useCallback(() => {
    setPanelOpen(true);
    setBannerOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      consent,
      hasChoice,
      hasFunctionalConsent: consent?.functional === true,
      hasThirdPartyConsent: consent?.thirdParty === true,
      acceptAll,
      rejectOptional,
      savePreferences,
      openPreferences,
    }),
    [acceptAll, consent, hasChoice, openPreferences, rejectOptional, savePreferences],
  );

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
      {bannerOpen && noticeSeen ? (
        <CookieBanner
          onAcceptAll={acceptAll}
          onRejectOptional={rejectOptional}
          onConfigure={openPreferences}
        />
      ) : null}
      <CookiePreferencesPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        initial={{
          necessary: true,
          functional: consent?.functional ?? false,
          thirdParty: consent?.thirdParty ?? false,
        }}
        onSave={savePreferences}
      />
    </CookieConsentContext.Provider>
  );
}
