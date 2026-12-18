import { GoogleGenAI } from '@google/genai';

type PolishMode = 'baku' | 'ringkas' | 'kembangkan' | 'koreksi';

interface VercelReq {
  method?: string;
  body?: unknown;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => unknown;
}

function getModePrompt(mode: PolishMode): string {
  switch (mode) {
    case 'baku':
      return 'Ubah menjadi bahasa Indonesia baku Tata Naskah Dinas pemerintahan daerah sesuai EYD V, kalimat efektif, formal, sopan, lugas, dan tepat struktur birokrasi Indonesia.';
    case 'ringkas':
      return 'Ringkas dan padatkan kalimat tanpa menghilangkan substansi utama, fakta, angka, atau maksud instruksi dinas. Cocok untuk notulen rapat dan kesimpulan laporan.';
    case 'kembangkan':
      return 'Kembangkan poin-poin singkat atau catatan kasar berikut menjadi paragraf naskah dinas yang utuh, koheren, formal sesuai EYD V, dan siap cetak.';
    case 'koreksi':
      return 'Koreksi ejaan, diksi kata baku KBBI, huruf kapital, dan tanda baca sesuai EYD V tanpa mengubah struktur kalimat dan makna asli penulis.';
  }
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; message?: string };
  const rawMessage = errObj?.message || String(error || '');
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;

  if (
    status === 401 ||
    status === 403 ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('API_KEY_INVALID')
  ) {
    return {
      status: 403,
      message:
        'Konfigurasi kunci API Gemini belum valid. Periksa GEMINI_API_KEY pada Environment Variables server Anda.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Batas permintaan layanan AI sedang penuh (kuota terlampaui). Silakan tunggu beberapa saat lalu coba kembali.',
    };
  }
  if (
    rawMessage.includes('fetch') ||
    rawMessage.includes('ENOTFOUND') ||
    rawMessage.includes('network')
  ) {
    return {
      status: 503,
      message:
        'Tidak dapat terhubung ke layanan AI. Periksa koneksi jaringan Anda dan coba beberapa saat lagi.',
    };
  }

  return {
    status: 500,
    message: 'Terjadi kendala saat memproses teks dengan AI. Silakan coba ulang beberapa saat lagi.',
  };
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Metode tidak diizinkan. Gunakan POST.' });
  }

  try {
    const rawBody =
      typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const { fields, mode, docType, customInstruction } = rawBody as {
      fields?: Array<{ key: string; label: string; value: string }>;
      mode?: PolishMode;
      docType?: string;
      customInstruction?: string;
    };

    if (!Array.isArray(fields) || fields.length === 0) {
      return res
        .status(400)
        .json({ error: 'Tidak ada bagian teks dokumen yang dikirim untuk dirapikan.' });
    }

    const nonEmptyFields = fields.filter((f) => f.value && f.value.trim().length > 0);
    if (nonEmptyFields.length === 0) {
      return res
        .status(400)
        .json({ error: 'Seluruh bagian teks masih kosong. Silakan isi konten terlebih dahulu.' });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return res.status(503).json({
        error:
          'Layanan AI belum aktif karena GEMINI_API_KEY belum dikonfigurasi pada Environment Variables server. Anda tetap dapat mengedit dan mencetak dokumen secara manual.',
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const selectedMode: PolishMode =
      mode && ['baku', 'ringkas', 'kembangkan', 'koreksi'].includes(mode) ? mode : 'baku';

    const systemInstruction = [
      'Anda adalah Ahli Tata Naskah Dinas Pemerintahan Daerah Republik Indonesia (berpedoman pada Permendagri Nomor 1 Tahun 2023 dan EYD V).',
      'Periksa konsistensi bahasa, gaya kalimat, dan ejaan seluruh bagian dokumen berikut secara menyeluruh.',
      'Pertahankan seluruh fakta, nama, tanggal, angka, dan daftar item. Kembalikan JSON sesuai skema yang diminta.',
    ].join('\n');

    const prompt = [
      `Jenis Dokumen: ${docType || 'Dokumen Dinas Resmi'}`,
      `Mode Pemrosesan: ${getModePrompt(selectedMode)}`,
      customInstruction?.trim() ? `Instruksi Tambahan Pengguna: ${customInstruction.trim()}` : '',
      '',
      'Daftar bagian teks yang harus dirapikan:',
      JSON.stringify(nonEmptyFields, null, 2),
    ]
      .filter(Boolean)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  key: { type: 'string' },
                  polished: { type: 'string' },
                },
                required: ['key', 'polished'],
              },
            },
          },
          required: ['items'],
        },
      },
    });

    const rawJson = interaction.output_text?.trim() || '{"items":[]}';
    const parsed = JSON.parse(rawJson) as { items: Array<{ key: string; polished: string }> };

    return res.status(200).json({ items: parsed.items || [] });
  } catch (error) {
    console.error('Error /api/ai/polish-document:', error);
    const mapped = mapGeminiError(error);
    return res.status(mapped.status).json({ error: mapped.message });
  }
}
