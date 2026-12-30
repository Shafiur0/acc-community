"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
import { Plus, Upload, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import {
  createGalleryAlbumAction,
  createGalleryImageAction,
  updateGalleryImageStatusAction,
} from "@/app/admin/actions";
import type { GalleryAlbum, GalleryImage, Project } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";

export function GalleryManager({
  albums,
  images,
  projects,
}: {
  albums: GalleryAlbum[];
  images: GalleryImage[];
  projects: Pick<Project, "id" | "title_en">[];
}) {
  const [albumOpen, setAlbumOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [uploadedPath, setUploadedPath] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const onFileSelect = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("bucket", "public-media");
      fd.append("folder", "gallery");
      fd.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setUploadedUrl(data.publicUrl);
      setUploadedPath(data.storagePath);
    } catch (err) {
      setFeedback({ ok: false, message: err instanceof Error ? err.message : "Upload failed" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Gallery & Albums</h1>
          <p className="text-sm text-ink-muted">
            Upload community photos to Supabase Storage and enforce dignity-consent approval
            before public display.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setAlbumOpen(true)}>
            <Plus className="h-4 w-4" />
            New Album
          </Button>
          <Button onClick={() => setPhotoOpen(true)}>
            <Upload className="h-4 w-4" />
            Upload Photo
          </Button>
        </div>
      </div>

      {feedback ? (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.ok
              ? "border-success/30 bg-success/10 text-success"
              : "border-danger/30 bg-danger/10 text-danger"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      {/* Albums Summary */}
      <div className="flex flex-wrap gap-2">
        {albums.map((a) => (
          <Badge key={a.id} variant="primary">
            {a.title_en} ({a.album_year})
          </Badge>
        ))}
      </div>

      {/* Photos Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.length === 0 ? (
          <Card className="col-span-full p-8 text-center text-sm text-ink-muted">
            No gallery images uploaded yet.
          </Card>
        ) : (
          images.map((img) => (
            <Card key={img.id} className="overflow-hidden">
              <div className="relative aspect-[4/3] bg-surface-subtle">
                <Image
                  src={img.thumbnail_url || img.image_url}
                  alt={img.caption_en || "Gallery photo"}
                  fill
                  sizes="33vw"
                  className="object-cover"
                />
                <div className="absolute left-3 top-3">
                  <Badge
                    variant={
                      img.approval_status === "approved"
                        ? "success"
                        : img.approval_status === "rejected"
                        ? "danger"
                        : "warning"
                    }
                  >
                    {img.approval_status}
                  </Badge>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm font-medium text-ink">
                  {img.caption_en || "No caption"}
                </p>
                <div className="mt-3 flex gap-2">
                  {img.approval_status !== "approved" ? (
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          setFeedback(await updateGalleryImageStatusAction(img.id, "approved"));
                        })
                      }
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                  ) : null}
                  {img.approval_status !== "rejected" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          setFeedback(await updateGalleryImageStatusAction(img.id, "rejected"));
                        })
                      }
                    >
                      <XCircle className="h-3.5 w-3.5 text-danger" />
                      Hide
                    </Button>
                  ) : null}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Create Album Modal */}
      <ModalDialog open={albumOpen} onClose={() => setAlbumOpen(false)} title="Create Gallery Album">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            startTransition(async () => {
              const res = await createGalleryAlbumAction(fd);
              setFeedback(res);
              if (res.ok) setAlbumOpen(false);
            });
          }}
          className="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Album Title (EN) *</label>
              <Input name="title_en" required placeholder="e.g., Ramadan 2026" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Year *</label>
              <Input name="album_year" type="number" defaultValue={new Date().getFullYear()} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Category *</label>
              <Select name="category" defaultValue="ramadan">
                <option value="ramadan">Ramadan Activities</option>
                <option value="eid">Eid Activities</option>
                <option value="community_events">Community Events</option>
                <option value="volunteer_activities">Volunteer Activities</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Related Project</label>
              <Select name="project_id" defaultValue="">
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title_en}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" name="is_published" defaultChecked className="accent-primary" />
            Publish album publicly
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setAlbumOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              Create Album
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Upload Photo Modal */}
      <ModalDialog open={photoOpen} onClose={() => setPhotoOpen(false)} title="Upload Community Photo">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            fd.set("image_url", uploadedUrl);
            fd.set("storage_path", uploadedPath);
            startTransition(async () => {
              const res = await createGalleryImageAction(fd);
              setFeedback(res);
              if (res.ok) {
                setUploadedUrl("");
                setUploadedPath("");
                setPhotoOpen(false);
              }
            });
          }}
          className="space-y-4"
        >
          <div className="rounded-xl border border-dashed border-line-strong bg-page p-4">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => onFileSelect(e.target.files?.[0])}
              className="text-xs"
            />
            {uploading ? <p className="mt-2 text-xs text-primary">Uploading image...</p> : null}
            {uploadedUrl ? (
              <p className="mt-2 truncate text-xs text-success">Ready: {uploadedPath}</p>
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Album</label>
              <Select name="album_id" defaultValue="">
                <option value="">No Album</option>
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title_en} ({a.album_year})
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Related Project</label>
              <Select name="project_id" defaultValue="">
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title_en}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Caption (EN)</label>
            <Input name="caption_en" placeholder="Describe the activity respectfully..." />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Caption (BN)</label>
            <Input name="caption_bn" />
          </div>

          <label className="flex items-start gap-2 rounded-xl border border-line bg-page p-3 text-xs">
            <input type="checkbox" name="dignity_consent_verified" required className="mt-0.5 accent-primary" />
            <span>
              I confirm this photo respects the privacy and dignity of all individuals shown and
              does not expose vulnerable people without consent.
            </span>
          </label>

          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" name="approve_now" defaultChecked className="accent-primary" />
            Approve immediately for public gallery
          </label>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setPhotoOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || uploading || !uploadedUrl}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save Photo
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
