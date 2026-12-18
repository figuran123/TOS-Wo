import React from 'react';
import { DocumentLayoutConfig, LaporanPayload } from '../../../types/naskah';
import { AiTextarea } from '../../ai/AiTextarea';
import { PhotoUploader } from './PhotoUploader';
import { StaticFieldsBanner } from './StaticFieldsBanner';

interface Props {
  payload: LaporanPayload;
  headerBlockStyle?: DocumentLayoutConfig['headerBlockStyle'];
  onChangeHeaderBlockStyle?: (style: DocumentLayoutConfig['headerBlockStyle']) => void;
  dynamicOnly?: boolean;
  onShowAllFields?: () => void;
  onChange: (next: LaporanPayload) => void;
}

export const LaporanForm: React.FC<Props> = ({
  payload,
  headerBlockStyle,
  onChangeHeaderBlockStyle,
  dynamicOnly = false,
  onShowAllFields,
  onChange,
}) => {
  return (
    <div className="space-y-4">
      {dynamicOnly && (
        <StaticFieldsBanner
          items={[
            `Format: ${payload.formatMode === 'pengantar_dan_laporan' ? 'Pengantar + Laporan' : 'Naratif'}`,
            'Paragraf Pengantar & Penutup Baku',
            'Dasar & Maksud Tujuan Standar',
          ]}
          onShowAllFields={onShowAllFields}
        />
      )}

      {!dynamicOnly && (
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Format Laporan</label>
          <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => onChange({ ...payload, formatMode: 'pengantar_dan_laporan' })}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                payload.formatMode === 'pengantar_dan_laporan'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              Surat Pengantar + Laporan
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...payload, formatMode: 'naratif' })}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                payload.formatMode === 'naratif'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              Laporan Naratif Langsung
            </button>
          </div>
        </div>
      )}

      {payload.formatMode === 'pengantar_dan_laporan' && (
        <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/70 space-y-3">
          <div className="text-xs font-semibold text-slate-800">Bagian Surat Pengantar</div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Kepada (Yth.)</label>
            <input
              type="text"
              value={payload.tujuanSurat}
              onChange={(e) => onChange({ ...payload, tujuanSurat: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
          {onChangeHeaderBlockStyle && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-medium text-slate-600">
                Letak Tujuan Pengantar:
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
                <option value="bawah_sifat_kiri">Di Bawah Lampiran/Hal (Kiri)</option>
                <option value="bawah_sifat_indent">Di Bawah Lampiran/Hal (Sejajar Isi)</option>
                <option value="bawah_sifat_kanan">Di Bawah Lampiran/Hal (Kanan)</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Perihal Pengantar</label>
            <input
              type="text"
              value={payload.perihalPengantar}
              onChange={(e) => onChange({ ...payload, perihalPengantar: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
          {!dynamicOnly && (
            <AiTextarea
              label="Paragraf Pengantar"
              value={payload.paragrafPengantar}
              onChange={(val) => onChange({ ...payload, paragrafPengantar: val })}
              docType="Surat Laporan"
              fieldName="Paragraf Pengantar"
              rows={2}
            />
          )}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Judul Laporan</label>
        <input
          type="text"
          value={payload.judulLaporan}
          onChange={(e) => onChange({ ...payload, judulLaporan: e.target.value })}
          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
        />
      </div>

      {!dynamicOnly && (
        <>
          <AiTextarea
            label="I. Dasar Pelaksanaan"
            value={payload.dasarPelaksanaan}
            onChange={(val) => onChange({ ...payload, dasarPelaksanaan: val })}
            docType="Laporan Kegiatan"
            fieldName="Dasar Pelaksanaan"
            rows={2}
          />

          <AiTextarea
            label="II. Maksud dan Tujuan"
            value={payload.maksudTujuan}
            onChange={(val) => onChange({ ...payload, maksudTujuan: val })}
            docType="Laporan Kegiatan"
            fieldName="Maksud dan Tujuan"
            rows={2}
          />
        </>
      )}

      <AiTextarea
        label="III. Waktu dan Tempat"
        value={payload.waktuTempat}
        onChange={(val) => onChange({ ...payload, waktuTempat: val })}
        docType="Laporan Kegiatan"
        fieldName="Waktu dan Tempat"
        rows={2}
      />

      <AiTextarea
        label="IV. Pelaksana / Peserta"
        value={payload.pelaksanaPeserta}
        onChange={(val) => onChange({ ...payload, pelaksanaPeserta: val })}
        docType="Laporan Kegiatan"
        fieldName="Pelaksana dan Peserta"
        rows={3}
      />

      <AiTextarea
        label="V. Hasil Kegiatan"
        value={payload.hasilKegiatan}
        onChange={(val) => onChange({ ...payload, hasilKegiatan: val })}
        docType="Laporan Kegiatan"
        fieldName="Hasil Kegiatan"
        rows={4}
      />

      <AiTextarea
        label="VI. Kendala dan Solusi"
        value={payload.kendalaSolusi}
        onChange={(val) => onChange({ ...payload, kendalaSolusi: val })}
        docType="Laporan Kegiatan"
        fieldName="Kendala dan Solusi"
        rows={3}
      />

      <AiTextarea
        label="VII. Kesimpulan dan Saran"
        value={payload.kesimpulanSaran}
        onChange={(val) => onChange({ ...payload, kesimpulanSaran: val })}
        docType="Laporan Kegiatan"
        fieldName="Kesimpulan dan Saran"
        rows={3}
      />

      {!dynamicOnly && (
        <AiTextarea
          label="VIII. Penutup"
          value={payload.penutup}
          onChange={(val) => onChange({ ...payload, penutup: val })}
          docType="Laporan Kegiatan"
          fieldName="Penutup"
          rows={2}
        />
      )}

      <PhotoUploader
        label="Lampiran Foto Dokumentasi (Grid 2×2 Otomatis)"
        photos={payload.dokumentasiFoto}
        onChange={(photos) => onChange({ ...payload, dokumentasiFoto: photos })}
      />
    </div>
  );
};
