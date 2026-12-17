"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangleIcon } from "lucide-react";

import { buttonClasses } from "@/components/ui/button";

export default function AdvertiserError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="public-wrap public-page route-state">
      <div className="route-state-card">
        <span className="empty-panel-icon" aria-hidden="true">
          <AlertTriangleIcon size={24} />
        </span>
        <h1>No pudimos cargar el perfil</h1>
        <p>
          Puede ser un problema temporal de conexión con el catálogo. Inténtalo
          otra vez o explora otras viviendas mientras tanto.
        </p>
        <div className="route-state-actions">
          <button type="button" className={buttonClasses()} onClick={reset}>
            Volver a intentar
          </button>
          <Link href="/inmuebles" className="text-link">
            Explorar viviendas
          </Link>
        </div>
      </div>
    </div>
  );
}
