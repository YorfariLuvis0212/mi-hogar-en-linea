"use client";

import { AppAvatar, avatarInitials } from "@/components/ui/app-avatar";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRightIcon,
  BellIcon,
  HeartIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  ScrollTextIcon,
  ShieldCheckIcon,
  UserRoundIcon,
} from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SignOutMenuItem } from "@/modules/identity/sign-out-button";

type UserMenuProps = {
  name: string;
  seed: string;
  photo?: string;
  email: string;
  profileInPlace?: boolean;
  adminMode?: boolean;
};

export function UserMenu({
  name,
  email,
  seed,
  photo,
  profileInPlace = false,
  adminMode = false,
}: UserMenuProps) {
  const router = useRouter();

  function openProfile() {
    const params = new URLSearchParams(window.location.search);
    params.set("perfil", "1");
    router.push(`${window.location.pathname}?${params}`, { scroll: false });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={`${avatarInitials(name)}, menú de cuenta`}
            className={buttonClasses({
              variant: "ghost",
              size: "icon",
              className: "size-11",
            })}
          />
        }
      >
        <AppAvatar
          photo={photo}
          seed={seed}
          name={name}
          label={name}
          size={36}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex flex-col gap-0.5 normal-case">
          <span className="text-foreground text-sm font-medium">{name}</span>
          <span className="text-muted-foreground truncate text-xs font-normal">
            {email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {adminMode ? (
          <>
            <DropdownMenuItem render={<Link href="/admin" />}>
              <ShieldCheckIcon />
              Administración
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/admin/auditoria" />}>
              <ScrollTextIcon />
              Auditoría
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/panel/notificaciones" />}>
              <BellIcon />
              Notificaciones
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/" />}>
              <ArrowUpRightIcon />
              Ver sitio público
            </DropdownMenuItem>
          </>
        ) : (
          <>
            {profileInPlace ? (
              <DropdownMenuItem onClick={openProfile}>
                <UserRoundIcon />
                Mi perfil
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem render={<Link href="/panel?perfil=1" />}>
                <UserRoundIcon />
                Mi perfil
              </DropdownMenuItem>
            )}
            <DropdownMenuItem render={<Link href="/panel" />}>
              <LayoutDashboardIcon />
              Mi panel
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/panel/notificaciones" />}>
              <BellIcon />
              Notificaciones
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/panel/favoritos" />}>
              <HeartIcon />
              Favoritos
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/panel/mensajes" />}>
              <MessageSquareIcon />
              Mensajes
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <SignOutMenuItem />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
