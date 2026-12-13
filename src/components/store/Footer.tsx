import Link from 'next/link';
import { MapPin, Phone, Clock, Sparkles, Lock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forest text-cream/90 mt-24 border-t border-forest-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brend Haqqında */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-cream/10 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-gold" />
              </div>
              <span className="font-serif text-2xl font-semibold tracking-wider text-cream">
                L&apos;ATELIER FLORA
              </span>
            </div>
            <p className="text-sm text-cream/70 leading-relaxed max-w-sm">
              Hər bir buket floristlərimiz tərəfindən sifariş anında təzə seçilmiş çiçəklərlə əl işi olaraq hazırlanır və xüsusi qoruyucu qablaşdırmada ünvana çatdırılır.
            </p>
          </div>

          {/* Sürətli Keçidlər */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg font-semibold text-gold tracking-wide">
              Müştəri Xidməti
            </h3>
            <ul className="space-y-2.5 text-sm text-cream/75">
              <li>
                <Link href="/catalog" className="hover:text-gold transition-colors">
                  Bütün Kolleksiya
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-gold transition-colors">
                  Sifariş Statusunu İzlə
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-gold transition-colors">
                  Səbət və Sifariş
                </Link>
              </li>
            </ul>
          </div>

          {/* Əlaqə və Butik Ünvanı */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg font-semibold text-gold tracking-wide">
              Butik Ünvanı
            </h3>
            <ul className="space-y-3 text-sm text-cream/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>Bakı ş., Nəsimi r-nu, Nizami küç. 48 (Sahil m/s yaxınlığı)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gold shrink-0" />
                <span>+994 (50) 000-00-00</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-gold shrink-0" />
                <span>Hər gün: 09:00 – 23:00 (2 saat ərzində çatdırılma)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-cream/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream/50">
          <p>© {new Date().getFullYear()} L&apos;Atelier Flora. Bütün hüquqlar qorunur.</p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-cream/50 hover:text-gold transition-colors"
          >
            <Lock className="w-3 h-3" />
            <span>Mağaza İdarəetməsi</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}