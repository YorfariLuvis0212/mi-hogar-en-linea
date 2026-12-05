"use client";

import { RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export function RetryButton() {
  return (
    <Button type="button" onClick={() => window.location.reload()}>
      <RotateCw size={16} aria-hidden="true" /> Reintentar
    </Button>
  );
}
