"use client";

import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { CheckIcon } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { initialFormState } from "@/lib/form";
import { loginAction } from "@/modules/identity/actions";
import { PasswordInput } from "@/modules/identity/password-input";

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const [state, action] = useActionState(loginAction, initialFormState);

  const [email, setEmail] = React.useState("");
  return (
    <form action={action} className="access-form">
      <input type="hidden" name="redirect" value={redirectTo} />

      {state.message ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <FormField
        id="email"
        label="Correo electrónico"
        error={state.fieldErrors?.email?.[0]}
      >
        <Input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
      </FormField>

      <FormField
        id="password"
        label="Contraseña"
        error={state.fieldErrors?.password?.[0]}
      >
        <PasswordInput
          id="password"
          name="password"
          autoComplete="current-password"
          required
        />
      </FormField>

      <div className="access-form-options">
        <label className="remember-session flex min-h-11 items-center gap-2">
          <input
            className="sr-only"
            type="checkbox"
            name="rememberMe"
            defaultChecked
          />
          <span aria-hidden="true">
            <CheckIcon size={14} />
          </span>
          Recordar sesión
        </label>
        <Link
          href={
            redirectTo === "/panel"
              ? "/recuperar-contrasena"
              : "/recuperar-contrasena?redirect=" +
                encodeURIComponent(redirectTo)
          }
          className="text-link"
        >
          Olvidé mi contraseña
        </Link>
      </div>
      <SubmitButton className="access-submit w-full" pendingLabel="Ingresando…">
        Iniciar sesión
      </SubmitButton>
    </form>
  );
}
