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
        width={640}
        height={276}
        priority
        sizes="185px"
        className="wordmark-logo"
      />
    </Link>
  );
}
