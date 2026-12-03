"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";

import { FormValidationFeedback } from "@/components/forms/form-validation-feedback";
import { Toaster } from "@/components/ui/sonner";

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
      <Toaster position="top-center" richColors closeButton />
    </ThemeProvider>
  );
}
