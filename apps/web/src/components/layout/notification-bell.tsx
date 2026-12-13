import Link from "next/link";
import { BellIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { countUnreadNotifications } from "@/modules/notifications/service";

/**
 * Campanita de notificaciones. Es un Server Component: el contador se lee en
 * cada render para no mostrar datos desfasados.
 */
export async function NotificationBell({
  userId,
  className,
}: {
  userId: string;
  className?: string;
}) {
  const unread = await countUnreadNotifications(userId);
  const label =
    unread > 0
      ? `Notificaciones, ${unread} sin leer`
      : "Notificaciones, todo al día";

  return (
    <Link
      href="/panel/notificaciones"
      className={cn("notif-bell", className)}
      aria-label={label}
      title={label}
    >
      <BellIcon size={19} aria-hidden="true" />
      {unread > 0 ? (
        <span className="notif-bell-count" aria-hidden="true">
          {unread > 9 ? "9+" : unread}
        </span>
      ) : null}
    </Link>
  );
}
