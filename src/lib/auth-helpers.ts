import { authClient } from "@/lib/auth-client";

export interface AuthErrorLike {
  message?: string;
  code?: string;
  status?: number;
}

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD:
    "Incorrect email or password. Please check your details and try again.",
  USER_ALREADY_EXISTS:
    "An account with this email already exists. Try signing in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Try signing in instead.",
  EMAIL_NOT_VERIFIED: "Please verify your email address before signing in.",
  INVALID_EMAIL: "Enter a valid email address.",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters long.",
  PASSWORD_TOO_LONG: "Password is too long.",
  TOO_MANY_REQUESTS:
    "Too many attempts. Please wait a moment and try again.",
  INVALID_PASSWORD: "Incorrect email or password. Please try again.",
};

const GENERIC_NETWORK_MESSAGE =
  "Unable to reach the EcoCollect server. Please check your connection and try again.";

/** Converts Better Auth client errors into clear, human-friendly copy. */
export function getAuthErrorMessage(
  error: AuthErrorLike | null | undefined,
  fallback: string,
): string {
  if (!error) return fallback;

  if (error.code && ERROR_MESSAGES[error.code]) {
    return ERROR_MESSAGES[error.code];
  }

  const message = error.message?.trim();
  if (!message) return fallback;

  const lower = message.toLowerCase();
  if (
    lower.includes("failed to fetch") ||
    lower.includes("networkerror") ||
    lower.includes("network error") ||
    lower.includes("load failed")
  ) {
    return GENERIC_NETWORK_MESSAGE;
  }

  return message;
}

/**
 * Starts the Google OAuth flow. Better Auth redirects the browser to Google
 * and back to the frontend's `/auth/callback` route (on the full current
 * origin, never a relative path), which then routes the user by role.
 */
export async function startGoogleSignIn(): Promise<{ error: string | null }> {
  try {
    const frontendOrigin = window.location.origin;
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: `${frontendOrigin}/auth/callback`,
      errorCallbackURL: `${frontendOrigin}/login`,
    });
    if (result?.error) {
      return {
        error: getAuthErrorMessage(
          result.error,
          "Unable to start Google sign-in. Please try again.",
        ),
      };
    }
    return { error: null };
  } catch {
    return {
      error:
        "Unable to start Google sign-in. Please check your connection and try again.",
    };
  }
}

/** User-facing message for OAuth error redirects (`?error=...`). */
export function getOAuthRedirectErrorMessage(error: string | null): string {
  if (!error) return "Google sign-in couldn't be completed. Please try again.";
  const normalized = error.toLowerCase();
  if (normalized === "access_denied" || normalized.includes("cancel")) {
    return "Google sign-in was cancelled.";
  }
  return "Google sign-in couldn't be completed. Please try again.";
}
