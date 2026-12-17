import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  ExternalLink,
  FolderTree,
  LogOut,
  MapPin,
  Menu,
  MessageSquareQuote,
  Package,
  Settings,
  X,
} from 'lucide-react';
import { signOutAdmin, verifyCurrentAdmin } from '../../services/catalogService';

export function AdminLayout() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [adminInfo, setAdminInfo] = useState<{ email: string; role: string } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    verifyCurrentAdmin().then((info) => {
      if (cancelled) return;
      if (!info) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setAdminInfo(info);
      setChecking(false);
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleLogout = async () => {
    await signOutAdmin();
    navigate('/admin/login', { replace: true });
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface text-sm font-medium text-secondary">
        Verifying admin session...
      </div>
    );
  }

  const navItems = [
    { to: '/admin/products', label: 'Products Inventory', icon: Package },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    { to: '/admin/branches', label: 'Branches & Locations', icon: MapPin },
    { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareQuote },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center gap-3 border-b border-surface-container pb-4">
          <img
            src="/assets/L&A logo.webp"
            alt="L & A Logo"
            className="h-10 w-10 rounded-full border border-surface-container-high object-cover"
          />
          <div>
            <p className="font-display text-sm font-extrabold text-primary">L &amp; A Admin</p>
            <p className="font-label text-[10px] font-semibold tracking-wider text-secondary uppercase">
              Davao Direct Supplier
            </p>
          </div>
        </div>

        <nav className="mt-4 space-y-1" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-2.5 font-label text-xs font-bold transition-colors ${isActive
                    ? 'bg-primary-container text-on-primary shadow-xs'
                    : 'text-on-surface hover:bg-surface-container-low'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-surface-container pt-4">
          <Link
            to="/catalog"
            target="_blank"
            className="flex items-center justify-between rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2.5 font-label text-xs font-bold text-on-surface hover:border-outline-variant hover:text-primary"
          >
            <span>View Public Catalog</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-surface-container-high bg-surface-container-low p-3 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-emerald-trust">
          <BadgeCheck className="h-4 w-4" />
          <span>RLS Protected Admin</span>
        </div>
        <p className="mt-1 truncate text-[11px] text-secondary">{adminInfo?.email}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-surface-container bg-surface-container-lowest px-4 py-3 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
            className="rounded-lg border border-surface-container-high p-2 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="font-display text-base font-bold text-obsidian">
            L &amp; A Original Gadgets — Admin Portal
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-surface-container-high bg-surface-container-low px-3 py-2 font-label text-xs font-bold text-on-surface transition-colors hover:border-outline-variant hover:text-primary"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout</span>
        </button>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
        <aside className="hidden min-h-[calc(100vh-57px)] border-r border-surface-container bg-surface-container-lowest lg:col-span-3 lg:block">
          {sidebarContent}
        </aside>

        <main className="p-4 sm:p-6 lg:col-span-9 lg:p-8">
          <Outlet />
        </main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-obsidian/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="relative h-full w-72 bg-surface-container-lowest shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close admin menu"
              className="absolute top-3 right-3 rounded-lg p-1.5 text-secondary hover:bg-surface-container-low"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}
    </div>
  );
}
