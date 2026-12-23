"use client";

import { Suspense, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { AiChatbot } from "@/components/ai/AiChatbot";
import { AuthProvider } from "@/components/providers/AuthProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        {children}
        <Suspense fallback={null}>
          <AiChatbot />
        </Suspense>
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            classNames: {
              toast: "rounded-xl font-sans",
            },
          }}
        />
      </AuthProvider>
    </MotionConfig>
  );
}
