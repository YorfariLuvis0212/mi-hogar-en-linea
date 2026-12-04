"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, MenuIcon } from "lucide-react";
import { useState } from "react";

import { PanelNav } from "@/components/layout/panel-nav";
import { Wordmark } from "@/components/layout/wordmark";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SignOutButton } from "@/modules/identity/sign-out-button";

export function DashboardMobileNav({
  isAdmin,
  mode,
}: {
  isAdmin: boolean;
  mode: "panel" | "admin";
}) {
  const [open, setOpen] = useState(false);
  const adminMode = mode === "admin";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="dash-menu-button"
            aria-label={
              adminMode
                ? "Abrir menú de administración"
                : "Abrir menú del panel"
            }
          />
        }
      >
        <MenuIcon />
      </SheetTrigger>
      <SheetContent side="left" className="dash-drawer" data-mode={mode}>
        <SheetHeader>
          <SheetTitle className="sr-only">
            {adminMode
              ? "Navegación de administración"
              : "Navegación del panel"}
          </SheetTitle>
        </SheetHeader>
        <div className="dash-drawer-brand">
          <Wordmark />
        </div>
        <PanelNav
          isAdmin={isAdmin}
          mode={mode}
          onNavigate={() => setOpen(false)}
        />
        <div className="dash-drawer-foot">
          <Link
            className="dash-exit"
            href={adminMode ? "/panel" : "/"}
            onNavigate={() => setOpen(false)}
          >
            {adminMode ? (
              <>
                <ArrowLeft size={16} aria-hidden="true" /> Mi panel
              </>
            ) : (
              <>
                Ver sitio público <ArrowUpRight size={16} aria-hidden="true" />
              </>
            )}
          </Link>
          <SignOutButton className="dash-signout" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
