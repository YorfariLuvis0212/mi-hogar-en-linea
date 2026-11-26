import { redirect, notFound } from "next/navigation";
import {
  getPropertyDetail,
  getEditableProperty,
} from "@/modules/properties/service";
import { getSession } from "@/modules/identity/session";
import { propertyPath } from "@/modules/properties/public-search";
export default async function LegacyDetail({
  params,
}: PageProps<"/propiedades/[id]">) {
  const { id } = await params;
  const item = await getPropertyDetail(id);
  if (item) redirect(propertyPath(item));
  const session = await getSession();
  if (
    session?.user.status === "ACTIVE" &&
    (await getEditableProperty(id, session.user.id, session.user.role))
  )
    redirect("/panel/inmuebles/" + encodeURIComponent(id) + "/editar");
  notFound();
}
