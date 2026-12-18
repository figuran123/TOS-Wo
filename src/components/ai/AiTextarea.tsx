import React, { useState } from 'react';
import { Wand2 } from 'lucide-react';
import { AiPolishModal } from './AiPolishModal';

interface AiTextareaProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  docType: string;
  fieldName?: string;
  rows?: number;
  placeholder?: string;
}

export const AiTextarea: React.FC<AiTextareaProps> = ({
  label,
  value,
  onChange,
  docType,
  fieldName,
  rows = 3,
  placeholder,
}) => {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label className="block text-xs font-medium text-slate-700">{label}</label>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#7F1D3A] bg-[#FDF2F5] hover:bg-[#7F1D3A] hover:text-white border border-[#7F1D3A]/20 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <Wand2 className="w-3 h-3" />
          Rapikan dengan AI
        </button>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7F1D3A]/15 focus:border-[#7F1D3A]"
      />
      <AiPolishModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        originalText={value}
        docType={docType}
        fieldName={fieldName || label}
        onApply={onChange}
      />
    </div>
  );
};
