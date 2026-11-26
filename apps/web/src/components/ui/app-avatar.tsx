"use client";
import Image from "next/image";
import { Blobatar } from "@blobatar/react";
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
  if (photo)
    return (
      <Image
        width={size}
        height={size}
        className="rounded-lg object-cover"
        alt={label}
        src={photo}
      />
    );
  return <Blobatar name={seed} size={size} background="squircle" alt={label} />;
}
