import { useCallback } from 'react';
import type { MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Shared handler for "Home" navigation across navbar, mobile drawer,
 * mobile bottom bar, and breadcrumbs.
 * - On `/`: smoothly scrolls to `#home` and updates URL hash to `/#home`.
 * - On any other route: navigates to `/#home`.
 */
export function useHomeNavigation() {
  const location = useLocation();
  const navigate = useNavigate();

  return useCallback(
    (e?: MouseEvent, onBeforeNavigate?: () => void) => {
      onBeforeNavigate?.();
      e?.preventDefault();

      if (location.pathname === '/') {
        const homeEl = document.getElementById('home');
        if (homeEl) {
          homeEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        if (window.location.hash !== '#home') {
          window.history.replaceState(null, '', '/#home');
        }
        return;
      }

      navigate('/#home');
    },
    [location.pathname, navigate]
  );
}
