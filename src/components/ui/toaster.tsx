"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      toastOptions={{
        style: {
          background: "rgba(5, 28, 20, 0.95)",
          border: "1px solid rgba(212, 175, 55, 0.25)",
          color: "#f5f5f4",
          backdropFilter: "blur(12px)",
        },
        className: "font-sans",
      }}
      richColors
      closeButton
    />
  );
}
