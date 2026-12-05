import { ArrowDownUp, Check, ChevronDown } from "lucide-react";
import Link from "next/link";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  pageLink,
  propertyOrders,
  first,
  type SearchParams,
} from "@/modules/properties/public-search";

export function CatalogOrder({
  params,
  selected,
}: {
  params: SearchParams;
  selected: string;
}) {
  const options = propertyOrders(first(params, "q"));
  const current = options.find(({ value }) => value === selected) ?? options[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Ordenar resultados: ${current.label}`}
        className="secondary-action catalog-order-trigger"
      >
        <ArrowDownUp size={15} aria-hidden="true" />
        {current.label}
        <ChevronDown size={15} aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {options.map(({ value, label }) => (
          <DropdownMenuItem
            key={value}
            aria-current={value === current.value ? "true" : undefined}
            render={<Link href={pageLink({ ...params, orden: value }, 1)} />}
          >
            {label}
            {value === current.value && (
              <Check className="ml-auto" size={16} aria-hidden="true" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
