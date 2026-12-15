"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";

import { FormValidationFeedback } from "@/components/forms/form-validation-feedback";
import { Toaster } from "@/components/ui/sonner";
import { TooltipLayer } from "@/components/ui/tooltip-layer";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      {children}
      <FormValidationFeedback />
      <TooltipLayer />
      <Toaster position="top-center" richColors closeButton />
    </ThemeProvider>
  );
}
