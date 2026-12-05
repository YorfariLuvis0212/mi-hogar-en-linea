"use client";

import { CheckCircle2 } from "lucide-react";
import { useActionState, useState } from "react";

import { FieldSelect } from "@/components/forms/field-select";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Textarea } from "@/components/ui/textarea";
import { initialFormState } from "@/lib/form";
import { reportPublicationAction } from "./actions";
import { publicationReportReasons } from "./reasons";

const reasonOptions = [
  { value: "", label: "Selecciona un motivo" },
  ...publicationReportReasons.map((label) => ({ value: label, label })),
];

export function ReportForm({ propertyId }: { propertyId: string }) {
  const [state, action] = useActionState(
    reportPublicationAction,
    initialFormState,
  );
  const [details, setDetails] = useState("");

  if (state.status === "success")
    return (
      <p className="public-report-success" role="status">
        <CheckCircle2 size={20} aria-hidden="true" /> {state.message}
      </p>
    );

  return (
    <form
      action={action}
      noValidate
      className="public-report-form"
      aria-label="Reportar esta publicación"
    >
      <input type="hidden" name="id" value={propertyId} />
      <FormField
        id="report-reason"
        label="Motivo"
        error={state.fieldErrors?.reason?.[0]}
      >
        <FieldSelect
          id="report-reason"
          name="reason"
          options={reasonOptions}
          defaultValue=""
          required
        />
      </FormField>
      <FormField
        id="report-details"
        label="¿Qué ocurrió?"
        hint="Describe el problema sin incluir direcciones, teléfonos u otros datos personales."
        error={state.fieldErrors?.details?.[0]}
      >
        <Textarea
          id="report-details"
          name="details"
          required
          minLength={10}
          maxLength={1000}
          rows={4}
          value={details}
          onChange={(event) => setDetails(event.target.value)}
        />
      </FormField>
      {state.status === "error" && state.message && (
        <p className="text-destructive" role="alert">
          {state.message}
        </p>
      )}
      <SubmitButton className="public-report-submit" pendingLabel="Enviando…">
        Enviar reporte
      </SubmitButton>
    </form>
  );
}
