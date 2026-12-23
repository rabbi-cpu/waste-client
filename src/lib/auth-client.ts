import { createAuthClient } from "better-auth/react";
import {
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5000"
).replace(/\/+$/, "");

/**
 * Better Auth client pointed at the Express backend.
 *
 * - The `jwtClient` plugin exposes the JWT endpoints (`/api/auth/token`, `/api/auth/jwks`),
 *   which `src/lib/api.ts` uses to authorize requests to protected Express routes.
 * - `inferAdditionalFields` mirrors the custom user fields from the backend
 *   (Better Auth config) so `phone` is typed on sign-up and session payloads.
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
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
