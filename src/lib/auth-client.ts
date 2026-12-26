import { createAuthClient } from "better-auth/react";
import {
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins";

/**
 * Empty by default so every request goes to the current origin and is proxied
 * to the Express backend by the `/api/:path*` rewrite in `next.config.ts`.
 * Keeping the browser on one origin prevents Better Auth `state_mismatch`
 * errors caused by cross-site OAuth state cookies.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL?.trim() || "").replace(
  /\/+$/,
  "",
);

/**
 * Better Auth client pointed at the same-origin `/api` proxy (or an explicit
 * `NEXT_PUBLIC_API_URL` when set).
 *
 * - The `jwtClient` plugin exposes the JWT endpoints (`/api/auth/token`, `/api/auth/jwks`),
 *   which `src/lib/api.ts` uses to authorize requests to protected Express routes.
 * - `inferAdditionalFields` mirrors the custom user fields from the backend
 *   (Better Auth config) so `phone` is typed on sign-up and session payloads.
 */
export const authClient = createAuthClient({
  baseURL: API_URL || undefined,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: {
        phone: {
          type: "string",
          required: false,
          input: true,
        },
        role: {
          type: "string",
          required: true,
          defaultValue: "CUSTOMER",
          input: false,
        },
      },
    }),
  ],
});

export type AuthSession = typeof authClient.$Infer.Session;
