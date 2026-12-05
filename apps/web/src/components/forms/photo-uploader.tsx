"use client";

import Image from "next/image";
import {
  ImagePlusIcon,
  StarIcon,
  Trash2Icon,
  UploadCloudIcon,
} from "lucide-react";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";

import { parseImageUrls } from "@mh/contracts";
import { compressImage } from "@/lib/browser-image";

const MAX_PHOTOS = 12;
const MAX_FILE_BYTES = 12 * 1024 * 1024;
const MAX_DATA_URL_LENGTH = 700_000;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

type Photo = { id: string; src: string };

type PhotoUploaderProps = {
  id: string;
  name: string;
  defaultValue?: string;
  onBusyChange: (busy: boolean) => void;
  "aria-labelledby"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

let sequence = 0;
function nextId() {
  sequence += 1;
  return `photo-${Date.now()}-${sequence}`;
}

function initialPhotos(raw?: string): Photo[] {
  return parseImageUrls(raw).map((src) => ({ id: nextId(), src }));
}

export function PhotoUploader({
  id,
  name,
  defaultValue,
  onBusyChange,
  "aria-labelledby": ariaLabelledBy,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: PhotoUploaderProps) {
  const [photos, setPhotos] = useState<Photo[]>(() =>
    initialPhotos(defaultValue),
  );
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    error?: boolean;
  } | null>(null);
  const processing = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const full = photos.length >= MAX_PHOTOS;

  async function addFiles(list: FileList | File[]) {
    const files = Array.from(list);
    if (files.length === 0 || processing.current) return;

    setMessage(null);
    const room = MAX_PHOTOS - photos.length;
    if (room <= 0) {
      setMessage({
        text: `Puedes guardar hasta ${MAX_PHOTOS} fotografías.`,
        error: true,
      });
      return;
    }

    const valid = files.filter((file) => {
      if (!ACCEPTED_TYPES.includes(file.type)) return false;
      return file.size <= MAX_FILE_BYTES;
    });
    if (valid.length === 0) {
      setMessage({
        text: "Usa imágenes JPG, PNG o WebP de máximo 12 MB.",
        error: true,
      });
      return;
    }

    const selected = valid.slice(0, room);
    const omittedByLimit = valid.length - selected.length;
    const invalid = files.length - valid.length;
    processing.current = true;
    setBusy(true);
    onBusyChange(true);
    setMessage({ text: "Procesando fotografías…" });
    const added: Photo[] = [];
    try {
      for (const file of selected) {
        try {
          added.push({
            id: nextId(),
            src: await compressImage(file, {
              longestSide: 1600,
              maxLength: MAX_DATA_URL_LENGTH,
            }),
          });
        } catch {
          // Una imagen ilegible no impide que se agreguen las demás.
        }
      }
      setPhotos((current) => [...current, ...added]);
      const failed = selected.length - added.length;
      const warnings = [
        invalid > 0 && "Se omitieron archivos por su formato o tamaño.",
        failed > 0 && "Algunas imágenes no se pudieron procesar.",
        omittedByLimit > 0 && `Puedes guardar hasta ${MAX_PHOTOS} fotos.`,
      ].filter(Boolean);
      const summary =
        added.length === 1
          ? "Se agregó 1 foto."
          : `Se agregaron ${added.length} fotos.`;
      setMessage({
        text: [added.length > 0 && summary, ...warnings]
          .filter(Boolean)
          .join(" "),
        error: warnings.length > 0,
      });
    } finally {
      processing.current = false;
      setBusy(false);
      onBusyChange(false);
    }
  }

  function selectFiles(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) void addFiles(event.target.files);
    event.target.value = "";
  }

  function onDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setDragging(true);
  }

  function onDragLeave(event: DragEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
      setDragging(false);
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files.length > 0) {
      void addFiles(event.dataTransfer.files);
    }
  }

  function removePhoto(photoId: string, index: number) {
    setPhotos((current) => current.filter((photo) => photo.id !== photoId));
    setMessage({
      text:
        index === 0 && photos.length > 1
          ? "Foto eliminada. La siguiente foto quedó como portada."
          : "Foto eliminada.",
    });
    requestAnimationFrame(() => {
      const buttons =
        grid.current?.querySelectorAll<HTMLButtonElement>(".photo-remove");
      const next = buttons?.[index] ?? buttons?.[index - 1] ?? input.current;
      next?.focus();
    });
  }

  function makeCover(photoId: string) {
    setPhotos((current) => {
      const selected = current.find((photo) => photo.id === photoId);
      if (!selected) return current;
      return [selected, ...current.filter((photo) => photo.id !== photoId)];
    });
    setMessage({ text: "Portada actualizada." });
    requestAnimationFrame(() => {
      grid.current?.querySelector<HTMLButtonElement>(".photo-remove")?.focus();
    });
  }

  return (
    <div className="photo-uploader" data-invalid={ariaInvalid || undefined}>
      <div
        className="photo-dropzone"
        data-dragging={dragging || undefined}
        data-busy={busy || undefined}
        data-full={full || undefined}
        onDragEnter={onDragOver}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <input
          ref={input}
          id={id}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          multiple
          className="photo-input"
          onChange={selectFiles}
          aria-invalid={ariaInvalid}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={[ariaDescribedBy, id + "-file-hint"]
            .filter(Boolean)
            .join(" ")}
          disabled={busy || full}
        />
        <label htmlFor={id} className="photo-dropzone-label">
          <span className="photo-dropzone-icon" aria-hidden="true">
            <UploadCloudIcon size={22} />
          </span>
          <strong>
            {busy
              ? "Procesando fotografías…"
              : full
                ? "Límite de fotos alcanzado"
                : "Arrastra tus fotos aquí"}
          </strong>
          {full ? (
            <span>
              Deja menos de {MAX_PHOTOS} fotos para poder agregar otras.
            </span>
          ) : (
            !busy && (
              <span className="photo-picker-action">Seleccionar fotos</span>
            )
          )}
          <small id={id + "-file-hint"}>
            JPG, PNG o WebP · hasta {MAX_PHOTOS} fotos · 12 MB cada una
          </small>
        </label>
      </div>

      <p
        className={message ? "photo-message" : "sr-only"}
        data-error={message?.error || undefined}
        role="status"
      >
        {message?.text}
      </p>

      {photos.length > 0 ? (
        <ul ref={grid} className="photo-grid">
          {photos.map((photo, index) => (
            <li key={photo.id} className="photo-item">
              <Image
                src={photo.src}
                alt={`Fotografía ${index + 1} de la vivienda`}
                width={320}
                height={240}
                unoptimized
                className="photo-thumb"
              />
              {index === 0 ? (
                <span className="photo-cover">
                  <StarIcon size={13} aria-hidden="true" />
                  Portada
                </span>
              ) : (
                <button
                  type="button"
                  className="photo-make-cover"
                  onClick={() => makeCover(photo.id)}
                  disabled={busy}
                >
                  Usar como portada
                </button>
              )}
              <button
                type="button"
                className="photo-remove"
                onClick={() => removePhoto(photo.id, index)}
                disabled={busy}
                aria-label={`Quitar la fotografía ${index + 1}`}
              >
                <Trash2Icon size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="photo-empty">
          <ImagePlusIcon size={16} aria-hidden="true" />
          La primera foto será la portada del anuncio.
        </p>
      )}

      <input
        type="hidden"
        name={name}
        value={photos.map((p) => p.src).join("\n")}
      />
    </div>
  );
}
