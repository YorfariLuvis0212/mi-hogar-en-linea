import type { Metadata } from "next";

import { UserDirectoryView } from "@/modules/admin/user-directory-view";
import { getUserForAdmin, loadUserDirectory } from "@/modules/admin/users";
import { requireRole } from "@/modules/identity/session";
import { first } from "@/modules/properties/public-search";

export const metadata: Metadata = { title: "Usuarios · Administración" };

export default async function UsersPage({
  searchParams,
}: PageProps<"/admin/usuarios">) {
  const { user: actor } = await requireRole("ADMIN");
  const params = await searchParams;
  const [directory, detail] = await Promise.all([
    loadUserDirectory(params),
    first(params, "usuario")
      ? getUserForAdmin(first(params, "usuario"))
      : Promise.resolve(null),
  ]);

  return (
    <UserDirectoryView
      directory={directory}
      detail={detail}
      actorId={actor.id}
      actorRole={actor.role}
    />
  );
}
