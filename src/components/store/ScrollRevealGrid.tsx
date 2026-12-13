'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface ScrollRevealItemProps {
  children: ReactNode;
  index?: number;
  className?: string;
}

export function ScrollRevealItem({
  children,
  index = 0,
  className = '',
}: ScrollRevealItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 36, rotateX: 10, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.65,
        delay: (index % 4) * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ transformPerspective: 1000 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}