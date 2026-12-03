import * as React from "react";

import { Label } from "@/components/ui/label";

type FormFieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
};

export function FormField({
  id,
  label,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} id={id + "-label"}>
        {label}
      </Label>
      {React.isValidElement<{
        "aria-invalid"?: boolean;
        "aria-describedby"?: string;
      }>(children)
        ? React.cloneElement(children, {
            "aria-invalid": error ? true : undefined,
            "aria-describedby": error
              ? id + "-error"
              : hint
                ? id + "-hint"
                : undefined,
          })
        : children}
      {hint && !error ? (
        <p id={id + "-hint"} className="text-muted-foreground text-xs">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={id + "-error"} className="text-destructive text-xs" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
