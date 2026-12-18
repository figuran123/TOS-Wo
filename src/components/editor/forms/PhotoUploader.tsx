import React from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { FotoLampiranItem } from '../../../types/naskah';
import { createId } from '../../../utils/documentFactory';

interface PhotoUploaderProps {
  label: string;
  photos: FotoLampiranItem[];
  onChange: (next: FotoLampiranItem[]) => void;
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 960;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({ label, photos, onChange }) => {
  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newPhotos: FotoLampiranItem[] = [];
    for (const file of files) {
      try {
        const dataUrl = await compressImageFile(file);
        newPhotos.push({
          id: createId('foto'),
          dataUrl,
          caption: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
        });
      } catch {
        // skip unreadable image
      }
    }
    onChange([...photos, ...newPhotos]);
    e.target.value = '';
  };

  return (
    <div className="space-y-3 pt-3 border-t border-slate-200">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-slate-800">{label}</label>
        <label className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0D2340] bg-[#0D2340]/[0.06] hover:bg-[#7F1D3A] hover:text-white rounded-lg cursor-pointer whitespace-nowrap shrink-0 transition-colors">
          <ImagePlus className="w-3.5 h-3.5" />
          Unggah Foto
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFiles}
            className="sr-only"
          />
        </label>
      </div>

      {photos.length === 0 ? (
        <p className="text-xs text-slate-500">
          Belum ada foto terlampir. Foto yang diunggah akan ditata otomatis dalam grid 2×2 pada halaman lampiran.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {photos.map((photo, idx) => (
            <div key={photo.id} className="border border-slate-200 rounded-lg p-2 bg-slate-50 space-y-2">
              <div className="relative">
                <img
                  src={photo.dataUrl}
                  alt={photo.caption || `Foto ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-28 object-cover rounded border border-slate-200"
                />
                <button
                  type="button"
                  onClick={() => onChange(photos.filter((p) => p.id !== photo.id))}
                  className="absolute top-1.5 right-1.5 p-1 bg-white/90 text-red-600 rounded shadow hover:bg-red-50"
                  title="Hapus foto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={photo.caption}
                onChange={(e) => {
                  const next = [...photos];
                  next[idx] = { ...photo, caption: e.target.value };
                  onChange(next);
                }}
                placeholder="Keterangan foto (caption)..."
                className="w-full px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
