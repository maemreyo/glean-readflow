'use client';

/**
 * ProtectedRoute Component
 * 
 * A wrapper component that protects routes requiring authentication.
 * Redirects unauthenticated users to the login page.
 * Shows a loading state while checking authentication.
 * 
 * @example
 * ```tsx
 * import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
 * 
 * export default function ProtectedPage() {
 *   return (
 *     <ProtectedRoute>
 *       <div>This content is only visible to authenticated users</div>
 *     </ProtectedRoute>
 *   );
 * }
 * ```
 */

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/contexts/AuthContext';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  /** Redirect to this path instead of /auth/login */
  redirectTo?: string;
  /** Show a custom fallback while loading */
  fallback?: React.ReactNode;
}

export function ProtectedRoute({
  children,
  redirectTo = '/auth/login',
  fallback,
}: ProtectedRouteProps) {
  const router = useRouter();
  const { authState, isLoading } = useAuth();

  useEffect(() => {
    // Redirect to login if not authenticated and not loading
    if (authState === 'unauthenticated' && !isLoading) {
      router.push(redirectTo);
    }
  }, [authState, isLoading, router, redirectTo]);

  // Show loading state
  if (isLoading) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render children if not authenticated
  if (authState !== 'authenticated') {
    return null;
  }

  // Render protected content
  return <>{children}</>;
}

/**
 * Higher-order component version of ProtectedRoute
 * 
 * @example
 * ```tsx
 * import { withProtectedRoute } from '@/components/auth/ProtectedRoute';
 * 
 * function MyProtectedComponent() {
 *   return <div>Protected content</div>;
 * }
 * 
 * export default withProtectedRoute(MyProtectedComponent);
 * ```
 */
export function withProtectedRoute<P extends object>(
  Component: React.ComponentType<P>,
  options?: Omit<ProtectedRouteProps, 'children'>
) {
  return function ProtectedComponent(props: P) {
    return (
      <ProtectedRoute {...options}>
        <Component {...props} />
      </ProtectedRoute>
    );
  };
}
