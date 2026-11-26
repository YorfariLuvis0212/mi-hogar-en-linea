"use client";
import { useState } from "react";
export function ReportDraft({ id }: { id: string }) {
  const [state, setState] = useState("");
  return (
    <form
      className="filters-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const field = e.currentTarget.elements.namedItem(
          "motivo",
        ) as HTMLTextAreaElement;
        try {
          await navigator.clipboard.writeText(
            "Reporte de publicación " + id + "\n" + field.value,
          );
          setState("Borrador copiado. El reporte no ha sido enviado.");
        } catch {
          field.select();
          setState("Seleccionamos el texto para que puedas copiarlo.");
        }
      }}
    >
      <label>
        Motivo del reporte
        <textarea name="motivo" required maxLength={1000} rows={4} />
      </label>
      <button className="secondary-action">Copiar borrador del reporte</button>
      <p role="status">{state}</p>
    </form>
  );
}
