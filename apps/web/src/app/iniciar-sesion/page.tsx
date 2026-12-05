import { redirect } from "next/navigation";
export default async function Alias({
  searchParams,
}: PageProps<"/iniciar-sesion">) {
  const { redirect: target } = await searchParams;
  redirect(
    "/ingresar" +
      (typeof target === "string"
        ? "?redirect=" + encodeURIComponent(target)
        : ""),
  );
}
