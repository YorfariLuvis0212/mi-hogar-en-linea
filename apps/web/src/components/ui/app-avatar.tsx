"use client";
import Image from "next/image";
import { Blobatar } from "@blobatar/react";

const avatarHues = [148, 170, 187, 208, 52] as const;
export function AppAvatar({
  seed,
  label,
  size = 40,
  photo,
}: {
  seed: string;
  label: string;
  size?: number;
  photo?: string;
}) {
  const hue =
    avatarHues[(seed.codePointAt(seed.length - 1) ?? 0) % avatarHues.length];
  if (photo)
    return (
      <Image
        width={size}
        height={size}
        className="app-avatar app-avatar-photo"
        alt={label}
        src={photo}
      />
    );
  return (
    <Blobatar
      name={seed}
      size={size}
      background="squircle"
      hue={hue}
      tone={0.34}
      alt={label}
      className="app-avatar"
    />
  );
}
