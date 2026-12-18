import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Image as ImageIcon, Plus, Trash2, Type, Upload } from 'lucide-react';
import {
  DesignPreset,
  KopBannerAlign,
  KopBannerFitMode,
  KopBannerWidthUnit,
  KopLayoutMode,
  KopUnderlineStyle,
  OfficialFont,
  OpdKopTypography,
  OpdProfile,
  SavedKopAsset,
  ZonaWaktu,
} from '../../types/naskah';
import { KopSurat } from '../preview/KopSurat';
import { DEFAULT_LAYOUT_CONFIG, SEED_OPD_PROFILES } from '../../data/seed';
import {
  buildCustomFontFacesCss,
  OFFICIAL_FONT_GROUPS,
  readFontFileAsAsset,
  resolveActiveCustomFont,
  resolveFontStack,
} from '../../utils/fontUtils';

interface OpdProfileViewProps {
  opdProfiles: OpdProfile[];
  activeOpdId: string;
  presets: DesignPreset[];
  onSaveProfiles: (next: OpdProfile[]) => void;
  onSetActiveOpdId: (id: string) => void;
  onDeletePreset: (id: string) => void;
  onNotify?: (message: string) => void;
}

export const OpdProfileView: React.FC<OpdProfileViewProps> = ({
  opdProfiles,
  activeOpdId,
  presets,
  onSaveProfiles,
  onSetActiveOpdId,
  onDeletePreset,
  onNotify,
}) => {
  const activeProfile =
    opdProfiles.find((o) => o.id === activeOpdId) || opdProfiles[0];
  const [savedNotice, setSavedNotice] = useState(false);
  const [fontError, setFontError] = useState('');
  const [confirmDeleteKopId, setConfirmDeleteKopId] = useState<string | null>(null);
  const savedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
    };
  }, []);

  const kopStyle: OpdKopTypography = activeProfile.kopStyle || SEED_OPD_PROFILES[0].kopStyle;
  const kopLibrary: SavedKopAsset[] = useMemo(() => {
    const raw = Array.isArray(activeProfile.kopLibrary) ? activeProfile.kopLibrary : [];
    if (
      activeProfile.kopGambarPenuh &&
      !raw.some((item) => item.dataUrl === activeProfile.kopGambarPenuh)
    ) {
      return [
        {
          id: `kop-main-${activeProfile.id}`,
          nama: `Kop Surat Utama (${activeProfile.namaOpd})`,
          dataUrl: activeProfile.kopGambarPenuh,
          createdAt: new Date().toISOString(),
        },
        ...raw,
      ];
    }
    return raw;
  }, [activeProfile.kopLibrary, activeProfile.kopGambarPenuh, activeProfile.id, activeProfile.namaOpd]);

  const updateActive = (patch: Partial<OpdProfile>) => {
    const next = opdProfiles.map((o) =>
      o.id === activeProfile.id ? { ...o, ...patch } : o
    );
    onSaveProfiles(next);
    setSavedNotice(true);
    if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const updateKopStyle = (patch: Partial<OpdKopTypography>) => {
    updateActive({
      kopStyle: {
        ...kopStyle,
        ...patch,
      },
    });
  };

  const handleAddProfile = () => {
    const newOpd: OpdProfile = {
      ...JSON.parse(JSON.stringify(activeProfile)),
      id: `opd-${Date.now().toString(36)}`,
      namaOpd: 'DINAS BARU PEMERINTAH DAERAH',
      subUnit: '',
    };
    onSaveProfiles([...opdProfiles, newOpd]);
    onSetActiveOpdId(newOpd.id);
    onNotify?.('Profil OPD baru berhasil ditambahkan.');
  };

  const handleDeleteProfile = (id: string) => {
    if (opdProfiles.length <= 1) return;
    const next = opdProfiles.filter((o) => o.id !== id);
    onSaveProfiles(next);
    if (activeOpdId === id && next[0]) {
      onSetActiveOpdId(next[0].id);
    }
    onNotify?.('Profil OPD dihapus.');
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logoKiri' | 'logoKanan' | 'kopGambarPenuh'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      if (field === 'kopGambarPenuh') {
        const alreadyExists = kopLibrary.some((item) => item.dataUrl === result);
        const newAsset: SavedKopAsset = {
          id: `kop-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          nama: cleanName || `Kop Surat ${kopLibrary.length + 1}`,
          dataUrl: result,
          createdAt: new Date().toISOString(),
        };
        const nextLibrary = alreadyExists ? kopLibrary : [newAsset, ...kopLibrary];
        updateActive({
          kopGambarPenuh: result,
          kopLibrary: nextLibrary,
          kopStyle: {
            ...kopStyle,
            kopMode: 'gambar_kop_penuh',
          },
        });
        onNotify?.(`Gambar kop "${newAsset.nama}" disimpan ke galeri dan diaktifkan.`);
      } else {
        updateActive({ [field]: result });
        onNotify?.('Logo kop berhasil diperbarui.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSelectSavedKop = (asset: SavedKopAsset) => {
    updateActive({
      kopGambarPenuh: asset.dataUrl,
      kopLibrary,
      kopStyle: {
        ...kopStyle,
        kopMode: 'gambar_kop_penuh',
      },
    });
    onNotify?.(`Kop "${asset.nama}" diaktifkan sebagai kop surat OPD.`);
  };

  const handleDeleteSavedKop = (assetId: string) => {
    const target = kopLibrary.find((k) => k.id === assetId);
    const remaining = kopLibrary.filter((k) => k.id !== assetId);
    const deletedActive = target && activeProfile.kopGambarPenuh === target.dataUrl;
    const fallbackBanner = deletedActive ? remaining[0]?.dataUrl || '' : activeProfile.kopGambarPenuh;

    updateActive({
      kopLibrary: remaining,
      kopGambarPenuh: fallbackBanner,
      kopStyle: {
        ...kopStyle,
        kopMode:
          deletedActive && !fallbackBanner && kopStyle.kopMode === 'gambar_kop_penuh'
            ? 'standar_kiri_kanan'
            : kopStyle.kopMode,
      },
    });
    setConfirmDeleteKopId(null);
    onNotify?.('Gambar kop dihapus dari galeri.');
  };

  const customFontsCss = useMemo(() => {
    const fonts = activeProfile.customFonts || [];
    return buildCustomFontFacesCss(fonts.map((f) => ({ name: f.name, dataUrl: f.dataUrl })));
  }, [activeProfile.customFonts]);

  const activeBodyFont = activeProfile.defaultFontFamily || 'Arial';
  const activeKopFont = kopStyle.kopFontFamily || activeBodyFont;
  const activeCustomFont = resolveActiveCustomFont(activeProfile);
  const previewKopFontStack = resolveFontStack(
    activeKopFont,
    activeCustomFont?.name,
    activeCustomFont?.dataUrl
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {customFontsCss && <style>{customFontsCss}</style>}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#0D2340] tracking-tight">
            Profil OPD, Desain Kop &amp; Preset Format Surat
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Sesuaikan identitas kop surat, tata letak logo atau gambar banner kop penuh, dan gaya tipografi sesuai format masing-masing OPD.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleAddProfile}
            className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] rounded-xl hover:bg-[#65152C] shadow-xs whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Duplikat / Tambah Profil OPD
          </button>
        </div>
      </div>

      {/* Switcher Profil OPD */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#0D2340] mr-1">Profil OPD Aktif:</span>
          {opdProfiles.map((opd) => (
            <button
              key={opd.id}
              type="button"
              onClick={() => onSetActiveOpdId(opd.id)}
              className={`btn-tactile px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                opd.id === activeProfile.id
                  ? 'border-[#0D2340] bg-[#0D2340] text-white shadow-xs'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-[#7F1D3A]/40 hover:text-[#7F1D3A]'
              }`}
            >
              {opd.namaOpd}
            </button>
          ))}
        </div>

        {opdProfiles.length > 1 && (
          <button
            type="button"
            onClick={() => handleDeleteProfile(activeProfile.id)}
            className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
          >
            <Trash2 className="w-3.5 h-3.5" /> Hapus Profil Ini
          </button>
        )}
      </div>

      {/* Live Preview Kop Surat */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#0D2340]">Pratinjau Kop Surat Langsung</span>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <Check className="w-3.5 h-3.5" /> Perubahan tersimpan otomatis
            </span>
          )}
        </div>
        <div
          className="border border-slate-300 rounded-lg p-6 bg-white overflow-x-auto"
          style={{ fontFamily: previewKopFontStack }}
        >
          <div className="min-w-[600px]">
            <KopSurat
              opd={activeProfile}
              layout={{
                ...DEFAULT_LAYOUT_CONFIG,
                fontFamily: activeBodyFont,
                kopFontFamily: activeKopFont,
                kopMode: kopStyle.kopMode,
                kopAlign: kopStyle.kopAlign,
                kopUnderlineStyle: kopStyle.kopUnderlineStyle,
                kopLineHeight: kopStyle.kopLineHeight,
                kopBottomSpacingPt: kopStyle.kopBottomSpacingPt,
                kopBannerFit: kopStyle.kopBannerFit || 'margin',
                kopBannerWidthPct: kopStyle.kopBannerWidthPct ?? 100,
                kopBannerWidthUnit: kopStyle.kopBannerWidthUnit || 'pct',
                kopBannerWidthValue:
                  kopStyle.kopBannerWidthValue ?? kopStyle.kopBannerWidthPct ?? 100,
                kopBannerAlign: kopStyle.kopBannerAlign || 'center',
                kopBannerShowUnderline: kopStyle.kopBannerShowUnderline ?? false,
                accentColor: activeProfile.accentColor,
                formalBlackWhite: activeProfile.formalBlackWhite,
              }}
            />
          </div>
        </div>
      </div>

      {/* Form Identitas & Kustomisasi Kop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-xs">
          <h2 className="text-sm font-semibold text-[#0D2340] border-b border-slate-100 pb-2">
            Teks &amp; Kontak Kop Surat
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Baris 1: Nama Pemerintah Daerah
            </label>
            <input
              type="text"
              value={activeProfile.namaPemda}
              onChange={(e) => updateActive({ namaPemda: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Baris 2: Nama OPD / Dinas / Badan
            </label>
            <input
              type="text"
              value={activeProfile.namaOpd}
              onChange={(e) => updateActive({ namaOpd: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Baris 3: Sub-Unit / UPTD / Bidang (Opsional)
            </label>
            <input
              type="text"
              value={activeProfile.subUnit}
              onChange={(e) => updateActive({ subUnit: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Alamat Lengkap</label>
            <input
              type="text"
              value={activeProfile.alamat}
              onChange={(e) => updateActive({ alamat: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Telepon / Faks</label>
              <input
                type="text"
                value={activeProfile.teleponFaks}
                onChange={(e) => updateActive({ teleponFaks: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Kode Pos</label>
              <input
                type="text"
                value={activeProfile.kodePos}
                onChange={(e) => updateActive({ kodePos: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Pos-el / Email</label>
              <input
                type="email"
                value={activeProfile.email}
                onChange={(e) => updateActive({ email: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Website</label>
              <input
                type="text"
                value={activeProfile.website}
                onChange={(e) => updateActive({ website: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Kota Naskah</label>
              <input
                type="text"
                value={activeProfile.kotaTandaTangan}
                onChange={(e) => updateActive({ kotaTandaTangan: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Zona Waktu</label>
              <select
                value={activeProfile.zonaWaktu}
                onChange={(e) => updateActive({ zonaWaktu: e.target.value as ZonaWaktu })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="WIB">WIB (Waktu Indonesia Barat)</option>
                <option value="WITA">WITA (Waktu Indonesia Tengah)</option>
                <option value="WIT">WIT (Waktu Indonesia Timur)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tata Letak Kop & Logo */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-xs">
            <h2 className="text-sm font-semibold text-[#0D2340] border-b border-slate-100 pb-2">
              Tata Letak &amp; Gaya Kop Surat Default
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Mode Kop Surat</label>
                <select
                  value={kopStyle.kopMode}
                  onChange={(e) => updateKopStyle({ kopMode: e.target.value as KopLayoutMode })}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                >
                  <option value="standar_kiri_kanan">Standar (Logo Kiri + Teks + Logo Kanan)</option>
                  <option value="logo_atas_tengah">Logo di Atas Tengah</option>
                  <option value="teks_saja">Teks Instansi Saja (Tanpa Logo)</option>
                  <option value="gambar_kop_penuh">Gambar Kop Penuh (Banner PNG/JPG)</option>
                  <option value="tanpa_kop">Tanpa Kop Surat</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Perataan Teks Kop</label>
                <select
                  value={kopStyle.kopAlign}
                  onChange={(e) => updateKopStyle({ kopAlign: e.target.value as 'center' | 'left' })}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                >
                  <option value="center">Rata Tengah</option>
                  <option value="left">Rata Kiri</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Garis Bawah Kop</label>
                <select
                  value={kopStyle.kopUnderlineStyle}
                  onChange={(e) =>
                    updateKopStyle({ kopUnderlineStyle: e.target.value as KopUnderlineStyle })
                  }
                  className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                >
                  <option value="ganda_tebal_tipis">Ganda Tebal-Tipis</option>
                  <option value="ganda_sama">Ganda Sama Tebal</option>
                  <option value="tunggal">Garis Tunggal</option>
                  <option value="aksen_warna">Garis Aksen Warna</option>
                  <option value="tanpa_garis">Tanpa Garis</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Spasi Baris Kop ({kopStyle.kopLineHeight})
                </label>
                <input
                  type="range"
                  min={1.0}
                  max={1.6}
                  step={0.05}
                  value={kopStyle.kopLineHeight}
                  onChange={(e) => updateKopStyle({ kopLineHeight: Number(e.target.value) })}
                  className="w-full mt-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={kopStyle.pemdaUppercase}
                  onChange={(e) => updateKopStyle({ pemdaUppercase: e.target.checked })}
                  className="rounded border-slate-300"
                />
                Pemda KAPITAL
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={kopStyle.opdUppercase}
                  onChange={(e) => updateKopStyle({ opdUppercase: e.target.checked })}
                  className="rounded border-slate-300"
                />
                OPD KAPITAL
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={kopStyle.pemdaBold}
                  onChange={(e) => updateKopStyle({ pemdaBold: e.target.checked })}
                  className="rounded border-slate-300"
                />
                Pemda Tebal
              </label>
            </div>

            {/* Unggah Logo Kiri, Logo Kanan, atau Gambar Kop Penuh */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div className="p-3 border border-slate-200 rounded-xl space-y-2">
                <div className="text-xs font-semibold text-[#0D2340]">Logo Pemda (Kiri)</div>
                <div className="flex items-center gap-2">
                  <label className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#0D2340]/[0.06] text-[#0D2340] hover:bg-[#7F1D3A] hover:text-white rounded-md cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" /> Unggah
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'logoKiri')}
                      className="sr-only"
                    />
                  </label>
                  {activeProfile.logoKiri && (
                    <button
                      type="button"
                      onClick={() => updateActive({ logoKiri: '' })}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Hapus
                    </button>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500">
                    Lebar Logo: {activeProfile.logoKiriWidthMm} mm
                  </label>
                  <input
                    type="range"
                    min={12}
                    max={35}
                    value={activeProfile.logoKiriWidthMm}
                    onChange={(e) =>
                      updateActive({ logoKiriWidthMm: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
              </div>

              <div className="p-3 border border-slate-200 rounded-xl space-y-2">
                <div className="text-xs font-semibold text-[#0D2340]">Logo Sekunder (Kanan)</div>
                <div className="flex items-center gap-2">
                  <label className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#0D2340]/[0.06] text-[#0D2340] hover:bg-[#7F1D3A] hover:text-white rounded-md cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" /> Unggah
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'logoKanan')}
                      className="sr-only"
                    />
                  </label>
                  {activeProfile.logoKanan && (
                    <button
                      type="button"
                      onClick={() => updateActive({ logoKanan: '' })}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Hapus
                    </button>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500">
                    Lebar Logo: {activeProfile.logoKananWidthMm} mm
                  </label>
                  <input
                    type="range"
                    min={12}
                    max={35}
                    value={activeProfile.logoKananWidthMm}
                    onChange={(e) =>
                      updateActive({ logoKananWidthMm: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            <div className="p-3.5 border border-[#0D2340]/20 bg-[#F4F6FA] rounded-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0D2340]">
                  <ImageIcon className="w-4 h-4 text-[#7F1D3A]" />
                  <span>Galeri Gambar Kop Surat Resmi (Sama Persis)</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <label className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#7F1D3A] text-white hover:bg-[#65152C] rounded-lg cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    {kopLibrary.length > 0 ? 'Tambah Gambar Kop Baru' : 'Unggah Banner Kop'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'kopGambarPenuh')}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {kopLibrary.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-medium text-slate-600">
                    Pilih dari gambar kop yang sudah diunggah ({kopLibrary.length} tersimpan):
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {kopLibrary.map((asset) => {
                      const isActiveBanner =
                        activeProfile.kopGambarPenuh === asset.dataUrl &&
                        kopStyle.kopMode === 'gambar_kop_penuh';
                      const isConfirming = confirmDeleteKopId === asset.id;
                      return (
                        <div
                          key={asset.id}
                          className={`rounded-xl border p-2.5 bg-white space-y-2 transition-colors ${
                            isActiveBanner
                              ? 'border-[#7F1D3A] ring-1 ring-[#7F1D3A]/20'
                              : 'border-slate-200 hover:border-[#0D2340]/40'
                          }`}
                        >
                          <div className="h-14 rounded-lg bg-slate-50 border border-slate-100 p-1 flex items-center justify-center overflow-hidden">
                            <img
                              src={asset.dataUrl}
                              alt={asset.nama}
                              referrerPolicy="no-referrer"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#0D2340] truncate">
                              {asset.nama}
                            </span>
                            {isActiveBanner && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7F1D3A] shrink-0">
                                <Check className="w-3 h-3" /> Aktif
                              </span>
                            )}
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <button
                              type="button"
                              onClick={() => handleSelectSavedKop(asset)}
                              className={`btn-tactile px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                                isActiveBanner
                                  ? 'bg-[#FDF2F5] text-[#7F1D3A]'
                                  : 'bg-[#0D2340] text-white hover:bg-[#163661]'
                              }`}
                            >
                              {isActiveBanner ? 'Dipakai Sekarang' : 'Gunakan Kop Ini'}
                            </button>

                            {isConfirming ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSavedKop(asset.id)}
                                  className="px-2 py-1 text-[11px] font-semibold text-white bg-red-600 rounded"
                                >
                                  Hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKopId(null)}
                                  className="px-2 py-1 text-[11px] text-slate-600 bg-slate-100 rounded"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKopId(asset.id)}
                                className="p-1 text-slate-400 hover:text-red-600 rounded"
                                title="Hapus gambar kop dari galeri"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeProfile.kopGambarPenuh ? (
                (() => {
                  const widthUnit = kopStyle.kopBannerWidthUnit || 'pct';
                  const widthValue =
                    kopStyle.kopBannerWidthValue ?? kopStyle.kopBannerWidthPct ?? 100;
                  const widthAlign = kopStyle.kopBannerAlign || 'center';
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

                  const updateDefaultBannerWidth = (nextUnit: KopBannerWidthUnit, nextVal: number) => {
                    updateKopStyle({
                      kopBannerWidthUnit: nextUnit,
                      kopBannerWidthValue: nextVal,
                      ...(nextUnit === 'pct' ? { kopBannerWidthPct: nextVal } : {}),
                    });
                  };

                  const switchDefaultBannerUnit = (nextUnit: KopBannerWidthUnit) => {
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
                    updateDefaultBannerWidth(nextUnit, converted);
                  };

                  return (
                    <div className="space-y-3 pt-2.5 border-t border-slate-200/80">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Acuan Area Kertas
                          </label>
                          <select
                            value={kopStyle.kopBannerFit || 'margin'}
                            onChange={(e) =>
                              updateKopStyle({ kopBannerFit: e.target.value as KopBannerFitMode })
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
                                  updateKopStyle({ kopBannerAlign: al.val as KopBannerAlign })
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

                      <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="text-[11px] font-semibold text-[#0D2340]">
                            Kustom Lebar Gambar Kop Default
                          </label>
                          <div className="flex items-center gap-1.5">
                            <select
                              value={widthUnit}
                              onChange={(e) =>
                                switchDefaultBannerUnit(e.target.value as KopBannerWidthUnit)
                              }
                              aria-label="Satuan lebar kop default"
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
                                    updateDefaultBannerWidth(widthUnit, parsed);
                                  }
                                }}
                                aria-label="Nilai lebar kop default"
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
                          onChange={(e) =>
                            updateDefaultBannerWidth(widthUnit, Number(e.target.value))
                          }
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
                                  onClick={() => updateDefaultBannerWidth(widthUnit, presetVal)}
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

                      <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(kopStyle.kopBannerShowUnderline)}
                          onChange={(e) =>
                            updateKopStyle({ kopBannerShowUnderline: e.target.checked })
                          }
                          className="rounded border-slate-300"
                        />
                        Tambahkan garis pemisah di bawah gambar kop
                      </label>
                    </div>
                  );
                })()
              ) : (
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Unggah gambar kop resmi instansi Anda (PNG/JPG) agar otomatis tersimpan di galeri dan bisa dipilih ulang di setiap penyusunan naskah.
                </p>
              )}
            </div>

            {/* Pengaturan Font Default OPD & Font Kustom */}
            <div className="p-3.5 border border-slate-200 rounded-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0D2340]">
                  <Type className="w-4 h-4 text-[#7F1D3A]" />
                  <span>Tipografi Standar &amp; Font Kustom OPD</span>
                </div>
                <label className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-[#0D2340]/[0.06] text-[#0D2340] hover:bg-[#7F1D3A] hover:text-white rounded-md cursor-pointer transition-colors">
                  <Upload className="w-3 h-3" /> Unggah Font (.ttf/.otf/.woff)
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
                        const nextFonts = [...(activeProfile.customFonts || []), asset];
                        updateActive({
                          customFonts: nextFonts,
                          defaultFontFamily: 'Kustom',
                          kopStyle: {
                            ...kopStyle,
                            kopFontFamily: 'Kustom',
                            kopCustomFontName: asset.name,
                            kopCustomFontDataUrl: asset.dataUrl,
                          },
                        });
                      } catch (err) {
                        setFontError(
                          err instanceof Error ? err.message : 'Gagal membaca file font.'
                        );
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
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Font Default Isi Surat
                  </label>
                  <select
                    value={activeProfile.defaultFontFamily || 'Arial'}
                    onChange={(e) =>
                      updateActive({ defaultFontFamily: e.target.value as OfficialFont })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    {OFFICIAL_FONT_GROUPS.map((grp) => (
                      <optgroup key={grp.group} label={grp.group}>
                        {grp.items.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                    {(activeProfile.customFonts?.length || 0) > 0 && (
                      <optgroup label="Font Kustom Terunggah">
                        <option value="Kustom">
                          Font Kustom ({activeProfile.customFonts?.[0]?.name})
                        </option>
                      </optgroup>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Font Khusus Teks Kop Surat
                  </label>
                  <select
                    value={kopStyle.kopFontFamily || activeProfile.defaultFontFamily || 'Arial'}
                    onChange={(e) =>
                      updateKopStyle({ kopFontFamily: e.target.value as OfficialFont })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    {OFFICIAL_FONT_GROUPS.map((grp) => (
                      <optgroup key={grp.group} label={grp.group}>
                        {grp.items.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                    {(activeProfile.customFonts?.length || 0) > 0 && (
                      <optgroup label="Font Kustom Terunggah">
                        <option value="Kustom">
                          Font Kustom ({activeProfile.customFonts?.[0]?.name})
                        </option>
                      </optgroup>
                    )}
                  </select>
                </div>
              </div>

              {activeProfile.customFonts && activeProfile.customFonts.length > 0 && (
                <div className="space-y-1 pt-1">
                  <div className="text-[11px] text-slate-500">Font Kustom Terpasang:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeProfile.customFonts.map((cf) => (
                      <div
                        key={cf.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-slate-100 border border-slate-200 rounded-md text-[#0D2340]"
                      >
                        <span className="font-medium">{cf.name}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const remaining = (activeProfile.customFonts || []).filter(
                              (x) => x.id !== cf.id
                            );
                            updateActive({
                              customFonts: remaining,
                              defaultFontFamily:
                                activeProfile.defaultFontFamily === 'Kustom' &&
                                remaining.length === 0
                                  ? 'Arial'
                                  : activeProfile.defaultFontFamily,
                              kopStyle:
                                kopStyle.kopFontFamily === 'Kustom' && remaining.length === 0
                                  ? { ...kopStyle, kopFontFamily: 'Arial' }
                                  : kopStyle,
                            });
                          }}
                          className="text-slate-400 hover:text-red-600"
                          title="Hapus font kustom"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-700">Warna Aksen OPD:</span>
                <input
                  type="color"
                  value={activeProfile.accentColor}
                  onChange={(e) => updateActive({ accentColor: e.target.value })}
                  className="w-8 h-7 p-0.5 border border-slate-300 rounded cursor-pointer"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={activeProfile.formalBlackWhite}
                  onChange={(e) => updateActive({ formalBlackWhite: e.target.checked })}
                  className="rounded border-slate-300"
                />
                Default Hitam-Putih Formal
              </label>
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-3 shadow-xs">
            <h2 className="text-sm font-semibold text-[#0D2340] border-b border-slate-100 pb-2">
              Pejabat Penandatangan Default (Opsional)
            </h2>
            <p className="text-[11px] text-slate-500">
              Digunakan otomatis saat Anda memilih mode blok tanda tangan &ldquo;Jabatan Saja&rdquo; atau &ldquo;Lengkap Opsional&rdquo;. Untuk TTE aplikasi lain, draf akan memakai placeholder variabel secara otomatis.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nama Pejabat</label>
                <input
                  type="text"
                  value={activeProfile.defaultSigner.nama}
                  onChange={(e) =>
                    updateActive({
                      defaultSigner: { ...activeProfile.defaultSigner, nama: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">NIP</label>
                <input
                  type="text"
                  value={activeProfile.defaultSigner.nip}
                  onChange={(e) =>
                    updateActive({
                      defaultSigner: { ...activeProfile.defaultSigner, nip: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Pangkat / Golongan</label>
                <input
                  type="text"
                  value={activeProfile.defaultSigner.pangkatGolongan}
                  onChange={(e) =>
                    updateActive({
                      defaultSigner: {
                        ...activeProfile.defaultSigner,
                        pangkatGolongan: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Jabatan Struktural</label>
                <input
                  type="text"
                  value={activeProfile.defaultSigner.jabatan}
                  onChange={(e) =>
                    updateActive({
                      defaultSigner: { ...activeProfile.defaultSigner, jabatan: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daftar Preset Tersimpan */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-3 shadow-xs">
        <h2 className="text-sm font-semibold text-[#0D2340]">
          Daftar Preset Tata Letak Tersimpan ({presets.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {presets.map((p) => (
            <div
              key={p.id}
              className="border border-slate-200 hover:border-[#7F1D3A]/35 rounded-xl p-3.5 flex flex-col justify-between gap-2 transition-colors"
            >
              <div>
                <div className="text-xs font-semibold text-[#0D2340]">{p.nama}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{p.deskripsi}</div>
                <div className="text-[11px] text-slate-600 mt-2 font-mono tabular-nums">
                  {p.config.paperSize} {p.config.orientation} · {p.config.fontFamily}{' '}
                  {p.config.fontSizes.isi}pt
                </div>
              </div>
              {presets.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeletePreset(p.id)}
                  className="text-left text-[11px] text-red-600 hover:underline mt-1"
                >
                  Hapus Preset
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
