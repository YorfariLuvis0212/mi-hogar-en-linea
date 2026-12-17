"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangleIcon } from "lucide-react";

import { buttonClasses } from "@/components/ui/button";

export default function AppError({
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
        <h1>Algo salió mal</h1>
        <p>
          No pudimos terminar de cargar esta página. Puedes intentarlo otra vez
          o volver al inicio mientras lo revisamos.
        </p>
        <div className="route-state-actions">
          <button type="button" className={buttonClasses()} onClick={reset}>
            Volver a intentar
          </button>
          <Link href="/" className="text-link">
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
