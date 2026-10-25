"use client";

import * as React from "react";
import { resolveApiUrl } from "@/lib/runtime";

type User = { id: string; name: string; email: string };
type AuthContextValue = {
  status: "loading" | "authenticated" | "anonymous";
  isSignedIn: boolean;
  isTokenReady: boolean;
  sessionId: string | null;
  workspaceId: string | null;
  workspaceName: string;
  workspaceType: "personal" | "organization";
  orgId: string | null;
  orgRole: string | null;
  canManageWorkspace: boolean;
  displayName: string;
  email: string;
  signOut: () => Promise<void>;
};
const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<{ user: User | null; sessionId: string | null } | null>(null);
  const [error, setError] = React.useState(false);
  React.useEffect(() => {
    const controller = new AbortController();
    fetch(resolveApiUrl("/api/auth/session"), { credentials: "include", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Session check failed");
        return response.json();
      })
      .then((value) => { if (!controller.signal.aborted) setSession(value); })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, []);
  const signOut = React.useCallback(async () => {
    const response = await fetch(resolveApiUrl("/api/auth/logout"), { method: "POST", credentials: "include" });
    if (!response.ok) throw new Error("Sign out failed. Please try again.");
    window.location.assign("/login");
  }, []);
  const user = session?.user;
  const value: AuthContextValue = {
    status: !session ? "loading" : user ? "authenticated" : "anonymous",
    isSignedIn: Boolean(user), isTokenReady: Boolean(user),
    sessionId: session?.sessionId ?? null,
    workspaceId: user ? `personal:${user.id}` : null,
    workspaceName: user?.name || "Personal Account", workspaceType: "personal",
    orgId: null, orgRole: null, canManageWorkspace: Boolean(user),
    displayName: user?.name || "Guest", email: user?.email || "", signOut,
  };
  if (error) return <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4">
    <p>Could not check your sign-in. Please try again.</p>
    <button type="button" onClick={() => window.location.reload()}>Try again</button>
  </div>;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
