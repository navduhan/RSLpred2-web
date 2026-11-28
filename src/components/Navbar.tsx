'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { withBasePath } from '@/lib/base-path';
import { RslpredLogoMark } from './RslpredVisuals';

const NAV_ITEMS = [
  { name: 'Overview', href: '/' },
  { name: 'Predict', href: '/prediction' },
  { name: 'CLI Package', href: '/download' },
  { name: 'Guide', href: '/help' },
];

export default function Navbar() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const lastCollapsedWidth = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return;

    let rafId = 0;

    const syncLayout = () => {
      if (window.getComputedStyle(header).position !== 'sticky') return;

      const currentWidth = header.clientWidth;
      const wasWide = header.classList.contains('is-wide');
      if (!wasWide && lastCollapsedWidth.current > 0 && currentWidth < lastCollapsedWidth.current) {
        return;
      }

      const wasOpen = menu.matches(':popover-open');
      header.classList.add('is-measuring', 'is-wide');
      menu.removeAttribute('popover');

      const fits = inner.scrollWidth <= inner.clientWidth;

      if (fits) {
        lastCollapsedWidth.current = 0;
      } else {
        lastCollapsedWidth.current = currentWidth;
        header.classList.remove('is-wide');
        menu.setAttribute('popover', 'auto');
        if (wasOpen) {
          try {
            menu.showPopover();
          } catch {
            // Ignore concurrent popover transition
          }
        }
      }

      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        header.classList.remove('is-measuring');
      });
    };

    syncLayout();
    const observer = new ResizeObserver(() => syncLayout());
    observer.observe(header);
    observer.observe(menu);

    window.addEventListener('load', syncLayout);
    void document.fonts?.ready?.then(() => syncLayout());

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('load', syncLayout);
    };
  }, []);

  const closeMobileMenu = () => {
    const menu = menuRef.current;
    if (menu && menu.hasAttribute('popover') && menu.matches(':popover-open')) {
      try {
        menu.hidePopover();
      } catch {
        // Ignore
      }
    }
  };

  return (
    <header ref={headerRef} className="site-header is-wide">
      <div
        ref={innerRef}
        className="header-inner mx-auto flex h-[62px] max-w-7xl items-center justify-between gap-5 px-4 sm:px-6 lg:px-8"
      >
        <Link href="/" className="group flex items-center gap-3 text-white no-underline">
          <RslpredLogoMark className="h-9 w-9 shrink-0" />
          <div className="flex items-baseline gap-3">
            <span className="text-xl font-bold tracking-tight text-white group-hover:text-[#f5c451]">
              RSLpred-2.0
            </span>
            <span className="hidden text-sm font-medium text-[#eaf5ec] lg:inline">
              <em>Oryza sativa</em> Subcellular Localization
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <nav className="site-nav" aria-label="Primary">
            <button
              className="menu-button"
              type="button"
              popoverTarget="rslpred-site-menu"
              popoverTargetAction="toggle"
              aria-controls="rslpred-site-menu"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>Menu</span>
            </button>

            <ul id="rslpred-site-menu" ref={menuRef} className="site-menu">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={closeMobileMenu}
                    >
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <a
            href="https://kaabil.net"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-md bg-white px-2.5 py-1 transition-opacity hover:opacity-90 md:inline-flex"
            title="KAABiL Lab · Utah State University"
          >
            <Image
              src={withBasePath('/assets/images/lab_logo_red.png')}
              alt="KAABiL Lab"
              width={86}
              height={24}
              className="h-5 w-auto object-contain"
            />
          </a>
        </div>
      </div>
    </header>
  );
}
