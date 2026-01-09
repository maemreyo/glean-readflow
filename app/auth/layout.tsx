/**
 * Layout for authentication pages (login, signup, password reset).
 * 
 * Provides a centered card layout with consistent styling
 * for all authentication-related pages.
 */

import type { ReactNode } from 'react';

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Glean English Learning
          </h1>
          <p className="text-gray-600">
            Master English with our teleprompter and story feed
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
