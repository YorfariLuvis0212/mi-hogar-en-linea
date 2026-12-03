"use client";

import * as React from "react";
import { ArchiveIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { archivePropertyAction } from "@/modules/properties/actions";

export function ArchivePropertyButton({ propertyId }: { propertyId: string }) {
  const cancelButton = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  function handleArchive() {
    const formData = new FormData();
    formData.set("propertyId", propertyId);
    startTransition(async () => {
      try {
        await archivePropertyAction(formData);
        setOpen(false);
      } catch {
        toast.error("No pudimos archivar la publicación. Inténtalo de nuevo.");
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending) setOpen(nextOpen);
      }}
    >
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive"
          />
        }
      >
        <ArchiveIcon />
        Archivar
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        initialFocus={cancelButton}
        className="archive-dialog"
      >
        <DialogHeader>
          <span className="archive-dialog-icon" aria-hidden="true">
            <ArchiveIcon size={20} />
          </span>
          <DialogTitle>¿Archivar esta publicación?</DialogTitle>
          <DialogDescription>
            La vivienda dejará de aparecer en el catálogo.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose
            render={
              <Button
                ref={cancelButton}
                variant="outline"
                disabled={isPending}
              />
            }
          >
            Cancelar
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending}
            onClick={handleArchive}
          >
            {isPending ? "Archivando…" : "Archivar publicación"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
