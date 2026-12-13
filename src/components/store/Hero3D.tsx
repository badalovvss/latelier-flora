'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { ArrowRight, Sparkles, ShieldCheck, Clock } from 'lucide-react';

export default function Hero3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Scroll-a bağlı 3D dərinlik transformasiyaları
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const heroRotateX = useTransform(smoothProgress, [0, 1], [0, 14]);
  const heroScale = useTransform(smoothProgress, [0, 1], [1, 0.92]);
  const heroY = useTransform(smoothProgress, [0, 1], [0, 70]);
  const heroOpacity = useTransform(smoothProgress, [0, 0.9], [1, 0.25]);
  const textY = useTransform(smoothProgress, [0, 1], [0, -45]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.12 - Math.random() * 0.25,
      alpha: 0.16 + Math.random() * 0.38,
      champagne: Math.random() > 0.35,
    }));

    let time = 0;
    const render = () => {
      time += 0.006;
      ctx.clearRect(0, 0, width, height);

      const gx = width * 0.68 + Math.cos(time) * 100;
      const gy = height * 0.45 + Math.sin(time * 0.85) * 65;
      const grad = ctx.createRadialGradient(gx, gy, 20, gx, gy, width * 0.52);
      grad.addColorStop(0, 'rgba(198, 168, 124, 0.13)');
      grad.addColorStop(0.5, 'rgba(34, 34, 38, 0.28)');
      grad.addColorStop(1, 'rgba(12, 12, 14, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.champagne
          ? `rgba(198, 168, 124, ${p.alpha})`
          : `rgba(247, 245, 240, ${p.alpha * 0.45})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -normY * 8, y: normX * 10 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1400 }}
      className="relative w-full overflow-hidden bg-[#0C0C0E] border-b border-white/10"
    >
      {/* Hamar Qara Hərəkətli İşıq Fonu */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="animate-dark-aurora absolute -top-36 -left-36 w-[560px] h-[560px] rounded-full bg-gradient-to-tr from-[#1C1C20] via-[#26262B]/60 to-transparent blur-3xl opacity-85" />
        <div
          className="animate-dark-aurora absolute -bottom-44 right-0 w-[620px] h-[620px] rounded-full bg-gradient-to-tl from-[#C6A87C]/15 via-[#18181B] to-transparent blur-3xl opacity-90"
          style={{ animationDelay: '-6s' }}
        />
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>

      {/* Scroll-a bağlı 3D Konteyner */}
      <motion.div
        style={{
          rotateX: heroRotateX,
          scale: heroScale,
          y: heroY,
          opacity: heroOpacity,
          transformStyle: 'preserve-3d',
        }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Sol Mətn Bloku */}
          <motion.div style={{ y: textY }} className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.05] border border-white/10 backdrop-blur-md text-xs font-medium text-[#C6A87C]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Bakı üzrə 90 dəqiqəyə ekspress çatdırılma</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#F7F5F0] leading-[1.08] tracking-tight">
              Hisslərinizi{' '}
              <span className="italic font-normal text-[#C6A87C]">sənət əsərinə</span>{' '}
              çevirən lüks buketlər
            </h1>

            <p className="text-sm sm:text-base text-[#9E9B95] max-w-xl leading-relaxed">
              Ekvador və Hollandiyadan xüsusi seçilmiş təzə çiçəklər, atelye
              dizaynlı məxmər qutular və fərdi təbrik kartları ilə unudulmaz
              anlar yaradın.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/catalog"
                className="btn-luxury inline-flex items-center gap-2.5 bg-[#F7F5F0] hover:bg-[#C6A87C] text-[#0C0C0E] px-7 py-4 rounded-full text-sm font-semibold shadow-lg"
              >
                <span>Kolleksiyanı kəşf et</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/track"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-transparent hover:bg-white/[0.06] border border-white/20 text-[#F7F5F0] text-sm font-medium transition-colors"
              >
                <span>Sifarişi izlə</span>
              </Link>
            </div>

            <div className="pt-4 grid grid-cols-2 gap-4 max-w-md border-t border-white/10 text-xs text-[#9E9B95]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#C6A87C] shrink-0" />
                <span>Göndərilmədən öncə real foto təsdiqi</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#C6A87C] shrink-0" />
                <span>24/7 fasiləsiz VIP sifariş qəbulu</span>
              </div>
            </div>
          </motion.div>

          {/* Sağ Tünd Çərçivəli 3D Parallax Buket Vitrini */}
          <div className="lg:col-span-6 flex justify-center">
            <div
              style={{
                transform: `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: 'transform 0.18s ease-out',
              }}
              className="relative w-full max-w-[470px] aspect-[4/4.6] rounded-[2.25rem] p-3 bg-gradient-to-b from-white/15 via-white/5 to-transparent border border-white/15 shadow-[0_30px_80px_rgba(0,0,0,0.85)]"
            >
              <div className="relative w-full h-full rounded-[1.75rem] overflow-hidden bg-[#141417]">
                <Image
                  src="https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=1000&q=90"
                  alt="L'Atelier Flora VIP Qızılgül Buketi"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 470px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0E]/85 via-transparent to-transparent" />

                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between px-4 py-3 rounded-2xl bg-[#111114]/85 backdrop-blur-md border border-white/10">
                  <div>
                    <p className="font-serif text-base font-semibold text-[#F7F5F0]">
                      Noir Velvet Edition
                    </p>
                    <p className="text-[11px] text-[#9E9B95]">
                      51 ədəd Ekvador qızılgülü
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#C6A87C]/15 border border-[#C6A87C]/35 text-[#C6A87C] text-xs font-bold">
                    195.00 ₼
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}