import { redirect } from "next/navigation";
import { AuthAside } from "@/components/layout/auth-aside";
import { PublicArticle } from "@/components/layout/public-article";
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
  return (
    <PublicArticle
      title="Crear cuenta"
      intro="Completa tus datos para guardar viviendas o contactar a un anunciante."
      variant="auth"
      aside={<AuthAside />}
    >
      <div className="auth-box">
        <RegisterForm
          redirectTo={typeof target === "string" ? target : "/panel"}
        />
      </div>
    </PublicArticle>
  );
}
