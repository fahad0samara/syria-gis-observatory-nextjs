'use client';

import React from 'react';
import { SEVERITY_COLORS, getSeverityBand } from '@/lib/syria-data';
import { COPY, type Lang } from '@/lib/i18n';

interface SeverityGaugeProps {
  value: number; // 0 to 5
  lang: Lang;
  label: string;
}

export default function SeverityGauge({ value, lang, label }: SeverityGaugeProps) {
  const t = COPY[lang];
  const clamped = Math.max(0, Math.min(5, value));
  const band = getSeverityBand(clamped || 1);
  const color = SEVERITY_COLORS[band];

  const radius = 58;
  const cx = 76;
  const cy = 72;
  const circumference = Math.PI * radius;
  const progress = (clamped / 5) * circumference;

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-[86px] w-[152px] shrink-0">
        <svg viewBox="0 0 152 86" className="h-full w-full" aria-hidden="true">
          {/* Background track segments representing 1–5 severity spectrum */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth="11"
            strokeLinecap="round"
          />
          {/* Subtle color ticks */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke={color}
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={`${progress} ${circumference}`}
            className="transition-all duration-300 ease-out"
          />
        </svg>
        <div className="absolute inset-x-0 bottom-1 flex flex-col items-center">
          <div className="flex items-baseline gap-1">
            <span
              className="font-mono text-2xl font-bold leading-none tabular-nums"
              style={{ color }}
            >
              {clamped.toFixed(2)}
            </span>
            <span className="font-mono text-[10px] text-[#64748B]">{t.outOf5}</span>
          </div>
          <span className="mt-0.5 text-[11px] font-medium text-[#CBD5E1]">
            {t.severityBands[band]}
          </span>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="text-xs font-medium text-[#F1F5F9]">{label}</div>
        <div className="mt-1.5 flex items-center gap-1">
          {([1, 2, 3, 4, 5] as const).map((b) => (
            <span
              key={b}
              className="h-1.5 flex-1 rounded-full transition-opacity"
              style={{
                backgroundColor: SEVERITY_COLORS[b],
                opacity: b <= band ? 1 : 0.22,
              }}
            />
          ))}
        </div>
        <div className="mt-1 flex justify-between font-mono text-[9px] tabular-nums text-[#64748B]">
          <span>1.0</span>
          <span>3.0</span>
          <span>5.0</span>
        </div>
      </div>
    </div>
  );
}
