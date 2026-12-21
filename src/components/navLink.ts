import type React from 'react';
import { pathForTab } from '../seo';

/**
 * Props for a real <a href> that still navigates in-app on a plain click.
 * Real links let Google discover every page; ctrl/cmd-click still opens a new tab.
 */
export function linkProps(href: string, go: () => void) {
  return {
    href,
    onClick: (e: React.MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      go();
    },
  };
}

export function tabLink(tabId: string, go: (tabId: string) => void) {
  return linkProps(pathForTab(tabId), () => go(tabId));
}
