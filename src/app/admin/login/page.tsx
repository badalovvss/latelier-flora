'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Lock, Mail, Sparkles, ArrowLeft, AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError('E-poçt ünvanı və ya şifrə yanlışdır.');
        setLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Giriş zamanı xəta baş verdi. Yenidən cəhd edin.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-center px-4 sm:px-6 py-12">
      <div className="max-w-md w-full mx-auto space-y-8">
        {/* Vitrinə Qayıt */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-muted hover:text-forest transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Mağaza vitrininə qayıt</span>
          </Link>
        </div>

        {/* Giriş Kartı */}
        <div className="bg-white rounded-[2rem] border border-border-soft p-8 sm:p-10 shadow-xl space-y-7">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-forest text-gold flex items-center justify-center mx-auto mb-3 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-forest">
              Mağaza İdarəetməsi
            </h1>
            <p className="text-xs text-muted">
              Sifarişləri və vitrini idarə etmək üçün hesabınıza daxil olun
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-forest mb-1.5">
                E-poçt ünvanı
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sahibkar@butik.az"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-forest mb-1.5">
                Şifrə
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:border-forest"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-luxury w-full py-3.5 px-6 rounded-full bg-forest hover:bg-forest-light text-cream text-sm font-medium shadow-md transition-all cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Yoxlanılır...' : 'Panelə daxil ol'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}