"use client";

import { AppAvatar, avatarInitials } from "@/components/ui/app-avatar";
import Link from "next/link";
import {
  HeartIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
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
};

export function UserMenu({ name, email, seed, photo }: UserMenuProps) {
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
        <DropdownMenuItem render={<Link href="/panel/perfil" />}>
          <UserRoundIcon />
          Mi perfil
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/panel" />}>
          <LayoutDashboardIcon />
          Mi panel
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/panel/favoritos" />}>
          <HeartIcon />
          Favoritos
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/panel/mensajes" />}>
          <MessageSquareIcon />
          Mensajes
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <SignOutMenuItem />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
