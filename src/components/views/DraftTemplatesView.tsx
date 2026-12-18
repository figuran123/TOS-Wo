import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CopyPlus,
  FileCheck2,
  FilePlus2,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DocumentDraftTemplate,
  DocumentLayoutConfig,
  DocumentType,
  DraftTemplateFieldMeta,
  OpdProfile,
} from '../../types/naskah';
import {
  AVAILABLE_TEMPLATE_TOKENS,
  DEFAULT_STATIC_TEMPLATES,
  DOC_TEMPLATE_SCHEMAS,
} from '../../data/draftTemplates';
import { DOC_TYPE_LABELS } from '../../utils/numbering';
import { createId } from '../../utils/documentFactory';

interface DraftTemplatesViewProps {
  templates: DocumentDraftTemplate[];
  opd: OpdProfile;
  initialDocType?: DocumentType;
  onSaveTemplates: (next: DocumentDraftTemplate[]) => void;
  onCreateFromTemplate: (docType: DocumentType, template: DocumentDraftTemplate) => void;
  onNotify?: (message: string) => void;
}

const LETTER_LAYOUT_DOC_TYPES: DocumentType[] = [
  'undangan',
  'surat_tugas',
  'surat_permohonan',
  'surat_rekomendasi',
  'laporan',
  'kustom',
];

export const DraftTemplatesView: React.FC<DraftTemplatesViewProps> = ({
  templates,
  opd,
  initialDocType = 'undangan',
  onSaveTemplates,
  onCreateFromTemplate,
  onNotify,
}) => {
  const [selectedDocType, setSelectedDocType] = useState<DocumentType>(initialDocType);

  useEffect(() => {
    if (initialDocType) {
      setSelectedDocType(initialDocType);
    }
  }, [initialDocType]);

  const templatesForType = templates.filter((t) => t.docType === selectedDocType);
  const defaultTemplateForType =
    templatesForType.find((t) => t.isDefault) || templatesForType[0];

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    defaultTemplateForType?.id || ''
  );

  useEffect(() => {
    const forType = templates.filter((t) => t.docType === selectedDocType);
    if (!forType.some((t) => t.id === selectedTemplateId)) {
      const def = forType.find((t) => t.isDefault) || forType[0];
      setSelectedTemplateId(def?.id || '');
    }
  }, [selectedDocType, templates, selectedTemplateId]);

  const activeTemplate =
    templatesForType.find((t) => t.id === selectedTemplateId) || defaultTemplateForType;

  const [draft, setDraft] = useState<DocumentDraftTemplate | null>(
    activeTemplate ? JSON.parse(JSON.stringify(activeTemplate)) : null
  );
  const [dirty, setDirty] = useState(false);

  // Track last focused input for token insertion
  const activeFieldRef = useRef<{
    key: string;
    listIndex?: number;
    el: HTMLInputElement | HTMLTextAreaElement | null;
  } | null>(null);

  useEffect(() => {
    if (activeTemplate) {
      setDraft(JSON.parse(JSON.stringify(activeTemplate)));
      setDirty(false);
    } else {
      setDraft(null);
      setDirty(false);
    }
  }, [activeTemplate?.id, activeTemplate?.updatedAt]);

  const schema = DOC_TEMPLATE_SCHEMAS[selectedDocType];

  const updateDraftField = (key: string, value: unknown) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        staticFields: {
          ...prev.staticFields,
          [key]: value,
        },
      };
    });
    setDirty(true);
  };

  const handleInsertToken = (token: string) => {
    if (!draft) return;
    const target = activeFieldRef.current;

    // Determine fallback field if none focused
    const fallbackMeta = schema.staticFieldsMeta.find(
      (m) => m.inputType === 'textarea' || m.inputType === 'text'
    );
    const targetKey = target?.key || fallbackMeta?.key;
    if (!targetKey) return;

    const currentVal = draft.staticFields[targetKey];

    if (target && typeof target.listIndex === 'number' && Array.isArray(currentVal)) {
      const nextList = [...(currentVal as string[])];
      const existingStr = nextList[target.listIndex] || '';
      const el = target.el;
      if (el && typeof el.selectionStart === 'number') {
        const start = el.selectionStart;
        const end = el.selectionEnd ?? start;
        nextList[target.listIndex] =
          existingStr.slice(0, start) + token + existingStr.slice(end);
      } else {
        nextList[target.listIndex] = `${existingStr}${existingStr ? ' ' : ''}${token}`;
      }
      updateDraftField(targetKey, nextList);
      onNotify?.(`Variabel ${token} disisipkan ke baris daftar.`);
      return;
    }

    const strVal = typeof currentVal === 'string' ? currentVal : '';
    const el = target?.key === targetKey ? target.el : null;
    if (el && typeof el.selectionStart === 'number') {
      const start = el.selectionStart;
      const end = el.selectionEnd ?? start;
      const updated = strVal.slice(0, start) + token + strVal.slice(end);
      updateDraftField(targetKey, updated);
    } else {
      updateDraftField(targetKey, `${strVal}${strVal ? ' ' : ''}${token}`);
    }
    onNotify?.(`Variabel ${token} disisipkan.`);
  };

  const handleSaveCurrent = () => {
    if (!draft) return;
    const updatedTpl: DocumentDraftTemplate = {
      ...draft,
      namaTemplate: draft.namaTemplate.trim() || `Template ${DOC_TYPE_LABELS[draft.docType]}`,
      updatedAt: new Date().toISOString(),
    };
    const next = templates.map((t) => (t.id === updatedTpl.id ? updatedTpl : t));
    onSaveTemplates(next);
    setDraft(updatedTpl);
    setDirty(false);
    onNotify?.(`Template "${updatedTpl.namaTemplate}" berhasil disimpan.`);
  };

  const handleSetDefault = () => {
    if (!draft) return;
    const updatedDraft: DocumentDraftTemplate = {
      ...draft,
      isDefault: true,
      updatedAt: new Date().toISOString(),
    };
    const next = templates.map((t) => {
      if (t.docType !== selectedDocType) return t;
      if (t.id === updatedDraft.id) return updatedDraft;
      return { ...t, isDefault: false };
    });
    onSaveTemplates(next);
    setDraft(updatedDraft);
    setDirty(false);
    onNotify?.(`"${updatedDraft.namaTemplate}" dijadikan template default.`);
  };

  const handleCreateVariant = () => {
    if (!draft) return;
    const newTpl: DocumentDraftTemplate = {
      ...JSON.parse(JSON.stringify(draft)),
      id: createId('tpl'),
      namaTemplate: `${draft.namaTemplate} (Varian ${templatesForType.length + 1})`,
      isDefault: false,
      updatedAt: new Date().toISOString(),
    };
    const next = [...templates, newTpl];
    onSaveTemplates(next);
    setSelectedTemplateId(newTpl.id);
    onNotify?.(`Varian template baru untuk ${DOC_TYPE_LABELS[selectedDocType]} dibuat.`);
  };

  const handleDeleteVariant = () => {
    if (!draft || templatesForType.length <= 1) return;
    const remaining = templates.filter((t) => t.id !== draft.id);
    const remainingForType = remaining.filter((t) => t.docType === selectedDocType);
    if (!remainingForType.some((t) => t.isDefault) && remainingForType[0]) {
      remainingForType[0].isDefault = true;
    }
    onSaveTemplates(remaining);
    if (remainingForType[0]) {
      setSelectedTemplateId(remainingForType[0].id);
    }
    onNotify?.(`Varian template "${draft.namaTemplate}" dihapus.`);
  };

  const handleResetToSeed = () => {
    if (!draft) return;
    const seed = DEFAULT_STATIC_TEMPLATES.find((s) => s.docType === selectedDocType);
    if (!seed) return;
    const resetTpl: DocumentDraftTemplate = {
      ...draft,
      staticFields: JSON.parse(JSON.stringify(seed.staticFields)),
      layoutOverrides: undefined,
      updatedAt: new Date().toISOString(),
    };
    const next = templates.map((t) => (t.id === resetTpl.id ? resetTpl : t));
    onSaveTemplates(next);
    setDraft(resetTpl);
    setDirty(false);
    onNotify?.('Isi kalimat statis template dikembalikan ke standar awal.');
  };

  const renderFieldInput = (meta: DraftTemplateFieldMeta) => {
    if (!draft) return null;
    const value = draft.staticFields[meta.key];

    if (meta.inputType === 'select') {
      return (
        <select
          value={typeof value === 'string' ? value : meta.options?.[0]?.value || ''}
          onChange={(e) => updateDraftField(meta.key, e.target.value)}
          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#7F1D3A]"
        >
          {(meta.options || []).map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );
    }

    if (meta.inputType === 'boolean') {
      return (
        <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => updateDraftField(meta.key, e.target.checked)}
            className="rounded border-slate-300 text-[#7F1D3A]"
          />
          <span>Aktifkan secara default saat membuat surat baru</span>
        </label>
      );
    }

    if (meta.inputType === 'list') {
      const list = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="space-y-2">
          {list.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-slate-400 w-5 text-right tabular-nums shrink-0">
                {idx + 1}.
              </span>
              <input
                type="text"
                value={item}
                onFocus={(e) => {
                  activeFieldRef.current = {
                    key: meta.key,
                    listIndex: idx,
                    el: e.currentTarget,
                  };
                }}
                onChange={(e) => {
                  const next = [...list];
                  next[idx] = e.target.value;
                  updateDraftField(meta.key, next);
                }}
                placeholder={meta.placeholder || 'Isi baris standar...'}
                className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#7F1D3A]"
              />
              <button
                type="button"
                onClick={() =>
                  updateDraftField(
                    meta.key,
                    list.filter((_, i) => i !== idx)
                  )
                }
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 shrink-0"
                title="Hapus baris"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => updateDraftField(meta.key, [...list, ''])}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#7F1D3A] bg-[#FDF2F5] hover:bg-[#7F1D3A] hover:text-white border border-[#7F1D3A]/20 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Baris
          </button>
        </div>
      );
    }

    if (meta.inputType === 'textarea' || meta.inputType === 'richtext') {
      return (
        <textarea
          rows={meta.rows || 3}
          value={typeof value === 'string' ? value : ''}
          onFocus={(e) => {
            activeFieldRef.current = { key: meta.key, el: e.currentTarget };
          }}
          onChange={(e) => updateDraftField(meta.key, e.target.value)}
          placeholder={meta.placeholder}
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#7F1D3A] leading-relaxed"
        />
      );
    }

    return (
      <input
        type="text"
        value={typeof value === 'string' ? value : ''}
        onFocus={(e) => {
          activeFieldRef.current = { key: meta.key, el: e.currentTarget };
        }}
        onChange={(e) => updateDraftField(meta.key, e.target.value)}
        placeholder={meta.placeholder}
        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#7F1D3A]"
      />
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200/90 pb-5">
        <div>
          <h1 className="text-xl font-bold text-[#0D2340] tracking-tight">
            Template Draf &amp; Kalimat Baku Per Jenis Surat
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Atur kalimat pembuka, dasar hukum tetap, kolom standar, dan penutup masing-masing naskah untuk{' '}
            <span className="font-semibold text-[#0D2340]">{opd.namaOpd}</span>. Saat menyusun surat baru, Anda cukup mengisi data dinamis saja.
          </p>
        </div>

        {draft && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSaveCurrent}
              disabled={!dirty}
              className={`btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                dirty
                  ? 'bg-[#7F1D3A] hover:bg-[#65152C] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              {dirty ? 'Simpan Perubahan' : 'Tersimpan'}
            </button>
            <button
              type="button"
              onClick={() => onCreateFromTemplate(selectedDocType, draft)}
              className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0D2340] hover:bg-[#163661] rounded-lg whitespace-nowrap shrink-0 shadow-xs"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              Buat Draf dari Template Ini
            </button>
          </div>
        )}
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 9 Document Type Navigator */}
        <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 bg-[#0D2340] text-white flex items-center justify-between">
            <span className="text-xs font-semibold">Pilih Jenis Naskah Dinas</span>
            <span className="text-[11px] font-mono text-slate-300 tabular-nums">
              {(Object.keys(DOC_TYPE_LABELS) as DocumentType[]).length} jenis
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {(Object.keys(DOC_TYPE_LABELS) as DocumentType[]).map((type) => {
              const list = templates.filter((t) => t.docType === type);
              const def = list.find((t) => t.isDefault) || list[0];
              const isSelected = selectedDocType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedDocType(type)}
                  className={`w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#FDF2F5] text-[#7F1D3A]'
                      : 'hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-semibold truncate ${
                        isSelected ? 'text-[#7F1D3A]' : 'text-[#0D2340]'
                      }`}
                    >
                      {DOC_TYPE_LABELS[type]}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                      Default: {def?.namaTemplate || '-'}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0 mt-0.5">
                    {list.length} varian
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Template Editor */}
        <div className="lg:col-span-8 space-y-5">
          {draft && (
            <>
              {/* Variant Bar & Actions */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-base font-bold text-[#0D2340]">
                      {DOC_TYPE_LABELS[selectedDocType]}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{schema.summary}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCreateVariant}
                      className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0D2340] bg-[#F4F6FA] hover:bg-slate-200/70 border border-slate-200 rounded-lg whitespace-nowrap shrink-0"
                    >
                      <CopyPlus className="w-3.5 h-3.5" />
                      Buat Varian Baru
                    </button>
                    {!draft.isDefault && (
                      <button
                        type="button"
                        onClick={handleSetDefault}
                        className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg whitespace-nowrap shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Jadikan Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleResetToSeed}
                      className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Standar
                    </button>
                    {templatesForType.length > 1 && (
                      <button
                        type="button"
                        onClick={handleDeleteVariant}
                        className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg whitespace-nowrap shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus Varian
                      </button>
                    )}
                  </div>
                </div>

                {/* Variant Switcher */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-500 mr-1">
                    Varian Tersedia:
                  </span>
                  {templatesForType.map((tpl) => {
                    const active = tpl.id === draft.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedTemplateId(tpl.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#7F1D3A] text-white border-[#7F1D3A]'
                            : 'bg-[#F4F6FA] text-slate-700 border-slate-200 hover:border-[#7F1D3A]/40'
                        }`}
                      >
                        <span>{tpl.namaTemplate}</span>
                        {tpl.isDefault && (
                          <span
                            className={`text-[10px] font-semibold ${
                              active ? 'text-rose-200' : 'text-emerald-700'
                            }`}
                          >
                            · Default
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Metadata */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Nama Varian Template
                    </label>
                    <input
                      type="text"
                      value={draft.namaTemplate}
                      onChange={(e) => {
                        setDraft({ ...draft, namaTemplate: e.target.value });
                        setDirty(true);
                      }}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#7F1D3A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Catatan / Deskripsi Singkat
                    </label>
                    <input
                      type="text"
                      value={draft.deskripsi}
                      onChange={(e) => {
                        setDraft({ ...draft, deskripsi: e.target.value });
                        setDirty(true);
                      }}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#7F1D3A]"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic vs Static Clarity Panel */}
              <div className="bg-[#0D2340]/[0.04] border border-[#0D2340]/15 rounded-2xl p-4 sm:p-5">
                <div className="flex items-start gap-2.5">
                  <FileCheck2 className="w-4 h-4 text-[#0D2340] shrink-0 mt-0.5" />
                  <div className="space-y-2 flex-1">
                    <div className="text-xs font-bold text-[#0D2340]">
                      Kolom Dinamis yang Tetap Diisi Saat Membuat Surat:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                      {schema.dynamicFields.map((item) => (
                        <div key={item} className="text-xs text-slate-700 flex items-start gap-1.5">
                          <span className="text-[#7F1D3A] font-bold">•</span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Token Helper */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-2.5 shadow-2xs">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0D2340]">
                  <Sparkles className="w-3.5 h-3.5 text-[#7F1D3A]" />
                  <span>Sisipkan Variabel Otomatis (Klik untuk menyisipkan ke kolom yang aktif)</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {AVAILABLE_TEMPLATE_TOKENS.map((t) => (
                    <button
                      key={t.token}
                      type="button"
                      onClick={() => handleInsertToken(t.token)}
                      title={t.desc}
                      className="px-2.5 py-1 text-[11px] font-mono bg-[#F4F6FA] hover:bg-[#FDF2F5] text-[#0D2340] hover:text-[#7F1D3A] border border-slate-200 hover:border-[#7F1D3A]/35 rounded-md transition-colors"
                    >
                      {t.token} <span className="font-sans text-slate-500">({t.label})</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Static Fields Editor */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs">
                <div className="text-sm font-bold text-[#0D2340] border-b border-slate-100 pb-2.5">
                  Pengaturan Kalimat, Label &amp; Isian Statis Baku
                </div>

                <div className="space-y-4">
                  {schema.staticFieldsMeta.map((meta) => (
                    <div key={meta.key} className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-800">
                        {meta.label}
                      </label>
                      {renderFieldInput(meta)}
                      {meta.helpText && (
                        <p className="text-[11px] text-slate-500">{meta.helpText}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Optional Layout Overrides for Letter Types */}
              {LETTER_LAYOUT_DOC_TYPES.includes(selectedDocType) && (
                <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-3 shadow-2xs">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0D2340] border-b border-slate-100 pb-2">
                    <Sliders className="w-3.5 h-3.5 text-[#7F1D3A]" />
                    <span>Tata Letak Surat Default untuk Template Ini (Opsional)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Posisi Blok Tujuan (Yth.)
                      </label>
                      <select
                        value={draft.layoutOverrides?.headerBlockStyle || ''}
                        onChange={(e) => {
                          const val = e.target.value as
                            | DocumentLayoutConfig['headerBlockStyle']
                            | '';
                          setDraft({
                            ...draft,
                            layoutOverrides: {
                              ...draft.layoutOverrides,
                              headerBlockStyle: val || undefined,
                            },
                          });
                          setDirty(true);
                        }}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="">Ikuti pengaturan draf</option>
                        <option value="sejajar_kiri_kanan">Sejajar Kiri–Kanan (Permendagri)</option>
                        <option value="bertumpuk_kiri">Bertumpuk di Kiri</option>
                        <option value="bawah_sifat_kiri">Di Bawah Hal (Rata Kiri)</option>
                        <option value="bawah_sifat_indent">Di Bawah Hal (Menjorok)</option>
                        <option value="bawah_sifat_kanan">Di Bawah Hal (Rata Kanan)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Awalan Tujuan
                      </label>
                      <select
                        value={draft.layoutOverrides?.tujuanPrefixMode || ''}
                        onChange={(e) => {
                          const val = e.target.value as 'kepada_yth' | 'yth_saja' | '';
                          setDraft({
                            ...draft,
                            layoutOverrides: {
                              ...draft.layoutOverrides,
                              tujuanPrefixMode: val || undefined,
                            },
                          });
                          setDirty(true);
                        }}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="">Ikuti pengaturan draf</option>
                        <option value="kepada_yth">Kepada Yth.</option>
                        <option value="yth_saja">Yth. (Langsung)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Posisi Tanggal Surat
                      </label>
                      <select
                        value={draft.layoutOverrides?.datePosition || ''}
                        onChange={(e) => {
                          const val = e.target.value as
                            | DocumentLayoutConfig['datePosition']
                            | '';
                          setDraft({
                            ...draft,
                            layoutOverrides: {
                              ...draft.layoutOverrides,
                              datePosition: val || undefined,
                            },
                          });
                          setDirty(true);
                        }}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="">Ikuti pengaturan draf</option>
                        <option value="kanan_atas">Kanan Atas (Setelah Kop)</option>
                        <option value="kanan_bawah">Kanan Bawah (Blok TTD)</option>
                        <option value="sembunyikan">Sembunyikan (Aplikasi Lain)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Action Bar */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs text-slate-500">
                  {dirty
                    ? 'Terdapat perubahan yang belum disimpan pada template ini.'
                    : 'Semua perubahan pada template ini telah tersimpan.'}
                </span>
                <button
                  type="button"
                  onClick={handleSaveCurrent}
                  className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-lg whitespace-nowrap shrink-0 shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan Template Baku
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
