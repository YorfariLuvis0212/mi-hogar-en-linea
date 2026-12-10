"use client";

import Image from "next/image";

const avatarHues = [148, 170, 187, 208, 52] as const;

export function avatarInitials(name: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .filter((part) => /[\p{L}\p{N}]/u.test(part));
  if (parts.length === 0) return "?";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toLocaleUpperCase("es-CO");
}

export function AppAvatar({
  seed,
  name,
  label,
  size = 40,
  photo,
}: {
  seed: string;
  name?: string;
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

  const display = name || label;
  return (
    <span
      className="app-avatar app-avatar-fallback"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, Math.round(size * 0.36)),
        background: `hsl(${hue} 25% 89%)`,
        color: `hsl(${hue} 28% 27%)`,
      }}
      aria-hidden={label ? undefined : true}
      aria-label={label || undefined}
      role={label ? "img" : undefined}
    >
      {avatarInitials(display)}
    </span>
  );
}
