'use client';

import React from 'react';
import Link from 'next/link';
import SplitTextReveal from '@/components/animation/SplitTextReveal';
import RevealOnScroll from '@/components/animation/RevealOnScroll';

const DEFAULT_CTA_BG = '/images/paskibra2.jpg';

export default function CTASection() {
  return (
    <section
      id="cta"
      className="relative overflow-hidden bg-public-navy py-16 text-white sm:py-20"
    >
      <img
        src={DEFAULT_CTA_BG}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-public-navy/90 via-public-navy/75 to-public-navy/55"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-public-navy"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <RevealOnScroll delay={0} duration={0.8}>
              <p className="text-xs font-semibold tracking-widest text-public-accent uppercase">
                Mulai Langkahmu
              </p>
            </RevealOnScroll>

            <SplitTextReveal
              as="h2"
              text="Siap Bergabung dan Berkembang Bersama Ekstrakurikuler?"
              delay={0.1}
              stagger={0.07}
              duration={0.85}
              className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl"
            />

            <RevealOnScroll delay={0.35} duration={0.9}>
              <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                Temukan unit kegiatan yang sesuai dengan minatmu, pelajari
                jadwal latihannya, dan daftarkan diri secara online dengan
                mudah.
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delay={0.45} duration={0.85}>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <Link
                href="/daftar"
                className="inline-flex items-center justify-center rounded-xl bg-public-accent px-6 py-3 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 sm:text-sm"
              >
                Daftar Ekskul Sekarang
              </Link>
              <Link
                href="/ekstrakurikuler"
                className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-xs font-semibold text-white transition hover:bg-white/20 sm:text-sm"
              >
                Lihat Semua Ekskul
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}