"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

import { isDashboardPath } from "./site-chrome";

export function PageFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const main = useRef<HTMLElement>(null);
  const dashboard = isDashboardPath(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;

    const animation = main.current?.animate(
      [{ opacity: 0.78 }, { opacity: 1 }],
      {
        duration: 200,
        easing: "ease-out",
      },
    );
    function respectPreference(event: MediaQueryListEvent) {
      if (event.matches) animation?.cancel();
    }

    preference.addEventListener("change", respectPreference);
    return () => {
      preference.removeEventListener("change", respectPreference);
      animation?.cancel();
    };
  }, [pathname]);

  return (
    <main
      id={dashboard ? undefined : "contenido"}
      ref={main}
      tabIndex={dashboard ? undefined : -1}
      className="flex flex-1 flex-col"
    >
      {children}
    </main>
  );
}
