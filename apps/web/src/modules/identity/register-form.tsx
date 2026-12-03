"use client";

import * as React from "react";
import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { initialFormState } from "@/lib/form";
import { registerAction } from "@/modules/identity/actions";
import { PasswordInput } from "@/modules/identity/password-input";

export function RegisterForm({ redirectTo }: { redirectTo: string }) {
  const [state, action] = useActionState(registerAction, initialFormState);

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
  return (
    <form action={action} className="access-form">
      <input type="hidden" name="redirect" value={redirectTo} />

      {state.message ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <FormField
        id="name"
        label="Nombre completo"
        error={state.fieldErrors?.name?.[0]}
      >
        <Input
          id="name"
          name="name"
          {...field("name")}
          autoComplete="name"
          required
        />
      </FormField>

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

      <SubmitButton
        className="access-submit w-full"
        pendingLabel="Creando cuenta…"
      >
        Crear cuenta
      </SubmitButton>
    </form>
  );
}
