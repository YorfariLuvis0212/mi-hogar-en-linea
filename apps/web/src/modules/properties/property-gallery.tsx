"use client";

import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Images,
  Maximize2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useState, type KeyboardEvent } from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

type GalleryPhoto = { src: string; alt: string };

const MOSAIC_SIZE = 3;

export function PropertyGallery({ photos }: { photos: GalleryPhoto[] }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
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

  const total = photos.length;
  const visible = photos.slice(0, MOSAIC_SIZE);
  const hidden = total - visible.length;

  function openAt(photoIndex: number) {
    setIndex(photoIndex);
    setOpen(true);
  }

  function move(step: number) {
    setIndex((current) => (current + step + total) % total);
  }

  function onLightboxKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    }
  }

  return (
    <section className="detail-gallery" aria-label="Fotografías de la vivienda">
      <div className="detail-gallery-grid" data-count={String(visible.length)}>
        {visible.map((photo, photoIndex) => (
          <button
            key={photo.src + photoIndex}
            type="button"
            className="detail-gallery-tile"
            onClick={() => openAt(photoIndex)}
            aria-label={`${
              photoIndex === 0
                ? `${total === 1 ? "Ampliar" : "Ver fotos"}. `
                : photoIndex === visible.length - 1 && hidden > 0
                  ? `+${hidden} ${hidden === 1 ? "foto" : "fotos"}. `
                  : ""
            }Ampliar foto ${photoIndex + 1} de ${total}`}
          >
            <Image
              src={photo.src}
              alt=""
              fill
              priority={photoIndex === 0}
              sizes={
                photoIndex === 0
                  ? "(min-width: 58rem) 60vw, 100vw"
                  : "(min-width: 58rem) 30vw, 100vw"
              }
              unoptimized={photo.src.startsWith("data:")}
            />
            {photoIndex === 0 && (
              <span className="detail-gallery-open" aria-hidden="true">
                <Maximize2 size={15} /> {total === 1 ? "Ampliar" : "Ver fotos"}
              </span>
            )}
            {photoIndex === visible.length - 1 && hidden > 0 && (
              <span className="detail-gallery-more" aria-hidden="true">
                +{hidden} {hidden === 1 ? "foto" : "fotos"}
              </span>
            )}
          </button>
        ))}
      </div>
      <p className="detail-gallery-note">
        <Images size={15} aria-hidden="true" />
        {total === 1
          ? "1 fotografía · Amplíala para ver el detalle"
          : `${total} fotografías · Selecciona una para ampliarla`}
      </p>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="detail-photo-dialog"
          showCloseButton={false}
          onKeyDown={onLightboxKeyDown}
        >
          <DialogTitle className="sr-only">
            Fotografías de la vivienda
          </DialogTitle>
          <DialogClose
            render={
              <button
                type="button"
                className="detail-zoom"
                aria-label="Cerrar fotografías"
              />
            }
          >
            <X size={18} aria-hidden="true" />
          </DialogClose>
          <div className="detail-photo-preview">
            <Image
              key={active.src}
              src={active.src}
              alt={active.alt}
              fill
              sizes="90vw"
              unoptimized={active.src.startsWith("data:")}
            />
          </div>
          <div className="detail-photo-bar">
            <button
              type="button"
              className="detail-photo-step"
              onClick={() => move(-1)}
              aria-label="Foto anterior"
              disabled={total < 2}
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <span className="detail-photo-count" aria-live="polite">
              {index + 1} de {total}
            </span>
            <button
              type="button"
              className="detail-photo-step"
              onClick={() => move(1)}
              aria-label="Foto siguiente"
              disabled={total < 2}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
