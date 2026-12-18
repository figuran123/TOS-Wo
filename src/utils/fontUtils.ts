import { CustomFontAsset, OfficialFont, OpdProfile } from '../types/naskah';

export interface FontOptionGroup {
  group: string;
  items: Array<{
    value: OfficialFont;
    label: string;
    note: string;
  }>;
}

export const OFFICIAL_FONT_GROUPS: FontOptionGroup[] = [
  {
    group: 'Font Resmi Dinas (Serif)',
    items: [
      { value: 'Times New Roman', label: 'Times New Roman', note: 'Standar Permendagri & Setda' },
      { value: 'Bookman Old Style', label: 'Bookman Old Style', note: 'Standar Permendagri 1/2023 & Naskah Hukum' },
      { value: 'Cambria', label: 'Cambria', note: 'Serif modern jelas di layar & cetak' },
      { value: 'Garamond', label: 'Garamond', note: 'Serif klasik elegan & hemat ruang' },
      { value: 'Georgia', label: 'Georgia', note: 'Serif tegas untuk kop & pengumuman' },
    ],
  },
  {
    group: 'Font Resmi & Modern (Sans-Serif)',
    items: [
      { value: 'Arial', label: 'Arial', note: 'Font default standar seluruh naskah, rapi & tabel' },
      { value: 'Calibri', label: 'Calibri', note: 'Sans-serif rapi populer di perkantoran' },
      { value: 'Tahoma', label: 'Tahoma', note: 'Tebal & mudah dibaca untuk header/kop' },
      { value: 'Verdana', label: 'Verdana', note: 'Jarak huruf lebar untuk instrumen monev' },
      { value: 'Helvetica', label: 'Helvetica', note: 'Bersih & netral untuk draf ringkas' },
      { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', note: 'Tipografi modern Indonesia' },
      { value: 'Public Sans', label: 'Public Sans', note: 'Sans-serif standar layanan publik' },
    ],
  },
];

export const ALL_OFFICIAL_FONTS: OfficialFont[] = [
  ...OFFICIAL_FONT_GROUPS.flatMap((g) => g.items.map((i) => i.value)),
  'Kustom',
];

export const FONT_STACK_MAP: Record<string, string> = {
  'Times New Roman': '"Times New Roman", "Tinos", "Libre Baskerville", Times, serif',
  'Bookman Old Style':
    '"Bookman Old Style", "URW Bookman", "PT Serif", "Libre Baskerville", Georgia, serif',
  Cambria: 'Cambria, "PT Serif", "Libre Baskerville", Georgia, serif',
  Garamond: 'Garamond, "EB Garamond", "Libre Baskerville", Georgia, serif',
  Georgia: 'Georgia, "PT Serif", "Libre Baskerville", serif',
  Arial: 'Arial, "Arimo", "Public Sans", Helvetica, sans-serif',
  Calibri: 'Calibri, "Carlito", "Plus Jakarta Sans", "Public Sans", sans-serif',
  Tahoma: 'Tahoma, "Arimo", "Public Sans", Geneva, sans-serif',
  Verdana: 'Verdana, "Plus Jakarta Sans", Geneva, sans-serif',
  Helvetica: 'Helvetica, Arial, "Arimo", sans-serif',
  'Plus Jakarta Sans': '"Plus Jakarta Sans", "Public Sans", Arial, sans-serif',
  'Public Sans': '"Public Sans", "Plus Jakarta Sans", Arial, sans-serif',
};

export function sanitizeFontFamilyToken(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_');
  return `TNCustom_${cleaned || 'Font'}`;
}

export function resolveFontStack(
  font: string | undefined,
  customFontName?: string,
  customFontDataUrl?: string
): string {
  if (font === 'Kustom' && customFontDataUrl) {
    const token = sanitizeFontFamilyToken(customFontName || 'Custom');
    return `"${token}", Arial, "Arimo", sans-serif`;
  }
  if (font && FONT_STACK_MAP[font]) {
    return FONT_STACK_MAP[font];
  }
  return FONT_STACK_MAP['Arial'];
}

export function buildCustomFontFacesCss(
  sources: Array<{ name?: string; dataUrl?: string }>
): string {
  const seen = new Set<string>();
  const rules: string[] = [];

  for (const src of sources) {
    if (!src.dataUrl) continue;
    const token = sanitizeFontFamilyToken(src.name || 'Custom');
    if (seen.has(token)) continue;
    seen.add(token);
    rules.push(`
      @font-face {
        font-family: "${token}";
        src: url("${src.dataUrl}");
        font-weight: 100 900;
        font-style: normal;
        font-display: swap;
      }
    `);
  }

  return rules.join('\n');
}

export function resolveActiveCustomFont(
  opd: OpdProfile | undefined,
  customFontId?: string,
  inlineName?: string,
  inlineDataUrl?: string
): { name: string; dataUrl: string } | undefined {
  if (inlineDataUrl) {
    return { name: inlineName || 'Font Kustom', dataUrl: inlineDataUrl };
  }
  if (customFontId && opd?.customFonts?.length) {
    const found = opd.customFonts.find((f) => f.id === customFontId);
    if (found) return { name: found.name, dataUrl: found.dataUrl };
  }
  if (opd?.customFonts?.length) {
    const first = opd.customFonts[0];
    return { name: first.name, dataUrl: first.dataUrl };
  }
  return undefined;
}

export function readFontFileAsAsset(file: File): Promise<CustomFontAsset> {
  return new Promise((resolve, reject) => {
    const maxBytes = 2.8 * 1024 * 1024;
    if (file.size > maxBytes) {
      reject(new Error('Ukuran berkas font maksimal 2,8 MB agar penyimpanan lokal tetap lancar.'));
      return;
    }
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['ttf', 'otf', 'woff', 'woff2'].includes(ext)) {
      reject(new Error('Format font harus berupa .ttf, .otf, .woff, atau .woff2.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      resolve({
        id: `font-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        name: baseName || 'Font OPD Kustom',
        fileName: file.name,
        dataUrl: String(reader.result),
      });
    };
    reader.onerror = () => reject(new Error('Gagal membaca berkas font.'));
    reader.readAsDataURL(file);
  });
}
