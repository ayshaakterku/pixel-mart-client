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
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ApiError, clearTokenCache, getMyProfile } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { clearCart } from "@/lib/cart";
import type { PublicUser } from "@/lib/types";

type AuthContextValue = {
  user: PublicUser | null;
  /** True while the session or profile is still loading (prevents premature redirects). */
  isLoading: boolean;
  /** True while a user-initiated sign-out and its home redirect are in progress. */
  isSigningOut: boolean;
  /** True when Better Auth has a session, even if the profile fetch failed. */
  hasSession: boolean;
  isAuthenticated: boolean;
  /** Replace the cached profile after a successful profile update. */
  setUser: (user: PublicUser | null) => void;
  /** Keep the cached profile's saved product ids in sync after wishlist changes. */
  setWishlist: (wishlist: string[]) => void;
  /**
   * Re-fetch the live profile from the API (for example after a role change
   * made by an administrator). Returns null when the account gets blocked.
   */
  refreshProfile: () => Promise<PublicUser | null>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const sessionUserId = session?.user?.id ?? null;

  const [profile, setProfile] = useState<PublicUser | null>(null);
  const [profileFor, setProfileFor] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const blockedNotifiedFor = useRef<string | null>(null);
  const previousPathname = useRef(pathname);

  // Any completed route change ends the sign-out transition state.
  useEffect(() => {
    if (previousPathname.current !== pathname) {
      previousPathname.current = pathname;
      setIsSigningOut(false);
    }
  }, [pathname]);

  const goHomeAfterSignOut = useCallback(() => {
    router.replace("/");
    router.refresh();
    if (pathname === "/") setIsSigningOut(false);
  }, [router, pathname]);

  useEffect(() => {
    if (isPending || !sessionUserId || profileFor === sessionUserId) return;

    let cancelled = false;
    const userId = sessionUserId;

    async function loadProfile() {
      try {
        const me = await getMyProfile();
        if (cancelled) return;
        setProfile(me);
        setProfileFor(userId);
      } catch (error) {
        if (cancelled) return;

        if (error instanceof ApiError && error.status === 403) {
          if (blockedNotifiedFor.current !== userId) {
            blockedNotifiedFor.current = userId;
            toast.error(error.message);
          }
          setIsSigningOut(true);
          clearTokenCache();
          clearCart();
          await authClient.signOut().catch(() => undefined);
          setProfile(null);
          setProfileFor(userId);
          goHomeAfterSignOut();
          return;
        }

        if (error instanceof ApiError && error.status === 401) {
          // Session may have expired between checks; useSession will refresh.
          clearTokenCache();
        } else {
          toast.error("Could not load your profile. Please refresh the page.");
        }

        setProfile(null);
        setProfileFor(userId);
      }
    }

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [isPending, sessionUserId, profileFor, goHomeAfterSignOut]);

  const needsProfile = Boolean(sessionUserId) && profileFor !== sessionUserId;
  const isLoading = isPending || needsProfile;

  const setUser = useCallback(
    (next: PublicUser | null) => {
      setProfile(next);
      setProfileFor(next ? next.id : sessionUserId);
    },
    [sessionUserId],
  );

  const setWishlist = useCallback((wishlist: string[]) => {
    setProfile((previous) => (previous ? { ...previous, wishlist } : previous));
  }, []);

  const refreshProfile = useCallback(async (): Promise<PublicUser | null> => {
    if (!sessionUserId) return null;
    try {
      const me = await getMyProfile();
      setProfile(me);
      setProfileFor(sessionUserId);
      return me;
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        // The account was blocked; clear the local session immediately.
        if (blockedNotifiedFor.current !== sessionUserId) {
          blockedNotifiedFor.current = sessionUserId;
          toast.error(error.message);
        }
        setIsSigningOut(true);
        clearTokenCache();
        clearCart();
        await authClient.signOut().catch(() => undefined);
        setProfile(null);
        setProfileFor(sessionUserId);
        goHomeAfterSignOut();
        return null;
      }
      throw error;
    }
  }, [sessionUserId, goHomeAfterSignOut]);

  const signOut = useCallback(async () => {
    setIsSigningOut(true);
    clearTokenCache();
    const { error } = await authClient.signOut();
    if (error) {
      setIsSigningOut(false);
      toast.error(error.message ?? "Could not sign you out. Please try again.");
      return;
    }
    clearCart();
    setProfile(null);
    setProfileFor(null);
    blockedNotifiedFor.current = null;
    toast.success("You have been signed out.");
    goHomeAfterSignOut();
  }, [goHomeAfterSignOut]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: sessionUserId && profileFor === sessionUserId ? profile : null,
      isLoading,
      isSigningOut,
      hasSession: Boolean(sessionUserId),
      isAuthenticated: Boolean(sessionUserId && profile),
      setUser,
      setWishlist,
      refreshProfile,
      signOut,
    }),
    [
      sessionUserId,
      profile,
      profileFor,
      isLoading,
      isSigningOut,
      setUser,
      setWishlist,
      refreshProfile,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
