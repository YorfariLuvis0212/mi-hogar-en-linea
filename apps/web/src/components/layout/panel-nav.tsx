"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BellIcon,
  Building2Icon,
  CalendarClockIcon,
  FileTextIcon,
  FlagIcon,
  HeartIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  ScrollTextIcon,
  ShieldCheckIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const GROUPS: NavGroup[] = [
  {
    label: "Gestión",
    items: [
      { href: "/panel", label: "Resumen", icon: LayoutDashboardIcon },
      {
        href: "/panel/notificaciones",
        label: "Notificaciones",
        icon: BellIcon,
      },
      {
        href: "/panel/inmuebles",
        label: "Mis inmuebles",
        icon: Building2Icon,
      },
      { href: "/panel/mensajes", label: "Mensajes", icon: MessageSquareIcon },
      { href: "/panel/visitas", label: "Visitas", icon: CalendarClockIcon },
      {
        href: "/panel/arrendamientos",
        label: "Arrendamientos",
        icon: FileTextIcon,
      },
      { href: "/panel/favoritos", label: "Favoritos", icon: HeartIcon },
    ],
  },
  {
    label: "Cuenta",
    items: [
      {
        href: "/admin",
        label: "Administración",
        icon: ShieldCheckIcon,
        adminOnly: true,
      },
    ],
  },
];

const ADMIN_GROUPS: NavGroup[] = [
  {
    label: "Operación",
    items: [
      { href: "/admin", label: "Resumen", icon: LayoutDashboardIcon },
      {
        href: "/admin/publicaciones",
        label: "Publicaciones",
        icon: Building2Icon,
      },
      { href: "/admin/reportes", label: "Reportes", icon: FlagIcon },
    ],
  },
  {
    label: "Cuentas",
    items: [
      { href: "/admin/usuarios", label: "Usuarios", icon: UsersIcon },
      { href: "/admin/auditoria", label: "Auditoría", icon: ScrollTextIcon },
    ],
  },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/panel" || href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PanelNav({
  isAdmin,
  mode = "panel",
  onNavigate,
}: {
  isAdmin: boolean;
  mode?: "panel" | "admin";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const adminMode = mode === "admin";

  return (
    <nav
      className="dash-nav"
      aria-label={adminMode ? "Administración" : "Panel"}
    >
      {(adminMode ? ADMIN_GROUPS : GROUPS).map((group) => {
        const items = group.items.filter((item) => !item.adminOnly || isAdmin);
        if (items.length === 0) return null;

        return (
          <div className="dash-nav-group" key={group.label}>
            <p className="dash-nav-label">{group.label}</p>
            {items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  data-active={active || undefined}
                  className="dash-nav-link"
                  onNavigate={onNavigate}
                >
                  <item.icon className="size-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}
