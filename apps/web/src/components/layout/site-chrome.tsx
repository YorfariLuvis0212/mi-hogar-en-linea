"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Rutas que no heredan el chrome público.
 *
 * El acceso usa su propia pantalla y el panel/administración usan el shell del
 * dashboard. El resto del sitio conserva cabecera y pie.
 */
const focusedPaths = ["/ingresar", "/registro", "/recuperar-contrasena"];
const dashboardPaths = ["/panel", "/admin"];

function matchesPrefix(pathname: string, base: string) {
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function isDashboardPath(pathname: string) {
  return dashboardPaths.some((base) => matchesPrefix(pathname, base));
}

export function SiteChrome({
  children,
  header,
  footer,
}: {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
}) {
  const pathname = usePathname();
  const focused = focusedPaths.includes(pathname) || isDashboardPath(pathname);

  return (
    <>
      {!focused && header}
      {children}
      {!focused && footer}
    </>
  );
}
