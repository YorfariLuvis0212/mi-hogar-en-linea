import { redirect } from "next/navigation";
import { AccessScreen } from "@/components/layout/access-screen";
import { RegisterForm } from "@/modules/identity/register-form";
import { getSession } from "@/modules/identity/session";
import { publicMetadata } from "@/lib/public-metadata";
export const metadata = publicMetadata(
  "/registro",
  "Crear cuenta",
  "Regístrate para guardar viviendas, contactar o publicar.",
  false,
);
export default async function Register({
  searchParams,
}: PageProps<"/registro">) {
  const { redirect: target } = await searchParams;
  if (await getSession()) redirect("/panel");
  const redirectTo = typeof target === "string" ? target : "/panel";
  return (
    <AccessScreen
      title="Crear cuenta"
      intro="Completa tus datos para empezar."
      mode="register"
      redirectTo={redirectTo}
    >
      <RegisterForm redirectTo={redirectTo} />
    </AccessScreen>
  );
}
