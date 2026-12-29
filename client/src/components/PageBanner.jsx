import React from 'react';

export default function PageBanner({ badge, icon: Icon, title, subtitle, maxWidth = 'max-w-6xl' }) {
  return (
    <section className="relative overflow-hidden bg-[#0E1F36] text-white">
      <img
        src="/images/hero-classroom.jpg?v=2"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E1F36]/90 via-[#142B4A]/80 to-[#2463A6]/65"
      />

      <div className={`relative mx-auto ${maxWidth} px-4 py-12 sm:px-6 sm:py-16 lg:px-8`}>
        {badge && (
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#E7B64A]">
            {Icon && <Icon className="h-4 w-4" />}
            {badge}
          </span>
        )}
        <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl lg:text-[42px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
