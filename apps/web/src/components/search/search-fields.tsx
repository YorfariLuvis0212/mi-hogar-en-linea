import { PROPERTY_TYPES, PROPERTY_TYPE_LABELS } from "@mh/contracts";
import {
  first,
  slugify,
  type SearchParams,
} from "@/modules/properties/public-search";
import { Search } from "lucide-react";
export function SearchFields({
  params = {},
  full = false,
  sectors = [],
  prefix = "search",
}: {
  params?: SearchParams;
  full?: boolean;
  sectors?: string[];
  prefix?: string;
}) {
  const value = (key: string) => first(params, key);
  return (
    <form
      action="/inmuebles"
      method="get"
      className={full ? "filters-form" : "home-search"}
    >
      {value("q") && <input type="hidden" name="q" value={value("q")} />}
      <label>
        Barrio o sector
        <input
          list={prefix + "-sectores"}
          name="sector"
          defaultValue={value("sector").replace(/-/g, " ")}
          placeholder="Todo Quibdó"
        />
        <datalist id={prefix + "-sectores"}>
          {sectors.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </label>
      <label>
        Tipo de vivienda
        <select name="tipo" defaultValue={value("tipo")}>
          <option value="">Todos los tipos</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={slugify(PROPERTY_TYPE_LABELS[t])}>
              {PROPERTY_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </label>
      {full && (
        <label>
          Precio mínimo (COP)
          <input
            type="number"
            name="precioMin"
            min="0"
            max="1000000000"
            defaultValue={value("precioMin")}
            placeholder="Desde"
          />
        </label>
      )}
      <label>
        {full ? "Precio máximo" : "Presupuesto máximo"} (COP)
        <input
          type="number"
          min="0"
          max="1000000000"
          name="precioMax"
          placeholder="Sin límite"
          defaultValue={value("precioMax")}
        />
      </label>
      <label>
        Habitaciones
        <select name="habitaciones" defaultValue={value("habitaciones")}>
          <option value="">Cualquiera</option>
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n} o más
            </option>
          ))}
        </select>
      </label>
      {full && (
        <>
          <label>
            Baños
            <select name="banos" defaultValue={value("banos")}>
              <option value="">Cualquiera</option>
              {[1, 2, 3].map((n) => (
                <option value={n} key={n}>
                  {n} o más
                </option>
              ))}
            </select>
          </label>
          <label>
            Características
            <select
              name="caracteristica"
              defaultValue={value("caracteristica")}
            >
              <option value="">Todas</option>
              <option value="parqueadero">Con parqueadero</option>
            </select>
          </label>
          <label>
            Ordenar por
            <select name="orden" defaultValue={value("orden")}>
              <option value="">Más recientes</option>
              <option value="menor-precio">Menor precio</option>
              <option value="mayor-precio">Mayor precio</option>
            </select>
          </label>
        </>
      )}
      <button className="action" type="submit">
        <Search aria-hidden="true" size={18} />
        {full ? "Aplicar filtros" : "Buscar"}
      </button>
    </form>
  );
}
