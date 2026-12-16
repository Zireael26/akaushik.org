'use client';

import { useEffect } from 'react';

const STORAGE_KEY = 'akaushik_analytics_consent_v1';

declare global {
  interface Window {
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

    let loaded = false;
    const loadGA = () => {
      if (loaded) return;
      loaded = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = (...args: unknown[]) => {
        window.dataLayer?.push(args);
      };
      window.gtag('js', new Date());
      window.gtag('config', measurementId, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
      window.gtag('event', 'page_view', {
        page_location: `${location.origin}${location.pathname}`,
        page_referrer: cleanReferrer(),
      });
      const script = document.createElement('script');
      script.async = true;
      if (nonce) script.nonce = nonce;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
    };

    window.akTrack = (name, params) => {
      if (loaded && typeof window.gtag === 'function') {
        window.gtag('event', name, params || {});
      }
    };

    let saved = '';
    try {
      saved = localStorage.getItem(STORAGE_KEY) || '';
    } catch {
      saved = '';
    }
    if (saved === 'granted') {
      loadGA();
      return;
    }
    if (saved === 'denied') return;

    const bar = document.createElement('aside');
    bar.setAttribute('aria-label', 'Analytics preferences');
    bar.style.cssText =
      'position:fixed;bottom:14px;right:14px;z-index:99;max-width:340px;padding:12px 14px;background:#0F1218;color:#F5F7FA;border:1px solid #3A4659;font:13px/1.45 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.22)';
    bar.innerHTML =
      '<p style="margin:0 0 10px">Allow optional Google Analytics to measure case-study and article reads? No ad signals or cross-site tracking.</p><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" data-c="denied" style="background:transparent;color:#F5F7FA;border:1px solid rgba(255,255,255,.35);padding:5px 10px;cursor:pointer;font:inherit">Decline</button><button type="button" data-c="granted" style="background:#F5F7FA;color:#0F1218;border:0;padding:5px 10px;cursor:pointer;font:inherit;font-weight:700">Accept</button></div>';
    bar.onclick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const choice = target?.dataset?.c;
      if (!choice) return;
      try {
        localStorage.setItem(STORAGE_KEY, choice);
      } catch {
        // ignore storage errors
      }
      bar.remove();
      if (choice === 'granted') loadGA();
    };
    document.body.appendChild(bar);
    return () => {
      bar.remove();
    };
  }, [measurementId, nonce]);

  return null;
}
