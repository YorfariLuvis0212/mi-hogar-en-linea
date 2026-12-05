"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const toastId = "form-validation";

function validationMessage(field: FormControl): string {
  const { validity } = field;
  if (validity.valueMissing) return "Completa este campo para continuar.";
  if (field instanceof HTMLInputElement) {
    if (validity.typeMismatch && field.type === "email") {
      return "Escribe un correo válido, por ejemplo nombre@correo.co.";
    }
    if (validity.typeMismatch && field.type === "url") {
      return "Escribe una dirección web válida.";
    }
    if (validity.rangeUnderflow) return `El valor mínimo es ${field.min}.`;
    if (validity.rangeOverflow) return `El valor máximo es ${field.max}.`;
    if (validity.badInput || validity.stepMismatch) {
      return "Revisa el número e ingresa un valor válido.";
    }
  }
  if ("minLength" in field && validity.tooShort) {
    return `Escribe al menos ${field.minLength} caracteres.`;
  }
  if ("maxLength" in field && validity.tooLong) {
    return `Escribe hasta ${field.maxLength} caracteres.`;
  }
  return "Revisa el formato de este campo.";
}

export function FormValidationFeedback() {
  const pathname = usePathname();

  useEffect(() => {
    let pendingFeedback: number | undefined;
    let activeField: FormControl | null = null;
    let addedAriaInvalid = false;

    function resetField() {
      if (!activeField) return;
      delete activeField.dataset.validationInvalid;
      if (addedAriaInvalid) activeField.removeAttribute("aria-invalid");
      activeField = null;
      addedAriaInvalid = false;
    }

    function showFeedback(event: Event) {
      const field = event.target;
      if (
        !(
          field instanceof HTMLInputElement ||
          field instanceof HTMLTextAreaElement ||
          field instanceof HTMLSelectElement
        ) ||
        !field.form
      )
        return;

      event.preventDefault();
      if (pendingFeedback !== undefined) return;

      pendingFeedback = window.setTimeout(() => {
        pendingFeedback = undefined;
        if (!field.isConnected) return;

        resetField();
        activeField = field;
        field.dataset.validationInvalid = "";
        addedAriaInvalid = !field.hasAttribute("aria-invalid");
        if (addedAriaInvalid) field.setAttribute("aria-invalid", "true");
        field.focus();
        const label = field.labels?.[0]?.textContent?.trim();
        toast.error(label || "Revisa el formulario", {
          id: toastId,
          description: validationMessage(field),
        });
      }, 0);
    }

    function clearFeedback(event: Event) {
      if (
        activeField &&
        event.target === activeField &&
        activeField.validity.valid
      ) {
        resetField();
        toast.dismiss(toastId);
      }
    }

    document.addEventListener("invalid", showFeedback, true);
    document.addEventListener("input", clearFeedback);
    document.addEventListener("change", clearFeedback);
    return () => {
      document.removeEventListener("invalid", showFeedback, true);
      document.removeEventListener("input", clearFeedback);
      document.removeEventListener("change", clearFeedback);
      window.clearTimeout(pendingFeedback);
      if (activeField) {
        resetField();
        toast.dismiss(toastId);
      }
    };
  }, [pathname]);

  return null;
}
