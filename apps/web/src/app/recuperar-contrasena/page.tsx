import Link from "next/link";
import { PublicArticle } from "@/components/layout/public-article";
import { publicMetadata } from "@/lib/public-metadata";
export const metadata = publicMetadata(
  "/recuperar-contrasena",
  "Recuperar contraseña",
  "El envío de enlaces de recuperación por correo aún no está habilitado.",
  false,
);
export default function Page() {
  return (
    <PublicArticle
      title="Recuperar contraseña"
      intro="El envío de enlaces de recuperación por correo aún no está habilitado."
    >
      <h2>Si tienes la contraseña guardada</h2>
      <p>
        Revisa el gestor de contraseñas de tu navegador y vuelve a la página de
        ingreso.
      </p>
      <h2>Si necesitas asistencia</h2>
      <p>
        Consulta los canales disponibles en Contacto. Nunca compartas tu
        contraseña por mensaje.
      </p>
      <div className="button-row">
        <Link className="action" href="/ingresar">
          Volver a ingresar
        </Link>
        <Link className="text-link" href="/contacto">
          Contacto
        </Link>
      </div>
    </PublicArticle>
  );
}
