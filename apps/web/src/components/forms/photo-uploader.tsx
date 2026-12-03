"use client";

import Image from "next/image";
import {
  ImagePlusIcon,
  StarIcon,
  Trash2Icon,
  UploadCloudIcon,
} from "lucide-react";
import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

import { parseImageUrls } from "@mh/contracts";

const MAX_PHOTOS = 12;
const MAX_FILE_BYTES = 12 * 1024 * 1024;
const MAX_DATA_URL_LENGTH = 700_000;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

type Photo = { id: string; src: string };

type PhotoUploaderProps = {
  id: string;
  name: string;
  defaultValue?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

let sequence = 0;
function nextId() {
  sequence += 1;
  return `photo-${Date.now()}-${sequence}`;
}

function initialPhotos(raw?: string): Photo[] {
  return parseImageUrls(raw)
    .slice(0, MAX_PHOTOS)
    .map((src) => ({ id: nextId(), src }));
}

function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file);
  }

  return new Promise((resolve, reject) => {
    const image = new window.Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen."));
    };
    image.src = url;
  });
}

function canvasDataUrl(canvas: HTMLCanvasElement, quality: number) {
  const webp = canvas.toDataURL("image/webp", quality);
  if (webp.startsWith("data:image/webp")) return webp;
  return canvas.toDataURL("image/jpeg", quality);
}

/**
 * Redimensiona y comprime en el navegador antes de enviar.
 *
 * Así el formulario no depende de un servicio de subida y las fotos pierden
 * metadatos como la ubicación GPS. El resultado se guarda como data URL.
 */
async function compressPhoto(file: File): Promise<string> {
  const source = await loadBitmap(file);
  const sourceWidth = "width" in source ? source.width : 0;
  const sourceHeight = "height" in source ? source.height : 0;

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context || sourceWidth === 0 || sourceHeight === 0) {
    throw new Error("No se pudo procesar la imagen.");
  }
  context.imageSmoothingQuality = "high";

  let longestSide = 1600;
  let quality = 0.72;
  let data = "";

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const scale = Math.min(1, longestSide / Math.max(sourceWidth, sourceHeight));
    canvas.width = Math.max(1, Math.round(sourceWidth * scale));
    canvas.height = Math.max(1, Math.round(sourceHeight * scale));
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    data = canvasDataUrl(canvas, quality);

    if (data.length <= MAX_DATA_URL_LENGTH) break;
    longestSide = Math.round(longestSide * 0.78);
    quality = Math.max(0.55, quality - 0.06);
  }

  if ("close" in source) source.close();
  if (data.length > 1_200_000) {
    throw new Error("La fotografía sigue siendo muy pesada.");
  }

  return data;
}

export function PhotoUploader({
  id,
  name,
  defaultValue,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: PhotoUploaderProps) {
  const [photos, setPhotos] = useState<Photo[]>(() =>
    initialPhotos(defaultValue),
  );
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function addFiles(list: FileList | File[]) {
    const files = Array.from(list);
    if (files.length === 0 || busy) return;

    setMessage(null);
    const room = MAX_PHOTOS - photos.length;
    if (room <= 0) {
      setMessage(`Puedes guardar hasta ${MAX_PHOTOS} fotografías.`);
      return;
    }

    const valid = files.filter((file) => {
      if (!ACCEPTED_TYPES.includes(file.type)) return false;
      return file.size <= MAX_FILE_BYTES;
    });
    if (valid.length === 0) {
      setMessage("Usa imágenes JPG, PNG o WebP de máximo 12 MB.");
      return;
    }

    if (valid.length > room) {
      setMessage(`Solo se agregaron ${room} fotografías; el límite es ${MAX_PHOTOS}.`);
    }

    setBusy(true);
    const added: Photo[] = [];
    for (const file of valid.slice(0, room)) {
      try {
        added.push({ id: nextId(), src: await compressPhoto(file) });
      } catch {
        setMessage(`No pudimos procesar ${file.name}. Prueba con otra imagen.`);
      }
    }
    setPhotos((current) => [...current, ...added]);
    setBusy(false);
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

  function removePhoto(photoId: string) {
    setPhotos((current) => current.filter((photo) => photo.id !== photoId));
    setMessage(null);
  }

  function makeCover(photoId: string) {
    setPhotos((current) => {
      const selected = current.find((photo) => photo.id === photoId);
      if (!selected) return current;
      return [selected, ...current.filter((photo) => photo.id !== photoId)];
    });
  }

  return (
    <div className="photo-uploader" data-invalid={ariaInvalid || undefined}>
      <div
        className="photo-dropzone"
        data-dragging={dragging || undefined}
        data-busy={busy || undefined}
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
          aria-describedby={ariaDescribedBy}
          disabled={busy}
        />
        <label htmlFor={id} className="photo-dropzone-label">
          <span className="photo-dropzone-icon" aria-hidden="true">
            <UploadCloudIcon size={22} />
          </span>
          <strong>
            {busy ? "Procesando fotografías…" : "Arrastra tus fotos aquí"}
          </strong>
          <span>o haz clic para seleccionarlas</span>
          <small>
            JPG, PNG o WebP · hasta {MAX_PHOTOS} fotos · 12 MB cada una
          </small>
        </label>
      </div>

      {message ? (
        <p className="photo-message" role="alert">
          {message}
        </p>
      ) : null}

      {photos.length > 0 ? (
        <ul className="photo-grid">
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
                onClick={() => removePhoto(photo.id)}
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

      <input type="hidden" name={name} value={photos.map((p) => p.src).join("\n")} />
    </div>
  );
}
