"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const baseURL = `${(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/$/, "")}/api/auth`;

export const authClient = createAuthClient({
  baseURL,
  plugins: [jwtClient()],
});

export const { useSession, signIn, signUp, signOut } = authClient;
