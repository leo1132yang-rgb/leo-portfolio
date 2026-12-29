'use client';
import { useLayoutEffect, useSyncExternalStore } from 'react';
import { isJourneyViewport, journeyMedia, layoutTop } from '@/lib/mobileJourney';
function subscribe(change: () => void) {
  const media = window.matchMedia(journeyMedia);
  media.addEventListener('change', change);
  return () => media.removeEventListener('change', change);
}
export function useMobileViewport() {
  return useSyncExternalStore(subscribe, isJourneyViewport, () => false);
}

// On rotation keep the line the reader was looking at under the navigation.
// Only cache layout on reflow. Mobile address bars often resize height on scroll.
export function useReadingPosition() {
  useLayoutEffect(() => {
    if (!isJourneyViewport()) return;
    const main = document.querySelector('main');
    const header = document.querySelector<HTMLElement>('header.site-nav');
    if (!main || !header) return;
    const measure = () => Array.from(main.querySelectorAll<HTMLElement>(
      '#home, #featured, #browse-title, #working, [data-profile-copy] p, #timeline, [data-timeline-entry], #current-focus, [data-discipline], .projects-gallery__card, [id^=contents-] a, [data-chapter], [data-film], article',
    )).filter(node => node.offsetHeight && !node.closest('[inert]'))
      .map(node => ({ node, top: layoutTop(node) }));
    let width = innerWidth;
    let y = scrollY;
    let edge = header.offsetHeight;
    let marks = measure();
    const scroll = () => {
      if (width === innerWidth) y = scrollY;
    };
    const observer = new ResizeObserver(() => {
      if (width !== innerWidth && y > 0 && !document.querySelector('dialog[open]')) {
        const mark = marks.findLast(item => item.top <= y + edge + 20);
        if (mark?.node.isConnected && mark.node.offsetHeight) {
          const offset = Math.min(y + edge - mark.top, mark.node.offsetHeight * .8);
          window.scrollTo({ top: layoutTop(mark.node) + offset - header.offsetHeight, behavior: 'instant' });
        }
      }
      width = innerWidth;
      y = scrollY;
      edge = header.offsetHeight;
      marks = measure();
    });
    observer.observe(main);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scroll);
    };
  }, []);
}
