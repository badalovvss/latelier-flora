'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCw, Sparkles } from 'lucide-react';

interface GreetingCard3DProps {
  message: string;
  senderName: string;
  isAnonymous: boolean;
}

export default function GreetingCard3D({
  message,
  senderName,
  isAnonymous,
}: GreetingCard3DProps) {
  const [showCover, setShowCover] = useState(false);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-[0.22em] text-muted font-semibold">
          3D Açıqca Önizləməsi
        </span>
        <button
          type="button"
          onClick={() => setShowCover((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-forest hover:text-terracotta transition-colors cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>{showCover ? 'İçini oxu' : 'Üz qabığına bax'}</span>
        </button>
      </div>

      <div
        style={{ perspective: 1200 }}
        onClick={() => setShowCover((prev) => !prev)}
        className="cursor-pointer select-none"
      >
        <motion.div
          animate={{ rotateY: showCover ? 180 : 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative min-h-[168px] w-full"
        >
          {/* ÖN ÜZ: Əlyazma Mətn */}
          <div
            style={{ backfaceVisibility: 'hidden' }}
            className="w-full min-h-[168px] p-6 rounded-2xl bg-gradient-to-br from-cream via-cream-dark/80 to-cream border border-gold/45 shadow-sm flex flex-col justify-between"
          >
            <p className="font-serif italic text-xl text-forest leading-relaxed">
              {message.trim()
                ? `“${message.trim()}”`
                : '“Sənin üçün ən zərif çiçəklərlə...”'}
            </p>
            <div className="mt-4 pt-3 border-t border-border-soft flex items-center justify-between text-xs text-muted">
              <span>L&apos;Atelier Flora</span>
              <span className="font-medium text-forest">
                {isAnonymous
                  ? 'Gizli pərəstişkarınızdan'
                  : senderName.trim() || 'Sizin adınız'}
              </span>
            </div>
          </div>

          {/* ARXA ÜZ: Zümrüd-Qızılı Butik Zərf Qapağı */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
            className="absolute inset-0 w-full min-h-[168px] p-6 rounded-2xl bg-forest text-cream border border-gold/50 shadow-lg flex flex-col items-center justify-center text-center"
          >
            <div className="w-10 h-10 rounded-full border border-gold/60 flex items-center justify-center mb-2">
              <Sparkles className="w-4 h-4 text-gold" />
            </div>
            <p className="font-serif text-2xl tracking-widest text-gold">
              L&apos;ATELIER
            </p>
            <p className="text-[10px] uppercase tracking-[0.3em] text-cream/70 mt-1">
              Özəl Sizin Üçün
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}