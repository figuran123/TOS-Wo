import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  Check,
  Eye,
  EyeOff,
  Image as ImageIcon,
  RotateCcw,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import {
  DesignPreset,
  DocumentLayoutConfig,
  DocumentSectionId,
  DocumentType,
  KopBannerAlign,
  KopBannerFitMode,
  KopBannerWidthUnit,
  KopLayoutMode,
  KopUnderlineStyle,
  OfficialFont,
  OpdProfile,
  SavedKopAsset,
  SignatureLayout,
} from '../../types/naskah';
import { DEFAULT_LAYOUT_CONFIG } from '../../data/seed';
import {
  PEMDA_ORDER_PRESETS,
  resolveSectionOrder,
  SECTION_LABELS,
} from '../../utils/sectionOrder';
import {
  OFFICIAL_FONT_GROUPS,
  readFontFileAsAsset,
  resolveFontStack,
} from '../../utils/fontUtils';

interface DesignTabProps {
  docType: DocumentType;
  layout: DocumentLayoutConfig;
  opd: OpdProfile;
  opdProfiles?: OpdProfile[];
  presets: DesignPreset[];
  onChange: (next: DocumentLayoutConfig) => void;
  onUpdateOpd?: (nextOpd: OpdProfile) => void;
  onNotify?: (message: string) => void;
  onSavePreset: (nama: string, deskripsi: string, config: DocumentLayoutConfig) => void;
}

const KOP_MODES: Array<{ value: KopLayoutMode; label: string }> = [
  { value: 'standar_kiri_kanan', label: 'Standar (Logo Kiri + Teks + Logo Kanan)' },
  { value: 'logo_atas_tengah', label: 'Logo di Atas Tengah (Kop Vertikal)' },
  { value: 'teks_saja', label: 'Teks Instansi Saja (Tanpa Logo)' },
  { value: 'gambar_kop_penuh', label: 'Gambar Kop Penuh (Banner PNG/JPG — Sama Persis)' },
  { value: 'tanpa_kop', label: 'Tanpa Kop Surat' },
];

const UNDERLINE_STYLES: Array<{ value: KopUnderlineStyle; label: string }> = [
  { value: 'ganda_tebal_tipis', label: 'Ganda Tebal-Tipis (Standar Dinas)' },
  { value: 'ganda_sama', label: 'Ganda Sama Tebal' },
  { value: 'tunggal', label: 'Garis Tunggal' },
  { value: 'aksen_warna', label: 'Garis Aksen Warna OPD' },
  { value: 'tanpa_garis', label: 'Tanpa Garis' },
];

export const DesignTab: React.FC<DesignTabProps> = ({
  docType,
  layout,
  opd,
  opdProfiles,
  presets,
  onChange,
  onUpdateOpd,
  onNotify,
  onSavePreset,
}) => {
  const [presetName, setPresetName] = useState('');
  const [showPresetForm, setShowPresetForm] = useState(false);
  const [fontError, setFontError] = useState('');

  // Gabungkan semua gambar kop yang sudah pernah diunggah di OPD aktif maupun OPD lain
  const uploadedKopAssets: SavedKopAsset[] = useMemo(() => {
    const map = new Map<string, SavedKopAsset>();
    const sources = opdProfiles && opdProfiles.length > 0 ? [opd, ...opdProfiles] : [opd];
    for (const profile of sources) {
      if (profile.kopGambarPenuh && !map.has(profile.kopGambarPenuh)) {
        map.set(profile.kopGambarPenuh, {
          id: `main-${profile.id}`,
          nama: `Kop ${profile.namaOpd}`,
          dataUrl: profile.kopGambarPenuh,
          createdAt: '',
        });
      }
      if (Array.isArray(profile.kopLibrary)) {
        for (const item of profile.kopLibrary) {
          if (item.dataUrl && !map.has(item.dataUrl)) {
            map.set(item.dataUrl, item);
          }
        }
      }
    }
    return Array.from(map.values());
  }, [opd, opdProfiles]);

  const activeBannerSrc =
    (layout.kopOverride?.enabled && layout.kopOverride?.kopGambarPenuh
      ? layout.kopOverride.kopGambarPenuh
      : '') ||
    layout.kopBannerDataUrl ||
    opd.kopGambarPenuh ||
    uploadedKopAssets[0]?.dataUrl ||
    '';

  const currentSectionOrder = resolveSectionOrder(docType, layout.sectionOrder);
  const hiddenSet = new Set<DocumentSectionId>(layout.hiddenSections || []);

  const moveSection = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= currentSectionOrder.length) return;
    const next = [...currentSectionOrder];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange({ ...layout, sectionOrder: next });
  };

  const toggleSectionVisibility = (id: DocumentSectionId) => {
    if (id === 'isi_naskah') return;
    const nextHidden = new Set(hiddenSet);
    if (nextHidden.has(id)) {
      nextHidden.delete(id);
    } else {
      nextHidden.add(id);
    }
    onChange({ ...layout, hiddenSections: Array.from(nextHidden) });
  };

  const handleApplyPreset = (presetId: string) => {
    const found = presets.find((p) => p.id === presetId);
    if (found) {
      const keepUploadedKop = layout.kopMode === 'gambar_kop_penuh';
      onChange({
        ...DEFAULT_LAYOUT_CONFIG,
        ...JSON.parse(JSON.stringify(found.config)),
        ...(keepUploadedKop
          ? {
              kopMode: 'gambar_kop_penuh' as const,
              kopBannerDataUrl: layout.kopBannerDataUrl,
              kopBannerFit: layout.kopBannerFit,
              kopBannerWidthPct: layout.kopBannerWidthPct,
              kopBannerWidthUnit: layout.kopBannerWidthUnit,
              kopBannerWidthValue: layout.kopBannerWidthValue,
              kopBannerAlign: layout.kopBannerAlign,
              kopBannerShowUnderline: layout.kopBannerShowUnderline,
            }
          : {}),
        kopOverride: layout.kopOverride,
      });
      onNotify?.(`Preset "${found.nama}" diterapkan.`);
    }
  };

  const handleSyncToOpdDefault = () => {
    if (!onUpdateOpd) return;
    const nextBanner = layout.kopBannerDataUrl || opd.kopGambarPenuh;
    onUpdateOpd({
      ...opd,
      defaultFontFamily: layout.fontFamily,
      accentColor: layout.accentColor,
      formalBlackWhite: layout.formalBlackWhite,
      kopGambarPenuh: nextBanner,
      kopStyle: {
        ...opd.kopStyle,
        kopMode: layout.kopMode,
        kopAlign: layout.kopAlign,
        kopUnderlineStyle: layout.kopUnderlineStyle,
        kopLineHeight: layout.kopLineHeight,
        kopBottomSpacingPt: layout.kopBottomSpacingPt,
        kopFontFamily:
          layout.kopFontFamily && layout.kopFontFamily !== 'ikuti_isi'
            ? layout.kopFontFamily
            : layout.fontFamily,
        kopCustomFontName: layout.kopCustomFontName,
        kopCustomFontDataUrl: layout.kopCustomFontDataUrl,
        kopBannerFit: layout.kopBannerFit || 'margin',
        kopBannerWidthPct: layout.kopBannerWidthPct ?? 100,
        kopBannerWidthUnit: layout.kopBannerWidthUnit || 'pct',
        kopBannerWidthValue:
          layout.kopBannerWidthValue ?? layout.kopBannerWidthPct ?? 100,
        kopBannerAlign: layout.kopBannerAlign || 'center',
        kopBannerShowUnderline: layout.kopBannerShowUnderline ?? false,
      },
    });
    onNotify?.(`Desain saat ini disimpan sebagai standar default ${opd.namaOpd}.`);
  };

  const toggleOverride = (enabled: boolean) => {
    onChange({
      ...layout,
      kopOverride: {
        enabled,
        namaPemda: layout.kopOverride?.namaPemda || opd.namaPemda,
        namaOpd: layout.kopOverride?.namaOpd || opd.namaOpd,
        subUnit: layout.kopOverride?.subUnit || opd.subUnit,
        alamat: layout.kopOverride?.alamat || opd.alamat,
        teleponFaks: layout.kopOverride?.teleponFaks || opd.teleponFaks,
        email: layout.kopOverride?.email || opd.email,
        website: layout.kopOverride?.website || opd.website,
        kodePos: layout.kopOverride?.kodePos || opd.kodePos,
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Preset Template */}
      <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/70 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-semibold text-slate-800">Preset Format &amp; Tata Letak</label>
          <div className="flex flex-wrap items-center gap-2.5">
            {onUpdateOpd && (
              <button
                type="button"
                onClick={handleSyncToOpdDefault}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D2340] hover:text-[#7F1D3A] transition-colors"
                title="Simpan font, margin, warna, dan gaya kop saat ini sebagai standar OPD untuk surat baru"
              >
                <Check className="w-3.5 h-3.5" /> Jadikan Default OPD
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowPresetForm((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
            >
              <BookmarkPlus className="w-3.5 h-3.5" /> Simpan Preset
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_LAYOUT_CONFIG })}
              className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-[#0D2340]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Default
            </button>
          </div>
        </div>

        <select
          defaultValue=""
          onChange={(e) => {
            if (e.target.value) handleApplyPreset(e.target.value);
          }}
          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
        >
          <option value="">-- Terapkan Preset Desain Tersimpan --</option>
          {presets.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nama}
            </option>
          ))}
        </select>

        {showPresetForm && (
          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="Nama preset (misal: Dinas F4 Formal)"
              className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            />
            <button
              type="button"
              disabled={!presetName.trim()}
              onClick={() => {
                onSavePreset(presetName.trim(), 'Preset kustom tata letak dokumen', layout);
                setPresetName('');
                setShowPresetForm(false);
              }}
              className="btn-tactile px-3 py-1.5 text-xs font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-lg disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              Simpan
            </button>
          </div>
        )}
      </div>

      {/* Kustomisasi Kop Surat Khusus Dokumen Ini */}
      <div className="p-3.5 border border-slate-200 rounded-lg bg-white space-y-3">
        <div className="text-xs font-semibold text-slate-800">
          Format &amp; Tata Letak Kop Surat Dokumen Ini
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Mode Tata Letak Kop</label>
            <select
              value={layout.kopMode || 'standar_kiri_kanan'}
              onChange={(e) =>
                onChange({
                  ...layout,
                  kopMode: e.target.value as KopLayoutMode,
                  showKop: e.target.value !== 'tanpa_kop',
                })
              }
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            >
              {KOP_MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Perataan Teks Kop</label>
            <select
              value={layout.kopAlign}
              onChange={(e) =>
                onChange({ ...layout, kopAlign: e.target.value as 'center' | 'left' })
              }
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="center">Rata Tengah</option>
              <option value="left">Rata Kiri Sejajar Logo</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Garis Bawah Kop</label>
            <select
              value={layout.kopUnderlineStyle}
              onChange={(e) =>
                onChange({
                  ...layout,
                  kopUnderlineStyle: e.target.value as KopUnderlineStyle,
                })
              }
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            >
              {UNDERLINE_STYLES.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Jarak Bawah Kop ke Isi ({layout.kopBottomSpacingPt ?? 10} pt)
            </label>
            <input
              type="range"
              min={2}
              max={24}
              value={layout.kopBottomSpacingPt ?? 10}
              onChange={(e) =>
                onChange({ ...layout, kopBottomSpacingPt: Number(e.target.value) })
              }
              className="w-full mt-1"
            />
          </div>
        </div>

        {/* Pemilih Gambar Kop yang Sudah Diunggah (Selalu Muncul agar Mudah Dipilih) */}
        {(uploadedKopAssets.length > 0 || layout.kopMode === 'gambar_kop_penuh') && (
          <div className="p-3 rounded-xl border border-[#0D2340]/20 bg-[#F4F6FA] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0D2340]">
                <ImageIcon className="w-3.5 h-3.5 text-[#7F1D3A]" />
                <span>Gunakan Gambar Kop yang Sudah Diunggah</span>
              </div>
              <div className="flex items-center gap-2">
                <label className="btn-tactile inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-lg cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadedKopAssets.length > 0 ? 'Unggah Kop Lain' : 'Unggah Gambar Kop'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
                      const reader = new FileReader();
                      reader.onload = () => {
                        const dataUrl = String(reader.result);
                        const newAsset: SavedKopAsset = {
                          id: `kop-${Date.now().toString(36)}`,
                          nama: cleanName || `Kop Surat ${uploadedKopAssets.length + 1}`,
                          dataUrl,
                          createdAt: new Date().toISOString(),
                        };
                        if (onUpdateOpd) {
                          const existingLib = opd.kopLibrary || [];
                          const nextLib = existingLib.some((x) => x.dataUrl === dataUrl)
                            ? existingLib
                            : [newAsset, ...existingLib];
                          onUpdateOpd({
                            ...opd,
                            kopGambarPenuh: opd.kopGambarPenuh || dataUrl,
                            kopLibrary: nextLib,
                          });
                        }
                        onChange({
                          ...layout,
                          showKop: true,
                          kopMode: 'gambar_kop_penuh',
                          kopBannerDataUrl: dataUrl,
                          ...(layout.kopOverride?.enabled
                            ? { kopOverride: { ...layout.kopOverride, kopGambarPenuh: dataUrl } }
                            : {}),
                        });
                        onNotify?.(`Gambar kop "${newAsset.nama}" disimpan ke galeri dan diterapkan.`);
                      };
                      reader.readAsDataURL(file);
                      e.target.value = '';
                    }}
                    className="sr-only"
                  />
                </label>

                {layout.kopMode === 'gambar_kop_penuh' && activeBannerSrc && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...layout,
                        kopMode: 'standar_kiri_kanan',
                        kopBannerDataUrl: '',
                      })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg whitespace-nowrap"
                    title="Kembali ke mode kop teks standar"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Pakai Kop Teks
                  </button>
                )}
              </div>
            </div>

            {uploadedKopAssets.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {uploadedKopAssets.map((asset) => {
                  const isUsedOnDoc =
                    layout.kopMode === 'gambar_kop_penuh' && activeBannerSrc === asset.dataUrl;
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        onChange({
                          ...layout,
                          showKop: true,
                          kopMode: 'gambar_kop_penuh',
                          kopBannerDataUrl: asset.dataUrl,
                          ...(layout.kopOverride?.enabled
                            ? { kopOverride: { ...layout.kopOverride, kopGambarPenuh: asset.dataUrl } }
                            : {}),
                        });
                        onNotify?.(`Gambar kop "${asset.nama}" diterapkan pada surat ini.`);
                      }}
                      className={`text-left p-2 rounded-lg border bg-white transition-all space-y-1.5 ${
                        isUsedOnDoc
                          ? 'border-[#7F1D3A] ring-1 ring-[#7F1D3A]/25'
                          : 'border-slate-200 hover:border-[#0D2340]/45'
                      }`}
                    >
                      <div className="h-11 rounded bg-slate-50 border border-slate-100 p-1 flex items-center justify-center overflow-hidden">
                        <img
                          src={asset.dataUrl}
                          alt={asset.nama}
                          referrerPolicy="no-referrer"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[11px] font-medium text-[#0D2340] truncate">
                          {asset.nama}
                        </span>
                        <span
                          className={`text-[10px] font-semibold shrink-0 ${
                            isUsedOnDoc ? 'text-[#7F1D3A]' : 'text-slate-500'
                          }`}
                        >
                          {isUsedOnDoc ? 'Dipakai' : 'Pilih'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {layout.kopMode === 'gambar_kop_penuh' && activeBannerSrc ? (
              (() => {
                const widthUnit = layout.kopBannerWidthUnit || 'pct';
                const widthValue =
                  layout.kopBannerWidthValue ?? layout.kopBannerWidthPct ?? 100;
                const widthAlign = layout.kopBannerAlign || 'center';
                const sliderMin = widthUnit === 'cm' ? 5 : widthUnit === 'mm' ? 50 : 25;
                const sliderMax = widthUnit === 'cm' ? 25 : widthUnit === 'mm' ? 250 : 125;
                const inputMin = widthUnit === 'cm' ? 2 : widthUnit === 'mm' ? 20 : 20;
                const inputMax = widthUnit === 'cm' ? 35 : widthUnit === 'mm' ? 350 : 150;
                const stepVal = widthUnit === 'cm' ? 0.1 : 1;
                const quickPresets =
                  widthUnit === 'cm'
                    ? [15, 16.5, 17.5, 21]
                    : widthUnit === 'mm'
                    ? [150, 165, 175, 210]
                    : [75, 90, 100, 110];

                const updateBannerWidth = (nextUnit: KopBannerWidthUnit, nextVal: number) => {
                  onChange({
                    ...layout,
                    kopBannerWidthUnit: nextUnit,
                    kopBannerWidthValue: nextVal,
                    ...(nextUnit === 'pct' ? { kopBannerWidthPct: nextVal } : {}),
                  });
                };

                const switchBannerUnit = (nextUnit: KopBannerWidthUnit) => {
                  if (nextUnit === widthUnit) return;
                  let converted = 100;
                  const baseCm =
                    widthUnit === 'cm'
                      ? widthValue
                      : widthUnit === 'mm'
                      ? widthValue / 10
                      : (widthValue / 100) * 16.5;
                  if (nextUnit === 'cm') {
                    converted = Number(baseCm.toFixed(1));
                  } else if (nextUnit === 'mm') {
                    converted = Math.round(baseCm * 10);
                  } else {
                    converted = Math.round((baseCm / 16.5) * 100);
                  }
                  updateBannerWidth(nextUnit, converted);
                };

                return (
                  <div className="space-y-3 pt-2.5 border-t border-slate-200/80">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Acuan Area Kertas
                        </label>
                        <select
                          value={layout.kopBannerFit || 'margin'}
                          onChange={(e) =>
                            onChange({
                              ...layout,
                              kopBannerFit: e.target.value as KopBannerFitMode,
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                        >
                          <option value="margin">Ikuti Margin Naskah (Standar)</option>
                          <option value="full_bleed">Penuh Lebar Kertas (Tepi Kiri–Kanan)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Posisi Gambar Kop
                        </label>
                        <div className="grid grid-cols-3 gap-1 bg-white p-1 border border-slate-300 rounded-lg">
                          {(
                            [
                              { val: 'left', label: 'Kiri' },
                              { val: 'center', label: 'Tengah' },
                              { val: 'right', label: 'Kanan' },
                            ] as const
                          ).map((al) => (
                            <button
                              key={al.val}
                              type="button"
                              onClick={() =>
                                onChange({
                                  ...layout,
                                  kopBannerAlign: al.val as KopBannerAlign,
                                })
                              }
                              className={`py-1 text-[11px] font-semibold rounded transition-colors ${
                                widthAlign === al.val
                                  ? 'bg-[#0D2340] text-white'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              {al.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-[11px] font-semibold text-[#0D2340]">
                          Kustom Lebar Gambar Kop
                        </label>
                        <div className="flex items-center gap-1.5">
                          <select
                            value={widthUnit}
                            onChange={(e) => switchBannerUnit(e.target.value as KopBannerWidthUnit)}
                            aria-label="Satuan lebar kop"
                            className="px-2 py-1 text-[11px] font-medium bg-[#F4F6FA] border border-slate-300 rounded-md"
                          >
                            <option value="pct">Persen (%)</option>
                            <option value="cm">Sentimeter (cm)</option>
                            <option value="mm">Milimeter (mm)</option>
                          </select>
                          <div className="flex items-center border border-slate-300 rounded-md overflow-hidden bg-white">
                            <input
                              type="number"
                              min={inputMin}
                              max={inputMax}
                              step={stepVal}
                              value={widthValue}
                              onChange={(e) => {
                                const parsed = Number(e.target.value);
                                if (!Number.isNaN(parsed)) {
                                  updateBannerWidth(widthUnit, parsed);
                                }
                              }}
                              aria-label="Nilai lebar kop"
                              className="w-16 px-2 py-1 text-xs font-mono text-right tabular-nums focus:outline-none"
                            />
                            <span className="px-1.5 py-1 text-[11px] font-medium text-slate-500 bg-slate-50 border-l border-slate-200">
                              {widthUnit === 'pct' ? '%' : widthUnit}
                            </span>
                          </div>
                        </div>
                      </div>

                      <input
                        type="range"
                        min={sliderMin}
                        max={sliderMax}
                        step={stepVal}
                        value={Math.min(sliderMax, Math.max(sliderMin, widthValue))}
                        onChange={(e) => updateBannerWidth(widthUnit, Number(e.target.value))}
                        className="w-full"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-[10px] text-slate-500">Ukuran cepat:</span>
                        <div className="flex flex-wrap gap-1">
                          {quickPresets.map((presetVal) => {
                            const isSelected = Math.abs(widthValue - presetVal) < 0.05;
                            return (
                              <button
                                key={presetVal}
                                type="button"
                                onClick={() => updateBannerWidth(widthUnit, presetVal)}
                                className={`px-2 py-0.5 text-[10px] font-semibold rounded border tabular-nums transition-colors ${
                                  isSelected
                                    ? 'bg-[#7F1D3A] text-white border-[#7F1D3A]'
                                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#0D2340]'
                                }`}
                              >
                                {presetVal}
                                {widthUnit === 'pct' ? '%' : ` ${widthUnit}`}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(layout.kopBannerShowUnderline)}
                        onChange={(e) =>
                          onChange({
                            ...layout,
                            kopBannerShowUnderline: e.target.checked,
                          })
                        }
                        className="rounded border-slate-300 text-[#7F1D3A]"
                      />
                      Tambahkan garis pemisah di bawah gambar kop
                    </label>
                  </div>
                );
              })()
            ) : (
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Klik salah satu gambar kop terunggah di atas untuk langsung mengganti kop surat pada naskah ini menjadi mode gambar resmi.
              </p>
            )}
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 space-y-2">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(layout.kopOverride?.enabled)}
              onChange={(e) => toggleOverride(e.target.checked)}
              className="rounded border-slate-300 text-[#7F1D3A]"
            />
            Sesuaikan teks Kop Surat khusus untuk dokumen ini (Override Profil OPD)
          </label>

          {layout.kopOverride?.enabled && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <input
                type="text"
                value={layout.kopOverride.namaPemda}
                onChange={(e) =>
                  onChange({
                    ...layout,
                    kopOverride: { ...layout.kopOverride, namaPemda: e.target.value },
                  })
                }
                placeholder="Baris 1: Nama Pemda"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded"
              />
              <input
                type="text"
                value={layout.kopOverride.namaOpd}
                onChange={(e) =>
                  onChange({
                    ...layout,
                    kopOverride: { ...layout.kopOverride, namaOpd: e.target.value },
                  })
                }
                placeholder="Baris 2: Nama OPD"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded"
              />
              <input
                type="text"
                value={layout.kopOverride.subUnit}
                onChange={(e) =>
                  onChange({
                    ...layout,
                    kopOverride: { ...layout.kopOverride, subUnit: e.target.value },
                  })
                }
                placeholder="Baris 3: Sub-Unit / Bidang (opsional)"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded"
              />
              <input
                type="text"
                value={layout.kopOverride.alamat}
                onChange={(e) =>
                  onChange({
                    ...layout,
                    kopOverride: { ...layout.kopOverride, alamat: e.target.value },
                  })
                }
                placeholder="Alamat"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded"
              />
              <input
                type="text"
                value={layout.kopOverride.teleponFaks}
                onChange={(e) =>
                  onChange({
                    ...layout,
                    kopOverride: { ...layout.kopOverride, teleponFaks: e.target.value },
                  })
                }
                placeholder="Telepon / Faks"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded"
              />
              <input
                type="text"
                value={layout.kopOverride.email}
                onChange={(e) =>
                  onChange({
                    ...layout,
                    kopOverride: { ...layout.kopOverride, email: e.target.value },
                  })
                }
                placeholder="Email"
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded"
              />
            </div>
          )}
        </div>
      </div>

      {/* Format Susunan Bagian Surat */}
      <div className="p-3.5 border border-slate-200 rounded-lg bg-white space-y-3">
        <div className="text-xs font-semibold text-slate-800">
          Tata Letak Tujuan Naskah &amp; Paragraf Surat
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1.5">
            Posisi Tujuan (&ldquo;Kepada Yth.&rdquo;) terhadap Sifat / Lampiran / Hal
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                {
                  id: 'sejajar_kiri_kanan',
                  label: 'Sejajar Samping',
                  hint: 'Nomor.. di kiri, Yth.. di kanan',
                },
                {
                  id: 'bawah_sifat_kiri',
                  label: 'Di Bawah Sifat/Hal (Kiri)',
                  hint: 'Tujuan di bawah Hal rata kiri',
                },
                {
                  id: 'bawah_sifat_indent',
                  label: 'Di Bawah Sifat/Hal (Sejajar Isi)',
                  hint: 'Tujuan menjorok sejajar isi Hal',
                },
                {
                  id: 'bawah_sifat_kanan',
                  label: 'Di Bawah Sifat/Hal (Kanan)',
                  hint: 'Tujuan di bawah Hal sisi kanan',
                },
              ] as const
            ).map((opt) => {
              const currentStyle =
                layout.headerBlockStyle === 'bertumpuk_kiri'
                  ? 'bawah_sifat_kiri'
                  : layout.headerBlockStyle || 'sejajar_kiri_kanan';
              const active = currentStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ ...layout, headerBlockStyle: opt.id })}
                  className={`text-left p-2.5 rounded-xl border transition-all duration-150 ${
                    active
                      ? 'border-[#7F1D3A] bg-[#FDF2F5]/75 ring-1 ring-[#7F1D3A]/20'
                      : 'border-slate-200 hover:border-[#0D2340]/35 bg-white'
                  }`}
                >
                  {/* Mini visual diagram */}
                  <div className="h-8 mb-1.5 rounded bg-slate-50 border border-slate-200/80 p-1.5 flex flex-col justify-between text-[7px] leading-none font-mono text-slate-500">
                    {opt.id === 'sejajar_kiri_kanan' ? (
                      <div className="flex justify-between gap-1">
                        <div className="space-y-0.5 w-1/2">
                          <div className="h-1 bg-slate-400 rounded-xs w-4/5" />
                          <div className="h-1 bg-slate-300 rounded-xs w-3/5" />
                        </div>
                        <div className="space-y-0.5 w-2/5">
                          <div className="h-1 bg-[#0D2340] rounded-xs w-full" />
                          <div className="h-1 bg-[#7F1D3A] rounded-xs w-3/4" />
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-0.5">
                          <div className="h-1 bg-slate-400 rounded-xs w-2/3" />
                          <div className="h-1 bg-slate-300 rounded-xs w-1/2" />
                        </div>
                        <div
                          className={`flex ${
                            opt.id === 'bawah_sifat_kanan'
                              ? 'justify-end'
                              : opt.id === 'bawah_sifat_indent'
                              ? 'pl-4'
                              : 'justify-start'
                          }`}
                        >
                          <div className="h-1.5 bg-[#7F1D3A] rounded-xs w-2/5" />
                        </div>
                      </>
                    )}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-900 leading-tight">
                    {opt.label}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">{opt.hint}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Format Sapaan Tujuan</label>
            <select
              value={layout.tujuanPrefixMode || 'kepada_yth'}
              onChange={(e) =>
                onChange({
                  ...layout,
                  tujuanPrefixMode: e.target.value as 'kepada_yth' | 'yth_saja',
                })
              }
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="kepada_yth">Kepada + Yth. (Lengkap)</option>
              <option value="yth_saja">Langsung Yth. (Permendagri 1/2023)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Posisi Tanggal Naskah</label>
            <select
              value={layout.datePosition || 'kanan_atas'}
              onChange={(e) =>
                onChange({
                  ...layout,
                  datePosition: e.target.value as 'kanan_atas' | 'kanan_bawah' | 'sembunyikan',
                })
              }
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="kanan_atas">Kanan Atas (Di atas Tujuan)</option>
              <option value="kanan_bawah">Kanan Bawah (Di atas Tanda Tangan)</option>
              <option value="sembunyikan">Sembunyikan Tanggal</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Perataan Teks Isi</label>
            <select
              value={layout.textAlign || 'justify'}
              onChange={(e) =>
                onChange({ ...layout, textAlign: e.target.value as 'justify' | 'left' })
              }
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="justify">Rata Kanan-Kiri (Justify)</option>
              <option value="left">Rata Kiri</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Indentasi Awal Paragraf ({layout.firstLineIndentCm ?? 1} cm)
            </label>
            <select
              value={layout.firstLineIndentCm ?? 1}
              onChange={(e) =>
                onChange({ ...layout, firstLineIndentCm: Number(e.target.value) })
              }
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg tabular-nums"
            >
              <option value={0}>0 cm (Tanpa menjorok / Blok)</option>
              <option value={0.5}>0.5 cm</option>
              <option value={1}>1.0 cm (Standar Dinas)</option>
              <option value={1.25}>1.25 cm</option>
            </select>
          </div>
        </div>
      </div>

      {/* Susunan & Urutan Bagian Naskah (Tata Naskah Pemda) */}
      <div className="p-3.5 border border-slate-200 rounded-lg bg-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-slate-800">
              Susunan &amp; Urutan Bagian Naskah (Tata Naskah Pemda)
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Sesuaikan urutan bagian surat (mis. Tujuan di atas atau di bawah Hal) agar cocok dengan aturan tata naskah daerah Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...layout,
                sectionOrder: undefined,
                hiddenSections: undefined,
              })
            }
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900"
          >
            <RotateCcw className="w-3 h-3" /> Reset Urutan Bawaan
          </button>
        </div>

        {/* Preset Cepat Pemda */}
        <div>
          <span className="block text-[11px] font-medium text-slate-600 mb-1.5">
            Terapkan Pola Tata Naskah Pemda:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PEMDA_ORDER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...layout,
                    headerBlockStyle: preset.headerBlockStyle,
                    sectionOrder: resolveSectionOrder(docType, preset.order),
                  })
                }
                className="text-left p-2 rounded-lg border border-slate-200 hover:border-[#7F1D3A]/45 hover:bg-[#FDF2F5]/40 transition-colors"
              >
                <div className="text-[11px] font-semibold text-[#0D2340]">{preset.nama}</div>
                <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                  {preset.deskripsi}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Daftar Urutan Interaktif */}
        <div className="space-y-1.5 pt-1">
          {currentSectionOrder.map((sectionId, idx) => {
            const isHidden = hiddenSet.has(sectionId);
            const isLockedContent = sectionId === 'isi_naskah';
            return (
              <div
                key={sectionId}
                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-xs ${
                  isHidden
                    ? 'bg-slate-50 border-slate-200/70 text-slate-400'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[11px] font-mono text-slate-400 w-5 tabular-nums">
                    {idx + 1}.
                  </span>
                  <span className={`font-medium truncate ${isHidden ? 'line-through' : ''}`}>
                    {SECTION_LABELS[sectionId]}
                  </span>
                  {isHidden && (
                    <span className="text-[10px] text-slate-400">(Disembunyikan)</span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    className="p-1 text-slate-500 hover:text-[#0D2340] hover:bg-slate-100 rounded disabled:opacity-30"
                    title="Geser ke atas"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === currentSectionOrder.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    className="p-1 text-slate-500 hover:text-[#0D2340] hover:bg-slate-100 rounded disabled:opacity-30"
                    title="Geser ke bawah"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isLockedContent}
                    onClick={() => toggleSectionVisibility(sectionId)}
                    className={`p-1 rounded ${
                      isLockedContent
                        ? 'text-slate-300 cursor-not-allowed'
                        : isHidden
                        ? 'text-slate-400 hover:text-[#7F1D3A] hover:bg-[#FDF2F5]'
                        : 'text-[#7F1D3A] hover:bg-[#FDF2F5]'
                    }`}
                    title={
                      isLockedContent
                        ? 'Isi pokok tidak dapat disembunyikan'
                        : isHidden
                        ? 'Tampilkan kembali bagian ini'
                        : 'Sembunyikan bagian ini'
                    }
                  >
                    {isHidden ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Kertas & Orientasi */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Ukuran Kertas</label>
          <select
            value={layout.paperSize}
            onChange={(e) =>
              onChange({ ...layout, paperSize: e.target.value as 'A4' | 'F4' })
            }
            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
          >
            <option value="A4">A4 (210 × 297 mm)</option>
            <option value="F4">F4 / Folio (215 × 330 mm)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Orientasi</label>
          <select
            value={layout.orientation}
            onChange={(e) =>
              onChange({ ...layout, orientation: e.target.value as 'portrait' | 'landscape' })
            }
            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
          >
            <option value="portrait">Portrait (Tegak)</option>
            <option value="landscape">Landscape (Mendatar)</option>
          </select>
        </div>
      </div>

      {/* Margin Presisi (cm) */}
      <div>
        <label className="block text-xs font-semibold text-slate-800 mb-2">
          Margin Kertas (cm)
        </label>
        <div className="grid grid-cols-4 gap-2">
          {(
            [
              { key: 'top', label: 'Atas' },
              { key: 'bottom', label: 'Bawah' },
              { key: 'left', label: 'Kiri' },
              { key: 'right', label: 'Kanan' },
            ] as const
          ).map((m) => (
            <div key={m.key}>
              <span className="block text-[11px] text-slate-500 mb-1">{m.label}</span>
              <input
                type="number"
                step="0.1"
                min="0.5"
                max="5"
                value={layout.margins[m.key]}
                onChange={(e) =>
                  onChange({
                    ...layout,
                    margins: {
                      ...layout.margins,
                      [m.key]: Math.max(0.5, Number(e.target.value) || 1),
                    },
                  })
                }
                className="w-full px-2 py-1.5 text-xs bg-white border border-slate-300 rounded-md tabular-nums"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Tipografi, Pilihan Jenis Font & Spasi */}
      <div className="pt-3 border-t border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0D2340]">
            <Type className="w-3.5 h-3.5 text-[#7F1D3A]" />
            <span>Jenis Huruf (Font) &amp; Spasi Naskah</span>
          </div>
          <label className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0D2340] bg-[#F4F6FA] hover:bg-[#FDF2F5] hover:text-[#7F1D3A] border border-slate-200 rounded-lg cursor-pointer whitespace-nowrap">
            <Upload className="w-3 h-3" />
            Unggah Font (.ttf/.otf/.woff)
            <input
              type="file"
              accept=".ttf,.otf,.woff,.woff2"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                setFontError('');
                try {
                  const asset = await readFontFileAsAsset(file);
                  if (onUpdateOpd) {
                    const nextFonts = [...(opd.customFonts || []), asset];
                    onUpdateOpd({ ...opd, customFonts: nextFonts });
                  }
                  onChange({
                    ...layout,
                    fontFamily: 'Kustom',
                    customFontId: asset.id,
                    customFontName: asset.name,
                    customFontDataUrl: asset.dataUrl,
                  });
                  onNotify?.(`Font "${asset.name}" diunggah dan diterapkan.`);
                } catch (err) {
                  setFontError(err instanceof Error ? err.message : 'Gagal mengunggah font.');
                }
              }}
              className="sr-only"
            />
          </label>
        </div>

        {fontError && (
          <p className="text-[11px] text-red-700 bg-red-50 border border-red-200 rounded px-2.5 py-1.5">
            {fontError}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Font Isi Naskah
            </label>
            <select
              value={layout.fontFamily}
              onChange={(e) => {
                const nextFont = e.target.value as OfficialFont;
                const firstCustom = opd.customFonts?.[0];
                onChange({
                  ...layout,
                  fontFamily: nextFont,
                  ...(nextFont === 'Kustom' && !layout.customFontDataUrl && firstCustom
                    ? {
                        customFontId: firstCustom.id,
                        customFontName: firstCustom.name,
                        customFontDataUrl: firstCustom.dataUrl,
                      }
                    : {}),
                });
              }}
              style={{
                fontFamily: resolveFontStack(
                  layout.fontFamily,
                  layout.customFontName,
                  layout.customFontDataUrl
                ),
              }}
              className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
            >
              {OFFICIAL_FONT_GROUPS.map((grp) => (
                <optgroup key={grp.group} label={grp.group}>
                  {grp.items.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label} — {f.note}
                    </option>
                  ))}
                </optgroup>
              ))}
              {((opd.customFonts && opd.customFonts.length > 0) || layout.customFontDataUrl) && (
                <optgroup label="Font Kustom OPD">
                  <option value="Kustom">
                    Font Kustom ({layout.customFontName || opd.customFonts?.[0]?.name || 'Terunggah'})
                  </option>
                </optgroup>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Font Khusus Kop Surat
            </label>
            <select
              value={layout.kopFontFamily || 'ikuti_isi'}
              onChange={(e) =>
                onChange({
                  ...layout,
                  kopFontFamily: e.target.value as OfficialFont | 'ikuti_isi',
                })
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="ikuti_isi">Sama dengan Font Isi Naskah</option>
              {OFFICIAL_FONT_GROUPS.map((grp) => (
                <optgroup key={grp.group} label={grp.group}>
                  {grp.items.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </optgroup>
              ))}
              {((opd.customFonts && opd.customFonts.length > 0) || layout.kopCustomFontDataUrl || layout.customFontDataUrl) && (
                <optgroup label="Font Kustom OPD">
                  <option value="Kustom">Font Kustom Terunggah</option>
                </optgroup>
              )}
            </select>
          </div>
        </div>

        {(layout.fontFamily === 'Kustom' || layout.kopFontFamily === 'Kustom') &&
          opd.customFonts &&
          opd.customFonts.length > 0 && (
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">
                Pilih Berkas Font Kustom Tersimpan
              </label>
              <select
                value={layout.customFontId || opd.customFonts[0].id}
                onChange={(e) => {
                  const chosen = opd.customFonts?.find((f) => f.id === e.target.value);
                  if (chosen) {
                    onChange({
                      ...layout,
                      customFontId: chosen.id,
                      customFontName: chosen.name,
                      customFontDataUrl: chosen.dataUrl,
                      kopCustomFontName: chosen.name,
                      kopCustomFontDataUrl: chosen.dataUrl,
                    });
                  }
                }}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
              >
                {opd.customFonts.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.fileName || 'font kustom'})
                  </option>
                ))}
              </select>
            </div>
          )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Spasi Baris</label>
            <select
              value={layout.lineSpacing}
              onChange={(e) =>
                onChange({
                  ...layout,
                  lineSpacing: Number(e.target.value) as DocumentLayoutConfig['lineSpacing'],
                })
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg tabular-nums"
            >
              <option value={1}>1.0 (Tunggal)</option>
              <option value={1.15}>1.15 (Standar)</option>
              <option value={1.5}>1.5 (Renggang)</option>
              <option value={2}>2.0 (Ganda)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Jarak Paragraf (pt)
            </label>
            <input
              type="number"
              min={0}
              max={24}
              value={layout.paragraphSpacingPt}
              onChange={(e) =>
                onChange({ ...layout, paragraphSpacingPt: Number(e.target.value) || 0 })
              }
              className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
        </div>

        {/* Ukuran Font Independen */}
        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-2">
            Ukuran Font Independen (pt)
          </label>
          <div className="grid grid-cols-5 gap-2">
            {(
              [
                { key: 'pemda', label: 'Pemda' },
                { key: 'opd', label: 'OPD' },
                { key: 'alamat', label: 'Alamat' },
                { key: 'judul', label: 'Judul' },
                { key: 'isi', label: 'Isi' },
              ] as const
            ).map((f) => (
              <div key={f.key}>
                <span className="block text-[11px] text-slate-500 mb-1">{f.label}</span>
                <input
                  type="number"
                  step="0.5"
                  min={7}
                  max={24}
                  value={layout.fontSizes[f.key]}
                  onChange={(e) =>
                    onChange({
                      ...layout,
                      fontSizes: {
                        ...layout.fontSizes,
                        [f.key]: Math.max(7, Number(e.target.value) || 10),
                      },
                    })
                  }
                  className="w-full px-2 py-1.5 text-xs bg-white border border-slate-300 rounded-md tabular-nums"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Warna, Elemen & Watermark */}
      <div className="pt-3 border-t border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-slate-700">Warna Aksen OPD:</label>
            <input
              type="color"
              value={layout.accentColor}
              onChange={(e) => onChange({ ...layout, accentColor: e.target.value })}
              className="w-8 h-7 p-0.5 bg-white border border-slate-300 rounded cursor-pointer"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={layout.formalBlackWhite}
              onChange={(e) => onChange({ ...layout, formalBlackWhite: e.target.checked })}
              className="rounded border-slate-300 text-[#7F1D3A]"
            />
            Mode Hitam-Putih Formal
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { key: 'showFooterAlamat', label: 'Footer Alamat Bawah' },
              { key: 'showNomorHalaman', label: 'Nomor Halaman' },
              { key: 'showTembusan', label: 'Tampilkan Tembusan' },
              { key: 'showParafKoordinasi', label: 'Kotak Paraf Koordinasi' },
            ] as const
          ).map((t) => (
            <label key={t.key} className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={layout[t.key]}
                onChange={(e) => onChange({ ...layout, [t.key]: e.target.checked })}
                className="rounded border-slate-300 text-[#7F1D3A]"
              />
              {t.label}
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Watermark / Tanda Air
            </label>
            <input
              type="text"
              value={layout.watermarkText}
              onChange={(e) => onChange({ ...layout, watermarkText: e.target.value })}
              placeholder="Kosongkan, atau isi: DRAFT / SALINAN"
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Posisi Area Tanda Tangan
            </label>
            <select
              value={layout.signatureLayout}
              onChange={(e) =>
                onChange({
                  ...layout,
                  signatureLayout: e.target.value as SignatureLayout,
                })
              }
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="kanan">Rata Kanan (Standar)</option>
              <option value="kiri">Rata Kiri</option>
              <option value="tengah">Rata Tengah</option>
              <option value="dua_kolom">2 Kolom Sejajar (dengan Paraf)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
