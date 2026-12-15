import { NotificationBellMenu } from "./notification-bell-menu";
import {
  countUnreadNotifications,
  listNotificationsForUser,
} from "@/modules/notifications/service";

/**
 * Campanita de notificaciones. Es un Server Component: el contador y las
 * últimas notificaciones se leen en cada render para no mostrar datos
 * desfasados. Al pulsarla abre un panel con lo reciente, como el menú de perfil.
 */
export async function NotificationBell({
  userId,
  className,
}: {
  userId: string;
  className?: string;
}) {
  const [unread, items] = await Promise.all([
    countUnreadNotifications(userId),
    listNotificationsForUser(userId, 6),
  ]);

  return (
    <NotificationBellMenu items={items} unread={unread} className={className} />
  );
}
