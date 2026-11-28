'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface SplitTextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  delay?: number; // jeda awal dalam detik
  stagger?: number; // jeda antar kata dalam detik
  duration?: number; // durasi tiap kata dalam detik
  className?: string;
}

export default function SplitTextReveal({
  text,
  as: Tag = 'p',
  delay = 0.1,
  stagger = 0.08,
  duration = 0.85,
  className = '',
}: SplitTextRevealProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const words = text.split(' ');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const wordElements = el.querySelectorAll('.gsap-word-inner');

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordElements,
        {
          yPercent: 115,
          opacity: 0,
        },
        {
          yPercent: 0,
          opacity: 1,
          duration,
          delay,
          stagger,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay, stagger, duration]);

  return (
    <Tag
      ref={containerRef as React.RefObject<never>}
      className={className}
      aria-label={text}
    >
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom pb-[0.08em]"
        >
          <span className="gsap-word-inner inline-block will-change-transform">
            {word}
          </span>
          {index < words.length - 1 && <span>&nbsp;</span>}
        </span>
      ))}
    </Tag>
  );
}