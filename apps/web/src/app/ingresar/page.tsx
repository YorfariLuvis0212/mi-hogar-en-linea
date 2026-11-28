import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthAside } from "@/components/layout/auth-aside";
import { PublicArticle } from "@/components/layout/public-article";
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
  return (
    <PublicArticle
      title="Ingresar"
      intro="Escribe el correo y la contraseña de tu cuenta."
      variant="auth"
      aside={<AuthAside />}
    >
      <div className="auth-box">
        <LoginForm
          redirectTo={typeof target === "string" ? target : "/panel"}
        />
      </div>
      <p className="auth-links">
        <Link href="/ayuda">Ayuda</Link>
        <Link href="/privacidad">Privacidad</Link>
        <Link href="/terminos">Términos</Link>
      </p>
    </PublicArticle>
  );
}
