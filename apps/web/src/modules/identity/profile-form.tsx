"use client";

import { Camera, Check, Trash2 } from "lucide-react";
import { useActionState, useRef, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { AppAvatar } from "@/components/ui/app-avatar";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/forms/form-field";
import { Input } from "@/components/ui/input";
import { compressImage } from "@/lib/browser-image";
import { initialFormState } from "@/lib/form";
import { updateProfileAction } from "@/modules/identity/actions";

type ProfileFormProps = {
  defaultName: string;
  defaultPhone: string;
  currentPhoto?: string;
  seed: string;
};

export function ProfileForm({
  defaultName,
  defaultPhone,
  currentPhoto,
  seed,
}: ProfileFormProps) {
  const [state, formAction, saving] = useActionState(
    updateProfileAction,
    initialFormState,
  );
  const [name, setName] = useState<string>();
  const [phone, setPhone] = useState<string>();
  const [picture, setPicture] = useState<string | null>();
  const [processing, setProcessing] = useState(false);
  const [photoError, setPhotoError] = useState<string>();
  const fileInput = useRef<HTMLInputElement>(null);
  const busy = saving || processing;
  const photo = picture === undefined ? currentPhoto : (picture ?? undefined);
  const photoChanged = (photo ?? "") !== (currentPhoto ?? "");
  const photoAction = photoChanged ? (photo ? "replace" : "remove") : "keep";
  const changed =
    (name?.trim() !== undefined && name.trim() !== defaultName) ||
    (phone?.trim() !== undefined && phone.trim() !== defaultPhone) ||
    photoChanged;

  async function selectPhoto(file?: File) {
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 8 * 1024 * 1024
    ) {
      setPhotoError("Selecciona una imagen JPG, PNG o WebP de hasta 8 MB.");
      return;
    }

    setPhotoError(undefined);
    setProcessing(true);
    try {
      setPicture(
        await compressImage(file, { longestSide: 384, maxLength: 160_000 }),
      );
    } catch {
      setPhotoError("No pudimos leer esa imagen. Prueba con otra fotografía.");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <form
      action={formAction}
      className="profile-edit"
      aria-labelledby="profile-details-title"
    >
      <h2 id="profile-details-title">Datos personales</h2>
      <div className="profile-avatar-row">
        <AppAvatar seed={seed} photo={photo} label="" size={64} />
        <div>
          <h3>Foto de perfil</h3>
          <p>Se muestra junto a tu nombre en publicaciones y mensajes.</p>
          <div className="profile-avatar-actions">
            <input
              ref={fileInput}
              type="file"
              hidden
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                void selectPhoto(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInput.current?.click()}
              disabled={busy}
            >
              <Camera aria-hidden="true" />{" "}
              {processing
                ? "Preparando…"
                : photo
                  ? "Cambiar foto"
                  : "Subir foto"}
            </Button>
            {photo && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setPicture(null);
                  setPhotoError(undefined);
                }}
                disabled={busy}
              >
                <Trash2 aria-hidden="true" /> Quitar foto
              </Button>
            )}
          </div>
          {(photoError || state.fieldErrors?.photo?.[0]) && (
            <p className="text-destructive" role="alert">
              {photoError || state.fieldErrors?.photo?.[0]}
            </p>
          )}
        </div>
      </div>

      <input type="hidden" name="photoAction" value={photoAction} />
      {photoAction === "replace" && (
        <input type="hidden" name="photo" value={photo} />
      )}

      <div className="profile-fields">
        <FormField
          id="profile-name"
          label="Nombre completo"
          error={state.fieldErrors?.name?.[0]}
        >
          <Input
            id="profile-name"
            name="name"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            value={name ?? defaultName}
            onChange={(event) => setName(event.target.value)}
            readOnly={busy}
          />
        </FormField>
        <FormField
          id="profile-phone"
          label="Teléfono"
          hint="Opcional"
          error={state.fieldErrors?.phone?.[0]}
        >
          <Input
            id="profile-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={20}
            value={phone ?? defaultPhone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+57 300 000 0000"
            readOnly={busy}
          />
        </FormField>
      </div>

      <div className="profile-save">
        <Button type="submit" disabled={busy || !changed}>
          {saving ? "Guardando…" : "Guardar cambios"}
        </Button>
        {state.status === "success" && !changed && (
          <p role="status">
            <Check size={16} aria-hidden="true" /> Cambios guardados
          </p>
        )}
      </div>
      {state.status === "error" && state.message && (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
    </form>
  );
}
