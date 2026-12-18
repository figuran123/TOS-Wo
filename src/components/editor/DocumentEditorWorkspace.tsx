import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Eye,
  FileCog,
  FileEdit,
  Save,
  Sparkles,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  ClassificationCode,
  DaftarHadirPayload,
  DesignPreset,
  DocumentDraftTemplate,
  DocumentLayoutConfig,
  DocumentRecord,
  DocumentType,
  Employee,
  KustomPayload,
  LaporanPayload,
  MonevPayload,
  NotulenPayload,
  OpdProfile,
  SuratPermohonanPayload,
  SuratRekomendasiPayload,
  SuratTugasPayload,
  UndanganPayload,
} from '../../types/naskah';
import { DOC_TYPE_LABELS } from '../../utils/numbering';
import { createId, resolveDraftNomor } from '../../utils/documentFactory';
import {
  applyStaticTemplateToPayload,
  extractStaticFieldsFromPayload,
} from '../../data/draftTemplates';
import { PaperPreview } from '../preview/PaperPreview';
import { SuratTugasForm } from './forms/SuratTugasForm';
import { SuratPermohonanForm } from './forms/SuratPermohonanForm';
import { SuratRekomendasiForm } from './forms/SuratRekomendasiForm';
import { DaftarHadirForm } from './forms/DaftarHadirForm';
import { UndanganForm } from './forms/UndanganForm';
import { NotulenForm } from './forms/NotulenForm';
import { LaporanForm } from './forms/LaporanForm';
import { MonevForm } from './forms/MonevForm';
import { KustomForm } from './forms/KustomForm';
import { DesignTab } from './DesignTab';
import { SignatureNumberTab } from './SignatureNumberTab';
import { AiWholeDocumentModal } from '../ai/AiWholeDocumentModal';

interface DocumentEditorWorkspaceProps {
  doc: DocumentRecord;
  opdProfiles: OpdProfile[];
  employees: Employee[];
  classifications: ClassificationCode[];
  presets: DesignPreset[];
  draftTemplates: DocumentDraftTemplate[];
  onChangeDoc: (updater: (prev: DocumentRecord) => DocumentRecord) => void;
  onSaveDoc: (doc: DocumentRecord, options?: { silent?: boolean }) => void;
  onSavePreset: (nama: string, deskripsi: string, config: DocumentLayoutConfig) => void;
  onSaveDraftTemplate: (tpl: DocumentDraftTemplate, setAsDefault?: boolean) => void;
  onUpdateOpd?: (nextOpd: OpdProfile) => void;
  onOpenTemplateManager: (docType?: DocumentType) => void;
  onNotify?: (message: string) => void;
  onBack: () => void;
}

interface ReadinessItem {
  label: string;
  ok: boolean;
}

function evaluateDraftReadiness(doc: DocumentRecord, opd: OpdProfile): ReadinessItem[] {
  const items: ReadinessItem[] = [
    { label: 'Nama OPD pada Kop Surat terisi', ok: Boolean(opd.namaOpd.trim()) },
    { label: 'Judul draf dokumen terisi', ok: Boolean(doc.title.trim()) },
  ];

  switch (doc.type) {
    case 'undangan': {
      const p = doc.payload as UndanganPayload;
      items.push(
        { label: 'Perihal / Hal surat terisi', ok: Boolean(p.hal.trim()) },
        { label: 'Tujuan (Yth.) terisi', ok: Boolean(p.tujuanYth.trim()) },
        { label: 'Hari/Tanggal & Tempat acara terisi', ok: Boolean(p.hariTanggal.trim() && p.tempat.trim()) }
      );
      break;
    }
    case 'surat_tugas': {
      const p = doc.payload as SuratTugasPayload;
      items.push(
        { label: 'Minimal 1 dasar pelaksanaan', ok: p.dasarList.some((d) => d.trim().length > 0) },
        { label: 'Minimal 1 pegawai ditugaskan', ok: p.penerimaList.length > 0 },
        { label: 'Uraian tugas terisi', ok: Boolean(p.uraianTugas.trim()) }
      );
      break;
    }
    case 'daftar_hadir': {
      const p = doc.payload as DaftarHadirPayload;
      items.push(
        { label: 'Nama acara/kegiatan terisi', ok: Boolean(p.acara.trim()) },
        {
          label: 'Daftar peserta / baris kosong siap',
          ok: p.modePeserta === 'kosong' ? p.jumlahBarisKosong > 0 : p.pesertaList.length > 0,
        }
      );
      break;
    }
    case 'notulen': {
      const p = doc.payload as NotulenPayload;
      items.push(
        { label: 'Nama sidang/rapat terisi', ok: Boolean(p.acara.trim()) },
        { label: 'Poin pembahasan & kesimpulan terisi', ok: Boolean(p.pembahasan.trim() && p.keputusanKesimpulan.trim()) }
      );
      break;
    }
    case 'laporan': {
      const p = doc.payload as LaporanPayload;
      items.push(
        { label: 'Judul laporan terisi', ok: Boolean(p.judulLaporan.trim()) },
        { label: 'Hasil kegiatan terisi', ok: Boolean(p.hasilKegiatan.trim()) }
      );
      break;
    }
    case 'monev': {
      const p = doc.payload as MonevPayload;
      items.push(
        { label: 'Objek/sasaran monev terisi', ok: Boolean(p.objekSasaran.trim()) },
        { label: 'Minimal 1 kategori indikator', ok: p.instrumenKategori.some((c) => c.items.length > 0) }
      );
      break;
    }
    case 'surat_permohonan': {
      const p = doc.payload as SuratPermohonanPayload;
      items.push(
        { label: 'Hal / Perihal permohonan terisi', ok: Boolean(p.hal.trim()) },
        { label: 'Tujuan (Yth.) terisi', ok: Boolean(p.tujuanYth.trim()) },
        {
          label: 'Minimal 1 poin rincian permohonan',
          ok: p.rincianPermohonanList.some((r) => r.trim().length > 0),
        }
      );
      break;
    }
    case 'surat_rekomendasi': {
      const p = doc.payload as SuratRekomendasiPayload;
      items.push(
        {
          label: 'Data lembaga penerima rekomendasi terisi',
          ok: p.dataLembaga.some((r) => r.nilai.trim().length > 0),
        },
        {
          label: 'Minimal 1 poin rincian rekomendasi',
          ok: p.rincianRekomendasiList.some((r) => r.trim().length > 0),
        }
      );
      break;
    }
    case 'kustom': {
      const p = doc.payload as KustomPayload;
      items.push(
        { label: 'Judul dokumen terisi', ok: Boolean(p.judulDokumen.trim()) },
        { label: 'Isi paragraf naskah tidak kosong', ok: p.isiParagraf.replace(/<[^>]+>/g, '').trim().length > 0 }
      );
      break;
    }
  }
  return items;
}

export const DocumentEditorWorkspace: React.FC<DocumentEditorWorkspaceProps> = ({
  doc,
  opdProfiles,
  employees,
  classifications,
  presets,
  draftTemplates,
  onChangeDoc,
  onSaveDoc,
  onSavePreset,
  onSaveDraftTemplate,
  onUpdateOpd,
  onOpenTemplateManager,
  onNotify,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'isi' | 'desain' | 'ttd'>('isi');
  const [mobileMode, setMobileMode] = useState<'editor' | 'preview'>('editor');
  const [wholeAiOpen, setWholeAiOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [autoSaveState, setAutoSaveState] = useState<'saved' | 'saving'>('saved');
  const [readinessOpen, setReadinessOpen] = useState(false);
  const [dynamicOnly, setDynamicOnly] = useState(true);

  const templatesForType = useMemo(
    () => draftTemplates.filter((t) => t.docType === doc.type),
    [draftTemplates, doc.type]
  );
  const defaultTemplateForType =
    templatesForType.find((t) => t.isDefault) || templatesForType[0];

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    doc.templateId || defaultTemplateForType?.id || ''
  );
  const [saveTplOpen, setSaveTplOpen] = useState(false);
  const [saveTplMode, setSaveTplMode] = useState<'update' | 'new'>('new');
  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');
  const [tplSetDefault, setTplSetDefault] = useState(true);

  const isFirstRenderRef = useRef(true);
  const lastDocIdRef = useRef(doc.id);
  const docRef = useRef(doc);
  docRef.current = doc;

  const activeOpd =
    opdProfiles.find((o) => o.id === doc.opdProfileId) || opdProfiles[0];

  useEffect(() => {
    const fallbackId =
      doc.templateId && templatesForType.some((t) => t.id === doc.templateId)
        ? doc.templateId
        : defaultTemplateForType?.id || '';
    setSelectedTemplateId(fallbackId);
  }, [doc.id, doc.type, doc.templateId, templatesForType, defaultTemplateForType?.id]);

  // Auto-save debounced (1s) so edits never get lost on navigation or refresh
  useEffect(() => {
    if (lastDocIdRef.current !== doc.id) {
      lastDocIdRef.current = doc.id;
      isFirstRenderRef.current = true;
      setAutoSaveState('saved');
      return;
    }
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    setAutoSaveState('saving');
    const timer = setTimeout(() => {
      onSaveDoc({ ...docRef.current, updatedAt: new Date().toISOString() }, { silent: true });
      setAutoSaveState('saved');
    }, 900);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);

  // Ctrl+S / Cmd+S manual save shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);

  const handleSave = () => {
    onSaveDoc({ ...doc, updatedAt: new Date().toISOString() });
    setAutoSaveState('saved');
    setSavedNotice(true);
    onNotify?.('Draf naskah berhasil disimpan.');
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleApplyWholeAi = (updates: Record<string, string>) => {
    onChangeDoc((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        ...updates,
      } as DocumentRecord['payload'],
    }));
    onNotify?.('Seluruh teks draf telah dirapikan sesuai kaidah dinas.');
  };

  const readinessItems = useMemo(
    () => evaluateDraftReadiness(doc, activeOpd),
    [doc, activeOpd]
  );
  const readyPassed = readinessItems.filter((i) => i.ok).length;
  const allReady = readyPassed === readinessItems.length;

  const updateHeaderBlockStyle = (style: DocumentLayoutConfig['headerBlockStyle']) => {
    onChangeDoc((p) => ({
      ...p,
      layout: { ...p.layout, headerBlockStyle: style },
    }));
  };

  const handleApplySelectedTemplate = () => {
    const tpl =
      templatesForType.find((t) => t.id === selectedTemplateId) || defaultTemplateForType;
    if (!tpl) return;
    onChangeDoc((prev) => {
      const nextPayload = applyStaticTemplateToPayload(prev.type, prev.payload, tpl, {
        opd: activeOpd,
        tanggalSurat: prev.tanggalSurat,
      });
      const nextLayout = tpl.layoutOverrides
        ? { ...prev.layout, ...tpl.layoutOverrides }
        : prev.layout;
      return {
        ...prev,
        templateId: tpl.id,
        payload: nextPayload,
        layout: nextLayout,
      };
    });
    onNotify?.(`Template "${tpl.namaTemplate}" diterapkan pada bagian statis naskah.`);
  };

  const openSaveTemplateModal = () => {
    const currentTpl =
      templatesForType.find((t) => t.id === selectedTemplateId) || defaultTemplateForType;
    setSaveTplMode(currentTpl ? 'update' : 'new');
    setTplName(
      currentTpl
        ? currentTpl.namaTemplate
        : `Format Baku ${DOC_TYPE_LABELS[doc.type]}`
    );
    setTplDesc(
      currentTpl?.deskripsi ||
        'Kalimat pembuka, penutup, dan label baku disesuaikan dari draf editor.'
    );
    setTplSetDefault(true);
    setSaveTplOpen(true);
  };

  const handleConfirmSaveTemplate = () => {
    const currentTpl =
      templatesForType.find((t) => t.id === selectedTemplateId) || defaultTemplateForType;
    const staticFields = extractStaticFieldsFromPayload(doc.type, doc.payload);
    const layoutOverrides: DocumentDraftTemplate['layoutOverrides'] = {
      headerBlockStyle: doc.layout.headerBlockStyle,
      tujuanPrefixMode: doc.layout.tujuanPrefixMode,
      datePosition: doc.layout.datePosition,
    };

    const nextTpl: DocumentDraftTemplate =
      saveTplMode === 'update' && currentTpl
        ? {
            ...currentTpl,
            namaTemplate: tplName.trim() || currentTpl.namaTemplate,
            deskripsi: tplDesc.trim(),
            staticFields,
            layoutOverrides,
            updatedAt: new Date().toISOString(),
          }
        : {
            id: createId('tpl'),
            docType: doc.type,
            namaTemplate: tplName.trim() || `Varian ${DOC_TYPE_LABELS[doc.type]}`,
            deskripsi: tplDesc.trim(),
            isDefault: tplSetDefault,
            staticFields,
            layoutOverrides,
            updatedAt: new Date().toISOString(),
          };

    onSaveDraftTemplate(nextTpl, tplSetDefault);
    setSelectedTemplateId(nextTpl.id);
    onChangeDoc((prev) => ({ ...prev, templateId: nextTpl.id }));
    setSaveTplOpen(false);
    onNotify?.(`Template baku "${nextTpl.namaTemplate}" berhasil disimpan.`);
  };

  const switchToAllFields = () => setDynamicOnly(false);

  const renderFormContent = () => {
    switch (doc.type) {
      case 'surat_tugas':
        return (
          <SuratTugasForm
            payload={doc.payload as SuratTugasPayload}
            employees={employees}
            dynamicOnly={dynamicOnly}
            onShowAllFields={switchToAllFields}
            onChange={(next) => onChangeDoc((p) => ({ ...p, payload: next }))}
          />
        );
      case 'daftar_hadir':
        return (
          <DaftarHadirForm
            payload={doc.payload as DaftarHadirPayload}
            employees={employees}
            dynamicOnly={dynamicOnly}
            onShowAllFields={switchToAllFields}
            onChange={(next) => onChangeDoc((p) => ({ ...p, payload: next }))}
          />
        );
      case 'undangan':
        return (
          <UndanganForm
            payload={doc.payload as UndanganPayload}
            headerBlockStyle={doc.layout.headerBlockStyle}
            onChangeHeaderBlockStyle={updateHeaderBlockStyle}
            dynamicOnly={dynamicOnly}
            onShowAllFields={switchToAllFields}
            onChange={(next) => onChangeDoc((p) => ({ ...p, payload: next }))}
          />
        );
      case 'notulen':
        return (
          <NotulenForm
            payload={doc.payload as NotulenPayload}
            dynamicOnly={dynamicOnly}
            onShowAllFields={switchToAllFields}
            onChange={(next) => onChangeDoc((p) => ({ ...p, payload: next }))}
          />
        );
      case 'laporan':
        return (
          <LaporanForm
            payload={doc.payload as LaporanPayload}
            headerBlockStyle={doc.layout.headerBlockStyle}
            onChangeHeaderBlockStyle={updateHeaderBlockStyle}
            dynamicOnly={dynamicOnly}
            onShowAllFields={switchToAllFields}
            onChange={(next) => onChangeDoc((p) => ({ ...p, payload: next }))}
          />
        );
      case 'monev':
        return (
          <MonevForm
            payload={doc.payload as MonevPayload}
            dynamicOnly={dynamicOnly}
            onShowAllFields={switchToAllFields}
            onChange={(next) => onChangeDoc((p) => ({ ...p, payload: next }))}
          />
        );
      case 'surat_permohonan':
        return (
          <SuratPermohonanForm
            payload={doc.payload as SuratPermohonanPayload}
            opd={activeOpd}
            headerBlockStyle={doc.layout.headerBlockStyle}
            onChangeHeaderBlockStyle={updateHeaderBlockStyle}
            onOpenOrderSettings={() => setActiveTab('desain')}
            dynamicOnly={dynamicOnly}
            onShowAllFields={switchToAllFields}
            onChange={(next) => onChangeDoc((p) => ({ ...p, payload: next }))}
          />
        );
      case 'surat_rekomendasi':
        return (
          <SuratRekomendasiForm
            payload={doc.payload as SuratRekomendasiPayload}
            opd={activeOpd}
            onOpenOrderSettings={() => setActiveTab('desain')}
            dynamicOnly={dynamicOnly}
            onShowAllFields={switchToAllFields}
            onChange={(next) => onChangeDoc((p) => ({ ...p, payload: next }))}
          />
        );
      case 'kustom':
        return (
          <KustomForm
            payload={doc.payload as KustomPayload}
            headerBlockStyle={doc.layout.headerBlockStyle}
            onChangeHeaderBlockStyle={updateHeaderBlockStyle}
            dynamicOnly={dynamicOnly}
            onShowAllFields={switchToAllFields}
            onChange={(next) => onChangeDoc((p) => ({ ...p, payload: next }))}
          />
        );
    }
  };

  const nomorLabel = resolveDraftNomor(doc) || 'Penomoran di aplikasi lain';

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Editor Top Sub-Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shrink-0 relative z-20">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBack}
            className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0D2340] hover:text-[#7F1D3A] bg-[#F4F6FA] hover:bg-[#FDF2F5] border border-slate-200 rounded-lg whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali
          </button>

          <div className="min-w-0 flex-1 max-w-md">
            <input
              type="text"
              value={doc.title}
              onChange={(e) => onChangeDoc((p) => ({ ...p, title: e.target.value }))}
              className="w-full px-2.5 py-1 text-sm font-semibold text-[#0D2340] bg-transparent border border-transparent hover:border-slate-300 focus:border-[#7F1D3A] focus:bg-white rounded-md focus:outline-none truncate transition-colors"
              aria-label="Judul draf dokumen"
            />
            <div className="px-2.5 text-[11px] text-slate-500 flex items-center gap-1.5">
              <span>{DOC_TYPE_LABELS[doc.type]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums truncate">{nomorLabel}</span>
              <span aria-hidden="true">·</span>
              <span className={autoSaveState === 'saving' ? 'text-amber-700' : 'text-emerald-700'}>
                {autoSaveState === 'saving' ? 'Menyimpan...' : 'Tersimpan otomatis'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex lg:hidden items-center p-0.5 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setMobileMode('editor')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                mobileMode === 'editor' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              <FileEdit className="w-3.5 h-3.5" /> Editor
            </button>
            <button
              type="button"
              onClick={() => setMobileMode('preview')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                mobileMode === 'preview' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              <Eye className="w-3.5 h-3.5" /> Pratinjau
            </button>
          </div>

          {/* Checklist Kelengkapan Draf */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setReadinessOpen((v) => !v)}
              className={`btn-tactile inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 tabular-nums ${
                allReady
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100/70'
                  : 'border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100/70'
              }`}
            >
              {allReady ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5" />
              )}
              <span>
                Kelengkapan {readyPassed}/{readinessItems.length}
              </span>
            </button>

            {readinessOpen && (
              <div className="animate-modal-in absolute right-0 mt-1.5 w-72 bg-white border border-slate-200 rounded-xl shadow-lg p-3.5 space-y-2 z-30">
                <div className="text-xs font-semibold text-slate-900 border-b border-slate-100 pb-1.5">
                  Pemeriksaan Kesiapan Draf
                </div>
                <ul className="space-y-1.5">
                  {readinessItems.map((item) => (
                    <li key={item.label} className="flex items-start gap-2 text-xs">
                      {item.ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      )}
                      <span className={item.ok ? 'text-slate-700' : 'text-amber-900 font-medium'}>
                        {item.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setWholeAiOpen(true)}
            className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#7F1D3A] bg-[#FDF2F5] hover:bg-[#7F1D3A] hover:text-white border border-[#7F1D3A]/25 rounded-lg whitespace-nowrap shrink-0"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Rapikan Seluruh Isi</span>
            <span className="sm:hidden">AI Dokumen</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-lg whitespace-nowrap shrink-0 shadow-xs"
            title="Simpan Draf (Ctrl+S)"
          >
            {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {savedNotice ? 'Tersimpan' : 'Simpan Draf'}
          </button>
        </div>
      </div>

      {/* Split-Screen Body */}
      <div className="flex-1 flex overflow-hidden">
        <div
          className={`no-print w-full lg:w-[46%] xl:w-[44%] flex flex-col bg-white border-r border-slate-200 overflow-hidden ${
            mobileMode === 'preview' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* 3 Editor Tabs */}
          <div className="flex border-b border-slate-200 bg-[#F4F6FA] px-3 pt-2 gap-1 shrink-0 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('isi')}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all duration-150 whitespace-nowrap shrink-0 ${
                activeTab === 'isi'
                  ? 'border-[#7F1D3A] text-[#7F1D3A] bg-white rounded-t-lg shadow-2xs'
                  : 'border-transparent text-slate-600 hover:text-[#0D2340]'
              }`}
            >
              1. Isi Draf Surat
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('desain')}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all duration-150 whitespace-nowrap shrink-0 ${
                activeTab === 'desain'
                  ? 'border-[#7F1D3A] text-[#7F1D3A] bg-white rounded-t-lg shadow-2xs'
                  : 'border-transparent text-slate-600 hover:text-[#0D2340]'
              }`}
            >
              2. Kop &amp; Tata Letak
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ttd')}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all duration-150 whitespace-nowrap shrink-0 ${
                activeTab === 'ttd'
                  ? 'border-[#7F1D3A] text-[#7F1D3A] bg-white rounded-t-lg shadow-2xs'
                  : 'border-transparent text-slate-600 hover:text-[#0D2340]'
              }`}
            >
              3. Placeholder Nomor &amp; TTE
            </button>
          </div>

          <div className="flex-1 overflow-y-auto workspace-scroll p-4 sm:p-5">
            <div key={activeTab} className="animate-tab-enter">
              {activeTab === 'isi' && (
                <div className="space-y-4">
                  {/* Bilah Mode Input Dinamis & Template Draf Baku */}
                  <div className="p-3 rounded-xl bg-[#F4F6FA] border border-slate-200/90 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex p-0.5 bg-white border border-slate-200 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setDynamicOnly(true)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                            dynamicOnly
                              ? 'bg-[#7F1D3A] text-white shadow-2xs'
                              : 'text-slate-600 hover:text-[#0D2340]'
                          }`}
                        >
                          <Zap className="w-3 h-3" />
                          Input Dinamis (Cepat)
                        </button>
                        <button
                          type="button"
                          onClick={() => setDynamicOnly(false)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                            !dynamicOnly
                              ? 'bg-[#0D2340] text-white shadow-2xs'
                              : 'text-slate-600 hover:text-[#0D2340]'
                          }`}
                        >
                          <Sparkles className="w-3 h-3" />
                          Semua Kolom &amp; Statis
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={openSaveTemplateModal}
                          className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0D2340] bg-white hover:bg-[#FDF2F5] hover:text-[#7F1D3A] border border-slate-200 rounded-lg whitespace-nowrap shrink-0"
                          title="Simpan kalimat statis draf ini sebagai Template Baku"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5" />
                          Simpan jadi Template
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenTemplateManager(doc.type)}
                          className="btn-tactile inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-[#0D2340] bg-white border border-slate-200 rounded-lg whitespace-nowrap shrink-0"
                          title="Kelola Template Draf Baku"
                        >
                          <FileCog className="w-3.5 h-3.5" />
                          Atur
                        </button>
                      </div>
                    </div>

                    {templatesForType.length > 0 && (
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-200/80">
                        <select
                          value={selectedTemplateId}
                          onChange={(e) => setSelectedTemplateId(e.target.value)}
                          className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-[#0D2340] truncate"
                          aria-label="Pilih template draf baku"
                        >
                          {templatesForType.map((tpl) => (
                            <option key={tpl.id} value={tpl.id}>
                              {tpl.namaTemplate}
                              {tpl.isDefault ? ' (Default)' : ''}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={handleApplySelectedTemplate}
                          className="btn-tactile px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#0D2340] hover:bg-[#163661] rounded-lg whitespace-nowrap shrink-0"
                        >
                          Terapkan Template
                        </button>
                      </div>
                    )}
                  </div>

                  {renderFormContent()}
                </div>
              )}
              {activeTab === 'desain' && (
                <DesignTab
                  docType={doc.type}
                  layout={doc.layout}
                  opd={activeOpd}
                  opdProfiles={opdProfiles}
                  presets={presets}
                  onChange={(nextLayout) => onChangeDoc((p) => ({ ...p, layout: nextLayout }))}
                  onUpdateOpd={onUpdateOpd}
                  onNotify={onNotify}
                  onSavePreset={(nama, deskripsi, cfg) => {
                    onSavePreset(nama, deskripsi, cfg);
                    onNotify?.(`Preset "${nama}" berhasil disimpan.`);
                  }}
                />
              )}
              {activeTab === 'ttd' && (
                <SignatureNumberTab
                  doc={doc}
                  opdProfiles={opdProfiles}
                  employees={employees}
                  classifications={classifications}
                  onChangeDoc={onChangeDoc}
                />
              )}
            </div>
          </div>
        </div>

        <div
          className={`flex-1 overflow-hidden print-only-container ${
            mobileMode === 'editor' ? 'hidden lg:block' : 'block'
          }`}
        >
          <PaperPreview doc={doc} opd={activeOpd} onNotify={onNotify} />
        </div>
      </div>

      {/* Modal Simpan Draf Jadi Template Baku */}
      {saveTplOpen && (
        <div
          className="no-print fixed inset-0 z-50 bg-[#071324]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSaveTplOpen(false)}
        >
          <div
            className="animate-modal-in w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 bg-[#0D2340] text-white flex items-center justify-between">
              <div className="text-sm font-bold">Simpan sebagai Template Draf Baku</div>
              <button
                type="button"
                onClick={() => setSaveTplOpen(false)}
                className="p-1 text-slate-300 hover:text-white rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Kalimat pembuka/penutup, label standar, dasar tetap, serta tata letak tujuan naskah{' '}
                <span className="font-semibold text-[#0D2340]">{DOC_TYPE_LABELS[doc.type]}</span>{' '}
                akan disimpan agar otomatis terisi di surat berikutnya.
              </p>

              {templatesForType.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSaveTplMode('new')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      saveTplMode === 'new'
                        ? 'bg-[#FDF2F5] border-[#7F1D3A] text-[#7F1D3A]'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    Buat Varian Baru
                  </button>
                  <button
                    type="button"
                    onClick={() => setSaveTplMode('update')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      saveTplMode === 'update'
                        ? 'bg-[#FDF2F5] border-[#7F1D3A] text-[#7F1D3A]'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    Perbarui Template Aktif
                  </button>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Template Baku
                </label>
                <input
                  type="text"
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#7F1D3A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Singkat
                </label>
                <input
                  type="text"
                  value={tplDesc}
                  onChange={(e) => setTplDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#7F1D3A]"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={tplSetDefault}
                  onChange={(e) => setTplSetDefault(e.target.checked)}
                  className="rounded border-slate-300 text-[#7F1D3A]"
                />
                Jadikan template default saat membuat {DOC_TYPE_LABELS[doc.type]} baru
              </label>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSaveTplOpen(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSaveTemplate}
                  className="btn-tactile px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-lg"
                >
                  Simpan Template
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <AiWholeDocumentModal
        isOpen={wholeAiOpen}
        onClose={() => setWholeAiOpen(false)}
        doc={doc}
        onApplyFields={handleApplyWholeAi}
      />
    </div>
  );
};
