import { Link, useLocation } from 'react-router-dom';
import { Home, Laptop, MapPin, MessageCircle } from 'lucide-react';
import type { StoreSettings } from '../types/database';
import { useHomeNavigation } from '../utils/useHomeNavigation';

export function MobileBottomNav({ settings }: { settings: StoreSettings }) {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isCatalog = location.pathname.startsWith('/catalog');
  const handleHomeClick = useHomeNavigation();

  return (
    <nav
      aria-label="Mobile quick actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-surface-container-high bg-surface-container-lowest/95 px-2 py-1.5 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur-sm md:hidden"
    >
      <div className="grid grid-cols-4 gap-1 text-[11px] font-semibold">
        <Link
          to="/#home"
          onClick={(e) => handleHomeClick(e)}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 ${
            isHome ? 'text-primary-container' : 'text-secondary'
          }`}
        >
          <Home className="h-5 w-5" />
          <span>Home</span>
        </Link>
        <Link
          to="/catalog"
          className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 ${
            isCatalog ? 'text-primary-container' : 'text-secondary'
          }`}
        >
          <Laptop className="h-5 w-5" />
          <span>Catalog</span>
        </Link>
        <Link
          to="/#branches"
          className="flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-secondary"
        >
          <MapPin className="h-5 w-5" />
          <span>Branches</span>
        </Link>
        <a
          href={settings.messenger_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-emerald-trust"
        >
          <MessageCircle className="h-5 w-5" />
          <span>Messenger</span>
        </a>
      </div>
    </nav>
  );
}
