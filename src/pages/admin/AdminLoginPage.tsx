import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, LogIn, Mail, ShieldAlert } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { signInAdmin } from '../../services/catalogService';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await signInAdmin(email.trim(), password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    navigate('/admin/products', { replace: true });
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-surface-container-high bg-surface-container-lowest p-7 shadow-lg sm:p-8">
        <div className="flex flex-col items-center text-center">
          <img
            src="assets/L&A logo.webp"
            alt="L & A Original Gadgets"
            className="h-16 w-16 rounded-full border border-surface-container-high object-cover shadow-sm"
          />
          <h1 className="mt-4 font-display text-2xl font-extrabold text-obsidian">
            L &amp; A Original Gadgets
          </h1>
          <p className="mt-1 font-label text-xs font-bold tracking-wider text-primary-container uppercase">
            Davao Direct Supplier — Admin Portal
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-soft/70 p-3.5 text-xs text-amber-950">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-gold" />
            <span>
              Supabase environment variables are not set yet. Copy <code className="font-mono font-bold">.env.example</code> to <code className="font-mono font-bold">.env</code> and run the SQL migrations before signing in.
            </span>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-900">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block font-label text-xs font-bold text-on-surface">
              Admin Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@lagadgetsdavao.com"
                className="w-full rounded-lg border border-surface-container-high bg-surface-container-low py-2.5 pr-3 pl-9 text-sm text-on-surface"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block font-label text-xs font-bold text-on-surface">
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-surface-container-high bg-surface-container-low py-2.5 pr-10 pl-9 text-sm text-on-surface"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-secondary hover:text-on-surface"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !isSupabaseConfigured}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-3 font-label text-sm font-bold text-on-primary shadow-sm transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogIn className="h-4 w-4" />
            <span>{submitting ? 'Signing In...' : 'Sign In to Admin Portal'}</span>
          </button>
        </form>

        <div className="mt-6 border-t border-surface-container pt-4 text-center">
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 font-label text-xs font-bold text-secondary hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Public Catalog</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
