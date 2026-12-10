import { z } from "zod";

import { ROLES } from "./roles";

export const ACCOUNT_TYPES = ["PERSON", "AGENCY"] as const;
export const ACCOUNT_INTENTS = ["RENT", "LIST", "BOTH"] as const;

export const ACCOUNT_TYPE_LABELS: Record<(typeof ACCOUNT_TYPES)[number], string> =
  {
    PERSON: "Persona",
    AGENCY: "Inmobiliaria",
  };

export const ACCOUNT_INTENT_LABELS: Record<
  (typeof ACCOUNT_INTENTS)[number],
  string
> = {
  RENT: "Busco arrendar",
  LIST: "Quiero publicar",
  BOTH: "Busco y publico",
};

const NIT_PATTERN = /^\d{8,10}-?\d?$/;

const phoneField = z
  .string()
  .trim()
  .regex(/^[0-9+\s-]{7,20}$/, "Teléfono inválido")
  .optional()
  .or(z.literal(""));

const legalNameField = z.string().trim().max(120).optional().or(z.literal(""));
const nitField = z
  .string()
  .trim()
  .regex(NIT_PATTERN, "Escribe un NIT válido, por ejemplo 900123456-7")
  .optional()
  .or(z.literal(""));
const companyAddressField = z
  .string()
  .trim()
  .max(160)
  .optional()
  .or(z.literal(""));
const bioField = z.string().trim().max(300).optional().or(z.literal(""));
const cityField = z.string().trim().max(60).optional().or(z.literal(""));
const neighborhoodField = z
  .string()
  .trim()
  .max(80)
  .optional()
  .or(z.literal(""));

type AgencyIdentity = {
  accountType: (typeof ACCOUNT_TYPES)[number];
  legalName?: string;
  nit?: string;
  companyAddress?: string;
};

/**
 * Una inmobiliaria necesita razón social y NIT; el perfil completo también
 * exige dirección comercial. La validación vive aquí para que registro, perfil
 * y servidor usen la misma regla.
 */
function refineAgency(
  data: AgencyIdentity,
  ctx: z.RefinementCtx,
  requireAddress: boolean,
) {
  if (data.accountType !== "AGENCY") return;

  if (!data.legalName?.trim()) {
    ctx.addIssue({
      code: "custom",
      path: ["legalName"],
      message: "La razón social es obligatoria para una inmobiliaria.",
    });
  }
  if (!data.nit?.trim()) {
    ctx.addIssue({
      code: "custom",
      path: ["nit"],
      message: "El NIT es obligatorio para una inmobiliaria.",
    });
  }
  if (requireAddress && !data.companyAddress?.trim()) {
    ctx.addIssue({
      code: "custom",
      path: ["companyAddress"],
      message: "La dirección comercial es obligatoria.",
    });
  }
}

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "El nombre es demasiado corto").max(80),
    email: z.email("Correo electrónico inválido"),
    phone: phoneField,
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .max(72),
    accountType: z.enum(ACCOUNT_TYPES),
    intent: z.enum(ACCOUNT_INTENTS),
    legalName: legalNameField,
    nit: nitField,
    acceptedTerms: z.literal("on", {
      error: "Debes aceptar los términos y la política de datos.",
    }),
  })
  .superRefine((data, ctx) => refineAgency(data, ctx, false));

export const loginSchema = z.object({
  email: z.email("Correo electrónico inválido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    phone: phoneField,
    accountType: z.enum(ACCOUNT_TYPES),
    intent: z.enum(ACCOUNT_INTENTS),
    legalName: legalNameField,
    nit: nitField,
    companyAddress: companyAddressField,
    bio: bioField,
    city: cityField,
    neighborhood: neighborhoodField,
  })
  .superRefine((data, ctx) => refineAgency(data, ctx, true));

export const setRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(ROLES),
});

export const setUserStatusSchema = z
  .object({
    userId: z.string().min(1),
    status: z.enum(["ACTIVE", "SUSPENDED"]),
    reason: z.string().trim().max(300).optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (
      data.status === "SUSPENDED" &&
      (data.reason ?? "").trim().length < 10
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["reason"],
        message: "Explica el motivo de la suspensión (mínimo 10 caracteres).",
      });
    }
  });

export const setUserVerificationSchema = z.object({
  userId: z.string().min(1),
  verified: z.enum(["true", "false"]),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type SetRoleInput = z.infer<typeof setRoleSchema>;
export type SetUserStatusInput = z.infer<typeof setUserStatusSchema>;
export type SetUserVerificationInput = z.infer<
  typeof setUserVerificationSchema
>;
