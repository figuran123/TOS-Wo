import React from 'react';
import {
  DocumentLayoutConfig,
  DraftDateMode,
  DraftSignatureMode,
  SignerConfig,
} from '../../types/naskah';
import { formatTanggalIndonesia } from '../../utils/dateId';
import { formatFullNameWithTitle } from '../../utils/documentFactory';

interface SignatureBlockProps {
  signature: SignerConfig;
  tanggalSurat: string;
  draftDateMode?: DraftDateMode;
  tanggalPlaceholderText?: string;
  draftSignatureMode?: DraftSignatureMode;
  ttePlaceholders?: {
    jabatanVar: string;
    signVar: string;
    namaVar: string;
    nipVar: string;
  };
  layout: DocumentLayoutConfig;
  showDateLine?: boolean;
  secondaryColumn?: {
    topLabel?: string;
    jabatan: string;
    nama: string;
    nip?: string;
  };
}

export const SignatureBlock: React.FC<SignatureBlockProps> = ({
  signature,
  tanggalSurat,
  draftDateMode = 'placeholder',
  tanggalPlaceholderText = '${tanggal_naskah}',
  draftSignatureMode = 'variabel_tte',
  ttePlaceholders = {
    jabatanVar: '${jabatan_pengirim}',
    signVar: '${ttd_pengirim}',
    namaVar: '${nama_pengirim}',
    nipVar: '${nip_pengirim}',
  },
  layout,
  showDateLine = true,
  secondaryColumn,
}) => {
  if (draftSignatureMode === 'sembunyikan' && !secondaryColumn) {
    return null;
  }

  const fullName = formatFullNameWithTitle(signature);
  const formattedDate =
    draftDateMode === 'kosong'
      ? ''
      : draftDateMode === 'placeholder'
      ? tanggalPlaceholderText
      : formatTanggalIndonesia(tanggalSurat);

  const renderJabatanHeader = () => {
    switch (signature.variant) {
      case 'an':
        return (
          <>
            <div>a.n. {signature.atasNamaJabatan || 'Kepala Dinas'},</div>
            <div>{signature.jabatan}</div>
          </>
        );
      case 'ub':
        return (
          <>
            <div>a.n. {signature.atasNamaJabatan || 'Kepala Dinas'},</div>
            <div>u.b.</div>
            <div>{signature.jabatan}</div>
          </>
        );
      case 'plt':
        return <div>Plt. {signature.jabatan},</div>;
      case 'plh':
        return <div>Plh. {signature.jabatan},</div>;
      case 'langsung':
      default:
        return <div>{signature.jabatan},</div>;
    }
  };

  const renderMainBox = () => {
    if (draftSignatureMode === 'sembunyikan') {
      return null;
    }

    if (draftSignatureMode === 'variabel_tte') {
      return (
        <div
          style={{
            width: `${layout.signatureWidthCm}cm`,
            maxWidth: '100%',
            textAlign: 'left',
          }}
        >
          {showDateLine && formattedDate && (
            <div style={{ marginBottom: '4pt' }}>
              {signature.kotaTandaTangan ? `${signature.kotaTandaTangan}, ` : ''}
              {formattedDate}
            </div>
          )}
          <div>{ttePlaceholders.jabatanVar || '${jabatan_pengirim}'}</div>
          <div style={{ margin: '10pt 0', fontFamily: 'monospace', fontSize: '9.5pt' }}>
            {ttePlaceholders.signVar || '${ttd_pengirim}'}
          </div>
          <div style={{ fontWeight: 700 }}>{ttePlaceholders.namaVar || '${nama_pengirim}'}</div>
          {ttePlaceholders.nipVar && (
            <div style={{ fontSize: `${Math.max(layout.fontSizes.isi - 0.5, 9)}pt` }}>
              {ttePlaceholders.nipVar}
            </div>
          )}
        </div>
      );
    }

    if (draftSignatureMode === 'ruang_tte') {
      return (
        <div
          style={{
            width: `${layout.signatureWidthCm}cm`,
            maxWidth: '100%',
            textAlign: 'left',
          }}
        >
          {showDateLine && formattedDate && (
            <div style={{ marginBottom: '4pt' }}>
              {signature.kotaTandaTangan ? `${signature.kotaTandaTangan}, ` : ''}
              {formattedDate}
            </div>
          )}
          <div
            className="no-word-export"
            style={{
              height: '2.6cm',
              border: '0.75pt dashed #cbd5e1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '8pt',
              color: '#94a3b8',
              userSelect: 'none',
            }}
          >
            Ruang Tanda Tangan Elektronik (Aplikasi Eksternal)
          </div>
        </div>
      );
    }

    if (draftSignatureMode === 'jabatan_saja') {
      return (
        <div
          style={{
            width: `${layout.signatureWidthCm}cm`,
            maxWidth: '100%',
            textAlign: 'left',
          }}
        >
          {showDateLine && formattedDate && (
            <div style={{ marginBottom: '4pt' }}>
              {signature.kotaTandaTangan ? `${signature.kotaTandaTangan}, ` : ''}
              {formattedDate}
            </div>
          )}
          {renderJabatanHeader()}
          <div style={{ height: '2.1cm' }} />
        </div>
      );
    }

    // lengkap_opsional
    return (
      <div
        style={{
          width: `${layout.signatureWidthCm}cm`,
          maxWidth: '100%',
          textAlign: 'left',
          position: 'relative',
        }}
      >
        {showDateLine && formattedDate && (
          <div style={{ marginBottom: '4pt' }}>
            {signature.kotaTandaTangan || 'Nusantara'}, {formattedDate}
          </div>
        )}
        {renderJabatanHeader()}
        <div
          style={{
            height: layout.showStampSpace ? '2.1cm' : '1.4cm',
            display: 'flex',
            alignItems: 'center',
            position: 'relative',
          }}
        >
          {layout.showStampSpace && (
            <span
              style={{
                fontSize: '7.5pt',
                color: '#94a3b8',
                border: '0.5pt dashed #cbd5e1',
                padding: '2pt 6pt',
                marginLeft: '-14pt',
                userSelect: 'none',
              }}
              className="no-word-export"
            >
              Cap / Stempel Dinas
            </span>
          )}
        </div>
        <div style={{ fontWeight: 700, textDecoration: 'underline' }}>{fullName}</div>
        {signature.pangkatGolongan && (
          <div style={{ fontSize: `${Math.max(layout.fontSizes.isi - 0.5, 9)}pt` }}>
            {signature.pangkatGolongan}
          </div>
        )}
        {signature.nip && (
          <div style={{ fontSize: `${Math.max(layout.fontSizes.isi - 0.5, 9)}pt` }}>
            NIP. {signature.nip}
          </div>
        )}
      </div>
    );
  };

  const renderParafBox = () => {
    if (!layout.showParafKoordinasi) return null;
    return (
      <div style={{ marginTop: '10pt', display: 'inline-block' }}>
        <table
          style={{
            borderCollapse: 'collapse',
            fontSize: '8pt',
            width: '5.6cm',
          }}
        >
          <thead>
            <tr>
              <th
                colSpan={2}
                style={{
                  border: '0.75pt solid #000',
                  padding: '2pt 4pt',
                  textAlign: 'center',
                  fontWeight: 700,
                }}
              >
                PARAF KOORDINASI
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ border: '0.75pt solid #000', padding: '3pt 4pt', width: '65%' }}>
                Sekretaris / Kabid
              </td>
              <td style={{ border: '0.75pt solid #000', padding: '3pt 4pt', height: '14pt' }} />
            </tr>
            <tr>
              <td style={{ border: '0.75pt solid #000', padding: '3pt 4pt' }}>
                Kasubbag / Katimja
              </td>
              <td style={{ border: '0.75pt solid #000', padding: '3pt 4pt', height: '14pt' }} />
            </tr>
          </tbody>
        </table>
      </div>
    );
  };

  if (layout.signatureLayout === 'dua_kolom' || secondaryColumn) {
    return (
      <div className="avoid-break" style={{ marginTop: '18pt' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ width: '50%', verticalAlign: 'top', paddingRight: '12pt' }}>
                {secondaryColumn ? (
                  <div style={{ textAlign: 'left' }}>
                    {secondaryColumn.topLabel && (
                      <div style={{ marginBottom: '2pt' }}>{secondaryColumn.topLabel}</div>
                    )}
                    <div>{secondaryColumn.jabatan},</div>
                    <div style={{ height: '1.8cm' }} />
                    <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                      {secondaryColumn.nama}
                    </div>
                    {secondaryColumn.nip && <div>NIP. {secondaryColumn.nip}</div>}
                  </div>
                ) : (
                  renderParafBox()
                )}
              </td>
              <td style={{ width: '50%', verticalAlign: 'top', paddingLeft: '12pt' }} align="right">
                <div style={{ display: 'inline-block', textAlign: 'left' }}>
                  {renderMainBox()}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        {secondaryColumn && renderParafBox()}
      </div>
    );
  }

  const alignCell =
    layout.signatureLayout === 'kiri'
      ? 'left'
      : layout.signatureLayout === 'tengah'
      ? 'center'
      : 'right';

  return (
    <div className="avoid-break" style={{ marginTop: '18pt' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          <tr>
            <td align={alignCell} style={{ verticalAlign: 'top' }}>
              <div style={{ display: 'inline-block', textAlign: 'left' }}>
                {renderMainBox()}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      {renderParafBox()}
    </div>
  );
};
