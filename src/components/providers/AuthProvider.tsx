"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { api, ApiError, clearTokenCache } from "@/lib/api";
import { isUserRole } from "@/lib/roles";
import type { AuthUser, MeResponse, ProfileResponse } from "@/types";

interface AuthContextValue {
  /** Authenticated user with role, or null when signed out. */
  user: AuthUser | null;
  /** True while the session and profile are being resolved. */
  isLoading: boolean;
  isAuthenticated: boolean;
  /** Signs out, clears cached JWTs and sends the visitor to /login. */
  logout: () => Promise<void>;
  /** Re-fetches `GET /api/auth/me` and updates the context. */
  refreshUser: () => Promise<AuthUser | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface SessionMeta {
  image: string | null;
  phone: string | null;
  emailVerified: boolean | undefined;
}

/**
 * Profile resolved from `/api/auth/me`, tagged with the Better Auth session
 * user id it belongs to. Matching the tag against the live session lets us
 * derive loading/user state without synchronously setting state in effects.
 */
interface ProfileState {
  userId: string | null;
  user: AuthUser | null;
}

function mergeProfile(
  profile: MeResponse["user"],
  fullProfile: ProfileResponse["user"] | null,
  meta: SessionMeta,
): AuthUser {
  const role = isUserRole(fullProfile?.role)
    ? fullProfile.role
    : isUserRole(profile.role)
      ? profile.role
      : "CUSTOMER";

  return {
    id: profile.id,
    email: fullProfile?.email ?? profile.email,
    name: fullProfile?.name ?? profile.name,
    // The backend is authoritative for role; fail safe to CUSTOMER.
    role,
    image: fullProfile ? (fullProfile.image ?? null) : meta.image,
    phone: fullProfile ? (fullProfile.phone ?? null) : meta.phone,
    emailVerified: fullProfile?.emailVerified ?? meta.emailVerified,
    isActive: fullProfile?.isActive,
  };
}

async function fetchMeAndProfile(): Promise<{
  me: MeResponse;
  profile: ProfileResponse | null;
}> {
  const [meResult, profileResult] = await Promise.allSettled([
    api.get<MeResponse>("/api/auth/me"),
    api.get<ProfileResponse>("/api/profile"),
  ]);

  if (meResult.status !== "fulfilled") {
    throw meResult.reason;
  }

  return {
    me: meResult.value,
    profile: profileResult.status === "fulfilled" ? profileResult.value : null,
  };
}

/**
 * Keeps the Better Auth session in sync with the Express user profile and
 * exposes auth state to the component tree.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [profileState, setProfileState] = useState<ProfileState>({
    userId: null,
    user: null,
  });
  const requestIdRef = useRef(0);

  const sessionUser = session?.user ?? null;
  const sessionUserId = sessionUser?.id ?? null;
  const sessionImage = (sessionUser?.image as string | null | undefined) ?? null;
  const sessionPhone = (sessionUser?.phone as string | null | undefined) ?? null;
  const sessionEmailVerified = sessionUser?.emailVerified as
    | boolean
    | undefined;

  // The cached profile is only valid for the session user it was fetched for.
  const profileResolved = profileState.userId === sessionUserId;
  const user = profileResolved ? profileState.user : null;
  const isLoading =
    isPending || (sessionUserId !== null && !profileResolved);

  // Resolve `/api/auth/me` whenever the Better Auth session user changes.
  useEffect(() => {
    if (isPending || !sessionUserId) return;

    let cancelled = false;
    const requestId = ++requestIdRef.current;

    (async () => {
      try {
        const { me, profile } = await fetchMeAndProfile();
        if (cancelled || requestId !== requestIdRef.current) return;
        setProfileState({
          userId: sessionUserId,
          user: mergeProfile(me.user, profile?.user ?? null, {
            image: sessionImage,
            phone: sessionPhone,
            emailVerified: sessionEmailVerified,
          }),
        });
      } catch {
        if (cancelled || requestId !== requestIdRef.current) return;
        // Mark this session as resolved-but-signed-out so guards can redirect.
        setProfileState({ userId: sessionUserId, user: null });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    isPending,
    sessionUserId,
    sessionImage,
    sessionPhone,
    sessionEmailVerified,
  ]);

  // A 401 from the API client means the session is no longer valid.
  useEffect(() => {
    const handleUnauthorized = () => {
      requestIdRef.current += 1;
      setProfileState({ userId: sessionUserId, user: null });
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [sessionUserId]);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    const requestId = ++requestIdRef.current;
    try {
      const { me, profile } = await fetchMeAndProfile();
      const nextUser = mergeProfile(me.user, profile?.user ?? null, {
        image: sessionImage,
        phone: sessionPhone,
        emailVerified: sessionEmailVerified,
      });
      if (requestId === requestIdRef.current) {
        setProfileState({ userId: nextUser.id, user: nextUser });
      }
      return nextUser;
    } catch (error) {
      if (
        requestId === requestIdRef.current &&
        error instanceof ApiError &&
        error.status === 401
      ) {
        setProfileState({ userId: sessionUserId, user: null });
      }
      return null;
    }
  }, [sessionImage, sessionPhone, sessionEmailVerified, sessionUserId]);

  const logout = useCallback(async () => {
    requestIdRef.current += 1;
    try {
      await authClient.signOut();
    } catch {
      // Clear local state even if the sign-out request fails.
    }
    clearTokenCache();
    setProfileState({ userId: null, user: null });
    toast.success("You've been signed out.");
    router.replace("/login");
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      logout,
      refreshUser,
    }),
    [user, isLoading, logout, refreshUser],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
