import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

type PolishMode = 'baku' | 'ringkas' | 'kembangkan' | 'koreksi';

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

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; message?: string; code?: string };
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
        'Konfigurasi kunci API Gemini belum valid atau belum diaktifkan di panel Settings > Secrets. Silakan periksa kembali kunci API Anda.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Batas permintaan layanan AI sedang penuh (kuota terlampaui). Silakan tunggu beberapa saat lalu coba kembali.',
    };
  }
  if (rawMessage.includes('fetch') || rawMessage.includes('ENOTFOUND') || rawMessage.includes('network')) {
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'TOS-Wo (Template Otomatis Surat Wokey)' });
  });

  app.post('/api/ai/polish', async (req: Request, res: Response) => {
    try {
      const { text, mode, docType, fieldName, customInstruction } = req.body as {
        text?: string;
        mode?: PolishMode;
        docType?: string;
        fieldName?: string;
        customInstruction?: string;
      };

      if (!text || typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'Teks yang akan dirapikan tidak boleh kosong.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Layanan AI belum aktif karena GEMINI_API_KEY belum dikonfigurasi pada server. Anda tetap dapat mengedit dan mencetak dokumen secara manual.',
        });
        return;
      }

      const selectedMode: PolishMode = mode && ['baku', 'ringkas', 'kembangkan', 'koreksi'].includes(mode) ? mode : 'baku';
      const systemInstruction = [
        'Anda adalah Ahli Tata Naskah Dinas Pemerintahan Daerah Republik Indonesia (berpedoman pada Permendagri Nomor 1 Tahun 2023 dan EYD V).',
        'Tugas Anda adalah merapikan teks naskah dinas dari pengguna.',
        'Aturan ketat:',
        '1. Pertahankan seluruh fakta, nama orang, NIP, tanggal, nomor surat, lokasi, dan angka yang ada di teks asli.',
        '2. Jangan menambahkan header "Berikut adalah..." atau penjelasan pembuka/penutup. Berikan HANYA hasil teks yang sudah dirapikan.',
        '3. Gunakan Bahasa Indonesia formal kedinasan yang sopan, objektif, dan tidak bertele-tele.',
        '4. Jika input berupa daftar poin atau baris terpisah, pertahankan keteraturan daftarnya kecuali mode "kembangkan" meminta paragraf utuh.',
      ].join('\n');

      const promptParts = [
        `Konteks Dokumen: ${docType || 'Dokumen Dinas Resmi'}`,
        `Bagian Dokumen: ${fieldName || 'Isi Naskah'}`,
        `Mode Pemrosesan: ${getModePrompt(selectedMode)}`,
        customInstruction?.trim() ? `Instruksi Tambahan Pengguna: ${customInstruction.trim()}` : '',
        '',
        'Teks Asli:',
        text.trim(),
      ]
        .filter(Boolean)
        .join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: promptParts,
        system_instruction: systemInstruction,
        store: false,
      });

      const polishedText = interaction.output_text?.trim();
      if (!polishedText) {
        res.status(502).json({ error: 'Layanan AI tidak mengembalikan teks hasil perapihan. Silakan coba lagi.' });
        return;
      }

      res.json({ result: polishedText });
    } catch (error) {
      console.error('Error /api/ai/polish:', error);
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/polish-document', async (req: Request, res: Response) => {
    try {
      const { fields, mode, docType, customInstruction } = req.body as {
        fields?: Array<{ key: string; label: string; value: string }>;
        mode?: PolishMode;
        docType?: string;
        customInstruction?: string;
      };

      if (!Array.isArray(fields) || fields.length === 0) {
        res.status(400).json({ error: 'Tidak ada bagian teks dokumen yang dikirim untuk dirapikan.' });
        return;
      }

      const nonEmptyFields = fields.filter((f) => f.value && f.value.trim().length > 0);
      if (nonEmptyFields.length === 0) {
        res.status(400).json({ error: 'Seluruh bagian teks masih kosong. Silakan isi konten terlebih dahulu.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Layanan AI belum aktif karena GEMINI_API_KEY belum dikonfigurasi pada server. Anda tetap dapat mengedit dan mencetak dokumen secara manual.',
        });
        return;
      }

      const selectedMode: PolishMode = mode && ['baku', 'ringkas', 'kembangkan', 'koreksi'].includes(mode) ? mode : 'baku';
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

      res.json({ items: parsed.items || [] });
    } catch (error) {
      console.error('Error /api/ai/polish-document:', error);
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TOS-Wo berjalan pada http://0.0.0.0:${PORT}`);
  });
}

startServer();
