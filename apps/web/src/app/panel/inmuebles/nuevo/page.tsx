import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import { PropertyForm } from "@/modules/properties/property-form";

export const metadata: Metadata = { title: "Publicar inmueble" };

export default function NewPropertyPage() {
  return (
    <div className="dash-stack">
      <header className="dash-page-head">
        <div>
          <p className="section-kicker">Publicaciones</p>
          <h1>Publicar inmueble</h1>
          <p>
            Completa la información. Podrás editarla mientras la publicación esté
            activa.
          </p>
        </div>
        <Link
          href="/panel/inmuebles"
          data-slot="button"
          className={buttonClasses({ variant: "outline" })}
        >
          <ArrowLeftIcon />
          Mis inmuebles
        </Link>
      </header>
      <PropertyForm mode="create" />
    </div>
  );
}
