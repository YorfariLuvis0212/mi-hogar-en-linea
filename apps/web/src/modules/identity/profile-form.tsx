"use client";

import {
  BadgeCheck,
  Building2,
  Camera,
  Check,
  Clock3,
  Trash2,
  UserRound,
} from "lucide-react";
import { useActionState, useRef, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { AppAvatar } from "@/components/ui/app-avatar";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/forms/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { compressImage } from "@/lib/browser-image";
import { initialFormState } from "@/lib/form";
import { updateProfileAction } from "@/modules/identity/actions";

type AccountType = "PERSON" | "AGENCY";
type AccountIntent = "RENT" | "LIST" | "BOTH";

type ProfileFormProps = {
  defaultName: string;
  defaultPhone: string;
  defaultAccountType: AccountType;
  defaultIntent: AccountIntent;
  defaultLegalName: string;
  defaultNit: string;
  defaultCompanyAddress: string;
  defaultBio: string;
  defaultCity: string;
  defaultNeighborhood: string;
  currentPhoto?: string;
  seed: string;
  verified: boolean;
  verifiedLabel?: string;
};

const accountTypes = [
  {
    value: "PERSON",
    label: "Persona",
    description: "Publico mi vivienda o busco arriendo.",
    icon: UserRound,
  },
  {
    value: "AGENCY",
    label: "Inmobiliaria",
    description: "Gestiono inmuebles de terceros.",
    icon: Building2,
  },
] as const;

const intents = [
  { value: "RENT", label: "Buscar arriendo" },
  { value: "LIST", label: "Publicar vivienda" },
  { value: "BOTH", label: "Ambas cosas" },
] as const;

export function ProfileForm({
  defaultName,
  defaultPhone,
  defaultAccountType,
  defaultIntent,
  defaultLegalName,
  defaultNit,
  defaultCompanyAddress,
  defaultBio,
  defaultCity,
  defaultNeighborhood,
  currentPhoto,
  seed,
  verified,
  verifiedLabel,
}: ProfileFormProps) {
  const [state, formAction, saving] = useActionState(
    updateProfileAction,
    initialFormState,
  );

  const [initialValues] = useState(() => ({
    name: defaultName,
    phone: defaultPhone,
    accountType: defaultAccountType,
    intent: defaultIntent,
    legalName: defaultLegalName,
    nit: defaultNit,
    companyAddress: defaultCompanyAddress,
    bio: defaultBio,
    city: defaultCity,
    neighborhood: defaultNeighborhood,
  }));
  const [values, setValues] = useState(initialValues);
  const [picture, setPicture] = useState<string | null>();
  const [processing, setProcessing] = useState(false);
  const [photoError, setPhotoError] = useState<string>();
  const fileInput = useRef<HTMLInputElement>(null);
  const busy = saving || processing;
  const photo = picture === undefined ? currentPhoto : (picture ?? undefined);
  const photoChanged = (photo ?? "") !== (currentPhoto ?? "");
  const photoAction = photoChanged ? (photo ? "replace" : "remove") : "keep";
  const changed =
    JSON.stringify(values) !== JSON.stringify(initialValues) || photoChanged;
  const isAgency = values.accountType === "AGENCY";

  function setValue<K extends keyof typeof values>(
    key: K,
    value: (typeof values)[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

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
      <h2 id="profile-details-title">Datos del perfil</h2>
      <div className="profile-avatar-row">
        <AppAvatar
          seed={seed}
          name={values.name || defaultName}
          photo={photo}
          label=""
          size={64}
        />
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

      <section className="profile-section">
        <h3>Tipo de cuenta</h3>
        <fieldset className="access-choice">
          <legend className="sr-only">Tipo de cuenta</legend>
          <div className="access-choice-grid">
            {accountTypes.map((option) => (
              <label key={option.value} className="access-choice-card">
                <input
                  type="radio"
                  name="accountType"
                  value={option.value}
                  checked={values.accountType === option.value}
                  onChange={() => setValue("accountType", option.value)}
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
            {intents.map((option) => (
              <label key={option.value} className="access-choice-pill">
                <input
                  type="radio"
                  name="intent"
                  value={option.value}
                  checked={values.intent === option.value}
                  onChange={() => setValue("intent", option.value)}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>
          {state.fieldErrors?.intent?.[0] ? (
            <p className="access-field-error" role="alert">
              {state.fieldErrors.intent[0]}
            </p>
          ) : null}
        </fieldset>
      </section>

      <section className="profile-section">
        <h3>Datos de contacto</h3>
        <div className="profile-fields">
          <FormField
            id="profile-name"
            label={isAgency ? "Nombre comercial" : "Nombre completo"}
            error={state.fieldErrors?.name?.[0]}
          >
            <Input
              id="profile-name"
              name="name"
              required
              minLength={2}
              maxLength={80}
              autoComplete={isAgency ? "organization" : "name"}
              value={values.name}
              onChange={(event) => setValue("name", event.target.value)}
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
              value={values.phone}
              onChange={(event) => setValue("phone", event.target.value)}
              placeholder="+57 300 000 0000"
              readOnly={busy}
            />
          </FormField>
          <FormField
            id="profile-city"
            label="Ciudad"
            hint="Opcional"
            error={state.fieldErrors?.city?.[0]}
          >
            <Input
              id="profile-city"
              name="city"
              maxLength={60}
              autoComplete="address-level2"
              value={values.city}
              onChange={(event) => setValue("city", event.target.value)}
              placeholder="Quibdó"
              readOnly={busy}
            />
          </FormField>
          <FormField
            id="profile-neighborhood"
            label="Barrio"
            hint="Opcional"
            error={state.fieldErrors?.neighborhood?.[0]}
          >
            <Input
              id="profile-neighborhood"
              name="neighborhood"
              maxLength={80}
              autoComplete="address-level3"
              value={values.neighborhood}
              onChange={(event) => setValue("neighborhood", event.target.value)}
              placeholder="Centro"
              readOnly={busy}
            />
          </FormField>
        </div>
      </section>

      {isAgency ? (
        <section className="profile-section" aria-labelledby="agency-title">
          <div className="profile-section-head">
            <h3 id="agency-title">Datos de la inmobiliaria</h3>
            <p
              className="profile-verification"
              data-verified={verified || undefined}
            >
              {verified ? (
                <>
                  <BadgeCheck size={16} aria-hidden="true" /> Verificada
                  {verifiedLabel ? ` · ${verifiedLabel}` : ""}
                </>
              ) : (
                <>
                  <Clock3 size={16} aria-hidden="true" /> Verificación pendiente
                </>
              )}
            </p>
          </div>
          <div className="profile-fields">
            <FormField
              id="profile-legal-name"
              label="Razón social"
              error={state.fieldErrors?.legalName?.[0]}
            >
              <Input
                id="profile-legal-name"
                name="legalName"
                maxLength={120}
                autoComplete="organization"
                value={values.legalName}
                onChange={(event) => setValue("legalName", event.target.value)}
                readOnly={busy}
              />
            </FormField>
            <FormField
              id="profile-nit"
              label="NIT"
              hint="Con o sin dígito de verificación."
              error={state.fieldErrors?.nit?.[0]}
            >
              <Input
                id="profile-nit"
                name="nit"
                inputMode="numeric"
                maxLength={12}
                placeholder="900123456-7"
                value={values.nit}
                onChange={(event) => setValue("nit", event.target.value)}
                readOnly={busy}
              />
            </FormField>
            <div className="profile-field-wide">
              <FormField
                id="profile-company-address"
                label="Dirección comercial"
                error={state.fieldErrors?.companyAddress?.[0]}
              >
                <Input
                  id="profile-company-address"
                  name="companyAddress"
                  maxLength={160}
                  autoComplete="street-address"
                  value={values.companyAddress}
                  onChange={(event) =>
                    setValue("companyAddress", event.target.value)
                  }
                  readOnly={busy}
                />
              </FormField>
            </div>
          </div>
          {!verified ? (
            <p className="profile-section-note">
              Mientras se verifica, tu cuenta funciona con normalidad. La
              insignia aparece en las fichas cuando el equipo confirma los
              datos.
            </p>
          ) : null}
        </section>
      ) : (
        <input type="hidden" name="legalName" value="" />
      )}

      <section className="profile-section">
        <h3>Sobre ti</h3>
        <FormField
          id="profile-bio"
          label="Presentación"
          hint="Máximo 300 caracteres. Se muestra en tu perfil público."
          error={state.fieldErrors?.bio?.[0]}
        >
          <Textarea
            id="profile-bio"
            name="bio"
            rows={3}
            maxLength={300}
            value={values.bio}
            onChange={(event) => setValue("bio", event.target.value)}
            placeholder="Cuéntale a las personas cómo trabajas y qué pueden esperar de ti."
            readOnly={busy}
          />
        </FormField>
        <div className="profile-counter" aria-hidden="true">
          {values.bio.length}/300
        </div>
      </section>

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
