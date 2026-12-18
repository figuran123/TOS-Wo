import React from 'react';
import { DocumentLayoutConfig, OpdProfile } from '../../types/naskah';
import { resolveActiveCustomFont, resolveFontStack } from '../../utils/fontUtils';

interface KopSuratProps {
  opd: OpdProfile;
  layout: DocumentLayoutConfig;
}

export const DefaultEmblemSvg: React.FC<{ widthMm: number }> = ({ widthMm }) => (
  <svg
    viewBox="0 0 80 88"
    style={{ width: `${widthMm}mm`, height: 'auto', display: 'block' }}
    aria-label="Lambang Daerah"
  >
    <path
      d="M40 4 L72 16 V44 C72 64 56 78 40 84 C24 78 8 64 8 44 V16 Z"
      fill="#ffffff"
      stroke="#111827"
      strokeWidth="3"
    />
    <path
      d="M40 11 L65 20.5 V43.5 C65 59.5 52.5 71 40 76.5 C27.5 71 15 59.5 15 43.5 V20.5 Z"
      fill="none"
      stroke="#111827"
      strokeWidth="1.5"
    />
    <polygon
      points="40,20 43.5,30 54,30 45.5,36.5 48.5,47 40,40.5 31.5,47 34.5,36.5 26,30 36.5,30"
      fill="#111827"
    />
    <path
      d="M22 55 Q40 65 58 55"
      fill="none"
      stroke="#111827"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <line x1="26" y1="62" x2="54" y2="62" stroke="#111827" strokeWidth="1.5" />
  </svg>
);

export const KopSurat: React.FC<KopSuratProps> = ({ opd, layout }) => {
  if (!layout.showKop || layout.kopMode === 'tanpa_kop') return null;

  const ov = layout.kopOverride;
  const namaPemda = ov?.enabled ? ov.namaPemda : opd.namaPemda;
  const namaOpd = ov?.enabled ? ov.namaOpd : opd.namaOpd;
  const subUnit = ov?.enabled ? ov.subUnit : opd.subUnit;
  const alamat = ov?.enabled ? ov.alamat : opd.alamat;
  const teleponFaks = ov?.enabled ? ov.teleponFaks : opd.teleponFaks;
  const email = ov?.enabled ? ov.email : opd.email;
  const website = ov?.enabled ? ov.website : opd.website;
  const kodePos = ov?.enabled ? ov.kodePos : opd.kodePos;

  const kopStyle = opd.kopStyle || {
    kopMode: 'standar_kiri_kanan',
    kopAlign: 'center',
    kopUnderlineStyle: 'ganda_tebal_tipis',
    pemdaUppercase: true,
    opdUppercase: true,
    subUnitUppercase: true,
    pemdaBold: false,
    opdBold: true,
    kopLineHeight: 1.2,
    kopBottomSpacingPt: 10,
  };

  const bottomMargin = `${layout.kopBottomSpacingPt ?? kopStyle.kopBottomSpacingPt ?? 10}pt`;

  const underlineElement = () => {
    const lineColor =
      layout.kopUnderlineStyle === 'aksen_warna' && !layout.formalBlackWhite
        ? layout.accentColor
        : '#000000';

    switch (layout.kopUnderlineStyle) {
      case 'ganda_tebal_tipis':
        return (
          <div style={{ marginTop: '4pt' }}>
            <div style={{ borderBottom: `2.5pt solid ${lineColor}` }} />
            <div style={{ borderBottom: `0.75pt solid ${lineColor}`, marginTop: '1.5pt' }} />
          </div>
        );
      case 'ganda_sama':
        return (
          <div style={{ marginTop: '4pt' }}>
            <div style={{ borderBottom: `1.5pt solid ${lineColor}` }} />
            <div style={{ borderBottom: `1.5pt solid ${lineColor}`, marginTop: '2pt' }} />
          </div>
        );
      case 'tunggal':
        return (
          <div style={{ marginTop: '4pt', borderBottom: `1.5pt solid ${lineColor}` }} />
        );
      case 'aksen_warna':
        return (
          <div style={{ marginTop: '4pt' }}>
            <div style={{ borderBottom: `2.5pt solid ${lineColor}` }} />
            <div style={{ borderBottom: `0.75pt solid #334155`, marginTop: '1.5pt' }} />
          </div>
        );
      case 'tanpa_garis':
      default:
        return <div style={{ marginTop: '4pt' }} />;
    }
  };

  // Resolve Kop-specific font (if not following body font)
  let kopFontFamilyCss: string | undefined;
  if (layout.kopFontFamily && layout.kopFontFamily !== 'ikuti_isi') {
    const customKop = resolveActiveCustomFont(
      opd,
      undefined,
      layout.kopCustomFontName || kopStyle.kopCustomFontName,
      layout.kopCustomFontDataUrl || kopStyle.kopCustomFontDataUrl
    );
    kopFontFamilyCss = resolveFontStack(
      layout.kopFontFamily,
      customKop?.name,
      customKop?.dataUrl
    );
  }

  // Mode Gambar Kop Penuh (Upload banner PNG/JPG agar sama persis dengan kop asli OPD)
  const bannerImageSrc =
    (ov?.enabled && ov.kopGambarPenuh ? ov.kopGambarPenuh : '') ||
    layout.kopBannerDataUrl ||
    opd.kopGambarPenuh ||
    opd.kopLibrary?.[0]?.dataUrl ||
    '';

  if (layout.kopMode === 'gambar_kop_penuh' && bannerImageSrc) {
    const fitMode = layout.kopBannerFit || kopStyle.kopBannerFit || 'margin';
    const widthUnit = layout.kopBannerWidthUnit || kopStyle.kopBannerWidthUnit || 'pct';
    const rawValue =
      layout.kopBannerWidthValue ??
      layout.kopBannerWidthPct ??
      kopStyle.kopBannerWidthValue ??
      kopStyle.kopBannerWidthPct ??
      100;
    const widthAlign = layout.kopBannerAlign || kopStyle.kopBannerAlign || 'center';
    const showUnderline = layout.kopBannerShowUnderline ?? kopStyle.kopBannerShowUnderline ?? false;

    const clampedValue =
      widthUnit === 'cm'
        ? Math.min(35, Math.max(2, Number(rawValue) || 17))
        : widthUnit === 'mm'
        ? Math.min(350, Math.max(20, Number(rawValue) || 170))
        : Math.min(150, Math.max(20, Number(rawValue) || 100));

    const bannerCssWidth =
      widthUnit === 'cm'
        ? `${clampedValue}cm`
        : widthUnit === 'mm'
        ? `${clampedValue}mm`
        : `${clampedValue}%`;

    const fullBleedMarginStyle: React.CSSProperties =
      fitMode === 'full_bleed'
        ? {
            marginLeft: `-${layout.margins.left}cm`,
            marginRight: `-${layout.margins.right}cm`,
            width: `calc(100% + ${layout.margins.left + layout.margins.right}cm)`,
          }
        : {};

    return (
      <div
        className="kop-surat-block"
        style={{
          marginBottom: bottomMargin,
          ...fullBleedMarginStyle,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent:
              widthAlign === 'left'
                ? 'flex-start'
                : widthAlign === 'right'
                ? 'flex-end'
                : 'center',
            overflow: 'visible',
          }}
        >
          <img
            src={bannerImageSrc}
            alt="Kop Surat Resmi OPD"
            referrerPolicy="no-referrer"
            style={{
              width: bannerCssWidth,
              maxWidth: 'none',
              height: 'auto',
              display: 'block',
              flexShrink: 0,
            }}
          />
        </div>
        {showUnderline && underlineElement()}
      </div>
    );
  }

  const isLeft = layout.kopAlign === 'left';
  const contactLine1 = [alamat, kodePos ? `Kode Pos ${kodePos}` : '']
    .filter(Boolean)
    .join(', ');
  const contactLine2 = [
    teleponFaks,
    email ? `Pos-el: ${email}` : '',
    website ? `Laman: ${website}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const textBlock = (
    <div
      style={{
        textAlign: isLeft ? 'left' : 'center',
        lineHeight: layout.kopLineHeight || 1.2,
        ...(kopFontFamilyCss ? { fontFamily: kopFontFamilyCss } : {}),
      }}
    >
      {namaPemda && (
        <div
          style={{
            fontSize: `${layout.fontSizes.pemda}pt`,
            fontWeight: kopStyle.pemdaBold ? 700 : 500,
            letterSpacing: '0.3pt',
            textTransform: kopStyle.pemdaUppercase ? 'uppercase' : 'none',
          }}
        >
          {namaPemda}
        </div>
      )}
      {namaOpd && (
        <div
          style={{
            fontSize: `${layout.fontSizes.opd}pt`,
            fontWeight: kopStyle.opdBold ? 700 : 500,
            letterSpacing: '0.2pt',
            textTransform: kopStyle.opdUppercase ? 'uppercase' : 'none',
            marginTop: '1pt',
          }}
        >
          {namaOpd}
        </div>
      )}
      {subUnit && (
        <div
          style={{
            fontSize: `${Math.max(layout.fontSizes.pemda - 1, 10)}pt`,
            fontWeight: 600,
            textTransform: kopStyle.subUnitUppercase ? 'uppercase' : 'none',
            marginTop: '1pt',
          }}
        >
          {subUnit}
        </div>
      )}
      {contactLine1 && (
        <div
          style={{
            fontSize: `${layout.fontSizes.alamat}pt`,
            marginTop: '2pt',
            fontWeight: 400,
          }}
        >
          {contactLine1}
        </div>
      )}
      {contactLine2 && (
        <div
          style={{
            fontSize: `${layout.fontSizes.alamat}pt`,
            fontWeight: 400,
          }}
        >
          {contactLine2}
        </div>
      )}
    </div>
  );

  if (layout.kopMode === 'teks_saja') {
    return (
      <div className="kop-surat-block" style={{ marginBottom: bottomMargin }}>
        {textBlock}
        {underlineElement()}
      </div>
    );
  }

  if (layout.kopMode === 'logo_atas_tengah') {
    return (
      <div className="kop-surat-block" style={{ marginBottom: bottomMargin }}>
        <div style={{ textAlign: 'center', marginBottom: '4pt' }}>
          {opd.logoKiri ? (
            <img
              src={opd.logoKiri}
              alt="Logo Pemerintah Daerah"
              referrerPolicy="no-referrer"
              style={{
                width: `${opd.logoKiriWidthMm}mm`,
                height: 'auto',
                objectFit: 'contain',
                display: 'inline-block',
              }}
            />
          ) : (
            <div style={{ display: 'inline-block' }}>
              <DefaultEmblemSvg widthMm={opd.logoKiriWidthMm || 20} />
            </div>
          )}
        </div>
        {textBlock}
        {underlineElement()}
      </div>
    );
  }

  return (
    <div className="kop-surat-block" style={{ marginBottom: bottomMargin }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          <tr>
            <td
              style={{
                width: `${Math.max(opd.logoKiriWidthMm + 4, 24)}mm`,
                verticalAlign: 'middle',
                textAlign: 'left',
                paddingRight: '6pt',
              }}
            >
              {opd.logoKiri ? (
                <img
                  src={opd.logoKiri}
                  alt="Logo Pemerintah Daerah"
                  referrerPolicy="no-referrer"
                  style={{
                    width: `${opd.logoKiriWidthMm}mm`,
                    height: 'auto',
                    objectFit: 'contain',
                    display: 'block',
                  }}
                />
              ) : (
                <DefaultEmblemSvg widthMm={opd.logoKiriWidthMm || 20} />
              )}
            </td>

            <td style={{ verticalAlign: 'middle' }}>{textBlock}</td>

            {opd.logoKanan ? (
              <td
                style={{
                  width: `${Math.max(opd.logoKananWidthMm + 4, 22)}mm`,
                  verticalAlign: 'middle',
                  textAlign: 'right',
                  paddingLeft: '6pt',
                }}
              >
                <img
                  src={opd.logoKanan}
                  alt="Logo Sekunder OPD"
                  referrerPolicy="no-referrer"
                  style={{
                    width: `${opd.logoKananWidthMm}mm`,
                    height: 'auto',
                    objectFit: 'contain',
                    display: 'inline-block',
                  }}
                />
              </td>
            ) : !isLeft ? (
              <td style={{ width: '16mm' }} />
            ) : null}
          </tr>
        </tbody>
      </table>
      {underlineElement()}
    </div>
  );
};
