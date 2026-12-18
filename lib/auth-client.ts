"use client";

import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/**
 * Auth requests go to this same-origin `/api/auth/*`, which Next.js rewrites
 * to the Express server. That keeps Better Auth cookies first-party on reload.
 */
export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

export const { useSession, signIn, signUp, signOut } = authClient;
