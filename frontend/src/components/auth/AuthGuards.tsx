import { useEffect, useRef } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { setAuthTokenGetter } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";

/** Gives the API layer Clerk's token and wipes cached data whenever the signed-in user changes. */
export function AuthSync({ children }: { children: React.ReactNode }) {
  const { getToken, userId, isLoaded } = useAuth();
  setAuthTokenGetter(() => getToken());
  const prev = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!isLoaded) return;
    if (prev.current !== undefined && prev.current !== userId) queryClient.clear();
    prev.current = userId ?? null;
  }, [userId, isLoaded]);
  return <>{children}</>;
}

/** Route guard: signed-in students only; others go to /sign-in. */
export function RequireAuth() {
  const { isLoaded, isSignedIn } = useAuth();
  const location = useLocation();
  if (!isLoaded) return null;
  if (!isSignedIn) return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
