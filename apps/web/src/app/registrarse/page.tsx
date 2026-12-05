import { redirect } from "next/navigation";
export default async function Alias({
  searchParams,
}: PageProps<"/registrarse">) {
  const { redirect: target } = await searchParams;
  redirect(
    "/registro" +
      (typeof target === "string"
        ? "?redirect=" + encodeURIComponent(target)
        : ""),
  );
}
