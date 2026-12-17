"use client";

import * as React from "react";
import { useActionState } from "react";
import Link from "next/link";
import { Building2Icon, UserRoundIcon } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { initialFormState } from "@/lib/form";
import { registerAction } from "@/modules/identity/actions";
import { PasswordInput } from "@/modules/identity/password-input";

const accountTypes = [
  {
    value: "PERSON",
    label: "Persona",
    description: "Busco arriendo o publico mi vivienda.",
    icon: UserRoundIcon,
  },
  {
    value: "AGENCY",
    label: "Inmobiliaria",
    description: "Gestiono varios inmuebles de terceros.",
    icon: Building2Icon,
  },
] as const;

const intents = [
  { value: "RENT", label: "Buscar arriendo" },
  { value: "LIST", label: "Publicar vivienda" },
  { value: "BOTH", label: "Ambas cosas" },
] as const;

export function RegisterForm({ redirectTo }: { redirectTo: string }) {
  const [state, action] = useActionState(registerAction, initialFormState);
  const [accountType, setAccountType] = React.useState<"PERSON" | "AGENCY">(
    "PERSON",
  );

  const [values, setValues] = React.useState({
    name: "",
    email: "",
    phone: "",
  });
  const field = (key: keyof typeof values) => ({
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setValues({ ...values, [key]: e.target.value }),
  });

  const isAgency = accountType === "AGENCY";
  const visibleIntents = isAgency
    ? intents.filter((option) => option.value === "LIST")
    : intents;

  return (
    <form action={action} className="access-form">
      <input type="hidden" name="redirect" value={redirectTo} />

      {state.message ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <fieldset className="access-choice">
        <legend>Tipo de cuenta</legend>
        <div className="access-choice-grid">
          {accountTypes.map((option) => (
            <label key={option.value} className="access-choice-card">
              <input
                type="radio"
                name="accountType"
                value={option.value}
                checked={accountType === option.value}
                onChange={() => setAccountType(option.value)}
                className="sr-only"
              />
              <option.icon size={19} aria-hidden="true" />
              <span>
                <strong>{option.label}</strong>
                <small>{option.description}</small>
              </span>
            </label>
          ))}
        </div>
        {state.fieldErrors?.accountType?.[0] ? (
          <p className="access-field-error" role="alert">
            {state.fieldErrors.accountType[0]}
          </p>
        ) : null}
      </fieldset>

      <fieldset className="access-choice">
        <legend>¿Qué quieres hacer?</legend>
        <div className="access-choice-pills">
          {visibleIntents.map((option) => (
            <label key={option.value} className="access-choice-pill">
              <input
                type="radio"
                name="intent"
                value={option.value}
                defaultChecked={
                  isAgency ? option.value === "LIST" : option.value === "BOTH"
                }
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
        {isAgency ? (
          <p className="profile-section-note">
            Las inmobiliarias publican inmuebles. Puedes explorar el catálogo
            público, pero la búsqueda de arriendo es para cuentas personales.
          </p>
        ) : null}
      </fieldset>

      <FormField
        id="name"
        label={isAgency ? "Nombre comercial" : "Nombre completo"}
        error={state.fieldErrors?.name?.[0]}
      >
        <Input
          id="name"
          name="name"
          {...field("name")}
          autoComplete={isAgency ? "organization" : "name"}
          required
        />
      </FormField>

      {isAgency ? (
        <div className="access-agency-fields">
          <FormField
            id="legalName"
            label="Razón social"
            error={state.fieldErrors?.legalName?.[0]}
          >
            <Input
              id="legalName"
              name="legalName"
              maxLength={120}
              autoComplete="organization"
              required
            />
          </FormField>
          <FormField
            id="nit"
            label="NIT"
            hint="Con o sin dígito de verificación."
            error={state.fieldErrors?.nit?.[0]}
          >
            <Input
              id="nit"
              name="nit"
              inputMode="numeric"
              maxLength={12}
              placeholder="900123456-7"
              required
            />
          </FormField>
        </div>
      ) : null}

      <FormField
        id="email"
        label="Correo electrónico"
        error={state.fieldErrors?.email?.[0]}
      >
        <Input
          id="email"
          name="email"
          {...field("email")}
          type="email"
          autoComplete="email"
          required
        />
      </FormField>

      <FormField
        id="phone"
        label="Teléfono (opcional)"
        hint="No aparece en la ficha pública."
        error={state.fieldErrors?.phone?.[0]}
      >
        <Input
          id="phone"
          name="phone"
          {...field("phone")}
          type="tel"
          autoComplete="tel"
          placeholder="+57 300 000 0000"
        />
      </FormField>

      <FormField
        id="password"
        label="Contraseña"
        hint="Mínimo 8 caracteres."
        error={state.fieldErrors?.password?.[0]}
      >
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </FormField>

      <div className="access-terms">
        <Checkbox
          id="acceptedTerms"
          name="acceptedTerms"
          value="on"
          aria-describedby="terms-hint"
        />
        <label id="terms-hint" htmlFor="acceptedTerms">
          Acepto los{" "}
          <Link href="/terminos" target="_blank">
            términos
          </Link>{" "}
          y la{" "}
          <Link href="/privacidad" target="_blank">
            política de tratamiento de datos
          </Link>
          .
        </label>
      </div>
      {state.fieldErrors?.acceptedTerms?.[0] ? (
        <p className="access-field-error" role="alert">
          {state.fieldErrors.acceptedTerms[0]}
        </p>
      ) : null}

      <SubmitButton
        className="access-submit w-full"
        pendingLabel="Creando cuenta…"
      >
        Crear cuenta
      </SubmitButton>
    </form>
  );
}
