import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://dbhrbfrtsrxqckqrhgvz.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRiaHJiZnJ0c3J4cWNrcXJoZ3Z6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjQ4MTIzNCwiZXhwIjoyMDgyMDU3MjM0fQ.GZ7s_CNT3_fJY9nND8RHh1mWSrSsZYzmqExsOHvf_eM';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Service role client for admin operations (bypasses RLS and schema cache issues)
// ONLY use this for server-side or critical operations
const supabaseServiceKey = import.meta.env.VITE_SUPABASE_SERVICE_KEY;
export const supabaseAdmin = supabaseServiceKey
  ? createClient(supabaseUrl, supabaseServiceKey)
  : supabase; // Fallback to regular client if no service key

// Contact form submission to Supabase
export async function saveContactToSupabase(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const { error } = await supabase
    .from('contacts')
    .insert([
      {
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        created_at: new Date().toISOString(),
      },
    ]);

  if (error) {
    throw error;
  }

  return { success: true };
}

// Sync Firebase User to Supabase
export async function saveUserToSupabase(data: {
  uid: string;
  email: string;
  name?: string;
  role?: string;
}) {
  console.log('Syncing user to Supabase:', data);

  // parse name
  const firstName = data.name?.split(' ')[0] || 'User';
  const lastName = data.name?.split(' ').slice(1).join(' ') || '';
  const accountType = data.role === 'employer' ? 'employer' : 'applicant';

  // 1. Check if user exists (by firebase_uid OR email)
  const { data: existingUser } = await supabase
    .from('users')
    .select('user_id')
    .or(`firebase_uid.eq.${data.uid},email.eq.${data.email}`)
    .maybeSingle();

  if (existingUser) {
    // UPDATE
    const { data: result, error } = await supabase
      .from('users')
      .update({
        firebase_uid: data.uid,
        first_name: firstName,
        last_name: lastName,
        // Don't overwrite account_type if it exists? Maybe safer to sync.
        updated_at: new Date().toISOString()
      })
      .eq('user_id', existingUser.user_id)
      .select()
      .single();

    if (error) throw error;
    return result;
  } else {
    // INSERT
    const { data: result, error } = await supabase
      .from('users')
      .insert([
        {
          firebase_uid: data.uid,
          email: data.email,
          username: data.email.split('@')[0], // Generate username from email
          first_name: firstName,
          last_name: lastName,
          account_type: accountType,
          password_hash: 'firebase_managed', // Placeholder
          email_verified: true, // Assumed if coming from Firebase
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return result;
  }
}

export async function getUserFromSupabase(uid: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('uid', uid)
    .single();

  if (error && error.code !== 'PGRST116') {
    // PGRST116 is "not found" error
    throw error;
  }

  return data;
}
