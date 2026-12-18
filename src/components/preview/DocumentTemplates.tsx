import React from 'react';
import {
  DaftarHadirPayload,
  DocumentLayoutConfig,
  DocumentRecord,
  DocumentSectionId,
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
import {
  formatHariTanggalIndonesia,
  formatRentangHariTanggal,
  formatTanggalIndonesia,
} from '../../utils/dateId';
import { resolveDraftNomor, resolveDraftTanggal } from '../../utils/documentFactory';
import { resolveSectionOrder } from '../../utils/sectionOrder';
import { KopSurat } from './KopSurat';
import { SignatureBlock } from './SignatureBlock';

interface TemplateProps {
  doc: DocumentRecord;
  opd: OpdProfile;
}

function getTableHeaderStyle(layout: DocumentLayoutConfig): React.CSSProperties {
  const useAccent = !layout.formalBlackWhite;
  return {
    backgroundColor: useAccent ? layout.accentColor : '#f1f5f9',
    color: useAccent ? '#ffffff' : '#000000',
    border: '0.75pt solid #000000',
    padding: '4pt 6pt',
    fontWeight: 700,
    textAlign: 'left',
  };
}

const CELL_STYLE: React.CSSProperties = {
  border: '0.75pt solid #000000',
  padding: '4pt 6pt',
  verticalAlign: 'top',
};

const TembusanBlock: React.FC<{ tembusan?: string[]; layout: DocumentLayoutConfig }> = ({
  tembusan,
  layout,
}) => {
  if (!layout.showTembusan || !tembusan || tembusan.filter((t) => t.trim()).length === 0) {
    return null;
  }
  const items = tembusan.filter((t) => t.trim());
  return (
    <div
      className="avoid-break"
      style={{
        marginTop: '16pt',
        fontSize: `${Math.max(layout.fontSizes.isi - 1, 9.5)}pt`,
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: '2pt' }}>Tembusan:</div>
      <ol style={{ margin: 0, paddingLeft: '16pt' }}>
        {items.map((item, idx) => (
          <li key={idx} style={{ marginBottom: '1pt' }}>
            {item}
          </li>
        ))}
      </ol>
    </div>
  );
};

function renderDateLine(doc: DocumentRecord, opd: OpdProfile): string {
  const dateVal = resolveDraftTanggal(doc, formatTanggalIndonesia(doc.tanggalSurat));
  if (!dateVal) return '';
  const kota = doc.signature.kotaTandaTangan || opd.kotaTandaTangan;
  if (doc.draftDateMode === 'placeholder') {
    return kota ? `${kota}, ${dateVal}` : dateVal;
  }
  return kota ? `${kota}, ${dateVal}` : dateVal;
}

function stripLeadingYth(value: string): string {
  return value.replace(/^yth\.?\s+/i, '').trim();
}

interface HeaderMetaRow {
  label: string;
  value: string;
  bold?: boolean;
}

const HeaderMetaAndTujuanBlock: React.FC<{
  rows: HeaderMetaRow[];
  tujuanYth?: string;
  tujuanDi?: string;
  showTujuan?: boolean;
  tujuanNote?: string;
  layout: DocumentLayoutConfig;
}> = ({ rows, tujuanYth, tujuanDi, showTujuan = true, tujuanNote, layout }) => {
  const style = layout.headerBlockStyle || 'sejajar_kiri_kanan';
  const useKepada = (layout.tujuanPrefixMode || 'kepada_yth') === 'kepada_yth';
  const cleanTujuan = stripLeadingYth(tujuanYth || '');

  const renderTujuanInner = () => (
    <div>
      {useKepada && <div>Kepada</div>}
      <div>
        Yth. <span style={{ fontWeight: 600 }}>{cleanTujuan || '...'}</span>
      </div>
      {tujuanNote && <div style={{ fontStyle: 'italic' }}>{tujuanNote}</div>}
      <div style={{ marginTop: '2pt' }}>di -</div>
      <div style={{ paddingLeft: '16pt', fontWeight: 600 }}>{tujuanDi || 'Tempat'}</div>
    </div>
  );

  if (!showTujuan && rows.length === 0) return null;

  if (style === 'sejajar_kiri_kanan' && showTujuan) {
    return (
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '12pt' }}>
        <tbody>
          <tr>
            <td style={{ width: '58%', verticalAlign: 'top' }}>
              {rows.length > 0 && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.label}>
                        <td style={{ width: '24%', verticalAlign: 'top' }}>{r.label}</td>
                        <td style={{ width: '4%', verticalAlign: 'top' }}>:</td>
                        <td
                          style={{
                            width: '72%',
                            verticalAlign: 'top',
                            fontWeight: r.bold ? 700 : 400,
                          }}
                        >
                          {r.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </td>
            <td style={{ width: '42%', verticalAlign: 'top', paddingLeft: '14pt' }}>
              {renderTujuanInner()}
            </td>
          </tr>
        </tbody>
      </table>
    );
  }

  return (
    <div style={{ marginBottom: '12pt' }}>
      {rows.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: showTujuan ? '10pt' : 0 }}>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <td style={{ width: '15%', verticalAlign: 'top' }}>{r.label}</td>
                <td style={{ width: '3%', verticalAlign: 'top' }}>:</td>
                <td
                  style={{
                    width: '82%',
                    verticalAlign: 'top',
                    fontWeight: r.bold ? 700 : 400,
                  }}
                >
                  {r.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showTujuan && (
        style === 'bawah_sifat_kanan' ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              <tr>
                <td style={{ width: '58%' }} />
                <td style={{ width: '42%', verticalAlign: 'top', paddingLeft: '14pt' }}>
                  {renderTujuanInner()}
                </td>
              </tr>
            </tbody>
          </table>
        ) : style === 'bawah_sifat_indent' ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              <tr>
                <td style={{ width: '18%' }} />
                <td style={{ width: '82%', verticalAlign: 'top' }}>{renderTujuanInner()}</td>
              </tr>
            </tbody>
          </table>
        ) : (
          <div>{renderTujuanInner()}</div>
        )
      )}
    </div>
  );
};

function renderOrderedSections(
  doc: DocumentRecord,
  sections: Partial<Record<DocumentSectionId, () => React.ReactNode>>,
  pairedMetaAndTujuan?: () => React.ReactNode
): React.ReactNode[] {
  const ordered = resolveSectionOrder(doc.type, doc.layout.sectionOrder);
  const hidden = new Set(doc.layout.hiddenSections || []);
  const active = ordered.filter((id) => !hidden.has(id) && Boolean(sections[id]));
  const isSideBySide =
    (doc.layout.headerBlockStyle || 'sejajar_kiri_kanan') === 'sejajar_kiri_kanan';

  const output: React.ReactNode[] = [];
  for (let i = 0; i < active.length; i += 1) {
    const id = active[i];
    const nextId = active[i + 1];
    if (
      id === 'meta_sifat_hal' &&
      nextId === 'tujuan_yth' &&
      isSideBySide &&
      pairedMetaAndTujuan
    ) {
      output.push(<React.Fragment key="pair_meta_tujuan">{pairedMetaAndTujuan()}</React.Fragment>);
      i += 1;
      continue;
    }
    const renderer = sections[id];
    if (renderer) {
      output.push(<React.Fragment key={id}>{renderer()}</React.Fragment>);
    }
  }
  return output;
}

/* 1. SURAT TUGAS */
export const SuratTugasTemplate: React.FC<TemplateProps> = ({ doc, opd }) => {
  const p = doc.payload as SuratTugasPayload;
  const { layout } = doc;
  const thStyle = getTableHeaderStyle(layout);
  const nomorDisplay = resolveDraftNomor(doc);

  return (
    <div>
      {renderOrderedSections(doc, {
        kop_surat: () => <KopSurat opd={opd} layout={layout} />,
        judul_nomor: () => (
          <div style={{ textAlign: 'center', marginBottom: '12pt' }}>
            <div
              style={{
                fontSize: `${layout.fontSizes.judul}pt`,
                fontWeight: 700,
                textDecoration: 'underline',
                letterSpacing: '0.5pt',
              }}
            >
              {p.judulCustom || 'SURAT TUGAS'}
            </div>
            <div style={{ marginTop: '2pt' }}>
              Nomor : {nomorDisplay || '................................'}
            </div>
          </div>
        ),
        dasar_hukum: () => (
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              marginBottom: `${layout.paragraphSpacingPt}pt`,
            }}
          >
            <tbody>
              <tr>
                <td style={{ width: '16%', verticalAlign: 'top', fontWeight: 600 }}>Dasar</td>
                <td style={{ width: '3%', verticalAlign: 'top' }}>:</td>
                <td style={{ width: '81%', verticalAlign: 'top' }}>
                  {p.dasarList.length <= 1 ? (
                    <div style={{ textAlign: layout.textAlign }}>{p.dasarList[0] || '-'}</div>
                  ) : (
                    <ol style={{ margin: 0, paddingLeft: '14pt' }}>
                      {p.dasarList.map((d, i) => (
                        <li key={i} style={{ marginBottom: '3pt', textAlign: layout.textAlign }}>
                          {d}
                        </li>
                      ))}
                    </ol>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        ),
        isi_naskah: () => (
          <>
            <div
              style={{
                textAlign: 'center',
                fontWeight: 700,
                margin: '10pt 0 8pt',
                letterSpacing: '0.5pt',
              }}
            >
              MENUGASKAN :
            </div>

            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                marginBottom: `${layout.paragraphSpacingPt}pt`,
              }}
            >
              <tbody>
                <tr>
                  <td style={{ width: '16%', verticalAlign: 'top', fontWeight: 600 }}>Kepada</td>
                  <td style={{ width: '3%', verticalAlign: 'top' }}>:</td>
                  <td style={{ width: '81%', verticalAlign: 'top' }}>
                    <table
                      style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        fontSize: `${Math.max(layout.fontSizes.isi - 0.5, 9.5)}pt`,
                      }}
                    >
                      <thead>
                        <tr>
                          <th style={{ ...thStyle, width: '7%', textAlign: 'center' }}>No</th>
                          <th style={{ ...thStyle, width: '33%' }}>Nama / NIP</th>
                          <th style={{ ...thStyle, width: '25%' }}>Pangkat / Golongan</th>
                          <th style={{ ...thStyle, width: '35%' }}>Jabatan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.penerimaList.length === 0 ? (
                          <tr>
                            <td colSpan={4} style={{ ...CELL_STYLE, textAlign: 'center', color: '#64748b' }}>
                              Belum ada pegawai yang ditugaskan
                            </td>
                          </tr>
                        ) : (
                          p.penerimaList.map((rec, idx) => (
                            <tr key={rec.id}>
                              <td style={{ ...CELL_STYLE, textAlign: 'center' }}>{idx + 1}.</td>
                              <td style={CELL_STYLE}>
                                <div style={{ fontWeight: 600 }}>{rec.nama}</div>
                                {rec.nip && <div>NIP. {rec.nip}</div>}
                              </td>
                              <td style={CELL_STYLE}>{rec.pangkatGolongan || '-'}</td>
                              <td style={CELL_STYLE}>{rec.jabatan || '-'}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>

            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                marginBottom: `${layout.paragraphSpacingPt}pt`,
              }}
            >
              <tbody>
                <tr>
                  <td style={{ width: '16%', verticalAlign: 'top', fontWeight: 600 }}>Untuk</td>
                  <td style={{ width: '3%', verticalAlign: 'top' }}>:</td>
                  <td style={{ width: '81%', verticalAlign: 'top', textAlign: layout.textAlign }}>
                    <div>{p.uraianTugas}</div>
                    {p.tujuanTugas && (
                      <div style={{ marginTop: '4pt' }}>
                        <strong>Tujuan:</strong> {p.tujuanTugas}
                      </div>
                    )}
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '6pt' }}>
                      <tbody>
                        <tr>
                          <td style={{ width: '24%', verticalAlign: 'top' }}>Hari / Tanggal</td>
                          <td style={{ width: '3%', verticalAlign: 'top' }}>:</td>
                          <td style={{ width: '73%', verticalAlign: 'top' }}>
                            {formatRentangHariTanggal(p.tanggalMulai, p.tanggalSelesai)}
                          </td>
                        </tr>
                        <tr>
                          <td style={{ verticalAlign: 'top' }}>Tempat / Lokasi</td>
                          <td style={{ verticalAlign: 'top' }}>:</td>
                          <td style={{ verticalAlign: 'top' }}>{p.lokasi || '-'}</td>
                        </tr>
                      </tbody>
                    </table>
                    {p.keteranganAnggaran && (
                      <div style={{ marginTop: '6pt' }}>{p.keteranganAnggaran}</div>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>

            {(p.kalimatPenutup === undefined || p.kalimatPenutup.trim().length > 0) && (
              <div style={{ marginTop: '10pt', textAlign: layout.textAlign }}>
                {p.kalimatPenutup ??
                  'Demikian Surat Tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab serta melaporkan hasilnya setelah selesai melaksanakan tugas.'}
              </div>
            )}
          </>
        ),
        tanda_tangan: () => (
          <SignatureBlock
            signature={doc.signature}
            tanggalSurat={doc.tanggalSurat}
            draftDateMode={doc.draftDateMode}
            tanggalPlaceholderText={doc.tanggalPlaceholderText}
            draftSignatureMode={doc.draftSignatureMode}
            ttePlaceholders={doc.ttePlaceholders}
            layout={layout}
            showDateLine={layout.datePosition !== 'sembunyikan'}
          />
        ),
        tembusan: () => <TembusanBlock tembusan={p.tembusan} layout={layout} />,
      })}
    </div>
  );
};

/* Placeholder cleanup handled above */

/* 2. DAFTAR HADIR */
export const DaftarHadirTemplate: React.FC<TemplateProps> = ({ doc, opd }) => {
  const p = doc.payload as DaftarHadirPayload;
  const { layout } = doc;
  const thStyle = getTableHeaderStyle(layout);
  const nomorDisplay = resolveDraftNomor(doc);

  const showLP = p.columns.jenisKelamin !== false;
  const centerThStyle: React.CSSProperties = {
    ...thStyle,
    textAlign: 'center',
    verticalAlign: 'middle',
  };

  const rows =
    p.modePeserta === 'otomatis'
      ? p.pesertaList
      : Array.from({ length: Math.max(1, p.jumlahBarisKosong || 10) }).map((_, idx) => ({
          id: `blank-${idx}`,
          nama: '',
          jenisKelamin: '' as const,
          nipJabatan: '',
          instansi: '',
          noHp: '',
          keterangan: '',
        }));

  return (
    <div>
      <KopSurat opd={opd} layout={layout} />

      <div style={{ textAlign: 'center', marginBottom: '10pt' }}>
        <div
          style={{
            fontSize: `${layout.fontSizes.judul}pt`,
            fontWeight: 700,
            textDecoration: 'underline',
          }}
        >
          {p.judulFormat}
        </div>
        {nomorDisplay && (
          <div style={{ marginTop: '2pt', fontSize: `${Math.max(layout.fontSizes.isi - 0.5, 9.5)}pt` }}>
            Nomor: {nomorDisplay}
          </div>
        )}
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10pt' }}>
        <tbody>
          <tr>
            <td style={{ width: '18%', verticalAlign: 'top', fontWeight: 600 }}>Acara / Kegiatan</td>
            <td style={{ width: '2%', verticalAlign: 'top' }}>:</td>
            <td style={{ width: '80%', verticalAlign: 'top', fontWeight: 600 }}>{p.acara}</td>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top' }}>Hari / Tanggal</td>
            <td style={{ verticalAlign: 'top' }}>:</td>
            <td style={{ verticalAlign: 'top' }}>{p.hariTanggal}</td>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top' }}>Waktu</td>
            <td style={{ verticalAlign: 'top' }}>:</td>
            <td style={{ verticalAlign: 'top' }}>{p.waktu}</td>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top' }}>Tempat</td>
            <td style={{ verticalAlign: 'top' }}>:</td>
            <td style={{ verticalAlign: 'top' }}>{p.tempat}</td>
          </tr>
        </tbody>
      </table>

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: `${Math.max(layout.fontSizes.isi - 0.5, 9)}pt`,
        }}
      >
        <thead>
          <tr>
            <th style={{ ...centerThStyle, width: '5%' }}>No</th>
            <th style={{ ...centerThStyle, width: '23%' }}>Nama</th>
            {showLP && <th style={{ ...centerThStyle, width: '7%' }}>L/P</th>}
            {p.columns.nipJabatan && <th style={{ ...centerThStyle, width: '22%' }}>NIP / Jabatan</th>}
            {p.columns.instansi && <th style={{ ...centerThStyle, width: '19%' }}>Instansi / Unit Kerja</th>}
            {p.columns.noHp && <th style={{ ...centerThStyle, width: '12%' }}>No. HP</th>}
            <th
              style={{
                ...centerThStyle,
                width: p.signatureMode === 'zigzag' ? '24%' : '18%',
              }}
              colSpan={p.signatureMode === 'zigzag' ? 2 : 1}
            >
              Tanda Tangan
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => {
            const no = idx + 1;
            const isOdd = no % 2 === 1;
            return (
              <tr key={row.id} style={{ height: '28pt' }}>
                <td style={{ ...CELL_STYLE, textAlign: 'center', verticalAlign: 'middle' }}>{no}.</td>
                <td style={{ ...CELL_STYLE, verticalAlign: 'middle' }}>{row.nama}</td>
                {showLP && (
                  <td style={{ ...CELL_STYLE, textAlign: 'center', verticalAlign: 'middle' }}>
                    {row.jenisKelamin || ''}
                  </td>
                )}
                {p.columns.nipJabatan && (
                  <td style={{ ...CELL_STYLE, verticalAlign: 'middle' }}>{row.nipJabatan}</td>
                )}
                {p.columns.instansi && (
                  <td style={{ ...CELL_STYLE, verticalAlign: 'middle' }}>{row.instansi}</td>
                )}
                {p.columns.noHp && (
                  <td style={{ ...CELL_STYLE, verticalAlign: 'middle' }}>{row.noHp}</td>
                )}
                {p.signatureMode === 'zigzag' ? (
                  <>
                    <td style={{ ...CELL_STYLE, width: '12%', verticalAlign: 'middle' }}>
                      {isOdd ? `${no}. ................` : ''}
                    </td>
                    <td style={{ ...CELL_STYLE, width: '12%', verticalAlign: 'middle' }}>
                      {!isOdd ? `${no}. ................` : ''}
                    </td>
                  </>
                ) : (
                  <td style={{ ...CELL_STYLE, verticalAlign: 'middle' }}>{no}. ................</td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      <div style={{ marginTop: '14pt' }}>
        <SignatureBlock
          signature={{
            ...doc.signature,
            jabatan: `${p.penanggungJawabLabel} ${doc.signature.jabatan}`,
          }}
          tanggalSurat={doc.tanggalSurat}
          draftDateMode={doc.draftDateMode}
          tanggalPlaceholderText={doc.tanggalPlaceholderText}
          draftSignatureMode={doc.draftSignatureMode}
          ttePlaceholders={doc.ttePlaceholders}
          layout={layout}
          showDateLine={layout.datePosition !== 'sembunyikan'}
        />
      </div>
    </div>
  );
};

/* 3. SURAT UNDANGAN */
export const UndanganTemplate: React.FC<TemplateProps> = ({ doc, opd }) => {
  const p = doc.payload as UndanganPayload;
  const { layout } = doc;
  const thStyle = getTableHeaderStyle(layout);
  const nomorDisplay = resolveDraftNomor(doc);
  const topDateStr = renderDateLine(doc, opd);

  const metaRows: HeaderMetaRow[] = [
    { label: 'Nomor', value: nomorDisplay || '................................' },
    { label: 'Sifat', value: p.sifat },
    { label: 'Lampiran', value: p.lampiran || '-' },
    { label: 'Hal', value: p.hal, bold: true },
  ];

  return (
    <div>
      {renderOrderedSections(
        doc,
        {
          kop_surat: () => <KopSurat opd={opd} layout={layout} />,
          tanggal_atas: () =>
            layout.datePosition === 'kanan_atas' && topDateStr ? (
              <div style={{ textAlign: 'right', marginBottom: '10pt' }}>{topDateStr}</div>
            ) : null,
          meta_sifat_hal: () => (
            <HeaderMetaAndTujuanBlock rows={metaRows} showTujuan={false} layout={layout} />
          ),
          tujuan_yth: () => (
            <HeaderMetaAndTujuanBlock
              rows={[]}
              showTujuan={true}
              tujuanYth={p.tujuanYth}
              tujuanDi={p.tujuanDi}
              tujuanNote={p.gunakanLampiranPenerima ? '(Daftar Terlampir)' : undefined}
              layout={layout}
            />
          ),
          isi_naskah: () => (
            <>
              <div
                style={{
                  textAlign: layout.textAlign,
                  marginBottom: `${layout.paragraphSpacingPt}pt`,
                  textIndent: `${layout.firstLineIndentCm}cm`,
                }}
              >
                {p.paragrafPembuka}
              </div>

              <table
                style={{
                  width: '94%',
                  marginLeft: '6%',
                  borderCollapse: 'collapse',
                  marginBottom: '10pt',
                }}
              >
                <tbody>
                  <tr>
                    <td style={{ width: '24%', verticalAlign: 'top', paddingBottom: '2pt' }}>
                      Hari / Tanggal
                    </td>
                    <td style={{ width: '3%', verticalAlign: 'top' }}>:</td>
                    <td style={{ width: '73%', verticalAlign: 'top', fontWeight: 600 }}>
                      {p.hariTanggal}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ verticalAlign: 'top', paddingBottom: '2pt' }}>Pukul</td>
                    <td style={{ verticalAlign: 'top' }}>:</td>
                    <td style={{ verticalAlign: 'top' }}>{p.waktu}</td>
                  </tr>
                  <tr>
                    <td style={{ verticalAlign: 'top', paddingBottom: '2pt' }}>Tempat</td>
                    <td style={{ verticalAlign: 'top' }}>:</td>
                    <td style={{ verticalAlign: 'top' }}>{p.tempat}</td>
                  </tr>
                  <tr>
                    <td style={{ verticalAlign: 'top', paddingBottom: '2pt' }}>Acara / Agenda</td>
                    <td style={{ verticalAlign: 'top' }}>:</td>
                    <td style={{ verticalAlign: 'top' }}>{p.agenda}</td>
                  </tr>
                  {p.pakaianCatatan && (
                    <tr>
                      <td style={{ verticalAlign: 'top' }}>Pakaian / Catatan</td>
                      <td style={{ verticalAlign: 'top' }}>:</td>
                      <td style={{ verticalAlign: 'top' }}>{p.pakaianCatatan}</td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div
                style={{
                  textAlign: layout.textAlign,
                  marginBottom: `${layout.paragraphSpacingPt}pt`,
                  textIndent: `${layout.firstLineIndentCm}cm`,
                }}
              >
                {p.paragrafPenutup}
              </div>
            </>
          ),
          tanda_tangan: () => (
            <SignatureBlock
              signature={doc.signature}
              tanggalSurat={doc.tanggalSurat}
              draftDateMode={doc.draftDateMode}
              tanggalPlaceholderText={doc.tanggalPlaceholderText}
              draftSignatureMode={doc.draftSignatureMode}
              ttePlaceholders={doc.ttePlaceholders}
              layout={layout}
              showDateLine={layout.datePosition === 'kanan_bawah'}
            />
          ),
          tembusan: () => <TembusanBlock tembusan={p.tembusan} layout={layout} />,
        },
        () => (
          <HeaderMetaAndTujuanBlock
            rows={metaRows}
            tujuanYth={p.tujuanYth}
            tujuanDi={p.tujuanDi}
            tujuanNote={p.gunakanLampiranPenerima ? '(Daftar Terlampir)' : undefined}
            layout={layout}
          />
        )
      )}

      {p.gunakanLampiranPenerima && p.daftarPenerimaLampiran.length > 0 && (
        <div
          className="page-break-before"
          style={{ marginTop: '24pt', paddingTop: '12pt', borderTop: '1pt dashed #cbd5e1' }}
        >
          <div style={{ marginBottom: '10pt' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <tr>
                  <td style={{ width: '50%' }} />
                  <td style={{ width: '50%', verticalAlign: 'top' }}>
                    <div style={{ fontWeight: 700 }}>LAMPIRAN SURAT UNDANGAN</div>
                    <div>Nomor : {nomorDisplay || '................................'}</div>
                    <div>
                      Tanggal : {resolveDraftTanggal(doc, formatTanggalIndonesia(doc.tanggalSurat)) || '................'}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div
            style={{
              textAlign: 'center',
              fontWeight: 700,
              marginBottom: '8pt',
              textDecoration: 'underline',
            }}
          >
            DAFTAR PENERIMA UNDANGAN
          </div>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: `${Math.max(layout.fontSizes.isi - 0.5, 9.5)}pt`,
            }}
          >
            <thead>
              <tr>
                <th style={{ ...thStyle, width: '8%', textAlign: 'center' }}>No</th>
                <th style={{ ...thStyle, width: '48%' }}>Nama / Jabatan yang Diundang</th>
                <th style={{ ...thStyle, width: '44%' }}>Instansi / Unit Kerja</th>
              </tr>
            </thead>
            <tbody>
              {p.daftarPenerimaLampiran.map((item, idx) => (
                <tr key={item.id}>
                  <td style={{ ...CELL_STYLE, textAlign: 'center' }}>{idx + 1}.</td>
                  <td style={CELL_STYLE}>{item.namaJabatan}</td>
                  <td style={CELL_STYLE}>{item.instansi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/* 4. NOTULEN RAPAT */
export const NotulenTemplate: React.FC<TemplateProps> = ({ doc, opd }) => {
  const p = doc.payload as NotulenPayload;
  const { layout } = doc;
  const thStyle = getTableHeaderStyle(layout);
  const nomorDisplay = resolveDraftNomor(doc);

  return (
    <div>
      <KopSurat opd={opd} layout={layout} />

      <div style={{ textAlign: 'center', marginBottom: '12pt' }}>
        <div
          style={{
            fontSize: `${layout.fontSizes.judul}pt`,
            fontWeight: 700,
            textDecoration: 'underline',
          }}
        >
          NOTULEN RAPAT
        </div>
        {nomorDisplay && <div style={{ marginTop: '2pt' }}>Nomor : {nomorDisplay}</div>}
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10pt' }}>
        <tbody>
          <tr>
            <td style={{ width: '24%', verticalAlign: 'top', fontWeight: 600 }}>Sidang / Rapat</td>
            <td style={{ width: '3%', verticalAlign: 'top' }}>:</td>
            <td style={{ width: '73%', verticalAlign: 'top', fontWeight: 600 }}>{p.acara}</td>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top' }}>Hari / Tanggal</td>
            <td style={{ verticalAlign: 'top' }}>:</td>
            <td style={{ verticalAlign: 'top' }}>{p.hariTanggal}</td>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top' }}>Waktu</td>
            <td style={{ verticalAlign: 'top' }}>:</td>
            <td style={{ verticalAlign: 'top' }}>{p.waktu}</td>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top' }}>Tempat</td>
            <td style={{ verticalAlign: 'top' }}>:</td>
            <td style={{ verticalAlign: 'top' }}>{p.tempat}</td>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top' }}>Pimpinan Rapat</td>
            <td style={{ verticalAlign: 'top' }}>:</td>
            <td style={{ verticalAlign: 'top' }}>{p.pimpinanRapat}</td>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top' }}>Notulis</td>
            <td style={{ verticalAlign: 'top' }}>:</td>
            <td style={{ verticalAlign: 'top' }}>{p.notulis}</td>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top' }}>Jumlah Peserta</td>
            <td style={{ verticalAlign: 'top' }}>:</td>
            <td style={{ verticalAlign: 'top' }}>{p.jumlahPeserta}</td>
          </tr>
        </tbody>
      </table>

      <div style={{ marginBottom: `${layout.paragraphSpacingPt}pt` }}>
        <div style={{ fontWeight: 700, marginBottom: '2pt' }}>I. PEMBUKAAN</div>
        <div style={{ textAlign: layout.textAlign, whiteSpace: 'pre-line' }}>{p.pembukaan}</div>
      </div>

      <div style={{ marginBottom: `${layout.paragraphSpacingPt}pt` }}>
        <div style={{ fontWeight: 700, marginBottom: '2pt' }}>II. POIN PEMBAHASAN / JALANNYA RAPAT</div>
        <div style={{ textAlign: layout.textAlign, whiteSpace: 'pre-line' }}>{p.pembahasan}</div>
      </div>

      <div style={{ marginBottom: `${layout.paragraphSpacingPt}pt` }}>
        <div style={{ fontWeight: 700, marginBottom: '2pt' }}>III. KEPUTUSAN DAN KESIMPULAN</div>
        <div style={{ textAlign: layout.textAlign, whiteSpace: 'pre-line' }}>
          {p.keputusanKesimpulan}
        </div>
      </div>

      <div style={{ marginBottom: '12pt' }}>
        <div style={{ fontWeight: 700, marginBottom: '4pt' }}>IV. RENCANA TINDAK LANJUT</div>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: `${Math.max(layout.fontSizes.isi - 0.5, 9)}pt`,
          }}
        >
          <thead>
            <tr>
              <th style={{ ...thStyle, width: '6%', textAlign: 'center' }}>No</th>
              <th style={{ ...thStyle, width: '25%' }}>Pokok Masalah</th>
              <th style={{ ...thStyle, width: '31%' }}>Tindak Lanjut</th>
              <th style={{ ...thStyle, width: '16%' }}>PIC / Penanggung Jawab</th>
              <th style={{ ...thStyle, width: '12%' }}>Batas Waktu</th>
              <th style={{ ...thStyle, width: '10%', textAlign: 'center' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {p.tindakLanjut.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ ...CELL_STYLE, textAlign: 'center' }}>
                  Tidak ada daftar tindak lanjut.
                </td>
              </tr>
            ) : (
              p.tindakLanjut.map((item, idx) => (
                <tr key={item.id}>
                  <td style={{ ...CELL_STYLE, textAlign: 'center' }}>{idx + 1}.</td>
                  <td style={CELL_STYLE}>{item.pokokMasalah}</td>
                  <td style={CELL_STYLE}>{item.tindakLanjut}</td>
                  <td style={CELL_STYLE}>{item.pic}</td>
                  <td style={CELL_STYLE}>{formatTanggalIndonesia(item.batasWaktu)}</td>
                  <td style={{ ...CELL_STYLE, textAlign: 'center' }}>{item.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {doc.draftSignatureMode !== 'sembunyikan' && (
        <SignatureBlock
          signature={{
            ...doc.signature,
            gelarDepan: '',
            gelarBelakang: '',
            nama: p.pimpinanTtd.nama,
            nip: p.pimpinanTtd.nip,
            jabatan: `Pimpinan Rapat / ${p.pimpinanTtd.jabatan}`,
            pangkatGolongan: '',
            variant: 'langsung',
          }}
          tanggalSurat={doc.tanggalSurat}
          draftDateMode={doc.draftDateMode}
          tanggalPlaceholderText={doc.tanggalPlaceholderText}
          draftSignatureMode={doc.draftSignatureMode}
          ttePlaceholders={doc.ttePlaceholders}
          layout={{ ...layout, signatureLayout: 'dua_kolom' }}
          showDateLine={layout.datePosition !== 'sembunyikan'}
          secondaryColumn={{
            topLabel: 'Disusun oleh,',
            jabatan: p.notulisTtd.jabatan || 'Notulis',
            nama: p.notulisTtd.nama,
            nip: p.notulisTtd.nip,
          }}
        />
      )}
    </div>
  );
};

/* 5. SURAT LAPORAN */
export const LaporanTemplate: React.FC<TemplateProps> = ({ doc, opd }) => {
  const p = doc.payload as LaporanPayload;
  const { layout } = doc;
  const nomorDisplay = resolveDraftNomor(doc);
  const topDateStr = renderDateLine(doc, opd);

  const renderSection = (roman: string, heading: string, content: string) => (
    <div style={{ marginBottom: `${layout.paragraphSpacingPt + 2}pt` }}>
      <div style={{ fontWeight: 700, marginBottom: '2pt' }}>
        {roman}. {heading}
      </div>
      <div style={{ textAlign: layout.textAlign, whiteSpace: 'pre-line', paddingLeft: '14pt' }}>
        {content || '-'}
      </div>
    </div>
  );

  const coverMetaRows: HeaderMetaRow[] = [
    { label: 'Nomor', value: nomorDisplay || '................................' },
    { label: 'Lampiran', value: '1 (satu) berkas laporan' },
    { label: 'Hal', value: p.perihalPengantar, bold: true },
  ];

  return (
    <div>
      {p.formatMode === 'pengantar_dan_laporan' && (
        <div style={{ marginBottom: '18pt' }}>
          {renderOrderedSections(
            doc,
            {
              kop_surat: () => <KopSurat opd={opd} layout={layout} />,
              tanggal_atas: () =>
                layout.datePosition === 'kanan_atas' && topDateStr ? (
                  <div style={{ textAlign: 'right', marginBottom: '10pt' }}>{topDateStr}</div>
                ) : null,
              meta_sifat_hal: () => (
                <HeaderMetaAndTujuanBlock rows={coverMetaRows} showTujuan={false} layout={layout} />
              ),
              tujuan_yth: () => (
                <HeaderMetaAndTujuanBlock
                  rows={[]}
                  showTujuan={true}
                  tujuanYth={p.tujuanSurat}
                  tujuanDi={doc.signature.kotaTandaTangan || 'Tempat'}
                  layout={layout}
                />
              ),
              isi_naskah: () => (
                <div
                  style={{
                    textAlign: layout.textAlign,
                    textIndent: `${layout.firstLineIndentCm}cm`,
                    marginBottom: '14pt',
                  }}
                >
                  {p.paragrafPengantar}
                </div>
              ),
              tanda_tangan: () => (
                <SignatureBlock
                  signature={doc.signature}
                  tanggalSurat={doc.tanggalSurat}
                  draftDateMode={doc.draftDateMode}
                  tanggalPlaceholderText={doc.tanggalPlaceholderText}
                  draftSignatureMode={doc.draftSignatureMode}
                  ttePlaceholders={doc.ttePlaceholders}
                  layout={layout}
                  showDateLine={layout.datePosition === 'kanan_bawah'}
                />
              ),
            },
            () => (
              <HeaderMetaAndTujuanBlock
                rows={coverMetaRows}
                tujuanYth={p.tujuanSurat}
                tujuanDi={doc.signature.kotaTandaTangan || 'Tempat'}
                layout={layout}
              />
            )
          )}
        </div>
      )}

      <div className={p.formatMode === 'pengantar_dan_laporan' ? 'page-break-before' : ''}>
        {p.formatMode === 'naratif' && <KopSurat opd={opd} layout={layout} />}
        <div style={{ textAlign: 'center', marginBottom: '14pt' }}>
          <div
            style={{
              fontSize: `${layout.fontSizes.judul}pt`,
              fontWeight: 700,
              textDecoration: 'underline',
            }}
          >
            {p.judulLaporan}
          </div>
          {p.formatMode === 'naratif' && nomorDisplay && (
            <div style={{ marginTop: '2pt' }}>Nomor : {nomorDisplay}</div>
          )}
        </div>

        {renderSection('I', 'DASAR PELAKSANAAN', p.dasarPelaksanaan)}
        {renderSection('II', 'MAKSUD DAN TUJUAN', p.maksudTujuan)}
        {renderSection('III', 'WAKTU DAN TEMPAT PELAKSANAAN', p.waktuTempat)}
        {renderSection('IV', 'PELAKSANA / PESERTA KEGIATAN', p.pelaksanaPeserta)}
        {renderSection('V', 'HASIL KEGIATAN', p.hasilKegiatan)}
        {renderSection('VI', 'KENDALA DAN SOLUSI', p.kendalaSolusi)}
        {renderSection('VII', 'KESIMPULAN DAN SARAN', p.kesimpulanSaran)}
        {renderSection('VIII', 'PENUTUP', p.penutup)}

        <SignatureBlock
          signature={doc.signature}
          tanggalSurat={doc.tanggalSurat}
          draftDateMode={doc.draftDateMode}
          tanggalPlaceholderText={doc.tanggalPlaceholderText}
          draftSignatureMode={doc.draftSignatureMode}
          ttePlaceholders={doc.ttePlaceholders}
          layout={layout}
          showDateLine={layout.datePosition !== 'sembunyikan'}
        />
      </div>

      {p.dokumentasiFoto.length > 0 && (
        <div className="page-break-before" style={{ marginTop: '20pt' }}>
          <div
            style={{
              textAlign: 'center',
              fontWeight: 700,
              fontSize: `${layout.fontSizes.judul}pt`,
              marginBottom: '12pt',
              textDecoration: 'underline',
            }}
          >
            LAMPIRAN DOKUMENTASI KEGIATAN
          </div>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '8pt' }}>
            <tbody>
              {Array.from({ length: Math.ceil(p.dokumentasiFoto.length / 2) }).map((_, rowIdx) => {
                const f1 = p.dokumentasiFoto[rowIdx * 2];
                const f2 = p.dokumentasiFoto[rowIdx * 2 + 1];
                return (
                  <tr key={rowIdx}>
                    <td
                      style={{
                        width: '50%',
                        border: '0.75pt solid #cbd5e1',
                        padding: '6pt',
                        verticalAlign: 'top',
                      }}
                    >
                      {f1 && (
                        <div>
                          <img
                            src={f1.dataUrl}
                            alt={f1.caption || 'Foto Dokumentasi'}
                            referrerPolicy="no-referrer"
                            style={{
                              width: '100%',
                              height: '4.8cm',
                              objectFit: 'cover',
                              display: 'block',
                            }}
                          />
                          <div style={{ marginTop: '4pt', fontSize: '9pt', textAlign: 'center' }}>
                            {f1.caption || `Dokumentasi ${rowIdx * 2 + 1}`}
                          </div>
                        </div>
                      )}
                    </td>
                    <td
                      style={{
                        width: '50%',
                        border: f2 ? '0.75pt solid #cbd5e1' : 'none',
                        padding: '6pt',
                        verticalAlign: 'top',
                      }}
                    >
                      {f2 && (
                        <div>
                          <img
                            src={f2.dataUrl}
                            alt={f2.caption || 'Foto Dokumentasi'}
                            referrerPolicy="no-referrer"
                            style={{
                              width: '100%',
                              height: '4.8cm',
                              objectFit: 'cover',
                              display: 'block',
                            }}
                          />
                          <div style={{ marginTop: '4pt', fontSize: '9pt', textAlign: 'center' }}>
                            {f2.caption || `Dokumentasi ${rowIdx * 2 + 2}`}
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/* 6. MONITORING & EVALUASI (MONEV) */
export const MonevTemplate: React.FC<TemplateProps> = ({ doc, opd }) => {
  const p = doc.payload as MonevPayload;
  const { layout } = doc;
  const thStyle = getTableHeaderStyle(layout);
  const nomorDisplay = resolveDraftNomor(doc);

  const allItems = p.instrumenKategori.flatMap((c) => c.items);
  let applicableCount = 0;
  let scoreTotal = 0;
  let maxScoreTotal = 0;
  let sesuaiCount = 0;
  let sebagianCount = 0;
  let belumCount = 0;

  for (const item of allItems) {
    if (p.modePenilaian === 'status') {
      if (item.status === 'Tidak Berlaku') continue;
      applicableCount += 1;
      maxScoreTotal += 2;
      if (item.status === 'Sesuai') {
        sesuaiCount += 1;
        scoreTotal += 2;
      } else if (item.status === 'Sebagian') {
        sebagianCount += 1;
        scoreTotal += 1;
      } else {
        belumCount += 1;
      }
    } else {
      applicableCount += 1;
      maxScoreTotal += 4;
      scoreTotal += Math.min(4, Math.max(1, Number(item.skor) || 1));
    }
  }

  const percentage = maxScoreTotal > 0 ? Math.round((scoreTotal / maxScoreTotal) * 100) : 0;

  return (
    <div>
      <KopSurat opd={opd} layout={layout} />

      <div style={{ textAlign: 'center', marginBottom: '10pt' }}>
        <div
          style={{
            fontSize: `${layout.fontSizes.judul}pt`,
            fontWeight: 700,
            textDecoration: 'underline',
          }}
        >
          INSTRUMEN &amp; BERITA ACARA MONITORING DAN EVALUASI
        </div>
        {nomorDisplay && <div style={{ marginTop: '2pt' }}>Nomor : {nomorDisplay}</div>}
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10pt' }}>
        <tbody>
          <tr>
            <td style={{ width: '22%', fontWeight: 600 }}>Objek / Program Sasaran</td>
            <td style={{ width: '2%' }}>:</td>
            <td style={{ width: '76%', fontWeight: 600 }}>{p.objekSasaran}</td>
          </tr>
          <tr>
            <td>Unit Kerja Sasaran</td>
            <td>:</td>
            <td>{p.unitSasaran}</td>
          </tr>
          <tr>
            <td>Alamat / Lokasi Kunjungan</td>
            <td>:</td>
            <td>{p.alamatLokasi}</td>
          </tr>
          <tr>
            <td>Hari / Tanggal Kunjungan</td>
            <td>:</td>
            <td>{formatHariTanggalIndonesia(p.tanggalKunjungan)}</td>
          </tr>
          <tr>
            <td style={{ verticalAlign: 'top' }}>Tim Evaluator</td>
            <td style={{ verticalAlign: 'top' }}>:</td>
            <td>
              {p.timEvaluator.filter(Boolean).map((ev, idx) => (
                <div key={idx}>
                  {idx + 1}. {ev}
                </div>
              ))}
            </td>
          </tr>
        </tbody>
      </table>

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          marginBottom: '10pt',
          fontSize: `${Math.max(layout.fontSizes.isi - 0.5, 9)}pt`,
        }}
      >
        <tbody>
          <tr>
            <td style={{ ...CELL_STYLE, backgroundColor: '#f8fafc', fontWeight: 700, width: '28%' }}>
              Tingkat Ketercapaian Indikator
            </td>
            <td style={{ ...CELL_STYLE, fontWeight: 700, width: '18%' }}>{percentage}%</td>
            <td style={{ ...CELL_STYLE, width: '54%' }}>
              {p.modePenilaian === 'status'
                ? `Dinilai: ${applicableCount} indikator (Sesuai: ${sesuaiCount}, Sebagian: ${sebagianCount}, Belum Sesuai: ${belumCount})`
                : `Total Skor: ${scoreTotal} dari maksimal ${maxScoreTotal} (${applicableCount} indikator)`}
            </td>
          </tr>
        </tbody>
      </table>

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: `${Math.max(layout.fontSizes.isi - 0.5, 9)}pt`,
          marginBottom: '10pt',
        }}
      >
        <thead>
          <tr>
            <th style={{ ...thStyle, width: '6%', textAlign: 'center' }}>No</th>
            <th style={{ ...thStyle, width: '44%' }}>Indikator / Pertanyaan Penilaian</th>
            <th style={{ ...thStyle, width: '16%', textAlign: 'center' }}>
              {p.modePenilaian === 'status' ? 'Status Kepatuhan' : 'Skor (1-4)'}
            </th>
            <th style={{ ...thStyle, width: '34%' }}>Catatan Temuan Lapangan</th>
          </tr>
        </thead>
        <tbody>
          {p.instrumenKategori.map((cat) => (
            <React.Fragment key={cat.id}>
              <tr>
                <td colSpan={4} style={{ ...CELL_STYLE, fontWeight: 700, backgroundColor: '#f1f5f9' }}>
                  {cat.namaKategori}
                </td>
              </tr>
              {cat.items.map((item, idx) => (
                <tr key={item.id}>
                  <td style={{ ...CELL_STYLE, textAlign: 'center' }}>{idx + 1}.</td>
                  <td style={CELL_STYLE}>{item.indikator}</td>
                  <td style={{ ...CELL_STYLE, textAlign: 'center', fontWeight: 600 }}>
                    {p.modePenilaian === 'status' ? item.status : `${item.skor} / 4`}
                  </td>
                  <td style={CELL_STYLE}>{item.catatan || '-'}</td>
                </tr>
              ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>

      <div style={{ marginBottom: '8pt' }}>
        <div style={{ fontWeight: 700 }}>Ringkasan Temuan Utama:</div>
        <div style={{ textAlign: layout.textAlign, whiteSpace: 'pre-line' }}>{p.temuanUtama}</div>
      </div>

      <div style={{ marginBottom: '12pt' }}>
        <div style={{ fontWeight: 700 }}>Rekomendasi Tindak Lanjut:</div>
        <div style={{ textAlign: layout.textAlign, whiteSpace: 'pre-line' }}>
          {p.rekomendasiTindakLanjut}
        </div>
      </div>

      {doc.draftSignatureMode !== 'sembunyikan' && (
        <SignatureBlock
          signature={{
            ...doc.signature,
            gelarDepan: '',
            gelarBelakang: '',
            nama: p.ketuaTimMonev.nama,
            nip: p.ketuaTimMonev.nip,
            jabatan: p.ketuaTimMonev.jabatan || 'Ketua Tim Evaluator',
            pangkatGolongan: '',
            variant: 'langsung',
          }}
          tanggalSurat={doc.tanggalSurat}
          draftDateMode={doc.draftDateMode}
          tanggalPlaceholderText={doc.tanggalPlaceholderText}
          draftSignatureMode={doc.draftSignatureMode}
          ttePlaceholders={doc.ttePlaceholders}
          layout={{ ...layout, signatureLayout: 'dua_kolom' }}
          showDateLine={layout.datePosition !== 'sembunyikan'}
          secondaryColumn={{
            topLabel: 'Mengetahui / Pihak yang Dimonev,',
            jabatan: p.pihakDimonev.jabatan,
            nama: p.pihakDimonev.nama,
            nip: p.pihakDimonev.nip,
          }}
        />
      )}

      {p.fotoBukti.length > 0 && (
        <div className="page-break-before" style={{ marginTop: '18pt' }}>
          <div
            style={{
              textAlign: 'center',
              fontWeight: 700,
              textDecoration: 'underline',
              marginBottom: '10pt',
            }}
          >
            LAMPIRAN BUKTI FOTO MONITORING DAN EVALUASI
          </div>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '8pt' }}>
            <tbody>
              {Array.from({ length: Math.ceil(p.fotoBukti.length / 2) }).map((_, rowIdx) => {
                const f1 = p.fotoBukti[rowIdx * 2];
                const f2 = p.fotoBukti[rowIdx * 2 + 1];
                return (
                  <tr key={rowIdx}>
                    <td style={{ width: '50%', border: '0.75pt solid #cbd5e1', padding: '6pt' }}>
                      {f1 && (
                        <div>
                          <img
                            src={f1.dataUrl}
                            alt={f1.caption || 'Foto Bukti Monev'}
                            referrerPolicy="no-referrer"
                            style={{
                              width: '100%',
                              height: '4.5cm',
                              objectFit: 'cover',
                              display: 'block',
                            }}
                          />
                          <div style={{ marginTop: '4pt', fontSize: '9pt', textAlign: 'center' }}>
                            {f1.caption || `Bukti ${rowIdx * 2 + 1}`}
                          </div>
                        </div>
                      )}
                    </td>
                    <td
                      style={{
                        width: '50%',
                        border: f2 ? '0.75pt solid #cbd5e1' : 'none',
                        padding: '6pt',
                      }}
                    >
                      {f2 && (
                        <div>
                          <img
                            src={f2.dataUrl}
                            alt={f2.caption || 'Foto Bukti Monev'}
                            referrerPolicy="no-referrer"
                            style={{
                              width: '100%',
                              height: '4.5cm',
                              objectFit: 'cover',
                              display: 'block',
                            }}
                          />
                          <div style={{ marginTop: '4pt', fontSize: '9pt', textAlign: 'center' }}>
                            {f2.caption || `Bukti ${rowIdx * 2 + 2}`}
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/* 7. SURAT LAIN / KUSTOM */
export const KustomTemplate: React.FC<TemplateProps> = ({ doc, opd }) => {
  const p = doc.payload as KustomPayload;
  const { layout } = doc;
  const thStyle = getTableHeaderStyle(layout);
  const nomorDisplay = resolveDraftNomor(doc);
  const topDateStr = renderDateLine(doc, opd);

  const metaRows: HeaderMetaRow[] = [
    ...(p.blocks.showSifat ? [{ label: 'Sifat', value: p.sifat }] : []),
    ...(p.blocks.showLampiran ? [{ label: 'Lampiran', value: p.lampiran || '-' }] : []),
    ...(p.blocks.showHal ? [{ label: 'Hal', value: p.hal, bold: true }] : []),
  ];

  return (
    <div>
      {renderOrderedSections(
        doc,
        {
          kop_surat: () => <KopSurat opd={opd} layout={layout} />,
          tanggal_atas: () =>
            layout.datePosition === 'kanan_atas' && topDateStr ? (
              <div style={{ textAlign: 'right', marginBottom: '6pt' }}>{topDateStr}</div>
            ) : null,
          judul_nomor: () => (
            <div style={{ textAlign: 'center', marginBottom: '10pt' }}>
              <div
                style={{
                  fontSize: `${layout.fontSizes.judul}pt`,
                  fontWeight: 700,
                  textDecoration: 'underline',
                }}
              >
                {p.judulDokumen || p.presetJenis.toUpperCase()}
              </div>
              {p.blocks.showNomor && (
                <div style={{ marginTop: '2pt' }}>
                  Nomor : {nomorDisplay || '................................'}
                </div>
              )}
            </div>
          ),
          meta_sifat_hal: () =>
            metaRows.length > 0 ? (
              <HeaderMetaAndTujuanBlock rows={metaRows} showTujuan={false} layout={layout} />
            ) : null,
          tujuan_yth: () =>
            p.blocks.showKepada ? (
              <HeaderMetaAndTujuanBlock
                rows={[]}
                showTujuan={true}
                tujuanYth={p.kepadaYth}
                tujuanDi={p.kepadaDi}
                layout={layout}
              />
            ) : null,
          dasar_hukum: () =>
            p.blocks.showDasar && p.dasar ? (
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8pt' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '14%', verticalAlign: 'top', fontWeight: 600 }}>Dasar</td>
                    <td style={{ width: '3%', verticalAlign: 'top' }}>:</td>
                    <td
                      style={{
                        width: '83%',
                        verticalAlign: 'top',
                        whiteSpace: 'pre-line',
                        textAlign: layout.textAlign,
                      }}
                    >
                      {p.dasar}
                    </td>
                  </tr>
                </tbody>
              </table>
            ) : null,
          isi_naskah: () => (
            <>
              <div
                className="rich-doc-content"
                style={{ textAlign: layout.textAlign, marginBottom: '12pt' }}
                dangerouslySetInnerHTML={{ __html: p.isiParagraf || '<p></p>' }}
              />

              {p.blocks.showLampiranTabel && (
                <div style={{ marginBottom: '14pt' }}>
                  {p.lampiranTabelJudul && (
                    <div style={{ fontWeight: 700, marginBottom: '4pt' }}>{p.lampiranTabelJudul}</div>
                  )}
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontSize: `${Math.max(layout.fontSizes.isi - 0.5, 9)}pt`,
                    }}
                  >
                    <thead>
                      <tr>
                        {p.lampiranTabelHeaders.map((h, i) => (
                          <th key={i} style={thStyle}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {p.lampiranTabelRows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {p.lampiranTabelHeaders.map((_, cIdx) => (
                            <td key={cIdx} style={CELL_STYLE}>
                              {row[cIdx] || ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ),
          tanda_tangan: () => (
            <SignatureBlock
              signature={doc.signature}
              tanggalSurat={doc.tanggalSurat}
              draftDateMode={doc.draftDateMode}
              tanggalPlaceholderText={doc.tanggalPlaceholderText}
              draftSignatureMode={doc.draftSignatureMode}
              ttePlaceholders={doc.ttePlaceholders}
              layout={layout}
              showDateLine={layout.datePosition === 'kanan_bawah'}
            />
          ),
          tembusan: () =>
            p.blocks.showTembusan ? (
              <TembusanBlock tembusan={p.tembusan} layout={layout} />
            ) : null,
        },
        () =>
          metaRows.length > 0 || p.blocks.showKepada ? (
            <HeaderMetaAndTujuanBlock
              rows={metaRows}
              showTujuan={p.blocks.showKepada}
              tujuanYth={p.kepadaYth}
              tujuanDi={p.kepadaDi}
              layout={layout}
            />
          ) : null
      )}
    </div>
  );
};

/* 8. SURAT PERMOHONAN */
export const SuratPermohonanTemplate: React.FC<TemplateProps> = ({ doc, opd }) => {
  const p = doc.payload as SuratPermohonanPayload;
  const { layout } = doc;
  const nomorDisplay = resolveDraftNomor(doc);
  const topDateStr = renderDateLine(doc, opd);

  const metaRows: HeaderMetaRow[] = [
    ...(p.formatMode === 'dinas_lengkap'
      ? [{ label: 'Nomor', value: nomorDisplay || '................................' }]
      : []),
    ...(p.sifat ? [{ label: 'Sifat', value: p.sifat }] : []),
    ...(p.lampiran ? [{ label: 'Lampiran', value: p.lampiran }] : []),
    ...(p.hal ? [{ label: 'Hal', value: p.hal, bold: true }] : []),
  ];

  const hasDasar = Boolean(p.nomorDasarSurat || p.tanggalDasarSurat || p.uraianDasar);
  const filteredRincian = p.rincianPermohonanList.filter((item) => item.trim().length > 0);
  const filteredLembaga = p.dataLembaga.filter((r) => r.label.trim() || r.nilai.trim());

  return (
    <div>
      {renderOrderedSections(
        doc,
        {
          kop_surat: () => <KopSurat opd={opd} layout={layout} />,
          tanggal_atas: () =>
            layout.datePosition === 'kanan_atas' && topDateStr ? (
              <div style={{ textAlign: 'right', marginBottom: '10pt' }}>{topDateStr}</div>
            ) : null,
          judul_nomor: () =>
            p.formatMode === 'judul_tengah' ? (
              <div style={{ textAlign: 'center', marginBottom: '12pt' }}>
                <div
                  style={{
                    fontSize: `${layout.fontSizes.judul}pt`,
                    fontWeight: 700,
                    textDecoration: 'underline',
                  }}
                >
                  {p.judulCustom || 'SURAT PERMOHONAN'}
                </div>
                <div style={{ marginTop: '2pt' }}>
                  Nomor : {nomorDisplay || '................................'}
                </div>
              </div>
            ) : null,
          meta_sifat_hal: () =>
            metaRows.length > 0 ? (
              <HeaderMetaAndTujuanBlock rows={metaRows} showTujuan={false} layout={layout} />
            ) : null,
          tujuan_yth: () => (
            <HeaderMetaAndTujuanBlock
              rows={[]}
              showTujuan={true}
              tujuanYth={p.tujuanYth}
              tujuanDi={p.tujuanDi}
              layout={layout}
            />
          ),
          dasar_hukum: () =>
            hasDasar ? (
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  marginBottom: `${layout.paragraphSpacingPt}pt`,
                }}
              >
                <tbody>
                  <tr>
                    <td style={{ width: '24%', verticalAlign: 'top', fontWeight: 600 }}>
                      {p.labelDasar || 'Dasar'}
                    </td>
                    <td style={{ width: '3%', verticalAlign: 'top' }}>:</td>
                    <td style={{ width: '73%', verticalAlign: 'top', textAlign: layout.textAlign }}>
                      {(p.nomorDasarSurat || p.tanggalDasarSurat) && (
                        <div>
                          Surat Nomor{' '}
                          <strong>{p.nomorDasarSurat || '................................'}</strong>
                          {p.tanggalDasarSurat
                            ? ` tanggal ${formatTanggalIndonesia(p.tanggalDasarSurat)}`
                            : ''}
                        </div>
                      )}
                      {p.uraianDasar && <div style={{ marginTop: '2pt' }}>{p.uraianDasar}</div>}
                    </td>
                  </tr>
                </tbody>
              </table>
            ) : null,
          isi_naskah: () => (
            <div>
              <div
                style={{
                  textAlign: layout.textAlign,
                  marginBottom: `${layout.paragraphSpacingPt}pt`,
                  textIndent: `${layout.firstLineIndentCm}cm`,
                }}
              >
                {p.kalimatPembukaBaku}
              </div>

              {filteredLembaga.length > 0 && (
                <div style={{ marginBottom: `${layout.paragraphSpacingPt}pt` }}>
                  {p.labelDataLembaga && (
                    <div style={{ fontWeight: 600, marginBottom: '3pt' }}>
                      {p.labelDataLembaga}:
                    </div>
                  )}
                  <table
                    style={{
                      width: '94%',
                      marginLeft: '6%',
                      borderCollapse: 'collapse',
                    }}
                  >
                    <tbody>
                      {filteredLembaga.map((row) => (
                        <tr key={row.id}>
                          <td style={{ width: '32%', verticalAlign: 'top', paddingBottom: '2pt' }}>
                            {row.label}
                          </td>
                          <td style={{ width: '3%', verticalAlign: 'top' }}>:</td>
                          <td style={{ width: '65%', verticalAlign: 'top', fontWeight: 500 }}>
                            {row.nilai || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {filteredRincian.length > 0 && (
                <div style={{ marginBottom: `${layout.paragraphSpacingPt}pt` }}>
                  {p.labelRincianPermohonan && (
                    <div style={{ fontWeight: 600, marginBottom: '3pt' }}>
                      {p.labelRincianPermohonan}:
                    </div>
                  )}
                  {filteredRincian.length === 1 ? (
                    <div style={{ textAlign: layout.textAlign, paddingLeft: '14pt' }}>
                      {filteredRincian[0]}
                    </div>
                  ) : (
                    <ol style={{ margin: 0, paddingLeft: '22pt' }}>
                      {filteredRincian.map((item, idx) => (
                        <li key={idx} style={{ marginBottom: '2pt', textAlign: layout.textAlign }}>
                          {item}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              )}

              {p.paragrafTambahan && (
                <div
                  style={{
                    textAlign: layout.textAlign,
                    marginBottom: `${layout.paragraphSpacingPt}pt`,
                    textIndent: `${layout.firstLineIndentCm}cm`,
                  }}
                >
                  {p.paragrafTambahan}
                </div>
              )}

              {p.kalimatPenutupBaku && (
                <div
                  style={{
                    textAlign: layout.textAlign,
                    marginBottom: `${layout.paragraphSpacingPt}pt`,
                    textIndent: `${layout.firstLineIndentCm}cm`,
                  }}
                >
                  {p.kalimatPenutupBaku}
                </div>
              )}
            </div>
          ),
          tanda_tangan: () => (
            <SignatureBlock
              signature={doc.signature}
              tanggalSurat={doc.tanggalSurat}
              draftDateMode={doc.draftDateMode}
              tanggalPlaceholderText={doc.tanggalPlaceholderText}
              draftSignatureMode={doc.draftSignatureMode}
              ttePlaceholders={doc.ttePlaceholders}
              layout={layout}
              showDateLine={layout.datePosition === 'kanan_bawah'}
            />
          ),
          tembusan: () => <TembusanBlock tembusan={p.tembusan} layout={layout} />,
        },
        () => (
          <HeaderMetaAndTujuanBlock
            rows={metaRows}
            showTujuan={true}
            tujuanYth={p.tujuanYth}
            tujuanDi={p.tujuanDi}
            layout={layout}
          />
        )
      )}
    </div>
  );
};

/* 9. SURAT REKOMENDASI */
export const SuratRekomendasiTemplate: React.FC<TemplateProps> = ({ doc, opd }) => {
  const p = doc.payload as SuratRekomendasiPayload;
  const { layout } = doc;
  const nomorDisplay = resolveDraftNomor(doc);
  const topDateStr = renderDateLine(doc, opd);

  const dasarItems: string[] = [
    ...(p.nomorDasarSurat || p.tanggalDasarSurat
      ? [
          `Surat Permohonan Nomor ${p.nomorDasarSurat || '................................'}${
            p.tanggalDasarSurat ? ` tanggal ${formatTanggalIndonesia(p.tanggalDasarSurat)}` : ''
          };`,
        ]
      : []),
    ...p.dasarList.filter((d) => d.trim().length > 0),
  ];

  const filteredLembaga = p.dataLembaga.filter((r) => r.label.trim() || r.nilai.trim());
  const filteredRincian = p.rincianRekomendasiList.filter((r) => r.trim().length > 0);

  return (
    <div>
      {renderOrderedSections(doc, {
        kop_surat: () => <KopSurat opd={opd} layout={layout} />,
        tanggal_atas: () =>
          layout.datePosition === 'kanan_atas' && topDateStr ? (
            <div style={{ textAlign: 'right', marginBottom: '8pt' }}>{topDateStr}</div>
          ) : null,
        judul_nomor: () => (
          <div style={{ textAlign: 'center', marginBottom: '12pt' }}>
            <div
              style={{
                fontSize: `${layout.fontSizes.judul}pt`,
                fontWeight: 700,
                textDecoration: 'underline',
                letterSpacing: '0.5pt',
              }}
            >
              {p.judulCustom || 'SURAT REKOMENDASI'}
            </div>
            <div style={{ marginTop: '2pt' }}>
              Nomor : {nomorDisplay || '................................'}
            </div>
          </div>
        ),
        tujuan_yth: () =>
          p.tampilkanTujuanBlock ? (
            <HeaderMetaAndTujuanBlock
              rows={[]}
              showTujuan={true}
              tujuanYth={p.tujuanYth}
              tujuanDi={p.tujuanDi}
              layout={layout}
            />
          ) : null,
        dasar_hukum: () =>
          dasarItems.length > 0 ? (
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                marginBottom: `${layout.paragraphSpacingPt + 2}pt`,
              }}
            >
              <tbody>
                <tr>
                  <td style={{ width: '24%', verticalAlign: 'top', fontWeight: 600 }}>
                    {p.labelDasar || 'Dasar'}
                  </td>
                  <td style={{ width: '3%', verticalAlign: 'top' }}>:</td>
                  <td style={{ width: '73%', verticalAlign: 'top' }}>
                    {dasarItems.length === 1 ? (
                      <div style={{ textAlign: layout.textAlign }}>{dasarItems[0]}</div>
                    ) : (
                      <ol style={{ margin: 0, paddingLeft: '14pt' }}>
                        {dasarItems.map((item, i) => (
                          <li key={i} style={{ marginBottom: '2pt', textAlign: layout.textAlign }}>
                            {item}
                          </li>
                        ))}
                      </ol>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          ) : null,
        isi_naskah: () => (
          <div>
            <div
              style={{
                textAlign: layout.textAlign,
                marginBottom: `${layout.paragraphSpacingPt}pt`,
                textIndent: `${layout.firstLineIndentCm}cm`,
              }}
            >
              {p.kalimatPembukaBaku}
            </div>

            {filteredLembaga.length > 0 && (
              <div style={{ marginBottom: `${layout.paragraphSpacingPt + 2}pt` }}>
                {p.labelDataLembaga && (
                  <div style={{ fontWeight: 600, marginBottom: '3pt', marginLeft: '6%' }}>
                    {p.labelDataLembaga}
                  </div>
                )}
                <table
                  style={{
                    width: '94%',
                    marginLeft: '6%',
                    borderCollapse: 'collapse',
                  }}
                >
                  <tbody>
                    {filteredLembaga.map((row) => (
                      <tr key={row.id}>
                        <td style={{ width: '34%', verticalAlign: 'top', paddingBottom: '2pt' }}>
                          {row.label}
                        </td>
                        <td style={{ width: '3%', verticalAlign: 'top' }}>:</td>
                        <td style={{ width: '63%', verticalAlign: 'top', fontWeight: 600 }}>
                          {row.nilai || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {filteredRincian.length > 0 && (
              <div style={{ marginBottom: `${layout.paragraphSpacingPt}pt` }}>
                {p.labelRincianRekomendasi && (
                  <div style={{ textAlign: layout.textAlign, marginBottom: '3pt' }}>
                    {p.labelRincianRekomendasi}:
                  </div>
                )}
                <ol style={{ margin: 0, paddingLeft: '22pt' }}>
                  {filteredRincian.map((item, idx) => (
                    <li key={idx} style={{ marginBottom: '3pt', textAlign: layout.textAlign }}>
                      {item}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {p.masaBerlakuKetentuan && (
              <div
                style={{
                  textAlign: layout.textAlign,
                  marginBottom: `${layout.paragraphSpacingPt}pt`,
                  textIndent: `${layout.firstLineIndentCm}cm`,
                }}
              >
                {p.masaBerlakuKetentuan}
              </div>
            )}

            {p.kalimatPenutupBaku && (
              <div
                style={{
                  textAlign: layout.textAlign,
                  marginBottom: `${layout.paragraphSpacingPt}pt`,
                  textIndent: `${layout.firstLineIndentCm}cm`,
                }}
              >
                {p.kalimatPenutupBaku}
              </div>
            )}
          </div>
        ),
        tanda_tangan: () => (
          <SignatureBlock
            signature={doc.signature}
            tanggalSurat={doc.tanggalSurat}
            draftDateMode={doc.draftDateMode}
            tanggalPlaceholderText={doc.tanggalPlaceholderText}
            draftSignatureMode={doc.draftSignatureMode}
            ttePlaceholders={doc.ttePlaceholders}
            layout={layout}
            showDateLine={layout.datePosition !== 'sembunyikan'}
          />
        ),
        tembusan: () => <TembusanBlock tembusan={p.tembusan} layout={layout} />,
      })}
    </div>
  );
};
