import React, { useMemo, useRef, useState } from 'react';
import { Check, ClipboardCopy, FileDown, Maximize2, Printer, Ruler, ZoomIn, ZoomOut } from 'lucide-react';
import { DocumentRecord, OpdProfile } from '../../types/naskah';
import {
  DaftarHadirTemplate,
  KustomTemplate,
  LaporanTemplate,
  MonevTemplate,
  NotulenTemplate,
  SuratPermohonanTemplate,
  SuratRekomendasiTemplate,
  SuratTugasTemplate,
  UndanganTemplate,
} from './DocumentTemplates';
import { exportHtmlElementToWordDoc } from '../../utils/wordExport';
import { extractPlainTextFromPaper } from '../../utils/textExport';
import {
  buildCustomFontFacesCss,
  resolveActiveCustomFont,
  resolveFontStack,
} from '../../utils/fontUtils';

interface PaperPreviewProps {
  doc: DocumentRecord;
  opd: OpdProfile;
  onNotify?: (message: string) => void;
}

export const PaperPreview: React.FC<PaperPreviewProps> = ({ doc, opd, onNotify }) => {
  const [zoom, setZoom] = useState<number>(0.75);
  const [showMarginGuides, setShowMarginGuides] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const paperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const { layout } = doc;
  const isLandscape = layout.orientation === 'landscape';
  const baseWidthMm = layout.paperSize === 'A4' ? 210 : 215;
  const baseHeightMm = layout.paperSize === 'A4' ? 297 : 330;
  const widthMm = isLandscape ? baseHeightMm : baseWidthMm;
  const heightMm = isLandscape ? baseWidthMm : baseHeightMm;

  // 1mm approx 3.7795px at 96dpi
  const widthPx = Math.round(widthMm * 3.7795275591);

  const activeBodyCustomFont = useMemo(
    () =>
      resolveActiveCustomFont(
        opd,
        layout.customFontId,
        layout.customFontName,
        layout.customFontDataUrl
      ),
    [opd, layout.customFontId, layout.customFontName, layout.customFontDataUrl]
  );

  const activeKopCustomFont = useMemo(
    () =>
      resolveActiveCustomFont(
        opd,
        undefined,
        layout.kopCustomFontName || opd.kopStyle?.kopCustomFontName,
        layout.kopCustomFontDataUrl || opd.kopStyle?.kopCustomFontDataUrl
      ),
    [opd, layout.kopCustomFontName, layout.kopCustomFontDataUrl]
  );

  const bodyFontCss = resolveFontStack(
    layout.fontFamily,
    activeBodyCustomFont?.name,
    activeBodyCustomFont?.dataUrl
  );

  const customFontsCss = useMemo(() => {
    const list: Array<{ name?: string; dataUrl?: string }> = [];
    if (activeBodyCustomFont) list.push(activeBodyCustomFont);
    if (activeKopCustomFont) list.push(activeKopCustomFont);
    if (opd.customFonts?.length) {
      opd.customFonts.forEach((f) => list.push({ name: f.name, dataUrl: f.dataUrl }));
    }
    return buildCustomFontFacesCss(list);
  }, [activeBodyCustomFont, activeKopCustomFont, opd.customFonts]);

  const dynamicPrintCss = useMemo(() => {
    return `
      ${customFontsCss}
      @media print {
        @page {
          size: ${widthMm}mm ${heightMm}mm;
          margin: ${layout.margins.top}cm ${layout.margins.right}cm ${layout.margins.bottom}cm ${layout.margins.left}cm;
        }
        .paper-sheet {
          padding: 0 !important;
        }
      }
    `;
  }, [widthMm, heightMm, layout.margins, customFontsCss]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportWord = () => {
    if (!paperRef.current) return;
    exportHtmlElementToWordDoc({
      element: paperRef.current,
      filename: doc.title || doc.nomorSurat || 'Dokumen-Dinas',
      layout,
      opd,
    });
    onNotify?.('Dokumen berhasil diekspor ke format Word (.doc).');
  };

  const handleFitScreen = () => {
    const el = stageRef.current;
    if (!el) return;
    const available = Math.max(260, el.clientWidth - 64);
    const fit = Math.min(1.05, Math.max(0.4, Number((available / widthPx).toFixed(2))));
    setZoom(fit);
  };

  const handleCopyText = async () => {
    if (!paperRef.current) return;
    const text = extractPlainTextFromPaper(paperRef.current);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      onNotify?.('Teks naskah beserta placeholder disalin ke clipboard.');
      setTimeout(() => setCopiedText(false), 2000);
    } catch {
      onNotify?.('Gagal menyalin otomatis. Gunakan Cetak atau Ekspor Word.');
    }
  };

  const renderTemplate = () => {
    switch (doc.type) {
      case 'surat_tugas':
        return <SuratTugasTemplate doc={doc} opd={opd} />;
      case 'daftar_hadir':
        return <DaftarHadirTemplate doc={doc} opd={opd} />;
      case 'undangan':
        return <UndanganTemplate doc={doc} opd={opd} />;
      case 'notulen':
        return <NotulenTemplate doc={doc} opd={opd} />;
      case 'laporan':
        return <LaporanTemplate doc={doc} opd={opd} />;
      case 'monev':
        return <MonevTemplate doc={doc} opd={opd} />;
      case 'surat_permohonan':
        return <SuratPermohonanTemplate doc={doc} opd={opd} />;
      case 'surat_rekomendasi':
        return <SuratRekomendasiTemplate doc={doc} opd={opd} />;
      case 'kustom':
        return <KustomTemplate doc={doc} opd={opd} />;
    }
  };

  const footerText = [opd.namaOpd, opd.alamat, opd.email].filter(Boolean).join(' · ');

  return (
    <div className="flex flex-col h-full drafting-stage-bg print-only-container">
      <style>{dynamicPrintCss}</style>

      {/* Preview Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shrink-0">
        <div className="flex items-center gap-2.5 text-xs text-slate-600 tabular-nums">
          <span className="font-semibold text-[#0D2340]">
            {layout.paperSize} {layout.orientation === 'landscape' ? 'Landscape' : 'Portrait'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="hidden sm:inline">
            {widthMm} × {heightMm} mm
          </span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="hidden xl:inline">
            Margin {layout.margins.top}/{layout.margins.right}/{layout.margins.bottom}/{layout.margins.left} cm
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowMarginGuides((v) => !v)}
            className={`btn-tactile inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 ${
              showMarginGuides
                ? 'border-[#7F1D3A] bg-[#FDF2F5] text-[#7F1D3A]'
                : 'border-slate-200 bg-[#F4F6FA] text-slate-600 hover:text-[#0D2340]'
            }`}
            title="Tampilkan garis bantu margin kertas (tidak ikut tercetak)"
          >
            <Ruler className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Garis Margin</span>
          </button>

          <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.1).toFixed(2))))}
              className="p-1.5 text-slate-600 hover:text-slate-900 rounded transition-colors"
              title="Perkecil"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <select
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="bg-transparent text-xs font-medium text-slate-700 px-1 py-1 focus:outline-none tabular-nums"
              aria-label="Skala pratinjau kertas"
            >
              <option value={0.5}>50%</option>
              <option value={0.65}>65%</option>
              <option value={0.75}>75%</option>
              <option value={0.9}>90%</option>
              <option value={1}>100%</option>
              {![0.5, 0.65, 0.75, 0.9, 1].includes(zoom) && (
                <option value={zoom}>{Math.round(zoom * 100)}%</option>
              )}
            </select>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
              className="p-1.5 text-slate-600 hover:text-slate-900 rounded transition-colors"
              title="Perbesar"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleFitScreen}
              className="p-1.5 text-slate-600 hover:text-[#7F1D3A] rounded transition-colors border-l border-slate-200"
              title="Sesuaikan lebar kertas ke layar"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyText}
            className="btn-tactile inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
            title="Salin teks naskah untuk ditempel ke editor aplikasi persuratan"
          >
            {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
            <span className="hidden xl:inline">{copiedText ? 'Tersalin' : 'Salin Teks'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportWord}
            className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0D2340] bg-white border border-slate-300 rounded-lg hover:border-[#7F1D3A]/40 hover:bg-[#FDF2F5]/60 hover:text-[#7F1D3A] whitespace-nowrap shrink-0"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Ekspor Word (.doc)</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0D2340] rounded-lg hover:bg-[#163661] shadow-xs whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak / PDF</span>
          </button>
        </div>
      </div>

      {/* Scrollable Paper Stage */}
      <div
        ref={stageRef}
        className="flex-1 overflow-auto workspace-scroll p-6 sm:p-8 flex justify-center items-start print-only-container"
      >
        <div
          className="paper-zoom-wrapper"
          style={{
            width: `${widthPx * zoom}px`,
            minHeight: `${Math.round(heightMm * 3.7795 * zoom)}px`,
            transition: 'width 150ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div
            ref={paperRef}
            className="paper-sheet animate-paper-enter shadow-[0_18px_45px_-14px_rgba(7,19,36,0.28)] border border-slate-300/90 transition-transform duration-150"
            style={{
              width: `${widthMm}mm`,
              minHeight: `${heightMm}mm`,
              padding: `${layout.margins.top}cm ${layout.margins.right}cm ${layout.margins.bottom}cm ${layout.margins.left}cm`,
              fontFamily: bodyFontCss,
              fontSize: `${layout.fontSizes.isi}pt`,
              lineHeight: layout.lineSpacing,
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
            }}
          >
            {showMarginGuides && (
              <div
                aria-hidden="true"
                className="no-print no-word-export pointer-events-none"
                style={{
                  position: 'absolute',
                  top: `${layout.margins.top}cm`,
                  right: `${layout.margins.right}cm`,
                  bottom: `${layout.margins.bottom}cm`,
                  left: `${layout.margins.left}cm`,
                  border: '1px dashed rgba(127, 29, 58, 0.45)',
                  zIndex: 0,
                }}
              />
            )}

            {layout.watermarkText && (
              <div
                aria-hidden="true"
                className="no-word-export"
                style={{
                  position: 'absolute',
                  top: '45%',
                  left: '50%',
                  transform: 'translate(-50%, -50%) rotate(-32deg)',
                  fontSize: '58pt',
                  fontWeight: 700,
                  color: 'rgba(148, 163, 184, 0.22)',
                  letterSpacing: '6pt',
                  pointerEvents: 'none',
                  userSelect: 'none',
                  zIndex: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                {layout.watermarkText}
              </div>
            )}

            <div style={{ position: 'relative', zIndex: 1 }}>
              {renderTemplate()}
            </div>

            {(layout.showFooterAlamat || layout.showNomorHalaman) && (
              <div
                style={{
                  marginTop: '18pt',
                  paddingTop: '4pt',
                  borderTop: '0.5pt solid #94a3b8',
                  fontSize: '8pt',
                  color: '#475569',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>{layout.showFooterAlamat ? footerText : ''}</span>
                <span>{layout.showNomorHalaman ? 'Halaman 1' : ''}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
