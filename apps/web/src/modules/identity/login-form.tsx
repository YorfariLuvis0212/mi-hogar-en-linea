"use client";

import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { FormField } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { initialFormState } from "@/lib/form";
import { loginAction } from "@/modules/identity/actions";

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const [state, action] = useActionState(loginAction, initialFormState);

  const [visible, setVisible] = React.useState(false);
  const [email, setEmail] = React.useState("");
  return (
    <form action={action} className="space-y-4">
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
        <Input
          id="password"
          name="password"
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          required
        />
      </FormField>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" name="rememberMe" defaultChecked />
          Recordar sesión
        </label>
        <button
          type="button"
          className="text-link"
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        </button>
      </div>
      <Link href="/recuperar-contrasena" className="text-link">
        Recuperar contraseña
      </Link>
      <SubmitButton className="w-full" pendingLabel="Ingresando…">
        Iniciar sesión
      </SubmitButton>

      <p className="text-muted-foreground text-center text-sm">
        ¿No tienes cuenta?{" "}
        <Link
          href={"/registro?redirect=" + encodeURIComponent(redirectTo)}
          className="text-primary font-medium hover:underline"
        >
          Crear una cuenta
        </Link>
      </p>
    </form>
  );
}
