import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types';

/**
 * Validates that required environment variables are present.
 * Throws an error if any required variables are missing.
 */
function validateEnv(): {
  url: string;
  anonKey: string;
} {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url) {
    throw new Error(
      'Missing environment variable: NEXT_PUBLIC_SUPABASE_URL. ' +
        'Please add it to your .env.local file.'
    );
  }

  if (!anonKey) {
    throw new Error(
      'Missing environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY. ' +
        'Please add it to your .env.local file.'
    );
  }

  return { url, anonKey };
}

/**
 * Supabase client singleton instance.
 * 
 * This ensures we only create one client instance per application lifecycle,
 * which is important for:
 * - Connection pooling
 * - Consistent authentication state
 * - Optimal performance
 */
let supabaseClient: SupabaseClient<Database> | null = null;

/**
 * Gets or creates the Supabase client instance.
 * 
 * @returns A configured Supabase client with TypeScript types
 * @throws {Error} If required environment variables are not set
 * 
 * @example
 * ```ts
 * import { supabase } from '@/lib/supabase/client';
 * 
 * const { data, error } = await supabase
 *   .from('profiles')
 *   .select('*')
 *   .eq('id', userId);
 * ```
 */
export function getSupabaseClient(): SupabaseClient<Database> {
  if (supabaseClient) {
    return supabaseClient;
  }

  const { url, anonKey } = validateEnv();

  supabaseClient = createClient<Database>(url, anonKey, {
    auth: {
      // Automatically refreshes the session when needed
      autoRefreshToken: true,
      // Detect when the user switches tabs/windows
      detectSessionInUrl: true,
      // Persist session in localStorage
      persistSession: true,
      // Store key for localStorage
      storageKey: 'supabase.auth.token',
      // Storage method (uses localStorage by default in browser)
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    },
    // Enable realtime subscriptions
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
    // Global headers (optional)
    // headers: {
    //   'X-Application-Name': 'glean-english-learning',
    // },
  });

  return supabaseClient;
}

/**
 * Export a singleton instance for convenience.
 * 
 * This is the default export and the recommended way to import the client.
 */
export const supabase = getSupabaseClient();

/**
 * Re-initializes the Supabase client with new credentials.
 * 
 * This is primarily useful for testing or when you need to switch
 * to a different Supabase project dynamically.
 * 
 * @param url - Supabase project URL
 * @param anonKey - Supabase anonymous key
 * 
 * @example
 * ```ts
 * import { reinitializeClient } from '@/lib/supabase/client';
 * 
 * // For testing with different credentials
 * reinitializeClient('https://test-project.supabase.co', 'test-anon-key');
 * ```
 */
export function reinitializeClient(url: string, anonKey: string): void {
  supabaseClient = null;
  process.env.NEXT_PUBLIC_SUPABASE_URL = url;
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = anonKey;
  getSupabaseClient();
}

/**
 * Gets the current Supabase URL from environment variables.
 * 
 * @returns The Supabase project URL or null if not set
 */
export function getSupabaseUrl(): string | null {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? null;
}

/**
 * Checks if the Supabase client is properly configured.
 * 
 * @returns true if environment variables are set, false otherwise
 */
export function isSupabaseConfigured(): boolean {
  try {
    validateEnv();
    return true;
  } catch {
    return false;
  }
}

/**
 * Type alias for the Supabase client with our database types.
 * Can be used for function parameters and return types.
 */
export type SupabaseClientType = SupabaseClient<Database>;

/**
 * Default export for convenience.
 */
export default supabase;
