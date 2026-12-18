import React from 'react';
import { CheckCircle2, SlidersHorizontal } from 'lucide-react';

interface StaticFieldsBannerProps {
  items: string[];
  onShowAllFields?: () => void;
}

export const StaticFieldsBanner: React.FC<StaticFieldsBannerProps> = ({
  items,
  onShowAllFields,
}) => {
  return (
    <div className="p-3.5 rounded-xl bg-[#0D2340]/[0.04] border border-[#0D2340]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-2.5 min-w-0">
        <CheckCircle2 className="w-4 h-4 text-[#7F1D3A] shrink-0 mt-0.5" />
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#0D2340]">
            Kalimat &amp; Isian Statis Terisi Otomatis dari Template
          </div>
          <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
            {items.join(' · ')}
          </p>
        </div>
      </div>

      {onShowAllFields && (
        <button
          type="button"
          onClick={onShowAllFields}
          className="btn-tactile inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-[#7F1D3A] bg-white hover:bg-[#FDF2F5] border border-[#7F1D3A]/25 rounded-lg whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Ubah Bagian Statis
        </button>
      )}
    </div>
  );
};
