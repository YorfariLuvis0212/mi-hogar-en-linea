"use client";

import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { useState } from "react";

import { verifiedPhoto } from "@/lib/verified-media";

export function PropertyPhoto({
  url,
  alt,
  large = false,
  priority = false,
}: {
  url: string | null;
  alt?: string;
  large?: boolean;
  priority?: boolean;
}) {
  const photo = verifiedPhoto(url);
  // Una URL válida puede fallar al cargar (red lenta, origen caído). En ese
  // caso mostramos el mismo aviso que cuando no hay foto, no un hueco vacío.
  const [failed, setFailed] = useState(false);
  const showFallback = !photo || failed;

  return (
    <div className={"property-photo " + (large ? "large" : "")}>
      {photo && !showFallback ? (
        <Image
          src={photo.src}
          alt={alt ?? photo.alt}
          fill
          priority={priority}
          sizes={
            large
              ? "(min-width: 800px) 65vw, 100vw"
              : "(min-width: 900px) 32vw, 100vw"
          }
          onError={() => setFailed(true)}
        />
      ) : (
        <span>
          <ImageIcon size={21} aria-hidden="true" />
          Sin foto disponible
        </span>
      )}
    </div>
  );
}
