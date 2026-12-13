import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  Building2Icon,
  EyeIcon,
  HeartIcon,
  ImageOffIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
  PlusIcon,
  Search,
  XIcon,
} from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import { requireSession } from "@/modules/identity/session";
import { ArchivePropertyButton } from "@/modules/properties/archive-button";
import {
  AVAILABILITY_LABELS,
  MODERATION_LABELS,
  PROPERTY_TYPE_LABELS,
} from "@mh/contracts";
import {
  listPropertiesByOwner,
  type OwnerPropertyItem,
} from "@/modules/properties/service";
import { setPropertyAvailabilityAction } from "@/modules/properties/actions";
import { first } from "@/modules/properties/public-search";

export const metadata: Metadata = { title: "Mis inmuebles" };

const MODERATION_VARIANTS: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  APPROVED: "default",
  PENDING_REVIEW: "secondary",
  REJECTED: "destructive",
  ARCHIVED: "outline",
  DRAFT: "outline",
};

type EstadoId = "todas" | "publicadas" | "revision" | "pausadas" | "archivadas";

const ESTADOS: { id: EstadoId; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "publicadas", label: "Publicadas" },
  { id: "revision", label: "En revisión" },
  { id: "pausadas", label: "Pausadas" },
  { id: "archivadas", label: "Archivadas" },
];

const ORDENES = [
  { id: "recientes", label: "Recientes" },
  { id: "precio-asc", label: "Menor precio" },
  { id: "precio-desc", label: "Mayor precio" },
];

const PER_PAGE = 6;

function estadoDe(property: OwnerPropertyItem): Exclude<EstadoId, "todas"> {
  if (property.moderationStatus === "ARCHIVED") return "archivadas";
  if (property.moderationStatus !== "APPROVED") return "revision";
  if (property.availability === "PAUSED") return "pausadas";
  return "publicadas";
}

function buildHref(query: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `/panel/inmuebles?${qs}` : "/panel/inmuebles";
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

export default async function PanelPropertiesPage({
  searchParams,
}: PageProps<"/panel/inmuebles">) {
  const session = await requireSession();
  const params = await searchParams;

  const estado = (first(params, "estado") ||
    "todas") as EstadoId;
  const orden = first(params, "orden") || "recientes";
  const q = first(params, "q").trim();
  const requestedPage = Number(first(params, "pagina") || "1") || 1;

  const properties = await listPropertiesByOwner(session.user.id);

  const counts = properties.reduce(
    (acc, property) => {
      const key = estadoDe(property);
      acc[key] += 1;
      return acc;
    },
    { publicadas: 0, revision: 0, pausadas: 0, archivadas: 0 },
  );

  const needle = normalize(q);
  let filtered = properties.filter((property) => {
    const matchEstado = estado === "todas" || estadoDe(property) === estado;
    if (!matchEstado) return false;
    if (!needle) return true;
    return (
      normalize(property.title).includes(needle) ||
      normalize(property.neighborhood).includes(needle) ||
      normalize(property.city).includes(needle)
    );
  });

  if (orden === "precio-asc") {
    filtered = [...filtered].sort((a, b) => Number(a.price) - Number(b.price));
  } else if (orden === "precio-desc") {
    filtered = [...filtered].sort((a, b) => Number(b.price) - Number(a.price));
  }

  const pageCount = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const page = Math.min(Math.max(1, requestedPage), pageCount);
  const visible = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const created = params.creado === "1";
  const updated = params.actualizado === "1";
  const filtersActive = estado !== "todas" || Boolean(q);

  return (
    <div className="dash-stack">
      <header className="dash-page-head">
        <div>
          <p className="section-kicker">Publicaciones</p>
          <h1>Mis inmuebles</h1>
          <p>
            Busca, filtra y administra cada publicación sin perder de vista su
            estado.
          </p>
        </div>
        <Link
          href="/panel/inmuebles/nuevo"
          data-slot="button"
          className={buttonClasses()}
        >
          <PlusIcon />
          Publicar inmueble
        </Link>
      </header>

      {created || updated ? (
        <div className="border-primary/20 bg-primary/5 text-foreground rounded-lg border px-4 py-3 text-sm">
          {created
            ? "Publicación creada. Está en revisión y se mostrará al público cuando sea aprobada."
            : "Publicación actualizada. Volverá a revisión antes de publicarse."}
        </div>
      ) : null}

      {properties.length === 0 ? (
        <EmptyState
          icon={<Building2Icon className="size-5" />}
          title="Aún no has publicado inmuebles"
          description="Publica tu primer inmueble en arriendo y empieza a recibir mensajes de interesados."
          action={
            <Link
              href="/panel/inmuebles/nuevo"
              data-slot="button"
              className={buttonClasses()}
            >
              Publicar inmueble
            </Link>
          }
        />
      ) : (
        <>
          <nav className="manage-tabs" aria-label="Filtrar por estado">
            {ESTADOS.map((option) => {
              const count =
                option.id === "todas"
                  ? properties.length
                  : counts[option.id as Exclude<EstadoId, "todas">];
              return (
                <Link
                  key={option.id}
                  href={buildHref({
                    estado: option.id === "todas" ? undefined : option.id,
                    orden: orden === "recientes" ? undefined : orden,
                    q: q || undefined,
                  })}
                  className="manage-tab"
                  data-active={estado === option.id || undefined}
                  aria-current={estado === option.id ? "page" : undefined}
                >
                  {option.label}
                  <span>{count}</span>
                </Link>
              );
            })}
          </nav>

          <div className="manage-toolbar">
            <form className="manage-search" method="get" role="search">
              {estado !== "todas" ? (
                <input type="hidden" name="estado" value={estado} />
              ) : null}
              {orden !== "recientes" ? (
                <input type="hidden" name="orden" value={orden} />
              ) : null}
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Buscar por título o barrio"
                aria-label="Buscar inmuebles"
              />
              <Button type="submit" variant="outline" size="sm">
                Buscar
              </Button>
            </form>

            <div className="manage-sort" aria-label="Ordenar publicaciones">
              <span className="manage-sort-label">Ordenar:</span>
              {ORDENES.map((option) => (
                <Link
                  key={option.id}
                  href={buildHref({
                    estado: estado === "todas" ? undefined : estado,
                    q: q || undefined,
                    orden: option.id === "recientes" ? undefined : option.id,
                  })}
                  className="manage-sort-link"
                  data-active={orden === option.id || undefined}
                  aria-current={orden === option.id ? "true" : undefined}
                >
                  {option.label}
                </Link>
              ))}
            </div>
          </div>

          {filtersActive ? (
            <p className="manage-result-line">
              {filtered.length === 1
                ? "1 inmueble coincide"
                : `${filtered.length} inmuebles coinciden`}
              {" · "}
              <Link href="/panel/inmuebles">Limpiar filtros</Link>
            </p>
          ) : null}

          {visible.length === 0 ? (
            <EmptyState
              icon={<Search size={20} />}
              title="Sin resultados con este filtro"
              description="Prueba con otro estado, otro barrio o limpia la búsqueda para ver todas tus publicaciones."
              action={
                <Link
                  href="/panel/inmuebles"
                  data-slot="button"
                  className={buttonClasses({ variant: "outline" })}
                >
                  <XIcon size={16} aria-hidden="true" /> Limpiar filtros
                </Link>
              }
            />
          ) : (
            <ul className="property-manage-list">
              {visible.map((property) => {
                const isPaused = property.availability === "PAUSED";
                const isArchived =
                  property.moderationStatus === "ARCHIVED";
                const estadoActual = estadoDe(property);
                const publicHref = `/propiedades/${property.id}`;

                return (
                  <li key={property.id} className="property-manage-item">
                    <div className="property-manage-photo">
                      {property.coverUrl ? (
                        <Image
                          src={property.coverUrl}
                          alt={property.title}
                          fill
                          sizes="112px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="text-muted-foreground flex h-full items-center justify-center">
                          <ImageOffIcon className="size-5" />
                        </div>
                      )}
                    </div>

                    <div className="property-manage-details">
                      <div className="property-manage-badges">
                        <Badge
                          variant={
                            MODERATION_VARIANTS[property.moderationStatus] ??
                            "outline"
                          }
                        >
                          {MODERATION_LABELS[
                            property.moderationStatus as keyof typeof MODERATION_LABELS
                          ] ?? property.moderationStatus}
                        </Badge>
                        <Badge
                          variant={
                            estadoActual === "publicadas"
                              ? "secondary"
                              : "outline"
                          }
                        >
                          {property.moderationStatus === "APPROVED"
                            ? (AVAILABILITY_LABELS[
                                property.availability as keyof typeof AVAILABILITY_LABELS
                              ] ?? property.availability)
                            : PROPERTY_TYPE_LABELS[property.type]}
                        </Badge>
                      </div>
                      <h3>
                        {estadoActual === "publicadas" ? (
                          <Link href={publicHref}>{property.title}</Link>
                        ) : (
                          property.title
                        )}
                      </h3>
                      <p className="property-manage-price">
                        {formatCurrency(property.price)} /mes ·{" "}
                        {property.neighborhood}, {property.city}
                      </p>
                      <p className="property-manage-stats">
                        <span title="Vistas">
                          <EyeIcon size={14} aria-hidden="true" />
                          {property.viewsCount}
                        </span>
                        <span title="Guardados">
                          <HeartIcon size={14} aria-hidden="true" />
                          {property.favoriteCount}
                        </span>
                        <span>
                          {property.publishedAt
                            ? `Publicado el ${formatDate(property.publishedAt)}`
                            : "Sin publicar"}
                        </span>
                      </p>
                      {property.moderationStatus === "REJECTED" &&
                      property.rejectionReason ? (
                        <p className="property-manage-rejection">
                          Observación de moderación:{" "}
                          {property.rejectionReason}
                        </p>
                      ) : null}
                    </div>

                    <div className="property-manage-actions">
                      {estadoActual === "publicadas" ? (
                        <Link
                          href={publicHref}
                          data-slot="button"
                          className={buttonClasses({
                            variant: "ghost",
                            size: "sm",
                          })}
                        >
                          <EyeIcon />
                          Ver
                        </Link>
                      ) : null}
                      <Link
                        href={`/panel/inmuebles/${property.id}/editar`}
                        data-slot="button"
                        className={buttonClasses({
                          variant: "ghost",
                          size: "sm",
                        })}
                      >
                        <PencilIcon />
                        Editar
                      </Link>

                      {!isArchived &&
                      property.moderationStatus === "APPROVED" ? (
                        <form action={setPropertyAvailabilityAction}>
                          <input
                            type="hidden"
                            name="propertyId"
                            value={property.id}
                          />
                          <input
                            type="hidden"
                            name="availability"
                            value={isPaused ? "AVAILABLE" : "PAUSED"}
                          />
                          <Button type="submit" variant="ghost" size="sm">
                            {isPaused ? <PlayIcon /> : <PauseIcon />}
                            {isPaused ? "Activar" : "Pausar"}
                          </Button>
                        </form>
                      ) : null}

                      {!isArchived ? (
                        <ArchivePropertyButton propertyId={property.id} />
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <Pagination
            page={page}
            pageCount={pageCount}
            buildHref={(nextPage) =>
              buildHref({
                estado: estado === "todas" ? undefined : estado,
                q: q || undefined,
                orden: orden === "recientes" ? undefined : orden,
                pagina: nextPage === 1 ? undefined : String(nextPage),
              })
            }
          />
        </>
      )}
    </div>
  );
}
