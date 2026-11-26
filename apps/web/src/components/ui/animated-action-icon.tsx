"use client";
import { HeartIcon } from "@animateicons/react/lucide/heart-icon";
import { Heart } from "lucide-react";
export function AnimatedActionIcon({
  icon,
  label,
  active = false,
}: {
  icon: "heart";
  label: string;
  active?: boolean;
}) {
  return (
    <div
      data-icon={icon}
      role="img"
      aria-label={label}
      className={"action-icon " + (active ? "selected" : "")}
    >
      <div className="motion-on">
        <HeartIcon size={18} />
      </div>
      <Heart className="motion-off" size={18} aria-hidden="true" />
    </div>
  );
}
