"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@mh/database";
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "@mh/contracts";

import { auth } from "@/lib/auth";
import { toFieldErrors, type FormState } from "@/lib/form";
import { requireSession } from "@/modules/identity/session";

/** Evita redirecciones abiertas: solo acepta rutas relativas internas. */
function safeRedirect(
  value: FormDataEntryValue | null,
  fallback = "/panel",
): string {
  if (typeof value !== "string") return fallback;
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001f]/.test(value)
  )
    return fallback;
  return value;
}

function authErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  if (/already exists|ya existe/i.test(message)) {
    return "Ya existe una cuenta con este correo electrónico.";
  }
  if (/invalid email or password|credenciales/i.test(message)) {
    return "Correo o contraseña incorrectos.";
  }
  if (/password/i.test(message)) {
    return "La contraseña no cumple los requisitos mínimos.";
  }
  return "No pudimos completar la operación. Intenta nuevamente.";
}

export async function registerAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error.issues) };
  }

  const { name, email, phone, password } = parsed.data;

  try {
    await auth.api.signUpEmail({
      body: { name, email, password, phone: phone || undefined },
    });
  } catch (error) {
    return { status: "error", message: authErrorMessage(error) };
  }

  redirect(safeRedirect(formData.get("redirect")));
}

export async function loginAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error.issues) };
  }

  try {
    await auth.api.signInEmail({
      body: { ...parsed.data, rememberMe: formData.get("rememberMe") === "on" },
    });
  } catch (error) {
    return { status: "error", message: authErrorMessage(error) };
  }

  redirect(safeRedirect(formData.get("redirect")));
}

export async function updateProfileAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();

  const parsed = updateProfileSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error.issues) };
  }

  const photoAction = formData.get("photoAction") ?? "keep";
  const photo = formData.get("photo");
  let image: string | null | undefined;
  if (photoAction === "remove") {
    image = null;
  } else if (photoAction === "replace") {
    if (
      typeof photo !== "string" ||
      photo.length > 160_000 ||
      !/^data:image\/(?:webp;base64,UklGR|jpeg;base64,\/9j\/)[a-z\d+/=]+$/i.test(
        photo,
      )
    ) {
      return {
        status: "error",
        fieldErrors: { photo: ["Selecciona una imagen válida."] },
      };
    }
    image = photo;
  } else if (photoAction !== "keep") {
    return { status: "error", message: "La acción de la foto no es válida." };
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: parsed.data.name, phone: parsed.data.phone || null, image },
    });
  } catch {
    return {
      status: "error",
      message: "No pudimos guardar el perfil. Inténtalo de nuevo.",
    };
  }

  revalidatePath("/panel", "layout");
  revalidatePath("/admin", "layout");

  return { status: "success", message: "Perfil actualizado correctamente." };
}
