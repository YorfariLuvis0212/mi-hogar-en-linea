"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

export function ReviewDialog({
  closeHref,
  kicker,
  title,
  description,
  meta,
  children,
}: {
  closeHref: string;
  kicker: string;
  title: string;
  description: string;
  meta: ReactNode;
  children: ReactNode;
}) {
  const router = useRouter();

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) router.push(closeHref, { scroll: false });
      }}
    >
      <DialogContent className="admin-review-dialog">
        <header className="admin-review-dialog-head">
          <p className="admin-review-kicker">{kicker}</p>
          <DialogTitle className="admin-review-dialog-title">
            {title}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {description}
          </DialogDescription>
          <div className="admin-review-meta">{meta}</div>
        </header>
        {children}
      </DialogContent>
    </Dialog>
  );
}
