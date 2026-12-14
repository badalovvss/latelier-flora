'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Feather,
  Sparkles,
  Check,
  EyeOff,
  RotateCw,
  Heart,
  Flower2,
  Crown,
} from 'lucide-react';

export interface WaxSealPayload {
  recipient: string;
  message: string;
  sender: string;
  isAnonymous: boolean;
  paperStyle: string;
  sealEmblem: string;
  sealColor: string;
  isStamped: boolean;
  formattedNote: string;
}

interface WaxSealStudioProps {
  value?: string;
  onChange?: (formattedNote: string, payload?: WaxSealPayload) => void;
}

const PAPER_STYLES = [
  {
    id: 'obsidian',
    label: 'Obsidian Velvet',
    desc: 'Mat qara məxmər kağız',
    bgClass: 'bg-[#09090B]',
    borderClass: 'border-white/15',
    textClass: 'text-white',
    subTextClass: 'text-[#A1A1AA]',
    accentLine: 'bg-white/20',
    envelopeFlap: 'from-[#18181B] to-[#09090B]',
  },
  {
    id: 'ivory',
    label: 'Ivory Silk',
    desc: 'Fil sümüyü ipək tekstura',
    bgClass: 'bg-[#FAFAFA]',
    borderClass: 'border-[#09090B]/15',
    textClass: 'text-[#09090B]',
    subTextClass: 'text-[#71717A]',
    accentLine: 'bg-[#09090B]/15',
    envelopeFlap: 'from-[#F4F4F5] to-[#E4E4E7]',
  },
  {
    id: 'titanium',
    label: 'Smoked Titanium',
    desc: 'Tüstülü qrafit karton',
    bgClass: 'bg-[#27272A]',
    borderClass: 'border-white/20',
    textClass: 'text-[#F4F4F5]',
    subTextClass: 'text-[#A1A1AA]',
    accentLine: 'bg-white/20',
    envelopeFlap: 'from-[#3F3F46] to-[#27272A]',
  },
] as const;

const SEAL_EMBLEMS = [
  { id: 'monogram', label: "L'A Monoqram", icon: Crown },
  { id: 'rose', label: 'Qızılgül Gerbi', icon: Flower2 },
  { id: 'heart', label: 'Sədaqət Ürəyi', icon: Heart },
] as const;

const SEAL_COLORS = [
  {
    id: 'silver',
    label: 'Gümüşü Xrom',
    ringGradient: 'from-[#FFFFFF] via-[#D4D4D8] to-[#71717A]',
    innerGradient: 'from-[#E4E4E7] via-[#A1A1AA] to-[#52525B]',
    iconColor: 'text-[#09090B]',
    shadow: '0 14px 28px -6px rgba(255, 255, 255, 0.25)',
  },
  {
    id: 'obsidian',
    label: 'Obsidian Qara',
    ringGradient: 'from-[#52525B] via-[#18181B] to-[#09090B]',
    innerGradient: 'from-[#27272A] via-[#09090B] to-[#000000]',
    iconColor: 'text-white',
    shadow: '0 14px 28px -6px rgba(0, 0, 0, 0.75)',
  },
  {
    id: 'pewter',
    label: 'Antik Bürünc-Boz',
    ringGradient: 'from-[#D4D4D8] via-[#71717A] to-[#27272A]',
    innerGradient: 'from-[#A1A1AA] via-[#52525B] to-[#18181B]',
    iconColor: 'text-white',
    shadow: '0 14px 28px -6px rgba(0, 0, 0, 0.55)',
  },
] as const;

const QUICK_TEMPLATES = [
  {
    label: 'Romantik',
    recipient: 'Həyatımın mənası,',
    text: 'Hər ləçəkdə sənə olan sevgim və minnətdarlığım gizlidir. Yaxşı ki, varsan.',
  },
  {
    label: 'Ad Günü',
    recipient: 'Əzizim,',
    text: 'Yeni yaşın sənə bu buket qədər zərif, parlaq və unudulmaz anlar gətirsin.',
  },
  {
    label: 'Təşəkkür',
    recipient: 'Hörmətlə,',
    text: 'Zərifliyiniz və dəyərli dəstəyiniz üçün səmimi qəlbdən təşəkkür edirik.',
  },
];

export default function WaxSealStudio({ value = '', onChange }: WaxSealStudioProps) {
  const [recipient, setRecipient] = useState('Əzizim,');
  const [message, setMessage] = useState(value);
  const [sender, setSender] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [paperId, setPaperId] = useState<(typeof PAPER_STYLES)[number]['id']>('obsidian');
  const [emblemId, setEmblemId] = useState<(typeof SEAL_EMBLEMS)[number]['id']>('monogram');
  const [sealColorId, setSealColorId] = useState<(typeof SEAL_COLORS)[number]['id']>('silver');

  const [isStamped, setIsStamped] = useState(false);
  const [stampAnimKey, setStampAnimKey] = useState(0);
  const [showEnvelopeBack, setShowEnvelopeBack] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const cardPreviewRef = useRef<HTMLDivElement>(null);

  const activePaper = PAPER_STYLES.find((p) => p.id === paperId) || PAPER_STYLES[0];
  const activeEmblem = SEAL_EMBLEMS.find((e) => e.id === emblemId) || SEAL_EMBLEMS[0];
  const activeSealColor = SEAL_COLORS.find((c) => c.id === sealColorId) || SEAL_COLORS[0];
  const EmblemIcon = activeEmblem.icon;

  useEffect(() => {
    const senderText = isAnonymous
      ? 'Anonim (Gizli Göndəriş)'
      : sender.trim()
      ? sender.trim()
      : 'Qeyd olunmayıb';

    const formatted = [
      `[Zərf: ${activePaper.label} | Möhür: ${activeEmblem.label} (${activeSealColor.label})${isStamped ? ' — Möhürlənib' : ''}]`,
      recipient.trim() ? `Xitab: ${recipient.trim()}` : '',
      message.trim() ? `Mətn: "${message.trim()}"` : '',
      `İmza: ${senderText}`,
    ]
      .filter(Boolean)
      .join(' • ');

    onChange?.(formatted, {
      recipient,
      message,
      sender,
      isAnonymous,
      paperStyle: activePaper.label,
      sealEmblem: activeEmblem.label,
      sealColor: activeSealColor.label,
      isStamped,
      formattedNote: formatted,
    });
  }, [
    recipient,
    message,
    sender,
    isAnonymous,
    paperId,
    emblemId,
    sealColorId,
    isStamped,
    activePaper.label,
    activeEmblem.label,
    activeSealColor.label,
    onChange,
  ]);

  const handleStampSeal = () => {
    setIsStamped(true);
    setStampAnimKey((prev) => prev + 1);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    const el = cardPreviewRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 7, y: nx * 9 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <div className="rounded-[2rem] bg-white border border-border-soft p-5 sm:p-8 shadow-[0_18px_50px_-20px_rgba(9,9,11,0.12)]">
      {/* Başlıq */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-border-soft">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-muted font-bold">
            <Feather className="w-3.5 h-3.5 text-[#09090B]" />
            <span>Pulsuz Atelye Xidməti</span>
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-ink mt-1">
            Mum Möhürlü Təbrik Məktubu Studiyası
          </h3>
        </div>

        <span className="px-3.5 py-1.5 rounded-full bg-[#09090B] text-white text-xs font-semibold">
          0.00 ₼ • Hədiyyə
        </span>
      </div>

      <div className="pt-6 grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* SOL PANEL: Redaktor və Fərdiləşdirmə */}
        <div className="xl:col-span-6 space-y-5">
          {/* Zərf Kağızı Seçimi */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              1. Açıqca &amp; Zərf Teksturası
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {PAPER_STYLES.map((paper) => {
                const active = paper.id === paperId;
                return (
                  <motion.button
                    key={paper.id}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setPaperId(paper.id)}
                    className={`relative p-3 rounded-2xl border text-left transition-colors cursor-pointer overflow-hidden ${
                      active
                        ? 'border-[#09090B] text-white'
                        : 'border-border-soft bg-[#FAFAFA] hover:bg-white text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="wax-paper-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-[#09090B]"
                      />
                    )}
                    <div className="relative z-10">
                      <p className="text-xs font-semibold line-clamp-1">{paper.label}</p>
                      <p
                        className={`text-[10px] mt-0.5 line-clamp-1 ${
                          active ? 'text-[#A1A1AA]' : 'text-muted'
                        }`}
                      >
                        {paper.desc}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Hazır Mətn Şablonları */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                2. Ürək Sözləriniz
              </label>
              <div className="flex items-center gap-1.5">
                {QUICK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => {
                      setRecipient(tpl.recipient);
                      setMessage(tpl.text);
                    }}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-cream hover:bg-[#09090B] text-ink hover:text-white transition-colors cursor-pointer"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                maxLength={45}
                placeholder="Xitab (məs: Əziz Leyla,)"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAFAFA] border border-border-soft focus:border-[#09090B] focus:bg-white text-sm text-ink outline-none transition-colors"
              />

              <div className="relative">
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={220}
                  placeholder="Təbrik kartına xəttatlıqla yazılacaq mesajınızı daxil edin..."
                  className="w-full px-4 py-3 rounded-xl bg-[#FAFAFA] border border-border-soft focus:border-[#09090B] focus:bg-white text-sm text-ink outline-none transition-colors resize-none"
                />
                <span className="absolute bottom-2.5 right-3 text-[11px] text-muted">
                  {message.length}/220
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  disabled={isAnonymous}
                  value={isAnonymous ? 'Anonim Göndəriş' : sender}
                  onChange={(e) => setSender(e.target.value)}
                  maxLength={40}
                  placeholder="İmzanız (məs: Səni sevən...)"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAFAFA] border border-border-soft focus:border-[#09090B] focus:bg-white text-sm text-ink outline-none transition-colors disabled:opacity-50"
                />

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsAnonymous((v) => !v)}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    isAnonymous
                      ? 'bg-[#09090B] text-white border-[#09090B]'
                      : 'bg-white text-ink border-border-soft hover:border-[#09090B]'
                  }`}
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Anonim</span>
                </motion.button>
              </div>
            </div>
          </div>

          {/* Mum Möhür Dizaynı və Rəngi */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                3. Möhür Gerbi
              </label>
              <div className="grid grid-cols-3 gap-2">
                {SEAL_EMBLEMS.map((emblem) => {
                  const Icon = emblem.icon;
                  const active = emblem.id === emblemId;
                  return (
                    <motion.button
                      key={emblem.id}
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      onClick={() => {
                        setEmblemId(emblem.id);
                        if (isStamped) setStampAnimKey((k) => k + 1);
                      }}
                      className={`flex flex-col items-center justify-center gap-1 p-2.5 rounded-xl border text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#09090B] text-white border-[#09090B]'
                          : 'bg-[#FAFAFA] text-ink border-border-soft hover:bg-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="line-clamp-1">{emblem.label.split(' ')[0]}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                4. Mum Rəngi
              </label>
              <div className="grid grid-cols-3 gap-2">
                {SEAL_COLORS.map((sc) => {
                  const active = sc.id === sealColorId;
                  return (
                    <motion.button
                      key={sc.id}
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      onClick={() => {
                        setSealColorId(sc.id);
                        if (isStamped) setStampAnimKey((k) => k + 1);
                      }}
                      className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#09090B] text-white border-[#09090B]'
                          : 'bg-[#FAFAFA] text-ink border-border-soft hover:bg-white'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full bg-gradient-to-br ${sc.ringGradient} border border-black/20`}
                      />
                      <span className="line-clamp-1">{sc.label.split(' ')[0]}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Möhürü Vur Düyməsi */}
          <div className="pt-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleStampSeal}
              className="btn-luxury w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-full bg-[#09090B] hover:bg-[#27272A] text-white text-xs sm:text-sm font-semibold shadow-lg cursor-pointer"
            >
              {isStamped ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Mum Möhürü Vuruldu • Yenidən Bas</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Zərfi Mum Möhürü ilə Təsdiqlə</span>
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* SAĞ PANEL: Canlı 3D Zərf & Kalliqrafiya Önizləməsi */}
        <div className="xl:col-span-6 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-3 px-1">
            <span className="text-[11px] uppercase tracking-[0.2em] text-muted font-semibold">
              Canlı Atelye Önizləməsi
            </span>

            <button
              type="button"
              onClick={() => setShowEnvelopeBack((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:text-[#52525B] transition-colors cursor-pointer active:scale-95"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{showEnvelopeBack ? 'Açıqca Mətninə Bax' : 'Zərf Möhürünə Bax'}</span>
            </button>
          </div>

          <div
            ref={cardPreviewRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              transform: `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transition: 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="w-full max-w-[460px] aspect-[4/3.1] relative"
          >
            <AnimatePresence mode="wait">
              {!showEnvelopeBack ? (
                /* AÇIQCA ÖN TƏRƏFİ (Kalliqrafiya Mətni + Künc Mum Möhürü) */
                <motion.div
                  key="card-front"
                  initial={{ opacity: 0, rotateY: -18, scale: 0.96 }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  exit={{ opacity: 0, rotateY: 18, scale: 0.96 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className={`w-full h-full rounded-[1.75rem] border p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden shadow-[0_28px_60px_-18px_rgba(9,9,11,0.35)] ${activePaper.bgClass} ${activePaper.borderClass}`}
                >
                  {/* İncə Daxili Çərçivə */}
                  <div
                    className={`pointer-events-none absolute inset-3 rounded-[1.25rem] border ${activePaper.borderClass}`}
                  />

                  {/* Yuxarı Atelye Damğası */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className={`text-[9px] uppercase tracking-[0.32em] font-semibold ${activePaper.subTextClass}`}
                    >
                      L&apos;ATELIER FLORA • BAKU
                    </span>
                    <Sparkles className={`w-3.5 h-3.5 ${activePaper.subTextClass}`} />
                  </div>

                  {/* Mərkəzi Kalliqrafiya Mətni */}
                  <div className="relative z-10 my-auto py-3 space-y-2.5 text-center px-2">
                    <p
                      className={`font-serif italic text-lg sm:text-xl ${activePaper.subTextClass}`}
                    >
                      {recipient || 'Əzizim,'}
                    </p>
                    <p
                      className={`font-serif italic text-xl sm:text-2xl leading-relaxed break-words ${activePaper.textClass}`}
                    >
                      {message.trim()
                        ? `“${message.trim()}”`
                        : '“Sizin üçün xüsusi seçilmiş bu çiçəklərlə ən səmimi hisslərimi göndərirəm...”'}
                    </p>
                  </div>

                  {/* Aşağı İmza və 3D Mum Möhürü */}
                  <div className="relative z-10 flex items-end justify-between pt-2">
                    <div className="text-left">
                      <div className={`w-12 h-[1px] mb-1.5 ${activePaper.accentLine}`} />
                      <p
                        className={`font-serif italic text-sm sm:text-base ${activePaper.subTextClass}`}
                      >
                        {isAnonymous
                          ? 'Gizli bir pərəstişkardan'
                          : sender.trim() || 'Səmimiyyətlə'}
                      </p>
                    </div>

                    {/* 3D Mum Möhürü */}
                    <AnimatePresence mode="popLayout">
                      {isStamped && (
                        <motion.div
                          key={stampAnimKey}
                          initial={{ scale: 2.3, opacity: 0, rotate: -25 }}
                          animate={{ scale: 1, opacity: 1, rotate: -6 }}
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 20,
                          }}
                          style={{ boxShadow: activeSealColor.shadow }}
                          className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br ${activeSealColor.ringGradient} p-1.5 flex items-center justify-center select-none`}
                        >
                          <div
                            className={`w-full h-full rounded-full bg-gradient-to-tl ${activeSealColor.innerGradient} border border-white/25 flex flex-col items-center justify-center ${activeSealColor.iconColor}`}
                          >
                            <EmblemIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                            <span className="text-[7px] tracking-[0.2em] uppercase font-bold mt-0.5">
                              L&apos;A
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              ) : (
                /* ZƏRF ARXA TƏRƏFİ (Üçbucaq Qapaq + Mərkəzi Mum Möhür) */
                <motion.div
                  key="envelope-back"
                  initial={{ opacity: 0, rotateY: 18, scale: 0.96 }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  exit={{ opacity: 0, rotateY: -18, scale: 0.96 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className={`w-full h-full rounded-[1.75rem] border relative overflow-hidden flex items-center justify-center shadow-[0_28px_60px_-18px_rgba(9,9,11,0.35)] ${activePaper.bgClass} ${activePaper.borderClass}`}
                >
                  {/* Zərfin Üst Qapaq Həndəsəsi */}
                  <div
                    style={{ clipPath: 'polygon(0 0, 100% 0, 50% 58%)' }}
                    className={`absolute inset-x-0 top-0 h-full bg-gradient-to-b ${activePaper.envelopeFlap} opacity-95`}
                  />
                  <div
                    className={`absolute inset-3 rounded-[1.25rem] border pointer-events-none ${activePaper.borderClass}`}
                  />

                  {/* Zərfin Tam Mərkəzində İri 3D Mum Möhürü */}
                  <motion.div
                    key={`env-${stampAnimKey}`}
                    initial={isStamped ? { scale: 2.1, opacity: 0 } : { scale: 1, opacity: 0.55 }}
                    animate={{ scale: 1, opacity: isStamped ? 1 : 0.55 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    style={{ boxShadow: activeSealColor.shadow }}
                    className={`relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br ${activeSealColor.ringGradient} p-2 flex items-center justify-center`}
                  >
                    <div
                      className={`w-full h-full rounded-full bg-gradient-to-tl ${activeSealColor.innerGradient} border border-white/30 flex flex-col items-center justify-center ${activeSealColor.iconColor}`}
                    >
                      <EmblemIcon className="w-7 h-7 sm:w-8 sm:h-8" />
                      <span className="text-[8px] tracking-[0.24em] uppercase font-bold mt-1">
                        L&apos;ATELIER
                      </span>
                    </div>
                  </motion.div>

                  <span
                    className={`absolute bottom-4 text-[10px] uppercase tracking-[0.25em] ${activePaper.subTextClass}`}
                  >
                    {isStamped ? 'Möhürləndi və Hazırdır' : 'Möhürlənmə Gözlənilir'}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}