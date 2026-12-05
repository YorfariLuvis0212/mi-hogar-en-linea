"use client";

import { Ban, Check, CheckCheck, LoaderCircle, X } from "lucide-react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import { respondVisitAction } from "./actions";

const actions = {
  ACCEPTED: {
    label: "Aceptar",
    pending: "Aceptando…",
    variant: "default",
    icon: Check,
  },
  REJECTED: {
    label: "Rechazar",
    pending: "Rechazando…",
    variant: "outline",
    icon: X,
  },
  COMPLETED: {
    label: "Marcar como realizada",
    pending: "Guardando…",
    variant: "outline",
    icon: CheckCheck,
  },
  CANCELLED: {
    label: "Cancelar",
    pending: "Cancelando…",
    variant: "ghost",
    icon: Ban,
  },
} as const;

export type VisitDecision = keyof typeof actions;

function VisitActionButtons({ decisions }: { decisions: VisitDecision[] }) {
  const { pending, data } = useFormStatus();
  const pendingDecision = data?.get("decision");

  return decisions.map((decision) => {
    const {
      label,
      pending: pendingLabel,
      variant,
      icon: ActionIcon,
    } = actions[decision];
    const busy = pending && pendingDecision === decision;
    return (
      <Button
        key={decision}
        type="submit"
        name="decision"
        value={decision}
        size="sm"
        variant={variant}
        disabled={pending}
      >
        {busy ? (
          <LoaderCircle
            className="motion-safe:animate-spin"
            aria-hidden="true"
          />
        ) : (
          <ActionIcon aria-hidden="true" />
        )}
        {busy ? pendingLabel : label}
      </Button>
    );
  });
}

export function VisitActions({
  visitId,
  decisions,
}: {
  visitId: string;
  decisions: VisitDecision[];
}) {
  return (
    <form className="visit-actions" action={respondVisitAction}>
      <input type="hidden" name="visitId" value={visitId} />
      <VisitActionButtons decisions={decisions} />
    </form>
  );
}
