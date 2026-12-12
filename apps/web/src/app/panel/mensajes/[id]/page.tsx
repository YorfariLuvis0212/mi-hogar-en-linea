import { redirect } from "next/navigation";

import { requireSession } from "@/modules/identity/session";

export default async function ConversationRedirect({
  params,
}: PageProps<"/panel/mensajes/[id]">) {
  await requireSession();
  const { id } = await params;
  redirect(`/panel/mensajes?conversacion=${encodeURIComponent(id)}`);
}
