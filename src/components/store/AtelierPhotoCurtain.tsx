'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  Maximize2,
  X,
  Camera,
} from 'lucide-react';

interface AtelierPhotoCurtainProps {
  imageUrl: string;
  productTitle: string;
  orderCode: string;
  orderStatus: string;
  deliverySlot: string;
}

export default function AtelierPhotoCurtain({
  imageUrl,
  productTitle,
  orderCode,
  orderStatus,
  deliverySlot,
}: AtelierPhotoCurtainProps) {
  const [revealPercent, setRevealPercent] = useState(0); // 0 = tam örtülü, 100 = tam açıq
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const isRevealed = revealPercent >= 78;

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, raw));
    if (clamped >= 78) {
      setRevealPercent(100);
      setIsDragging(false);
    } else {
      setRevealPercent(clamped);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isRevealed) return;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || isRevealed) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (revealPercent > 35) {
      setRevealPercent(100);
    } else {
      setRevealPercent(0);
    }
  };

  return (
    <>
      <div className="rounded-[2rem] bg-white border border-border-soft p-5 sm:p-8 shadow-[0_18px_50px_-20px_rgba(9,9,11,0.12)] space-y-5">
        {/* Başlıq */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-muted font-bold">
              <Camera className="w-3.5 h-3.5 text-[#09090B]" />
              <span>Atelye Keyfiyyət Kontrolu</span>
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-ink mt-1">
              Canlı Foto Təsdiqi
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {isRevealed ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setRevealPercent(0)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-cream hover:bg-cream-dark text-ink text-xs font-semibold transition-colors cursor-pointer"
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>Pərdəni ört</span>
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setRevealPercent(100)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#09090B] hover:bg-[#27272A] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Bir toxunuşla aç</span>
              </motion.button>
            )}
          </div>
        </div>

        {/* İnteraktiv Pərdə Səhnəsi */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full aspect-[16/11] sm:aspect-[16/10] rounded-[1.5rem] sm:rounded-[1.75rem] overflow-hidden bg-[#09090B] border border-border-soft select-none touch-none"
        >
          {/* ALT QAT: Hazır Buketin Real Studiya Fotosu */}
          <Image
            src={imageUrl}
            alt={`${productTitle} — Atelye Foto Təsdiqi`}
            fill
            sizes="(max-width: 1024px) 100vw, 720px"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-transparent to-[#09090B]/30 pointer-events-none" />

          {/* Açıq olduqda görünən Florist Təsdiq Möhürü və Böyütmə Düyməsi */}
          <AnimatePresence>
            {isRevealed && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="absolute inset-x-4 sm:inset-x-6 bottom-4 sm:bottom-5 z-10 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#09090B]/85 backdrop-blur-md border border-white/15 text-white"
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-white text-[#09090B] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-xs sm:text-sm font-semibold">
                      Baş Florist Tərəfindən Təsdiqləndi • {orderCode}
                    </p>
                    <p className="text-[11px] text-[#A1A1AA]">
                      {productTitle} • Çatdırılma aralığı: {deliverySlot}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Tam ekran</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ÜST QAT: Sürüşən Obsidian Məxmər Pərdə */}
          {!isRevealed && (
            <div
              style={{
                clipPath: `inset(0 0 0 ${revealPercent}%)`,
                transition: isDragging
                  ? 'none'
                  : 'clip-path 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="absolute inset-0 z-20 bg-[#09090B] flex flex-col items-center justify-center p-6 text-center cursor-grab active:cursor-grabbing"
            >
              {/* Məxmər Qırış Teksturası */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-35"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 28px)',
                }}
              />

              {/* Mərkəzi Mum Möhürlü Pərdə Rozeti */}
              <motion.div
                animate={{ scale: [1, 1.04, 1] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-white via-[#D4D4D8] to-[#71717A] p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.9)] mb-4"
              >
                <div className="w-full h-full rounded-full bg-gradient-to-tl from-[#27272A] via-[#09090B] to-black border border-white/25 flex flex-col items-center justify-center text-white">
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="text-[7px] tracking-[0.22em] uppercase font-bold mt-0.5">
                    L&apos;A
                  </span>
                </div>
              </motion.div>

              <span className="relative z-10 text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#A1A1AA] font-semibold">
                {orderStatus === 'delivered'
                  ? 'Çatdırılmış Kompozisiya Arxivi'
                  : 'Atelyedən Özəl Foto Hesabat'}
              </span>

              <h4 className="relative z-10 font-serif text-2xl sm:text-3xl font-semibold text-white mt-1.5 max-w-md">
                Buketiniz hazırdır — Sürüşdürün və baxın
              </h4>

              <p className="relative z-10 text-xs text-[#A1A1AA] mt-2 max-w-sm">
                Kuryer yola çıxmazdan əvvəl hazırlanan kompozisiyanın real fotosunu
                yoxlamaq üçün pərdəni sağa çəkin.
              </p>

              {/* Sürüşdürmə İndikator Zolağı */}
              <div className="relative z-10 mt-6 w-56 sm:w-64 h-11 rounded-full bg-white/[0.07] border border-white/15 p-1 flex items-center">
                <motion.div
                  animate={{ x: [0, 12, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="h-9 px-4 rounded-full bg-white text-[#09090B] text-xs font-bold flex items-center gap-1.5 shadow-md"
                >
                  <span>Sağa çək</span>
                  <span>→</span>
                </motion.div>
                <span className="ml-auto pr-3 text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  Pərdəni aç
                </span>
              </div>
            </div>
          )}

          {/* Pərdə Sürüşərkən Kənarda Görünən İşıqlı Ayırıcı Xətt */}
          {!isRevealed && revealPercent > 0 && (
            <div
              style={{ left: `${revealPercent}%` }}
              className="absolute inset-y-0 w-[2px] bg-white shadow-[0_0_18px_rgba(255,255,255,0.9)] z-30 pointer-events-none"
            />
          )}
        </div>

        {/* Alt Zəmanət Zolağı */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted pt-1">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#09090B]" />
            <span>100% təzə Ekvador &amp; Hollandiya çiçəkləri zəmanəti</span>
          </span>
          <span className="font-mono text-[11px] text-ink font-semibold">
            REF: {orderCode}
          </span>
        </div>
      </div>

      {/* Tam Ekran Foto Modalı */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-[#09090B]/95 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
              aria-label="Bağla"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl aspect-[4/4.2] rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
            >
              <Image
                src={imageUrl}
                alt={productTitle}
                fill
                sizes="(max-width: 768px) 100vw, 800px"
                className="object-cover"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}