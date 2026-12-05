"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { AnimatedActionIcon } from "@/components/ui/animated-action-icon";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function MobileFilters({
  children,
  clearHref,
  formId,
}: {
  children: ReactNode;
  clearHref?: string;
  formId: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="secondary-action">
        <AnimatedActionIcon icon="filter" animate={open} />
        Filtros y orden
      </SheetTrigger>
      <SheetContent side="bottom" className="catalog-filter-sheet">
        <SheetHeader>
          <SheetTitle>Filtros de búsqueda</SheetTitle>
        </SheetHeader>
        <div className="catalog-filter-scroll">{children}</div>
        <SheetFooter>
          {clearHref && (
            <Link
              href={clearHref}
              className="text-link"
              onNavigate={() => setOpen(false)}
            >
              Limpiar filtros
            </Link>
          )}
          <button className="action" type="submit" form={formId}>
            <Search aria-hidden="true" size={17} /> Aplicar filtros
          </button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
