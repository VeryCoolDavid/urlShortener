/// <reference types="vite/types/importMeta.d.ts" />
import { createBrowserClient } from "@supabase/ssr";

/* export function createClient() {
  return createBrowserClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_KEY
  );
} */

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY;
export const supabase = createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
