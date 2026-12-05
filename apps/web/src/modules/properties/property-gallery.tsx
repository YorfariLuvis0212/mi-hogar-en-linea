"use client";

import { ImageOff, Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type GalleryPhoto = { src: string; alt: string };

export function PropertyGallery({ photos }: { photos: GalleryPhoto[] }) {
  const [index, setIndex] = useState(0);
  const active = photos[index];

  if (!active) {
    return (
      <section
        className="detail-gallery detail-gallery-empty"
        aria-label="Fotografías"
      >
        <ImageOff size={20} aria-hidden="true" /> Sin fotos disponibles
      </section>
    );
  }

  return (
    <section className="detail-gallery" aria-label="Fotografías de la vivienda">
      <div className="detail-gallery-main">
        <Image
          key={index}
          src={active.src}
          alt={active.alt}
          fill
          priority
          sizes="(min-width: 64rem) 65vw, 100vw"
          unoptimized={active.src.startsWith("data:")}
        />
        <Dialog>
          <DialogTrigger
            render={
              <button
                type="button"
                className="detail-zoom"
                aria-label="Ampliar foto"
              />
            }
          >
            <Maximize2 size={17} aria-hidden="true" />
          </DialogTrigger>
          <DialogContent
            className="detail-photo-dialog"
            showCloseButton={false}
          >
            <DialogTitle className="sr-only">Fotografía ampliada</DialogTitle>
            <DialogClose
              render={
                <button
                  type="button"
                  className="detail-zoom"
                  aria-label="Cerrar fotografía"
                />
              }
            >
              <X size={18} aria-hidden="true" />
            </DialogClose>
            <div className="detail-photo-preview">
              <Image
                src={active.src}
                alt={active.alt}
                fill
                sizes="90vw"
                unoptimized={active.src.startsWith("data:")}
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>
      {photos.length > 1 && (
        <div className="detail-gallery-controls">
          <div
            className="detail-thumbnails"
            aria-label="Seleccionar una foto"
            role="group"
          >
            {photos.map((photo, i) => (
              <button
                type="button"
                key={i}
                aria-label={`Ver foto ${i + 1} de ${photos.length}`}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                <Image
                  src={photo.src}
                  alt=""
                  width={64}
                  height={46}
                  unoptimized={photo.src.startsWith("data:")}
                />
              </button>
            ))}
          </div>
          <span className="detail-gallery-count" aria-live="polite">
            {index + 1} de {photos.length}
          </span>
        </div>
      )}
    </section>
  );
}
