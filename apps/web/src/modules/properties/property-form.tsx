"use client";

import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { FormField } from "@/components/forms/form-field";
import { LocationPicker } from "@/components/forms/location-picker";
import { SubmitButton } from "@/components/forms/submit-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyInput } from "@/components/forms/currency-input";
import { PhotoUploader } from "@/components/forms/photo-uploader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldSelect } from "@/components/forms/field-select";
import { Textarea } from "@/components/ui/textarea";
import { initialFormState } from "@/lib/form";
import {
  createPropertyAction,
  updatePropertyAction,
} from "@/modules/properties/actions";
import {
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
  type PropertyTypeValue,
} from "@mh/contracts";

export type PropertyFormValues = {
  title: string;
  description: string;
  type: PropertyTypeValue;
  price: string;
  bedrooms: number;
  bathrooms: number;
  parkingSpaces: number;
  areaM2: number | null;
  city: string;
  neighborhood: string;
  addressLine: string | null;
  latitude: number | null;
  longitude: number | null;
  imageUrls: string;
};

const EMPTY_VALUES: PropertyFormValues = {
  title: "",
  description: "",
  type: "APARTMENT",
  price: "",
  bedrooms: 1,
  bathrooms: 1,
  parkingSpaces: 0,
  areaM2: null,
  city: "Quibdó",
  neighborhood: "",
  addressLine: "",
  latitude: null,
  longitude: null,
  imageUrls: "",
};

type PropertyFormProps = {
  mode: "create" | "edit";
  propertyId?: string;
  defaultValues?: Partial<PropertyFormValues>;
};

export function PropertyForm({
  mode,
  propertyId,
  defaultValues,
}: PropertyFormProps) {
  const values = { ...EMPTY_VALUES, ...defaultValues };
  const action =
    mode === "create" ? createPropertyAction : updatePropertyAction;
  const [state, formAction] = useActionState(action, initialFormState);
  const [processingPhotos, setProcessingPhotos] = useState(false);

  const errorFor = (field: keyof PropertyFormValues) =>
    state.fieldErrors?.[field]?.[0];

  return (
    <form
      action={formAction}
      className="property-editor"
      onSubmit={(event) => {
        if (processingPhotos) event.preventDefault();
      }}
    >
      {propertyId ? (
        <input type="hidden" name="propertyId" value={propertyId} />
      ) : null}

      {state.status === "error" && state.message ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Información básica</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField
            id="title"
            label="Título de la publicación"
            error={errorFor("title")}
          >
            <Input
              id="title"
              name="title"
              required
              maxLength={120}
              defaultValue={values.title}
              placeholder="Apartamento 2 habitaciones cerca al Malecón"
            />
          </FormField>

          <FormField
            id="description"
            label="Descripción"
            error={errorFor("description")}
          >
            <Textarea
              id="description"
              name="description"
              required
              rows={6}
              maxLength={4000}
              defaultValue={values.description}
              placeholder="Describe el estado del inmueble, servicios incluidos, condiciones…"
            />
          </FormField>

          <div className="property-editor-pair">
            <FormField
              id="type"
              label="Tipo de inmueble"
              error={errorFor("type")}
            >
              <FieldSelect
                id="type"
                name="type"
                defaultValue={values.type}
                options={PROPERTY_TYPES.map((value) => ({
                  value,
                  label: PROPERTY_TYPE_LABELS[value],
                }))}
                required
              />
            </FormField>

            <FormField
              id="price"
              label="Canon mensual (COP)"
              hint="Escribe el monto en pesos; se muestran separadores de miles."
              error={errorFor("price")}
            >
              <CurrencyInput
                id="price"
                name="price"
                required
                defaultValue={values.price}
                placeholder="950.000"
              />
            </FormField>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Características</CardTitle>
        </CardHeader>
        <CardContent className="property-editor-facts">
          <FormField
            id="bedrooms"
            label="Habitaciones"
            error={errorFor("bedrooms")}
          >
            <Input
              id="bedrooms"
              name="bedrooms"
              type="number"
              min={0}
              max={30}
              defaultValue={values.bedrooms}
            />
          </FormField>
          <FormField id="bathrooms" label="Baños" error={errorFor("bathrooms")}>
            <Input
              id="bathrooms"
              name="bathrooms"
              type="number"
              min={0}
              max={30}
              defaultValue={values.bathrooms}
            />
          </FormField>
          <FormField
            id="parkingSpaces"
            label="Parqueaderos"
            error={errorFor("parkingSpaces")}
          >
            <Input
              id="parkingSpaces"
              name="parkingSpaces"
              type="number"
              min={0}
              max={30}
              defaultValue={values.parkingSpaces}
            />
          </FormField>
          <FormField id="areaM2" label="Área (m²)" error={errorFor("areaM2")}>
            <Input
              id="areaM2"
              name="areaM2"
              type="number"
              min={0}
              max={5000}
              defaultValue={values.areaM2 ?? ""}
            />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ubicación</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="property-editor-pair">
            <FormField id="city" label="Ciudad" error={errorFor("city")}>
              <Input
                id="city"
                name="city"
                required
                defaultValue={values.city}
              />
            </FormField>
            <FormField
              id="neighborhood"
              label="Barrio"
              error={errorFor("neighborhood")}
            >
              <Input
                id="neighborhood"
                name="neighborhood"
                required
                defaultValue={values.neighborhood}
                placeholder="Centro"
              />
            </FormField>
          </div>

          <FormField
            id="addressLine"
            label="Dirección exacta (privada)"
            hint="Solo la verán tú y los moderadores. No se publica en el catálogo."
            error={errorFor("addressLine")}
          >
            <Input
              id="addressLine"
              name="addressLine"
              maxLength={160}
              defaultValue={values.addressLine ?? ""}
              placeholder="Calle 25 # 4-30, apto 302"
            />
          </FormField>

          <div className="space-y-1.5">
            <Label id="location-label">Ubicación en el mapa</Label>
            <LocationPicker
              initial={
                values.latitude != null && values.longitude != null
                  ? { lat: values.latitude, lng: values.longitude }
                  : null
              }
            />
            <p className="text-muted-foreground text-xs">
              El pin se publica como referencia del sector y ayuda a abrir la
              ubicación en un mapa. La dirección exacta sigue siendo privada.
            </p>
            {errorFor("latitude") ? (
              <p className="text-destructive text-xs" role="alert">
                {errorFor("latitude")}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Fotografías</CardTitle>
        </CardHeader>
        <CardContent>
          <FormField
            id="imageUrls"
            label="Fotografías de la vivienda"
            error={errorFor("imageUrls")}
          >
            <PhotoUploader
              id="imageUrls"
              name="imageUrls"
              aria-labelledby="imageUrls-label"
              defaultValue={values.imageUrls}
              onBusyChange={setProcessingPhotos}
            />
          </FormField>
        </CardContent>
      </Card>

      <div className="property-editor-submit">
        <SubmitButton
          disabled={processingPhotos}
          pendingLabel={mode === "create" ? "Publicando…" : "Guardando…"}
        >
          {processingPhotos
            ? "Procesando fotografías…"
            : mode === "create"
              ? "Publicar inmueble"
              : "Guardar cambios"}
        </SubmitButton>
        <p className="text-muted-foreground text-xs">
          Toda publicación pasa por revisión antes de ser visible al público.
        </p>
      </div>
    </form>
  );
}
