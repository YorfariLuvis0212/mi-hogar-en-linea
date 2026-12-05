import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff } from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import { RetryButton } from "./retry-button";

export const metadata: Metadata = {
  title: "Sin conexión",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="public-wrap public-page route-state">
      <div className="route-state-card">
        <span className="empty-panel-icon" aria-hidden="true">
          <WifiOff size={24} />
        </span>
        <h1>Sin conexión</h1>
        <p>
          No pudimos cargar esta página. Revisa tu conexión a internet y vuelve
          a intentarlo.
        </p>
        <div className="button-row">
          <RetryButton />
          <Link
            href="/"
            data-slot="button"
            className={buttonClasses({ variant: "outline" })}
          >
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
