import Link from "next/link";
import { SearchX, CloudOff } from "lucide-react";
export function InventoryState({
  error = false,
  filtered = false,
}: {
  error?: boolean;
  filtered?: boolean;
}) {
  const Icon = error ? CloudOff : SearchX;
  return (
    <div className="inventory-state" role="status">
      <Icon size={26} />
      <div>
        <h3>
          {error
            ? "No pudimos cargar las viviendas"
            : filtered
              ? "Ninguna vivienda coincide con tu búsqueda"
              : "Aún no hay viviendas disponibles"}
        </h3>
        <p>
          {error
            ? "Vuelve a consultar el catálogo en unos minutos."
            : filtered
              ? "Prueba otro sector o amplía tu presupuesto."
              : "Las viviendas aparecerán aquí cuando se aprueben para publicación."}
        </p>
      </div>
      <Link
        className="text-link"
        href={error || filtered ? "/inmuebles" : "/panel/inmuebles/nuevo"}
      >
        {error
          ? "Volver a consultar"
          : filtered
            ? "Limpiar filtros"
            : "Publicar vivienda"}
      </Link>
    </div>
  );
}
