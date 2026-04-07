import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * ProtectedRoute Component
 * 
 * Wraps protected pages to:
 * 1. Show loading state while checking authentication
 * 2. Redirect to login if user is not authenticated
 * 3. Render children if user is authenticated
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // If not loading and no user, redirect to login
    if (!loading && !user) {
      const returnPath = typeof window !== "undefined" ? window.location.pathname + window.location.search : "/";
      const loginUrl = getLoginUrl(returnPath);
      window.location.href = loginUrl;
    }
  }, [loading, user]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  // If user is authenticated, render children
  if (user) {
    return <>{children}</>;
  }

  // This should not be reached due to redirect above, but just in case
  return null;
}
