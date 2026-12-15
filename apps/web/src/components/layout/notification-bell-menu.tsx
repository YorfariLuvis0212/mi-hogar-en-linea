"use client";

import Link from "next/link";
import {
  BellIcon,
  CalendarClockIcon,
  CheckCheckIcon,
  ChevronRightIcon,
  MessageSquareIcon,
  ShieldCheckIcon,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatRelative } from "@/lib/format";
import { markNotificationsReadAction } from "@/modules/notifications/actions";
import type { NotificationItem } from "@/modules/notifications/service";

const typeIcons = {
  MESSAGE: MessageSquareIcon,
  VISIT: CalendarClockIcon,
  MODERATION: ShieldCheckIcon,
  SYSTEM: BellIcon,
} as const;

function iconFor(type: string) {
  return typeIcons[type as keyof typeof typeIcons] ?? BellIcon;
}

export function NotificationBellMenu({
  items,
  unread,
  className,
}: {
  items: NotificationItem[];
  unread: number;
  className?: string;
}) {
  const label =
    unread > 0
      ? `Notificaciones, ${unread} sin leer`
      : "Notificaciones, todo al día";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className={className ? `notif-bell ${className}` : "notif-bell"}
            aria-label={label}
            data-tip={label}
          />
        }
      >
        <BellIcon size={19} aria-hidden="true" />
        {unread > 0 ? (
          <span className="notif-bell-count" aria-hidden="true">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="notif-menu w-[22rem] max-w-[calc(100vw-1rem)] p-0"
      >
        <div className="notif-menu-head">
          <div>
            <strong>Notificaciones</strong>
            <span>
              {unread > 0
                ? `${unread} ${unread === 1 ? "pendiente" : "pendientes"} por leer`
                : "Estás al día"}
            </span>
          </div>
          <span className="notif-menu-badge" aria-hidden="true">
            <BellIcon size={16} />
          </span>
        </div>

        {items.length === 0 ? (
          <p className="notif-menu-empty">
            Te avisaremos cuando alguien te escriba o solicite una visita.
          </p>
        ) : (
          <ul className="notif-menu-list">
            {items.map((item) => {
              const Icon = iconFor(item.type);
              return (
                <li key={item.id}>
                  <Link
                    href={item.link ?? "/panel/notificaciones"}
                    className="notif-menu-item"
                    data-unread={!item.readAt || undefined}
                  >
                    <span className="notif-menu-icon" data-type={item.type}>
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <span className="notif-menu-copy">
                      <span className="notif-menu-title">
                        {item.title}
                        {!item.readAt ? (
                          <i aria-label="Sin leer" />
                        ) : null}
                      </span>
                      {item.body ? (
                        <span className="notif-menu-body">{item.body}</span>
                      ) : null}
                      <time dateTime={item.createdAt}>
                        {formatRelative(item.createdAt)}
                      </time>
                    </span>
                    <ChevronRightIcon
                      className="notif-menu-go"
                      size={15}
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <DropdownMenuSeparator className="m-0" />
        <DropdownMenuLabel className="notif-menu-foot">
          <Link href="/panel/notificaciones">Ver todas</Link>
          {unread > 0 ? (
            <form action={markNotificationsReadAction}>
              <button type="submit">
                <CheckCheckIcon size={15} aria-hidden="true" />
                Marcar leídas
              </button>
            </form>
          ) : null}
        </DropdownMenuLabel>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
