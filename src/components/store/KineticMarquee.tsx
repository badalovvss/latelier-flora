'use client';

import { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
} from 'framer-motion';
import { Sparkles } from 'lucide-react';

const ITEMS = [
  'HAUTE COUTURE FLORISTRY',
  'EKVADOR VƏ HOLLANDİYA GÜLLƏRİ',
  '90 DƏQİQƏ EKSPRESS ÇATDIRILMA',
  'MƏXMƏR QUTU & İPƏK LENT',
  'WHATSAPP REAL FOTO TƏSDİQİ',
  'FƏRDİ MÖHÜRLÜ TƏBRİK KARTI',
];

export default function KineticMarquee() {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });

  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], {
    clamp: false,
  });
  const skewX = useTransform(smoothVelocity, [-1200, 0, 1200], [6, 0, -6]);
  const directionFactor = useRef<number>(1);

  useAnimationFrame((_, delta) => {
    let moveBy = directionFactor.current * 2.2 * (delta / 1000);

    if (velocityFactor.get() < 0) {
      directionFactor.current = -1;
    } else if (velocityFactor.get() > 0) {
      directionFactor.current = 1;
    }

    moveBy += directionFactor.current * moveBy * Math.abs(velocityFactor.get());
    let next = baseX.get() - moveBy;
    if (next <= -50) next = 0;
    if (next > 0) next = -50;
    baseX.set(next);
  });

  const x = useTransform(baseX, (v) => `${v}%`);

  return (
    <div className="relative w-full overflow-hidden bg-[#111114] border-y border-white/10 py-4 select-none">
      <motion.div
        style={{ x, skewX }}
        className="flex whitespace-nowrap will-change-transform"
      >
        {[0, 1].map((loopIndex) => (
          <div key={loopIndex} className="flex items-center shrink-0">
            {ITEMS.map((text, idx) => (
              <div key={`${loopIndex}-${idx}`} className="flex items-center">
                <span className="font-serif text-sm sm:text-base tracking-[0.26em] text-[#F7F5F0]/90 uppercase px-6">
                  {text}
                </span>
                <Sparkles className="w-3.5 h-3.5 text-[#C6A87C] shrink-0" />
              </div>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}