# TOS-Wo — Template Otomatis Surat Wokey

Aplikasi penyusunan draf tata naskah dinas OPD berbasis web dengan pratinjau kertas skala nyata (A4 & F4), kustomisasi kop surat (termasuk unggah gambar kop & lebar kustom), manajemen bundel kegiatan, ekspor Word (`.doc`) & cetak PDF, serta fitur **AI Perapih Kalimat Dinas**.

## Menjalankan Secara Lokal

1. Instal dependensi:
   ```bash
   npm install
   ```
2. (Opsional) Salin `.env.example` menjadi `.env` lalu isi `GEMINI_API_KEY` apabila ingin mengaktifkan fitur AI Perapih Kalimat Dinas.
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Aplikasi berjalan di `http://localhost:3000`.

## Push ke GitHub

Jika menggunakan Git CLI dari komputer lokal:

```bash
git init
git add .
git commit -m "Initial commit TOS-Wo"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git push -u origin main
```

Atau langsung klik tombol **GitHub** pada panel AI Studio untuk melakukan push/sinkronisasi repository secara otomatis.

## Deploy ke Vercel

Proyek ini sudah dilengkapi `vercel.json` dan Vercel Serverless Functions di folder `/api` (`/api/health`, `/api/ai/polish`, `/api/ai/polish-document`).

1. Buka [Vercel Dashboard](https://vercel.com/new) dan klik **Import Project** dari repository GitHub Anda.
2. Pastikan pengaturan build (otomatis terdeteksi dari `vercel.json`):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. *(Opsional)* Tambahkan Environment Variable di menu **Settings → Environment Variables**:
   - `GEMINI_API_KEY` = API key Google Gemini Anda (tanpa variabel ini pun seluruh fitur penyusunan, arsip, kop surat, dan ekspor/cetak tetap berjalan penuh).
4. Klik **Deploy**.
