'use client';

import { useEffect } from 'react';

const STORAGE_KEY = 'akaushik_analytics_consent_v1';

declare global {
  interface Window {
    [key: `ga-disable-${string}`]: boolean | undefined;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    akTrack?: (name: string, params?: Record<string, unknown>) => void;
  }
}

function cleanReferrer(): string {
  if (!document.referrer) return '';
  try {
    const u = new URL(document.referrer);
    const cur = location.hostname.replace(/^www\./, '').toLowerCase();
    const ref = u.hostname.replace(/^www\./, '').toLowerCase();
    if (ref === cur) return '';
    return `${u.origin}/`;
  } catch {
    return '';
  }
}

export function ConsentAnalytics({
  measurementId,
  nonce,
}: {
  measurementId: string;
  nonce?: string;
}) {
  useEffect(() => {
    if (!measurementId) return;
    if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') return;

    let loaded = !!document.querySelector('script[data-visit-analytics]');
    const loadGA = (): void => {
      if (loaded) return;
      loaded = true;
      // Keep attribution without copying search terms, tool values or fragments.
      const page = new URL(location.pathname, location.origin);
      new URLSearchParams(location.search).forEach((value, key) => {
        if (/^utm_/i.test(key)) page.searchParams.append(key, value);
      });
      // Google reads the address bar when people move between pages, so clean it too.
      // No page here uses query terms.
      if (location.search !== page.search) {
        history.replaceState(history.state, '', page.pathname + page.search + location.hash);
      }
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        // gtag.js requires the arguments object.
        window.dataLayer?.push(arguments);
      };
      // Set defaults before initialization, including for automatic page views.
      window.gtag('consent', 'default', {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
      window.gtag('set', {
        page_location: page.href,
        page_referrer: cleanReferrer(),
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        allow_enhanced_conversions: false,
      });
      window.gtag('js', new Date());
      window.gtag('config', measurementId);
      const script = document.createElement('script');
      script.async = true;
      script.dataset.visitAnalytics = measurementId;
      if (nonce) script.nonce = nonce;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
    };

    window.akTrack = (name, params) => {
      if (loaded && !window[`ga-disable-${measurementId}`] && typeof window.gtag === 'function') {
        window.gtag('event', name, params || {});
      }
    };

    const card = document.createElement('div');
    card.className = 'visit-choice';
    card.setAttribute('role', 'region');
    card.setAttribute('aria-label', 'Analytics preferences');
    card.innerHTML = `
      <h2>Can we count this visit?</h2>
      <p>Google Analytics shows me which case studies and articles help. No ads. <a href="/analytics-privacy.txt">Privacy</a></p>
      <div>
        <button type="button" data-c="denied">No thanks</button>
        <button type="button" data-c="granted">Yes, that's fine</button>
      </div>`;

    let opener: HTMLElement | undefined;
    function openCard() {
      document.body.appendChild(card);
    }
    const reopen = (event: MouseEvent) => {
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('[data-privacy-choices]')
          : null;
      if (!link) return;
      event.preventDefault();
      opener = link;
      openCard();
      card.querySelector('button')?.focus();
    };
    document.addEventListener('click', reopen);

    // Saying no also removes the cookies left by an earlier yes.
    function forgetGA(): void {
      const host = location.hostname.replace(/^www\./, '');
      document.cookie.split('; ').forEach((cookie) => {
        const name = cookie.split('=')[0] ?? '';
        if (!/^_ga(_|$)/.test(name)) return;
        document.cookie = `${name}=; path=/; max-age=0`;
        document.cookie = `${name}=; path=/; max-age=0; domain=.${host}`;
      });
    }
    function applyChoice(choice: string | null) {
      card.remove();
      window[`ga-disable-${measurementId}`] = choice !== 'granted';
      if (choice === 'granted') loadGA();
      else forgetGA();
    }
    card.querySelectorAll('button').forEach((button) => {
      button.addEventListener('click', () => {
        const choice = button.dataset.c;
        if (!choice) return;
        try {
          localStorage.setItem(STORAGE_KEY, choice);
        } catch {
          /* Session only. */
        }
        applyChoice(choice);
        opener?.focus({ preventScroll: true });
      });
    });
    const sync = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) applyChoice(event.newValue);
    };
    window.addEventListener('storage', sync);
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* Ask on each page. */
    }
    if (saved === 'granted' || saved === 'denied') applyChoice(saved);
    else openCard();
    return () => {
      document.removeEventListener('click', reopen);
      window.removeEventListener('storage', sync);
      delete window.akTrack;
      card.remove();
    };
  }, [measurementId, nonce]);

  return null;
}
