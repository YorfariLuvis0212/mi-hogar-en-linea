import { PROPERTY_TYPES, PROPERTY_TYPE_LABELS } from "@mh/contracts";
import { Search } from "lucide-react";

import { CurrencyInput } from "@/components/forms/currency-input";
import { FieldSelect } from "@/components/forms/field-select";
import { SearchBox } from "@/components/search/search-box";
import { SectorInput } from "@/components/search/sector-input";
import {
  first,
  propertyOrders,
  slugify,
  type SearchParams,
} from "@/modules/properties/public-search";

const typeOptions = [
  { value: "", label: "Todos los tipos" },
  ...PROPERTY_TYPES.map((type) => ({
    value: slugify(PROPERTY_TYPE_LABELS[type]),
    label: PROPERTY_TYPE_LABELS[type],
  })),
];

function minimumOptions(count: number) {
  return [
    { value: "", label: "Cualquiera" },
    ...Array.from({ length: count }, (_, index) => ({
      value: String(index + 1),
      label: index + 1 + " o más",
    })),
  ];
}

const roomOptions = minimumOptions(4);
const bathOptions = minimumOptions(3);
const featureOptions = [
  { value: "", label: "Todas" },
  { value: "parqueadero", label: "Con parqueadero" },
];

export function SearchFields({
  params = {},
  full = false,
  showOrder = full,
  sectors = [],
  prefix = "search",
  externalSubmitId,
}: {
  params?: SearchParams;
  full?: boolean;
  showOrder?: boolean;
  sectors?: string[];
  prefix?: string;
  externalSubmitId?: string;
}) {
  const value = (key: string) => first(params, key);
  const fieldId = (key: string) => prefix + "-" + key;

  return (
    <form
      id={externalSubmitId}
      action="/inmuebles"
      method="get"
      aria-label="Buscar viviendas en arriendo"
      className={full ? "filters-form" : "home-search"}
    >
      {full && value("q") && (
        <input type="hidden" name="q" value={value("q")} />
      )}
      {!showOrder && value("orden") && (
        <input type="hidden" name="orden" value={value("orden")} />
      )}
      {full ? (
        <div className="search-field">
          <label htmlFor={fieldId("sector")}>Barrio o sector</label>
          <SectorInput
            id={fieldId("sector")}
            sectors={sectors}
            defaultValue={value("sector").replace(/-/g, " ")}
          />
        </div>
      ) : (
        <div className="search-field search-field-query">
          <label htmlFor={fieldId("q")}>Buscar por título o barrio</label>
          <SearchBox
            id={fieldId("q")}
            variant="hero"
            ariaLabel="Buscar por título o barrio"
            placeholder="Título, barrio o sector"
          />
        </div>
      )}
      <div className="search-field">
        <label htmlFor={fieldId("tipo")} id={fieldId("tipo") + "-label"}>
          Tipo de vivienda
        </label>
        <FieldSelect
          id={fieldId("tipo")}
          name="tipo"
          defaultValue={value("tipo")}
          options={typeOptions}
        />
      </div>
      {full && (
        <div className="search-field">
          <label htmlFor={fieldId("precioMin")}>Precio mínimo (COP)</label>
          <CurrencyInput
            id={fieldId("precioMin")}
            name="precioMin"
            defaultValue={value("precioMin")}
            placeholder="Desde"
          />
        </div>
      )}
      <div className="search-field">
        <label htmlFor={fieldId("precioMax")}>
          {full ? "Precio máximo" : "Presupuesto máximo"} (COP)
        </label>
        <CurrencyInput
          id={fieldId("precioMax")}
          name="precioMax"
          placeholder="Sin límite"
          defaultValue={value("precioMax")}
        />
      </div>
      <div className="search-field">
        <label
          htmlFor={fieldId("habitaciones")}
          id={fieldId("habitaciones") + "-label"}
        >
          Habitaciones
        </label>
        <FieldSelect
          id={fieldId("habitaciones")}
          name="habitaciones"
          defaultValue={value("habitaciones")}
          options={roomOptions}
        />
      </div>
      {full && (
        <>
          <div className="search-field">
            <label htmlFor={fieldId("banos")} id={fieldId("banos") + "-label"}>
              Baños
            </label>
            <FieldSelect
              id={fieldId("banos")}
              name="banos"
              defaultValue={value("banos")}
              options={bathOptions}
            />
          </div>
          <div className="search-field">
            <label
              htmlFor={fieldId("caracteristica")}
              id={fieldId("caracteristica") + "-label"}
            >
              Características
            </label>
            <FieldSelect
              id={fieldId("caracteristica")}
              name="caracteristica"
              defaultValue={value("caracteristica")}
              options={featureOptions}
            />
          </div>
          {showOrder && (
            <div className="search-field">
              <label
                htmlFor={fieldId("orden")}
                id={fieldId("orden") + "-label"}
              >
                Ordenar por
              </label>
              <FieldSelect
                id={fieldId("orden")}
                name="orden"
                defaultValue={
                  value("q") || value("orden") !== "recientes"
                    ? value("orden")
                    : ""
                }
                options={propertyOrders(value("q"))}
              />
            </div>
          )}
        </>
      )}
      {!externalSubmitId && (
        <button className="action" type="submit">
          <Search aria-hidden="true" size={18} />
          {full ? "Aplicar filtros" : "Buscar"}
        </button>
      )}
    </form>
  );
}
