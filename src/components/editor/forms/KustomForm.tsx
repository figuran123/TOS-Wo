import React, { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  Bold,
  Italic,
  List,
  ListOrdered,
  Plus,
  Trash2,
  Underline,
  Wand2,
} from 'lucide-react';
import { DocumentLayoutConfig, KustomPayload, KustomPresetType } from '../../../types/naskah';
import { AiTextarea } from '../../ai/AiTextarea';
import { AiPolishModal } from '../../ai/AiPolishModal';
import { StaticFieldsBanner } from './StaticFieldsBanner';

interface Props {
  payload: KustomPayload;
  headerBlockStyle?: DocumentLayoutConfig['headerBlockStyle'];
  onChangeHeaderBlockStyle?: (style: DocumentLayoutConfig['headerBlockStyle']) => void;
  dynamicOnly?: boolean;
  onShowAllFields?: () => void;
  onChange: (next: KustomPayload) => void;
}

const PRESET_MAP: Record<
  KustomPresetType,
  { judul: string; blocks: KustomPayload['blocks'] }
> = {
  'Nota Dinas': {
    judul: 'NOTA DINAS',
    blocks: {
      showNomor: true,
      showSifat: true,
      showLampiran: true,
      showHal: true,
      showKepada: true,
      showDasar: true,
      showTembusan: true,
      showLampiranTabel: false,
    },
  },
  'Surat Edaran': {
    judul: 'SURAT EDARAN',
    blocks: {
      showNomor: true,
      showSifat: false,
      showLampiran: false,
      showHal: true,
      showKepada: true,
      showDasar: true,
      showTembusan: true,
      showLampiranTabel: false,
    },
  },
  'Surat Keterangan': {
    judul: 'SURAT KETERANGAN',
    blocks: {
      showNomor: true,
      showSifat: false,
      showLampiran: false,
      showHal: false,
      showKepada: false,
      showDasar: false,
      showTembusan: false,
      showLampiranTabel: false,
    },
  },
  'Berita Acara': {
    judul: 'BERITA ACARA',
    blocks: {
      showNomor: true,
      showSifat: false,
      showLampiran: true,
      showHal: false,
      showKepada: false,
      showDasar: true,
      showTembusan: false,
      showLampiranTabel: true,
    },
  },
  'Surat Pengantar': {
    judul: 'SURAT PENGANTAR',
    blocks: {
      showNomor: true,
      showSifat: false,
      showLampiran: false,
      showHal: false,
      showKepada: true,
      showDasar: false,
      showTembusan: true,
      showLampiranTabel: true,
    },
  },
  'Blanko Bebas': {
    judul: 'SURAT DINAS',
    blocks: {
      showNomor: true,
      showSifat: true,
      showLampiran: true,
      showHal: true,
      showKepada: true,
      showDasar: false,
      showTembusan: true,
      showLampiranTabel: false,
    },
  },
};

function stripHtmlForAi(html: string): string {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.innerText || div.textContent || '';
}

function textToParagraphHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((p) => `<p>${p.trim().replace(/\n/g, '<br/>')}</p>`)
    .join('');
}

export const KustomForm: React.FC<Props> = ({
  payload,
  headerBlockStyle,
  onChangeHeaderBlockStyle,
  dynamicOnly = false,
  onShowAllFields,
  onChange,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);

  const handlePresetChange = (preset: KustomPresetType) => {
    const cfg = PRESET_MAP[preset];
    onChange({
      ...payload,
      presetJenis: preset,
      judulDokumen: cfg.judul,
      blocks: { ...cfg.blocks },
    });
  };

  const execFormat = (command: string) => {
    document.execCommand(command, false);
    if (editorRef.current) {
      onChange({ ...payload, isiParagraf: editorRef.current.innerHTML });
    }
  };

  return (
    <div className="space-y-4">
      {dynamicOnly && (
        <StaticFieldsBanner
          items={[
            `Jenis: ${payload.presetJenis} (${payload.judulDokumen})`,
            payload.blocks.showSifat ? `Sifat: ${payload.sifat}` : '',
            payload.blocks.showLampiran ? `Lampiran: ${payload.lampiran}` : '',
            payload.blocks.showDasar ? 'Dasar Hukum Baku' : '',
            payload.blocks.showTembusan ? `Tembusan (${payload.tembusan.length})` : '',
          ].filter(Boolean)}
          onShowAllFields={onShowAllFields}
        />
      )}

      {!dynamicOnly && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Preset Jenis Naskah</label>
              <select
                value={payload.presetJenis}
                onChange={(e) => handlePresetChange(e.target.value as KustomPresetType)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                {(Object.keys(PRESET_MAP) as KustomPresetType[]).map((preset) => (
                  <option key={preset} value={preset}>
                    {preset}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Judul Dokumen</label>
              <input
                type="text"
                value={payload.judulDokumen}
                onChange={(e) => onChange({ ...payload, judulDokumen: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {/* Toggle Elemen Metadata */}
          <div className="p-3 border border-slate-200 rounded-lg bg-slate-50/70">
            <div className="text-xs font-semibold text-slate-800 mb-2">Blok Metadata Aktif</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { key: 'showNomor', label: 'Nomor' },
                  { key: 'showSifat', label: 'Sifat' },
                  { key: 'showLampiran', label: 'Lampiran' },
                  { key: 'showHal', label: 'Hal / Perihal' },
                  { key: 'showKepada', label: 'Kepada Yth.' },
                  { key: 'showDasar', label: 'Dasar' },
                  { key: 'showLampiranTabel', label: 'Tabel Lampiran' },
                  { key: 'showTembusan', label: 'Tembusan' },
                ] as const
              ).map((item) => (
                <label key={item.key} className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={payload.blocks[item.key]}
                    onChange={(e) =>
                      onChange({
                        ...payload,
                        blocks: { ...payload.blocks, [item.key]: e.target.checked },
                      })
                    }
                    className="rounded border-slate-300 text-[#7F1D3A]"
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {payload.blocks.showSifat && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Sifat</label>
                <input
                  type="text"
                  value={payload.sifat}
                  onChange={(e) => onChange({ ...payload, sifat: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
            )}
            {payload.blocks.showLampiran && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Lampiran</label>
                <input
                  type="text"
                  value={payload.lampiran}
                  onChange={(e) => onChange({ ...payload, lampiran: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
            )}
          </div>
        </>
      )}

      {payload.blocks.showHal && (
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Hal / Perihal</label>
          <input
            type="text"
            value={payload.hal}
            onChange={(e) => onChange({ ...payload, hal: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
      )}

      {payload.blocks.showKepada && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Kepada / Tujuan (Yth.)</label>
              <input
                type="text"
                value={payload.kepadaYth}
                onChange={(e) => onChange({ ...payload, kepadaYth: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">di -</label>
              <input
                type="text"
                value={payload.kepadaDi}
                onChange={(e) => onChange({ ...payload, kepadaDi: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {onChangeHeaderBlockStyle && (
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-[11px] font-medium text-slate-600">
                Letak Tujuan di Bawah / Samping Sifat &amp; Hal:
              </span>
              <select
                value={
                  headerBlockStyle === 'bertumpuk_kiri'
                    ? 'bawah_sifat_kiri'
                    : headerBlockStyle || 'sejajar_kiri_kanan'
                }
                onChange={(e) =>
                  onChangeHeaderBlockStyle(
                    e.target.value as DocumentLayoutConfig['headerBlockStyle']
                  )
                }
                className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-md font-medium text-slate-800"
              >
                <option value="sejajar_kiri_kanan">Sejajar Kanan (Samping Hal)</option>
                <option value="bawah_sifat_kiri">Di Bawah Sifat/Lampiran/Hal (Kiri)</option>
                <option value="bawah_sifat_indent">Di Bawah Sifat/Lampiran/Hal (Sejajar Isi)</option>
                <option value="bawah_sifat_kanan">Di Bawah Sifat/Lampiran/Hal (Kanan)</option>
              </select>
            </div>
          )}
        </div>
      )}

      {!dynamicOnly && payload.blocks.showDasar && (
        <AiTextarea
          label="Dasar"
          value={payload.dasar}
          onChange={(val) => onChange({ ...payload, dasar: val })}
          docType={payload.presetJenis}
          fieldName="Dasar"
          rows={2}
        />
      )}

      {/* Simple Rich Text Editor */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label className="text-xs font-medium text-slate-700">Isi Naskah (Rich Text)</label>
          <button
            type="button"
            onClick={() => setAiModalOpen(true)}
            className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#7F1D3A] bg-[#FDF2F5] hover:bg-[#7F1D3A] hover:text-white border border-[#7F1D3A]/20 rounded-md transition-colors"
          >
            <Wand2 className="w-3 h-3" />
            Rapikan dengan AI
          </button>
        </div>

        <div className="border border-slate-300 rounded-lg overflow-hidden bg-white">
          <div className="flex flex-wrap items-center gap-1 px-2 py-1.5 bg-slate-50 border-b border-slate-200">
            <button type="button" onClick={() => execFormat('bold')} className="p-1.5 rounded hover:bg-slate-200" title="Tebal">
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => execFormat('italic')} className="p-1.5 rounded hover:bg-slate-200" title="Miring">
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => execFormat('underline')} className="p-1.5 rounded hover:bg-slate-200" title="Garis Bawah">
              <Underline className="w-3.5 h-3.5" />
            </button>
            <span className="w-px h-4 bg-slate-300 mx-1" />
            <button type="button" onClick={() => execFormat('insertOrderedList')} className="p-1.5 rounded hover:bg-slate-200" title="Daftar Angka">
              <ListOrdered className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => execFormat('insertUnorderedList')} className="p-1.5 rounded hover:bg-slate-200" title="Daftar Poin">
              <List className="w-3.5 h-3.5" />
            </button>
            <span className="w-px h-4 bg-slate-300 mx-1" />
            <button type="button" onClick={() => execFormat('justifyLeft')} className="p-1.5 rounded hover:bg-slate-200" title="Rata Kiri">
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => execFormat('justifyCenter')} className="p-1.5 rounded hover:bg-slate-200" title="Rata Tengah">
              <AlignCenter className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => execFormat('justifyFull')} className="p-1.5 rounded hover:bg-slate-200" title="Rata Kanan-Kiri">
              <AlignJustify className="w-3.5 h-3.5" />
            </button>
          </div>
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={(e) => onChange({ ...payload, isiParagraf: e.currentTarget.innerHTML })}
            dangerouslySetInnerHTML={{ __html: payload.isiParagraf }}
            className="p-3 min-h-[160px] text-sm text-slate-900 focus:outline-none rich-doc-content"
          />
        </div>
      </div>

      {/* Tabel Lampiran */}
      {payload.blocks.showLampiranTabel && (
        <div className="p-3 border border-slate-200 rounded-lg bg-slate-50/70 space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-800">Tabel Lampiran</label>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...payload,
                  lampiranTabelRows: [
                    ...payload.lampiranTabelRows,
                    payload.lampiranTabelHeaders.map((_, i) =>
                      i === 0 ? String(payload.lampiranTabelRows.length + 1) : ''
                    ),
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Baris
            </button>
          </div>
          <input
            type="text"
            value={payload.lampiranTabelJudul}
            onChange={(e) => onChange({ ...payload, lampiranTabelJudul: e.target.value })}
            placeholder="Judul Tabel"
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr>
                  {payload.lampiranTabelHeaders.map((h, cIdx) => (
                    <th key={cIdx} className="p-1">
                      <input
                        type="text"
                        value={h}
                        onChange={(e) => {
                          const next = [...payload.lampiranTabelHeaders];
                          next[cIdx] = e.target.value;
                          onChange({ ...payload, lampiranTabelHeaders: next });
                        }}
                        className="w-full px-2 py-1 font-semibold bg-slate-100 border border-slate-300 rounded"
                      />
                    </th>
                  ))}
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody>
                {payload.lampiranTabelRows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {payload.lampiranTabelHeaders.map((_, cIdx) => (
                      <td key={cIdx} className="p-1">
                        <input
                          type="text"
                          value={row[cIdx] || ''}
                          onChange={(e) => {
                            const nextRows = [...payload.lampiranTabelRows];
                            const nextRow = [...row];
                            nextRow[cIdx] = e.target.value;
                            nextRows[rIdx] = nextRow;
                            onChange({ ...payload, lampiranTabelRows: nextRows });
                          }}
                          className="w-full px-2 py-1 bg-white border border-slate-300 rounded"
                        />
                      </td>
                    ))}
                    <td className="p-1 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...payload,
                            lampiranTabelRows: payload.lampiranTabelRows.filter(
                              (_, i) => i !== rIdx
                            ),
                          })
                        }
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tembusan */}
      {!dynamicOnly && payload.blocks.showTembusan && (
        <div className="space-y-2 pt-3 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-800">Tembusan</label>
            <button
              type="button"
              onClick={() => onChange({ ...payload, tembusan: [...payload.tembusan, ''] })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Tembusan
            </button>
          </div>
          {payload.tembusan.map((t, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                value={t}
                onChange={(e) => {
                  const next = [...payload.tembusan];
                  next[idx] = e.target.value;
                  onChange({ ...payload, tembusan: next });
                }}
                className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({ ...payload, tembusan: payload.tembusan.filter((_, i) => i !== idx) })
                }
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <AiPolishModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        originalText={stripHtmlForAi(payload.isiParagraf)}
        docType={payload.presetJenis}
        fieldName="Isi Naskah"
        onApply={(newText) => onChange({ ...payload, isiParagraf: textToParagraphHtml(newText) })}
      />
    </div>
  );
};
