"use client";

import { useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { FolderPlus, ImagePlus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createMediaFolderAction,
  deleteMediaAction,
  registerMediaAction,
} from "@/features/pages/actions/library-actions";
import { translatePagesKey } from "@/features/pages/lib/i18n";
import { uploadPageMediaToStorage } from "@/features/pages/lib/media/storage";
import { usePageBuilder } from "@/features/pages/ui/builder/page-builder";

export function MediaLibraryPanel() {
  const t = useTranslations("pages");
  const { storeId, media, mediaFolders } = usePageBuilder();
  const [search, setSearch] = useState("");
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = media.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()),
  );

  function createFolder() {
    const name = window.prompt(t("media.folderNamePrompt"));
    if (!name?.trim()) return;
    startTransition(async () => {
      const result = await createMediaFolderAction({ name: name.trim() });
      if (result.success) toast.success(t("toast.folderCreated"));
      else toast.error(t("errors.unknown"));
    });
  }

  async function handleUpload(files: FileList | null) {
    if (!files?.length) return;
    startTransition(async () => {
      for (const file of Array.from(files)) {
        const upload = await uploadPageMediaToStorage(storeId, file);
        if (!upload.success) {
          toast.error(translatePagesKey(t, `errors.${upload.error}`));
          continue;
        }
        await registerMediaAction({
          name: file.name,
          storagePath: upload.storagePath,
          url: upload.url,
          mimeType: file.type,
          sizeBytes: file.size,
          width: upload.width,
          height: upload.height,
        });
      }
      toast.success(t("toast.mediaUploaded"));
    });
  }

  function handleDelete(mediaId: string) {
    startTransition(async () => {
      const result = await deleteMediaAction(mediaId);
      if (result.success) toast.success(t("toast.mediaDeleted"));
      else toast.error(t("errors.unknown"));
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute start-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("media.search")}
            className="h-8 ps-8 text-xs"
          />
        </div>
        <Button size="icon" variant="outline" className="size-8" onClick={createFolder}>
          <FolderPlus className="size-3.5" />
        </Button>
        <Button
          size="icon"
          variant="outline"
          className="size-8"
          onClick={() => fileRef.current?.click()}
        >
          <ImagePlus className="size-3.5" />
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,video/mp4,video/webm"
          multiple
          className="hidden"
          onChange={(e) => handleUpload(e.target.files)}
        />
      </div>

      {mediaFolders.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {t("media.folders", { count: mediaFolders.length })}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="group relative overflow-hidden rounded-md border border-border"
          >
            {item.mime_type.startsWith("image/") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.url}
                alt={item.alt_text ?? item.name}
                className="aspect-square w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square items-center justify-center bg-muted text-xs">
                {item.mime_type}
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-background/90 p-1">
              <p className="truncate text-[10px]">{item.name}</p>
            </div>
            <Button
              size="icon"
              variant="destructive"
              className="absolute end-1 top-1 size-6 opacity-0 group-hover:opacity-100"
              disabled={pending}
              onClick={() => handleDelete(item.id)}
            >
              <Trash2 className="size-3" />
            </Button>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-xs text-muted-foreground">{t("media.empty")}</p>
      )}
    </div>
  );
}
