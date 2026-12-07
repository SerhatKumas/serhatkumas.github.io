import { useSyncExternalStore } from 'react';

const query = '(prefers-reduced-motion: reduce)';

function subscribe(callback: () => void) {
  const preference = window.matchMedia(query);
  preference.addEventListener('change', callback);
  return () => preference.removeEventListener('change', callback);
}

function getPreference() {
  return window.matchMedia(query).matches;
}

function getServerPreference() {
  return false;
}

export function useMotionPreference() {
  return useSyncExternalStore(subscribe, getPreference, getServerPreference);
}
