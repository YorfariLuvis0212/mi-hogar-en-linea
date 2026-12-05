"use client";

import { useEffect, useRef } from "react";
import { FilterIcon } from "@animateicons/react/lucide/filter-icon";
import { HeartIcon } from "@animateicons/react/lucide/heart-icon";
import { MenuIcon } from "@animateicons/react/lucide/menu-icon";
import { SendIcon } from "@animateicons/react/lucide/send-icon";
import { Filter, Heart, Menu, Send } from "lucide-react";

const icons = {
  filter: { motion: FilterIcon, static: Filter },
  heart: { motion: HeartIcon, static: Heart },
  menu: { motion: MenuIcon, static: Menu },
  send: { motion: SendIcon, static: Send },
};

export function AnimatedActionIcon({
  icon,
  active = false,
  animate = false,
}: {
  icon: keyof typeof icons;
  active?: boolean;
  animate?: boolean;
}) {
  const animation = useRef<{
    startAnimation: () => void;
    stopAnimation: () => void;
  }>(null);
  const MotionIcon = icons[icon].motion;
  const StaticIcon = icons[icon].static;

  useEffect(() => {
    if (
      animate &&
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches
    ) {
      animation.current?.startAnimation();
    }
  }, [animate]);

  return (
    <span
      aria-hidden="true"
      className={active ? "action-icon selected" : "action-icon"}
    >
      <MotionIcon
        ref={animation}
        className="motion-on"
        size={18}
        duration={0.4}
      />
      <StaticIcon className="motion-off" size={18} />
    </span>
  );
}
