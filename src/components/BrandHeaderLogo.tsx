"use client";
import { f360Label } from "../lib/fashion360Labels";

import React from 'react';

interface BrandHeaderLogoProps {
  headingClass?: string;
  mutedClass?: string;
  borderClass?: string;
  isDarkSurface?: boolean;
}

export default function BrandHeaderLogo({
  headingClass = 'text-stone-900',
  mutedClass = 'text-stone-600',
  borderClass = 'border-stone-300',
  isDarkSurface = false,
}: BrandHeaderLogoProps) {
  return (
    <div className="flex items-center gap-4 select-none">
      <img
        src="/images/ai-360-logo.png"
        alt="Ai-360° Logo"
        className={`h-14 sm:h-16 w-auto object-contain shrink-0 transition-transform ${
          isDarkSurface
            ? 'invert mix-blend-screen contrast-150 brightness-110'
            : 'mix-blend-multiply contrast-150'
        }`}
      />
      <div className={`border-l-2 pl-4 ${borderClass}`}>
        <h1 className={`text-lg sm:text-xl font-black tracking-wider leading-none ${headingClass}`}>
          ALGOWEAR TEX
        </h1>
        <p className={`text-xs font-semibold mt-1 tracking-tight ${mutedClass}`}>
          Agentic Fashion Supply Chain OS &bull; SaaS &amp; RaaS Platform
        </p>
      </div>
    </div>
  );
}
