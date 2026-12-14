'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Copy,
  Check,
  Trash2,
  ImageIcon,
  Sparkles,
  Save,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import ImageUploader from '@/components/admin/ImageUploader';

interface StoredFileItem {
  name: string;
  fullPath: string;
  publicUrl: string;
  createdAt: string;
}

const VITRIN_SLOTS = [
  {
    slot_key: 'hero_showcase',
    label: 'Ana Səhifə — Hero Buket Fotosu',
    defaultUrl:
      'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=1200&q=90',
  },
  {
    slot_key: 'lookbook_1',
    label: 'Lookbook — 1-ci İmza Kolleksiya',
    defaultUrl:
      'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=90',
  },
  {
    slot_key: 'lookbook_2',
    label: 'Lookbook — 2-ci İmza Kolleksiya',
    defaultUrl:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=90',
  },
];

export default function MediaLibraryAdmin() {
  const [files, setFiles] = useState<StoredFileItem[]>([]);
  const [quickUploadUrl, setQuickUploadUrl] = useState('');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [slotUrls, setSlotUrls] = useState<Record<string, string>>({});
  const [savedSlot, setSavedSlot] = useState<string | null>(null);

  const loadStorageFiles = async () => {
    const supabase = createClient();
    const folders = ['products', 'bespoke', 'vitrin'];
    const collected: StoredFileItem[] = [];

    for (const folder of folders) {
      const { data } = await supabase.storage
        .from('atelier-media')
        .list(folder, { limit: 50, sortBy: { column: 'created_at', order: 'desc' } });

      if (data) {
        for (const item of data) {
          if (!item.name || item.name === '.emptyFolderPlaceholder') continue;
          const fullPath = `${folder}/${item.name}`;
          const {
            data: { publicUrl },
          } = supabase.storage.from('atelier-media').getPublicUrl(fullPath);

          collected.push({
            name: item.name,
            fullPath,
            publicUrl,
            createdAt: item.created_at || '',
          });
        }
      }
    }

    setFiles(collected);
  };

  const loadVitrinSlots = async () => {
    const supabase = createClient();
    const { data } = await supabase.from('site_media').select('*');
    const initial: Record<string, string> = {};
    VITRIN_SLOTS.forEach((s) => {
      initial[s.slot_key] = s.defaultUrl;
    });
    if (data) {
      data.forEach((row: { slot_key: string; image_url: string }) => {
        initial[row.slot_key] = row.image_url;
      });
    }
    setSlotUrls(initial);
  };

  useEffect(() => {
    loadStorageFiles();
    loadVitrinSlots();
  }, []);

  const handleSaveSlot = async (slotKey: string, label: string) => {
    const url = slotUrls[slotKey];
    if (!url) return;

    const supabase = createClient();
    await supabase.from('site_media').upsert({
      slot_key: slotKey,
      label,
      image_url: url,
      updated_at: new Date().toISOString(),
    });

    setSavedSlot(slotKey);
    setTimeout(() => setSavedSlot(null), 2000);
    loadStorageFiles();
  };

  const handleDeleteFile = async (fullPath: string) => {
    const supabase = createClient();
    await supabase.storage.from('atelier-media').remove([fullPath]);
    setFiles((prev) => prev.filter((f) => f.fullPath !== fullPath));
  };

  const handleCopy = (url: string) => {
    navigator.clipboard?.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 1800);
  };

  return (
    <div className="space-y-8">
      {/* 1. Ana Səhifə Vitrin Şəkilləri */}
      <div className="rounded-3xl bg-white border border-border-soft p-6 sm:p-8 shadow-2xs space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-muted font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#09090B]" />
            <span>Vitrin &amp; Lookbook Şəkilləri</span>
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink mt-1">
            Saytın Əsas Bölmə Fotolarını Dəyişin
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {VITRIN_SLOTS.map((slot) => (
            <div
              key={slot.slot_key}
              className="p-4 rounded-2xl bg-[#FAFAFA] border border-border-soft space-y-3"
            >
              <ImageUploader
                label={slot.label}
                folder="vitrin"
                aspectClass="h-48"
                value={slotUrls[slot.slot_key] || ''}
                onChange={(newUrl) =>
                  setSlotUrls((prev) => ({ ...prev, [slot.slot_key]: newUrl }))
                }
              />

              <button
                type="button"
                onClick={() => handleSaveSlot(slot.slot_key, slot.label)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#09090B] hover:bg-[#27272A] text-white text-xs font-semibold cursor-pointer"
              >
                {savedSlot === slot.slot_key ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Vitrində Yeniləndi</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Vitrində Yadda Saxla</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Ümumi Media Qalereyası */}
      <div className="rounded-3xl bg-white border border-border-soft p-6 sm:p-8 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-muted font-bold">
              <ImageIcon className="w-3.5 h-3.5 text-[#09090B]" />
              <span>Bulud Media Arxivi ({files.length} şəkil)</span>
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink mt-1">
              Yüklənmiş Bütün Atelye Şəkilləri
            </h2>
          </div>

          <div className="w-full sm:w-72">
            <ImageUploader
              label="Yeni Şəkil Yüklə"
              folder="products"
              aspectClass="h-28"
              value={quickUploadUrl}
              onChange={(url) => {
                setQuickUploadUrl('');
                if (url) loadStorageFiles();
              }}
            />
          </div>
        </div>

        {files.length === 0 ? (
          <div className="p-10 rounded-2xl border border-dashed border-border-soft text-center text-xs text-muted">
            Hələ heç bir şəkil yüklənməyib. Yuxarıdakı sahədən ilk real buket
            şəklini yükləyin.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {files.map((file) => (
              <div
                key={file.fullPath}
                className="group relative rounded-2xl overflow-hidden border border-border-soft bg-[#FAFAFA] aspect-square"
              >
                <Image
                  src={file.publicUrl}
                  alt={file.name}
                  fill
                  sizes="240px"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(file.publicUrl)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-full bg-white text-[#09090B] text-[10px] font-semibold cursor-pointer"
                  >
                    {copiedUrl === file.publicUrl ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Linki al</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteFile(file.fullPath)}
                    aria-label="Sil"
                    className="p-1.5 rounded-full bg-red-600 text-white cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}