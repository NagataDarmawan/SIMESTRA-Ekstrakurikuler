'use client';

import React from 'react';
import { motion } from 'motion/react';

interface RevealOnScrollProps {
  children: React.ReactNode;
  delay?: number; // dalam detik (contoh: 0.2)
  duration?: number; // dalam detik (contoh: 0.9)
  distance?: number; // jarak geser vertikal dalam px
  className?: string;
}

export default function RevealOnScroll({
  children,
  delay = 0,
  duration = 0.9,
  distance = 24,
  className = '',
}: RevealOnScrollProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}