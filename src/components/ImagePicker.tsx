"use client";

import { useRef, useState } from "react";
import { Upload, X, Check } from "lucide-react";

interface ImagePickerProps {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  presets?: Array<{ label: string; url: string }>;
  maxWidth?: number;
  helperText?: string;
  aspectClass?: string;
  theme?: "light" | "dark";
}

export async function compressFileToDataUrl(file: File, maxWidth = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        // Keep PNG crisp for QR codes if small, otherwise JPEG 0.82
        const mime = file.type === "image/png" && maxWidth <= 600 ? "image/png" : "image/jpeg";
        resolve(canvas.toDataURL(mime, 0.82));
      };
      img.onerror = () => reject(new Error("Could not read image"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Could not load file"));
    reader.readAsDataURL(file);
  });
}

export function ImagePicker({
  label,
  value,
  onChange,
  presets,
  maxWidth = 1000,
  helperText,
  aspectClass = "aspect-[16/9]",
  theme = "light",
}: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dark = theme === "dark";

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!file.type.startsWith("image/")) {
      setError("Please select a JPG or PNG image.");
      return;
    }

    if (file.size > 6 * 1024 * 1024) {
      setError("Please choose an image smaller than 6 MB.");
      return;
    }

    setBusy(true);
    try {
      const dataUrl = await compressFileToDataUrl(file, maxWidth);
      onChange(dataUrl);
    } catch {
      setError("Could not process this image. Please try another.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label
          className={`block text-sm font-medium ${
            dark ? "text-[#FAF7F0]" : "text-[#231B16]"
          }`}
        >
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className={`inline-flex items-center gap-1 text-xs font-medium ${
              dark
                ? "text-[#EEE7DA]/60 hover:text-[#E3A08F]"
                : "text-[#8C7D72] hover:text-[#B84A39]"
            }`}
          >
            <X className="h-3.5 w-3.5" />
            Remove
          </button>
        )}
      </div>

      {value && (
        <div
          className={`relative w-full overflow-hidden rounded-2xl border ${
            dark ? "border-[#FAF7F0]/12 bg-[#1E1B18]" : "border-[#EAE2D6] bg-[#F7F1E8]"
          } ${aspectClass}`}
        >
          <img
            src={value}
            alt={label}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${
            dark
              ? "border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] text-[#FAF7F0] hover:border-[#B7A991]/50 hover:bg-[#FAF7F0]/[0.1]"
              : "border-[#EAE2D6] bg-white text-[#231B16] hover:border-[#B84A39]/40 hover:bg-[#FDFBF7]"
          }`}
        >
          <Upload className={`h-4 w-4 ${dark ? "text-[#B7A991]" : "text-[#B84A39]"}`} />
          {busy ? "Uploading..." : value ? "Upload different photo" : "Upload photo"}
        </button>
        {helperText && (
          <span className={`text-xs ${dark ? "text-[#EEE7DA]/55" : "text-[#8C7D72]"}`}>
            {helperText}
          </span>
        )}
      </div>

      {presets && presets.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <p className={`text-xs ${dark ? "text-[#EEE7DA]/55" : "text-[#8C7D72]"}`}>
            Or choose a curated photo:
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {presets.map((preset) => {
              const selected = value === preset.url;
              return (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => onChange(preset.url)}
                  title={preset.label}
                  className={`group relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition ${
                    selected
                      ? dark
                        ? "border-[#B7A991] ring-2 ring-[#B7A991]/25"
                        : "border-[#B84A39] ring-2 ring-[#B84A39]/25"
                      : dark
                        ? "border-transparent hover:border-[#B7A991]/60"
                        : "border-transparent hover:border-[#D48B28]/60"
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                  {selected && (
                    <span
                      className={`absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full shadow ${
                        dark ? "bg-[#B7A991] text-[#26231F]" : "bg-[#B84A39] text-white"
                      }`}
                    >
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <p className={`text-xs font-medium ${dark ? "text-[#E3A08F]" : "text-[#B84A39]"}`}>
          {error}
        </p>
      )}
    </div>
  );
}
