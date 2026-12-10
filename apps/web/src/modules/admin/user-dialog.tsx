"use client";

import { useRouter } from "next/navigation";
import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

export function UserDialog({
  open,
  closeHref,
  name,
  children,
}: {
  open: boolean;
  closeHref: string;
  name: string;
  children: React.ReactNode;
}) {
  const router = useRouter();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) router.push(closeHref, { scroll: false });
      }}
    >
      <DialogContent className="admin-user-dialog">
        <DialogTitle className="sr-only">Ficha de {name}</DialogTitle>
        <DialogDescription className="sr-only">
          Datos de la cuenta, actividad reciente y acciones de administración.
        </DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
