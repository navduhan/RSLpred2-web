'use client';

import Script from 'next/script';
import { useCallback, useEffect, useRef, useState } from 'react';
import { withBasePath } from '@/lib/base-path';

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  remove: (widgetId: string) => void;
  reset: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export default function TurnstileWidget({
  siteKey,
  onToken,
  onRequirementChange,
  resetKey,
}: {
  siteKey: string;
  onToken: (token: string) => void;
  onRequirementChange?: (required: boolean) => void;
  resetKey: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<string | undefined>(undefined);
  const [loaded, setLoaded] = useState(false);
  const [resolvedSiteKey, setResolvedSiteKey] = useState(
    siteKey && !siteKey.includes('replace-') ? siteKey : '',
  );

  useEffect(() => {
    let active = true;
    fetch(withBasePath('/api/security-config'), { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((cfg: { turnstileRequired?: boolean; turnstileSiteKey?: string } | null) => {
        if (!active || !cfg) return;
        const activeKey = cfg.turnstileRequired ? cfg.turnstileSiteKey || '' : '';
        setResolvedSiteKey(activeKey);
        onRequirementChange?.(Boolean(activeKey));
      })
      .catch(() => {
        if (!active) return;
        const fallback = siteKey && !siteKey.includes('replace-') ? siteKey : '';
        setResolvedSiteKey(fallback);
        onRequirementChange?.(Boolean(fallback));
      });
    return () => {
      active = false;
    };
  }, [onRequirementChange, siteKey]);

  const renderWidget = useCallback(() => {
    if (!resolvedSiteKey || !loaded || !containerRef.current || !window.turnstile || widgetRef.current) return;
    widgetRef.current = window.turnstile.render(containerRef.current, {
      sitekey: resolvedSiteKey,
      callback: (token: string) => onToken(token),
      'expired-callback': () => onToken(''),
      'error-callback': () => onToken(''),
      theme: 'light',
    });
  }, [loaded, onToken, resolvedSiteKey]);

  useEffect(() => {
    renderWidget();
    return () => {
      if (widgetRef.current && window.turnstile) window.turnstile.remove(widgetRef.current);
      widgetRef.current = undefined;
    };
  }, [renderWidget]);

  useEffect(() => {
    if (resetKey > 0 && widgetRef.current && window.turnstile) window.turnstile.reset(widgetRef.current);
  }, [resetKey]);

  if (!resolvedSiteKey) return null;

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setLoaded(true)}
      />
      <div ref={containerRef} className="min-h-[65px]" aria-label="Anti-bot verification" />
    </>
  );
}
