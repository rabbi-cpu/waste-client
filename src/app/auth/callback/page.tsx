import type { Metadata } from "next";
import { OAuthCallback } from "@/components/auth/OAuthCallback";

export const metadata: Metadata = {
  title: "Signing In",
  description: "Completing your EcoCollect sign-in.",
};

export default function AuthCallbackPage() {
  return <OAuthCallback />;
}
