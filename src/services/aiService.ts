import { PolishMode } from '../types/naskah';

export interface PolishSingleParams {
  text: string;
  mode: PolishMode;
  docType: string;
  fieldName: string;
  customInstruction?: string;
}

export interface PolishDocumentField {
  key: string;
  label: string;
  value: string;
}

export interface PolishDocumentResultItem {
  key: string;
  polished: string;
}

export async function polishTextWithAI(params: PolishSingleParams): Promise<string> {
  const response = await fetch('/api/ai/polish', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const payload = (await response.json().catch(() => ({}))) as { result?: string; error?: string };
  if (!response.ok) {
    throw new Error(
      payload.error || 'Gagal menghubungi layanan AI perapih kalimat. Silakan coba kembali.'
    );
  }
  if (!payload.result) {
    throw new Error('Hasil AI kosong. Silakan coba kembali.');
  }
  return payload.result;
}

export async function polishWholeDocumentWithAI(params: {
  fields: PolishDocumentField[];
  mode: PolishMode;
  docType: string;
  customInstruction?: string;
}): Promise<PolishDocumentResultItem[]> {
  const response = await fetch('/api/ai/polish-document', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    items?: PolishDocumentResultItem[];
    error?: string;
  };
  if (!response.ok) {
    throw new Error(
      payload.error || 'Gagal merapikan seluruh isi dokumen dengan AI. Silakan coba kembali.'
    );
  }
  return payload.items || [];
}
