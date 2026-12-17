import Link from "next/link";
import { UserRoundXIcon } from "lucide-react";

import { buttonClasses } from "@/components/ui/button";

export default function AdvertiserNotFound() {
  return (
    <div className="public-wrap public-page route-state">
      <div className="route-state-card">
        <span className="empty-panel-icon" aria-hidden="true">
          <UserRoundXIcon size={24} />
        </span>
        <h1>Anunciante no disponible</h1>
        <p>
          Este perfil no tiene viviendas publicadas en este momento o ya no
          existe. Explora otras viviendas disponibles en Quibdó.
        </p>
        <div className="route-state-actions">
          <Link
            href="/inmuebles"
            data-slot="button"
            className={buttonClasses()}
          >
            Explorar viviendas
          </Link>
          <Link href="/" className="text-link">
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
