import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button, buttonClasses } from "@/components/ui/button";

type PaginationProps = {
  page: number;
  pageCount: number;
  buildHref: (page: number) => string;
};

function PageButton({
  href,
  label,
  children,
}: {
  href?: string;
  label: string;
  children: ReactNode;
}) {
  return href ? (
    <Link
      href={href}
      aria-label={label}
      className={buttonClasses({ variant: "outline", size: "sm" })}
      data-slot="button"
    >
      {children}
    </Link>
  ) : (
    <Button variant="outline" size="sm" aria-label={label} disabled>
      {children}
    </Button>
  );
}

export function Pagination({ page, pageCount, buildHref }: PaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <nav className="pagination-controls" aria-label="Paginación">
      <PageButton
        label="Anterior"
        href={page > 1 ? buildHref(page - 1) : undefined}
      >
        <ChevronLeftIcon aria-hidden="true" />
        <span className="pagination-button-label">Anterior</span>
      </PageButton>
      <span className="text-muted-foreground">
        Página {page} de {pageCount}
      </span>
      <PageButton
        label="Siguiente"
        href={page < pageCount ? buildHref(page + 1) : undefined}
      >
        <span className="pagination-button-label">Siguiente</span>
        <ChevronRightIcon aria-hidden="true" />
      </PageButton>
    </nav>
  );
}
