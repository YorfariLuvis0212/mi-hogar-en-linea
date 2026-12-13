import type { Metadata } from "next";
import Link from "next/link";
import { HeartIcon, Search } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { PublicCards } from "@/modules/properties/public-cards";
import { listFavoritesForUser } from "@/modules/favorites/service";
import { requireSession } from "@/modules/identity/session";

export const metadata: Metadata = { title: "Favoritos" };

export default async function FavoritesPage() {
  const session = await requireSession();
  const favorites = await listFavoritesForUser(session.user.id);

  const header = (
    <header className="dash-page-head">
      <div>
        <p className="section-kicker">Guardadas</p>
        <h1>Favoritos</h1>
        <p>
          {favorites.length === 1
            ? "1 vivienda guardada para comparar y contactar cuando quieras."
            : `${favorites.length} viviendas guardadas para comparar y contactar cuando quieras.`}
        </p>
      </div>
      <Link
        href="/inmuebles"
        data-slot="button"
        className={buttonClasses({ variant: "outline" })}
      >
        <Search size={16} aria-hidden="true" /> Explorar viviendas
      </Link>
    </header>
  );

  if (favorites.length === 0) {
    return (
      <div className="dash-stack">
        {header}
        <EmptyState
          icon={<HeartIcon className="size-5" />}
          title="No tienes inmuebles guardados"
          description="Guarda los inmuebles que te interesen para compararlos y contactar después. Los encontrarás aquí, sin perder el hilo."
          action={
            <Link
              href="/inmuebles"
              data-slot="button"
              className={buttonClasses()}
            >
              <Search size={16} aria-hidden="true" /> Explorar viviendas
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="dash-stack">
      {header}
      <PublicCards items={favorites} userId={session.user.id} saved />
    </div>
  );
}
