"use client";

import * as React from "react";
import { toast } from "sonner";
import { AnimatedActionIcon } from "@/components/ui/animated-action-icon";

import { Button } from "@/components/ui/button";

import { toggleFavoriteAction } from "@/modules/favorites/actions";

type FavoriteButtonProps = {
  propertyId: string;
  initialFavorite?: boolean;
  propertyTitle?: string;
  /** Variante visual: `icon` para tarjetas, `full` para la ficha. */
  variant?: "icon" | "full";
};

export function FavoriteButton({
  propertyId,
  initialFavorite = false,
  propertyTitle,
  variant = "icon",
}: FavoriteButtonProps) {
  const [isFavorite, setIsFavorite] = React.useState(initialFavorite);
  const [isPending, startTransition] = React.useTransition();

  function handleClick() {
    const next = !isFavorite;
    setIsFavorite(next); // actualización optimista

    startTransition(async () => {
      try {
        const result = await toggleFavoriteAction(propertyId);
        setIsFavorite(result.status === "added");
      } catch {
        setIsFavorite(!next); // revierte si falla
        toast.error("No pudimos actualizar el favorito. Inténtalo de nuevo.");
      }
    });
  }

  if (variant === "full") {
    return (
      <Button
        type="button"
        variant={isFavorite ? "secondary" : "outline"}
        className="min-w-0 flex-1"
        onClick={handleClick}
        disabled={isPending}
        aria-pressed={isFavorite}
      >
        <AnimatedActionIcon
          icon="heart"
          active={isFavorite}
          animate={isPending}
        />
        {isFavorite ? "Guardado" : "Guardar"}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon-sm"
      className="bg-background/90 rounded-full backdrop-blur"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={isFavorite}
      aria-label={propertyTitle ? `Favorito: ${propertyTitle}` : "Favorito"}
      data-tip={isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"}
    >
      <AnimatedActionIcon
        icon="heart"
        active={isFavorite}
        animate={isPending}
      />
    </Button>
  );
}
