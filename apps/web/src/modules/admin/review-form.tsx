"use client";

import { Check, ClipboardCheck } from "lucide-react";
import { useActionState, useId, useState } from "react";

import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { initialFormState } from "@/lib/form";
import { reviewPublicationAction, reviewReportAction } from "./review-actions";

type ReviewChoice = { value: string; label: string; description: string };

export function ReviewForm({
  id,
  version,
  kind,
  choices,
}: {
  id: string;
  version: string;
  kind: "publication" | "report";
  choices: readonly ReviewChoice[];
}) {
  const action =
    kind === "publication" ? reviewPublicationAction : reviewReportAction;
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const [draft, setDraft] = useState({ version, decision: "", note: "" });
  const decision = draft.version === version ? draft.decision : "";
  const note = draft.version === version ? draft.note : "";
  const noteId = useId();
  const choiceErrorId = useId();
  const noteRequired = decision === "REJECTED" || decision === "WITHDRAWN";
  const stateError = state.status === "error" ? state.message : null;
  const selected = choices.find(({ value }) => value === decision);

  return (
    <section className="admin-card admin-review-form" aria-label="Decisión">
      <h2>
        <ClipboardCheck size={18} aria-hidden="true" /> Decisión
      </h2>
      {state.status === "success" && (
        <p className="admin-form-success" role="status">
          <Check size={17} aria-hidden="true" /> {state.message}
        </p>
      )}
      {stateError && (
        <p className="text-destructive" role="alert">
          {stateError}
        </p>
      )}
      {choices.length ? (
        <form action={formAction} noValidate>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="version" value={version} />
          <fieldset
            disabled={pending}
            aria-describedby={
              state.fieldErrors?.decision ? choiceErrorId : undefined
            }
          >
            <legend>Selecciona una acción</legend>
            <div className="admin-review-choices">
              {choices.map((choice) => (
                <label key={choice.value}>
                  <input
                    type="radio"
                    className="sr-only"
                    name="decision"
                    value={choice.value}
                    checked={decision === choice.value}
                    onChange={() =>
                      setDraft({ version, note: "", decision: choice.value })
                    }
                  />
                  <strong>{choice.label}</strong>
                  <span>{choice.description}</span>
                </label>
              ))}
            </div>
            {state.fieldErrors?.decision?.[0] && (
              <p id={choiceErrorId} role="alert" className="text-destructive">
                {state.fieldErrors.decision[0]}
              </p>
            )}
            {selected && (
              <FormField
                id={noteId}
                label={
                  decision === "WITHDRAWN"
                    ? "Motivo del retiro"
                    : noteRequired
                      ? "Motivo del rechazo"
                      : "Nota interna (opcional)"
                }
                hint={
                  noteRequired
                    ? "Este motivo se compartirá con el anunciante."
                    : "La nota quedará en el historial del caso."
                }
                error={state.fieldErrors?.note?.[0]}
              >
                <Textarea
                  id={noteId}
                  name="note"
                  rows={3}
                  maxLength={400}
                  required={noteRequired}
                  minLength={noteRequired ? 10 : undefined}
                  value={note}
                  onChange={(event) =>
                    setDraft({ version, decision, note: event.target.value })
                  }
                />
              </FormField>
            )}

            <Button
              type="submit"
              variant={noteRequired ? "destructive" : "default"}
              disabled={!selected || pending}
            >
              {pending ? "Guardando…" : "Guardar decisión"}
            </Button>
          </fieldset>
        </form>
      ) : (
        state.status !== "success" && (
          <p>El caso ya tiene una decisión registrada.</p>
        )
      )}
    </section>
  );
}
