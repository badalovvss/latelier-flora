'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import {
  UploadCloud,
  Check,
  Loader2,
  X,
  Link2,
  ImagePlus,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  folder?: 'products' | 'bespoke' | 'vitrin';
  label?: string;
  aspectClass?: string;
}

// Telefon və kamera fotolarını sürətli yüklənmə üçün maksimum 1600px WebP formatına optimallaşdırır
async function optimizeImageToWebP(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') {
    return file;
  }

  return new Promise((resolve) => {
    const img = document.createElement('img');
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1600;
      let { width, height } = img;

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
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          resolve(blob || file);
        },
        'image/webp',
        0.86
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export default function ImageUploader({
  value,
  onChange,
  folder = 'products',
  label = 'Məhsul Şəkli',
  aspectClass = 'h-44',
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showManualUrl, setShowManualUrl] = useState(false);
  const [uploadedOk, setUploadedOk] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Zəhmət olmasa yalnız şəkil faylı (JPG, PNG, WebP) seçin.');
      return;
    }

    setUploading(true);
    setErrorMsg(null);
    setUploadedOk(false);

    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const isWebP = optimizedBlob.type === 'image/webp';
      const ext = isWebP ? 'webp' : file.name.split('.').pop() || 'jpg';
      const uniqueName = `${folder}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from('atelier-media')
        .upload(uniqueName, optimizedBlob, {
          contentType: optimizedBlob.type || 'image/webp',
          cacheControl: '31536000',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from('atelier-media').getPublicUrl(uniqueName);

      onChange(publicUrl);
      setUploadedOk(true);
      setTimeout(() => setUploadedOk(false), 2200);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Yükləmə zamanı xəta baş verdi. Storage icazələrini yoxlayın.';
      setErrorMsg(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-ink">{label}</label>
        <button
          type="button"
          onClick={() => setShowManualUrl((prev) => !prev)}
          className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink transition-colors cursor-pointer"
        >
          <Link2 className="w-3 h-3" />
          <span>{showManualUrl ? 'Fayl yükləməyə qayıt' : 'URL ilə daxil et'}</span>
        </button>
      </div>

      {showManualUrl ? (
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-border-soft text-xs font-mono outline-none focus:border-[#09090B]"
        />
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) handleFileUpload(dropped);
          }}
          onClick={() => !uploading && inputRef.current?.click()}
          className={`relative w-full ${aspectClass} rounded-2xl border-2 border-dashed transition-all overflow-hidden flex flex-col items-center justify-center cursor-pointer ${
            dragOver
              ? 'border-[#09090B] bg-black/5'
              : 'border-border-soft bg-white hover:border-[#09090B]/50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => {
              const selected = e.target.files?.[0];
              if (selected) handleFileUpload(selected);
              e.target.value = '';
            }}
          />

          {value ? (
            <>
              <Image
                src={value}
                alt="Önizləmə"
                fill
                sizes="400px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/45 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#09090B] text-xs font-semibold shadow">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Şəkli dəyiş</span>
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange('');
                  }}
                  aria-label="Şəkli sil"
                  className="p-2 rounded-full bg-red-600 text-white shadow cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="px-4 text-center space-y-1.5">
              <div className="w-10 h-10 rounded-full bg-[#09090B] text-white flex items-center justify-center mx-auto">
                <UploadCloud className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold text-ink">
                Şəkli bura sürükləyin və ya seçin
              </p>
              <p className="text-[11px] text-muted">
                JPG, PNG, WebP • Avtomatik optimallaşdırılır
              </p>
            </div>
          )}

          {uploading && (
            <div className="absolute inset-0 bg-[#09090B]/80 text-white flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-xs font-medium">Buluda yüklənir...</span>
            </div>
          )}

          {uploadedOk && !uploading && (
            <div className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#09090B] text-white text-[11px] font-semibold shadow">
              <Check className="w-3 h-3" />
              <span>Yükləndi</span>
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <p className="text-[11px] text-red-600 font-medium">{errorMsg}</p>
      )}
    </div>
  );
}