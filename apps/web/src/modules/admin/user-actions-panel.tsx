"use client";

import { BadgeCheck, ShieldAlert, ShieldCheck } from "lucide-react";
import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { initialFormState } from "@/lib/form";
import {
  setUserRoleAction,
  setUserVerificationAction,
  updateUserStatusAction,
} from "@/modules/admin/user-actions";

type UserActionsPanelProps = {
  userId: string;
  version: string;
  status: string;
  role: string;
  accountType: string;
  verified: boolean;
  canChangeRole: boolean;
};

function Feedback({
  state,
}: {
  state: { status: string; message?: string };
}) {
  if (!state.message) return null;
  if (state.status === "success") {
    return (
      <p className="admin-user-feedback" role="status">
        {state.message}
      </p>
    );
  }
  return (
    <Alert variant="destructive">
      <AlertDescription>{state.message}</AlertDescription>
    </Alert>
  );
}

export function UserActionsPanel({
  userId,
  version,
  status,
  role,
  accountType,
  verified,
  canChangeRole,
}: UserActionsPanelProps) {
  const [statusState, statusAction, statusPending] = useActionState(
    updateUserStatusAction,
    initialFormState,
  );
  const [verifyState, verifyAction, verifyPending] = useActionState(
    setUserVerificationAction,
    initialFormState,
  );
  const [roleState, roleAction, rolePending] = useActionState(
    setUserRoleAction,
    initialFormState,
  );
  const [confirming, setConfirming] = useState(false);
  const active = status === "ACTIVE";

  return (
    <div className="admin-user-actions">
      <section aria-labelledby="user-status-title">
        <h4 id="user-status-title">Acceso a la cuenta</h4>
        <p>
          {active
            ? "Suspender cierra todas las sesiones y bloquea el ingreso hasta que se reactive."
            : "La cuenta está bloqueada. Reactívala para que la persona pueda volver a ingresar."}
        </p>

        {active ? (
          confirming ? (
            <form action={statusAction} className="admin-user-action-form">
              <input type="hidden" name="userId" value={userId} />
              <input type="hidden" name="version" value={version} />
              <input type="hidden" name="status" value="SUSPENDED" />
              <label htmlFor="user-status-reason">
                Motivo de la suspensión
              </label>
              <Textarea
                id="user-status-reason"
                name="reason"
                rows={3}
                minLength={10}
                maxLength={300}
                required
                placeholder="Explica qué ocurrió y qué debe corregir la persona."
              />
              {statusState.fieldErrors?.reason?.[0] ? (
                <p className="text-destructive" role="alert">
                  {statusState.fieldErrors.reason[0]}
                </p>
              ) : null}
              <Feedback state={statusState} />
              <div className="admin-user-action-buttons">
                <Button type="submit" variant="destructive" disabled={statusPending}>
                  <ShieldAlert aria-hidden="true" />
                  {statusPending ? "Suspendiendo…" : "Confirmar suspensión"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setConfirming(false)}
                  disabled={statusPending}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          ) : (
            <>
              <Feedback state={statusState} />
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirming(true)}
              >
                <ShieldAlert aria-hidden="true" /> Suspender cuenta
              </Button>
            </>
          )
        ) : (
          <form action={statusAction} className="admin-user-action-form">
            <input type="hidden" name="userId" value={userId} />
            <input type="hidden" name="version" value={version} />
            <input type="hidden" name="status" value="ACTIVE" />
            <Feedback state={statusState} />
            <Button type="submit" disabled={statusPending}>
              <ShieldCheck aria-hidden="true" />
              {statusPending ? "Reactivando…" : "Reactivar cuenta"}
            </Button>
          </form>
        )}
      </section>

      {accountType === "AGENCY" ? (
        <section aria-labelledby="user-verify-title">
          <h4 id="user-verify-title">Verificación de inmobiliaria</h4>
          <p>
            La insignia aparece en las fichas y en el perfil cuando los datos
            comerciales están confirmados.
          </p>
          <form action={verifyAction} className="admin-user-action-form">
            <input type="hidden" name="userId" value={userId} />
            <input type="hidden" name="version" value={version} />
            <input type="hidden" name="verified" value={verified ? "false" : "true"} />
            <Feedback state={verifyState} />
            <Button
              type="submit"
              variant={verified ? "outline" : "default"}
              disabled={verifyPending}
            >
              <BadgeCheck aria-hidden="true" />
              {verifyPending
                ? "Guardando…"
                : verified
                  ? "Retirar verificación"
                  : "Verificar inmobiliaria"}
            </Button>
          </form>
        </section>
      ) : null}

      {canChangeRole ? (
        <section aria-labelledby="user-role-title">
          <h4 id="user-role-title">Rol en la plataforma</h4>
          <p>
            Los administradores pueden moderar publicaciones y reportes. No
            pueden modificar otras cuentas administrativas.
          </p>
          <form action={roleAction} className="admin-user-action-form">
            <input type="hidden" name="userId" value={userId} />
            <input type="hidden" name="version" value={version} />
            <label htmlFor="user-role">Rol</label>
            <select
              id="user-role"
              name="role"
              defaultValue={role}
              className="admin-select"
            >
              <option value="USER">Usuario</option>
              <option value="ADMIN">Administrador</option>
            </select>
            <Feedback state={roleState} />
            <Button type="submit" variant="outline" disabled={rolePending}>
              {rolePending ? "Guardando…" : "Guardar rol"}
            </Button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
