import { redirect } from "next/navigation";
import { AccessScreen } from "@/components/layout/access-screen";
import { LoginForm } from "@/modules/identity/login-form";
import { getSession } from "@/modules/identity/session";
import { publicMetadata } from "@/lib/public-metadata";
export const metadata = publicMetadata(
  "/ingresar",
  "Ingresar",
  "Accede a tu cuenta de Mi Hogar en Línea.",
  false,
);
export default async function Login({ searchParams }: PageProps<"/ingresar">) {
  const { redirect: target } = await searchParams;
  const session = await getSession();
  if (session) redirect("/panel");
  const redirectTo = typeof target === "string" ? target : "/panel";
  return (
    <AccessScreen
      title="Inicia sesión"
      intro="Accede con el correo y la contraseña de tu cuenta."
      mode="login"
      redirectTo={redirectTo}
    >
      <LoginForm redirectTo={redirectTo} />
    </AccessScreen>
  );
}
