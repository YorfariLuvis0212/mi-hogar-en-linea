import { MapPinOffIcon } from "lucide-react";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="public-wrap public-page route-state">
      <div className="route-state-card">
        <span className="empty-panel-icon" aria-hidden="true">
          <MapPinOffIcon size={24} />
        </span>
        <h1>No encontramos esta página</h1>
        <p>Revisa el enlace o vuelve al inicio para seguir explorando.</p>
        <Link href="/" data-slot="button" className={buttonClasses()}>
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
