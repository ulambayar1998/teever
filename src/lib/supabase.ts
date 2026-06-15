import { createClient } from '@supabase/supabase-js';

const url  = (import.meta.env.VITE_SUPABASE_URL  ?? '').trim();
const key  = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

// Only true when both values look like real Supabase credentials
export const isSupabaseConfigured =
  url.startsWith('https://') &&
  url.endsWith('.supabase.co') &&
  !url.includes('xxxxxxxx') &&
  key.length > 20 &&
  !key.startsWith('eyxxxxxxx');

export const supabase = createClient(
  url  || 'https://placeholder.supabase.co',
  key  || 'placeholder-anon-key',
);
