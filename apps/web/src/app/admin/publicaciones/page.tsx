import type { Metadata } from "next";

import { QueueView } from "@/modules/admin/queue-view";
import {
  loadPublicationQueue,
  publicationOptions,
} from "@/modules/admin/queues";
import { requireRole } from "@/modules/identity/session";

export const metadata: Metadata = { title: "Publicaciones · Administración" };

export default async function Page({
  searchParams,
}: PageProps<"/admin/publicaciones">) {
  await requireRole("ADMIN");
  const queue = await loadPublicationQueue(await searchParams);
  return (
    <QueueView
      title="Publicaciones"
      description="Abre una publicación para revisar sus fotos, sus datos y el historial de moderación."
      options={publicationOptions}
      href="/admin/publicaciones"
      searchHint="Título, barrio o anunciante"
      date="Actualización"
      empty="No hay publicaciones con este estado."
      queue={queue}
    />
  );
}
