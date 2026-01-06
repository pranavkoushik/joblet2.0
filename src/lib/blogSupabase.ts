import { createClient } from '@supabase/supabase-js';

// Prefer Vite-exposed vars, fall back to plain env names for local dev.
const blogSupabaseUrl =
  import.meta.env.VITE_BLOG_SUPABASE_URL ||
  import.meta.env.BLOG_SUPABASE_URL ||
  '';
const blogSupabaseKey =
  import.meta.env.VITE_BLOG_SUPABASE_KEY ||
  import.meta.env.BLOG_SUPABASE_KEY ||
  '';

if (!blogSupabaseUrl || !blogSupabaseKey) {
  console.error('Missing BLOG Supabase environment variables.');
}

export const blogSupabase = createClient(blogSupabaseUrl, blogSupabaseKey);
