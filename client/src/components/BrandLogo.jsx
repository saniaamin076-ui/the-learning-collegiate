import React from 'react';
import logoImg from '../assets/logo.png';

export default function BrandLogo({ darkText = true, size = 'md' }) {
  const logoSize =
    size === 'sm' ? 'h-10 w-10' : 'h-[44px] w-[44px] sm:h-[55px] sm:w-[55px]';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <img
        src={logoImg}
        alt="The Learning Collegiate logo"
        className={`${logoSize} shrink-0 rounded-full object-contain`}
      />
      <div className="leading-tight">
        <span
          className={`block whitespace-nowrap font-bold tracking-tight ${
            size === 'sm' ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
          } ${darkText ? 'text-[#142B4A]' : 'text-white'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          The Learning Collegiate
        </span>
        <span
          className={`block whitespace-nowrap text-[11px] font-medium tracking-wide ${
            darkText ? 'text-[#667085]' : 'text-blue-200'
          }`}
        >
          Academic &amp; AI Education
        </span>
      </div>
    </div>
  );
}
