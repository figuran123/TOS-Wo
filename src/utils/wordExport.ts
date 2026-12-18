import { DocumentLayoutConfig, OpdProfile } from '../types/naskah';
import {
  buildCustomFontFacesCss,
  resolveActiveCustomFont,
  resolveFontStack,
} from './fontUtils';

export function exportHtmlElementToWordDoc(params: {
  element: HTMLElement;
  filename: string;
  layout: DocumentLayoutConfig;
  opd?: OpdProfile;
}): void {
  const { element, filename, layout, opd } = params;

  const isLandscape = layout.orientation === 'landscape';
  const baseWidthMm = layout.paperSize === 'A4' ? 210 : 215;
  const baseHeightMm = layout.paperSize === 'A4' ? 297 : 330;
  const pageWidthMm = isLandscape ? baseHeightMm : baseWidthMm;
  const pageHeightMm = isLandscape ? baseWidthMm : baseHeightMm;

  const cloned = element.cloneNode(true) as HTMLElement;

  // Remove screen-only elements if any
  cloned.querySelectorAll('.no-print, .no-word-export').forEach((node) => node.remove());

  // Normalize uploaded kop banner styles so Microsoft Word handles width cleanly without CSS calc()
  const printableWidthCm = Math.max(
    10,
    pageWidthMm / 10 - layout.margins.left - layout.margins.right
  );
  if (layout.kopMode === 'gambar_kop_penuh') {
    const widthUnit = layout.kopBannerWidthUnit || 'pct';
    const rawValue = layout.kopBannerWidthValue ?? layout.kopBannerWidthPct ?? 100;
    const widthAlign = layout.kopBannerAlign || 'center';

    let targetWidthCm: number;
    if (widthUnit === 'cm') {
      targetWidthCm = Math.min(35, Math.max(2, Number(rawValue) || 17));
    } else if (widthUnit === 'mm') {
      targetWidthCm = Math.min(350, Math.max(20, Number(rawValue) || 170)) / 10;
    } else {
      const widthPct = Math.min(150, Math.max(20, Number(rawValue) || 100));
      targetWidthCm =
        layout.kopBannerFit === 'full_bleed'
          ? (pageWidthMm / 10) * (widthPct / 100)
          : printableWidthCm * (widthPct / 100);
    }
    const targetWidthPx = Math.round((targetWidthCm / 2.54) * 96);

    cloned.querySelectorAll<HTMLElement>('.kop-surat-block').forEach((blk) => {
      blk.style.width = '100%';
      blk.style.marginLeft = '0';
      blk.style.marginRight = '0';
      blk.style.textAlign = widthAlign;
      const innerWrapper = blk.firstElementChild as HTMLElement | null;
      if (innerWrapper) {
        innerWrapper.style.display = 'block';
        innerWrapper.style.textAlign = widthAlign;
      }
    });
    cloned.querySelectorAll<HTMLImageElement>('.kop-surat-block img').forEach((img) => {
      img.setAttribute('width', String(targetWidthPx));
      img.style.width = `${targetWidthCm.toFixed(2)}cm`;
      img.style.maxWidth = 'none';
      img.style.height = 'auto';
      img.style.display = 'inline-block';
    });
  }

  const activeBodyCustom = resolveActiveCustomFont(
    opd,
    layout.customFontId,
    layout.customFontName,
    layout.customFontDataUrl
  );
  const resolvedFont = resolveFontStack(
    layout.fontFamily,
    activeBodyCustom?.name,
    activeBodyCustom?.dataUrl
  );
  const customFontCss = buildCustomFontFacesCss([
    ...(activeBodyCustom ? [activeBodyCustom] : []),
    ...(opd?.customFonts?.map((f) => ({ name: f.name, dataUrl: f.dataUrl })) || []),
  ]);

  const safeFilename = filename.replace(/[^a-zA-Z0-9-_\s.]/g, '').trim() || 'Dokumen-Dinas';
  const finalFilename = safeFilename.endsWith('.doc') ? safeFilename : `${safeFilename}.doc`;

  const wordHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${safeFilename}</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    ${customFontCss}
    @page WordSection1 {
      size: ${pageWidthMm}mm ${pageHeightMm}mm;
      mso-page-orientation: ${isLandscape ? 'landscape' : 'portrait'};
      margin: ${layout.margins.top}cm ${layout.margins.right}cm ${layout.margins.bottom}cm ${layout.margins.left}cm;
    }
    div.WordSection1 {
      page: WordSection1;
      font-family: ${resolvedFont};
      font-size: ${layout.fontSizes.isi}pt;
      line-height: ${layout.lineSpacing};
      color: #000000;
    }
    table {
      border-collapse: collapse;
    }
    p {
      margin-top: 0;
      margin-bottom: ${layout.paragraphSpacingPt}pt;
    }
    .page-break-before {
      page-break-before: always;
    }
  </style>
</head>
<body>
  <div class="WordSection1">
    ${cloned.innerHTML}
  </div>
</body>
</html>`;

  const blob = new Blob(['\ufeff', wordHtml], {
    type: 'application/msword;charset=utf-8',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = finalFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
