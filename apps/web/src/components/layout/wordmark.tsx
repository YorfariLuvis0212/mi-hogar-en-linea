import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * Logotipo oficial de Mi Hogar en Línea.
 *
 * Usa el lockup completo (mascota + wordmark) que entrega la marca, sin
 * reconstruirlo con texto: así el trazo redondeado y el color se mantienen
 * idénticos al original en cualquier tamaño.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      className={cn("wordmark", className)}
      aria-label="Mi Hogar en Línea, inicio"
      href="/"
    >
      <Image
        src="/brand/logo-full.webp"
        alt="Mi Hogar en Línea"
        width={1568}
        height={676}
        priority
        sizes="(max-width: 640px) 132px, 158px"
        className="wordmark-logo"
      />
    </Link>
  );
}
