"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Upload, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { uploadFile } from "@/app/actions/admin-media";

interface Props {
  value?: string | null;
  folder?: string;
  onUploaded: (url: string) => void;
  onCleared?: () => void;
  label?: string;
  className?: string;
}

export function ImageUpload({
  value,
  folder = "uploads",
  onUploaded,
  onCleared,
  label = "Upload image",
  className,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File) => {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await uploadFile(fd);
    setUploading(false);
    if (res.error) {
      toast.error(res.error);
    } else if (res.url) {
      toast.success("Uploaded");
      onUploaded(res.url);
    }
  };

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
      {value ? (
        <div className="relative inline-block">
          <Image
            src={value}
            alt="Uploaded"
            width={160}
            height={160}
            className="h-40 w-40 rounded-xl object-cover ring-1 ring-white/10"
          />
          <button
            type="button"
            onClick={() => onCleared?.()}
            className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white shadow"
            aria-label="Remove"
          >
            <X size={14} />
          </button>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="btn-ghost mt-2 w-full text-xs"
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "Replace"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex h-40 w-40 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/15 text-stone-400 transition hover:border-brand-gold/50 hover:text-brand-gold"
        >
          {uploading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <>
              <Upload size={22} />
              <span className="text-xs">{label}</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
