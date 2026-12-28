'use client';
import { useSyncExternalStore } from 'react';
import { isJourneyViewport, journeyMedia } from '@/lib/mobileJourney';
function subscribe(change: () => void) {
  const media = window.matchMedia(journeyMedia);
  media.addEventListener('change', change);
  return () => media.removeEventListener('change', change);
}
export function useMobileViewport() {
  return useSyncExternalStore(subscribe, isJourneyViewport, () => false);
}
