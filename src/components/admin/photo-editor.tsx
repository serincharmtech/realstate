'use client';

import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, X } from 'lucide-react';
import { img, isAllowedPhoto } from '@/lib/image';

const MAX = 20;

// Shrinks a phone photo (often 3–6 MB) before upload, so it goes up quickly on mobile data.
async function shrink(file: File, max = 2000): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise((res) => canvas.toBlob((b) => res(b ?? file), 'image/jpeg', 0.86));
  } catch {
    return file;
  }
}

/** Posts `images` as a JSON list. The first photo is the main one. */
export function PhotoEditor({ initial, onBusy }: { initial: string[]; onBusy: (busy: boolean) => void }) {
  const [images, setImages] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [link, setLink] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const ready = !!cloud && !!preset;

  async function upload(files: File[]) {
    if (!files.length) return;
    setError('');
    setBusy(true);
    onBusy(true);
    // One at a time keeps the order the photos were chosen in.
    for (const f of files.slice(0, MAX - images.length)) {
      try {
        const body = new FormData();
        body.append('file', await shrink(f));
        body.append('upload_preset', preset!);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error?.message || 'Upload failed');
        setImages((prev) => [...prev, json.secure_url as string]);
      } catch (e) {
        setError(`${f.name}: ${e instanceof Error ? e.message : 'upload failed'}`);
      }
    }
    if (file.current) file.current.value = '';
    setBusy(false);
    onBusy(false);
  }

  function addLink() {
    const url = link.trim();
    if (!url) return;
    if (!isAllowedPhoto(url)) return setError('Use a photo link from Cloudinary (https://res.cloudinary.com/…).');
    if (images.length >= MAX) return setError(`${MAX} photos is the most.`);
    setError('');
    setImages([...images, url]);
    setLink('');
  }

  const swap = (i: number, j: number) => {
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    setImages(next);
  };

  return (
    <div className="space-y-3">
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {images.map((url, i) => (
          <div key={url + i} className="border">
            <div className="relative aspect-[4/3] bg-concrete">
              <img src={img(url, 320, 0.75)} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
              {i === 0 && <span className="absolute left-0 top-0 bg-survey px-2 py-1 text-xs font-semibold">Main</span>}
            </div>
            <div className="flex justify-between">
              <button type="button" disabled={i === 0} onClick={() => swap(i, i - 1)} className="grid h-10 w-10 place-items-center hover:bg-concrete disabled:opacity-25" aria-label={`Move photo ${i + 1} earlier`}>
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setImages(images.filter((_, x) => x !== i))} className="grid h-10 w-10 place-items-center text-danger hover:bg-concrete" aria-label={`Remove photo ${i + 1}`}>
                <X className="h-4 w-4" />
              </button>
              <button type="button" disabled={i === images.length - 1} onClick={() => swap(i, i + 1)} className="grid h-10 w-10 place-items-center hover:bg-concrete disabled:opacity-25" aria-label={`Move photo ${i + 1} later`}>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {ready && images.length < MAX && (
          <button type="button" disabled={busy} onClick={() => file.current?.click()} className="flex min-h-[120px] flex-col items-center justify-center gap-2 border border-dashed border-stone text-sm font-medium hover:border-ink">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <ImagePlus className="h-5 w-5" aria-hidden />}
            {busy ? 'Uploading…' : 'Add photos'}
          </button>
        )}
      </div>
      <input ref={file} type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload([...(e.target.files ?? [])])} />
      {!ready && <p className="bg-concrete p-3 text-sm text-stone">Uploading from your phone needs a free Cloudinary account (see README). Until then, paste photo links here.</p>}
      <div className="flex gap-2">
        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addLink();
            }
          }}
          aria-label="Photo link"
          placeholder="https://res.cloudinary.com/…"
          className="field !mt-0"
        />
        <button type="button" onClick={addLink} className="btn btn-line">
          Add link
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
