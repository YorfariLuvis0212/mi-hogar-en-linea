"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";

import { Input } from "@/components/ui/input";

export function PasswordInput(
  props: Omit<ComponentProps<typeof Input>, "type">,
) {
  const [showPassword, setShowPassword] = useState(false);
  const Icon = showPassword ? EyeOffIcon : EyeIcon;

  return (
    <div className="password-entry">
      <Input {...props} type={showPassword ? "text" : "password"} />
      <button
        type="button"
        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
        aria-controls={props.id}
        onClick={() => setShowPassword((visible) => !visible)}
      >
        <Icon size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
