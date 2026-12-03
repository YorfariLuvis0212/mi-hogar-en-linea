import Link from "next/link";

import { AccessScreen } from "@/components/layout/access-screen";
import { publicMetadata } from "@/lib/public-metadata";

export const metadata = publicMetadata(
  "/recuperar-contrasena",
  "Recuperar contraseña",
  "Consulta cómo recuperar el acceso a tu cuenta.",
  false,
);

export default async function Page({
  searchParams,
}: PageProps<"/recuperar-contrasena">) {
  const { redirect: target } = await searchParams;
  const redirectTo = typeof target === "string" ? target : "/panel";
  const login =
    redirectTo === "/panel"
      ? "/ingresar"
      : "/ingresar?redirect=" + encodeURIComponent(redirectTo);

  return (
    <AccessScreen
      title="Recuperar contraseña"
      intro="El envío de enlaces por correo aún no está habilitado."
      mode="recover"
      redirectTo={redirectTo}
    >
      <div className="access-recovery">
        <p>
          Si guardaste tu contraseña, revísala en el gestor de tu navegador.
        </p>
        <p>
          Si necesitas ayuda para recuperar el acceso, contacta a soporte.
          Mantén tu contraseña en privado.
        </p>
        <div className="button-row">
          <Link className="action" href={login}>
            Volver a ingresar
          </Link>
          <Link className="text-link" href="/contacto">
            Contactar a soporte
          </Link>
        </div>
      </div>
    </AccessScreen>
  );
}
