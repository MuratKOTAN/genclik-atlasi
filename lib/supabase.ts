import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://azgwhnmdxleclkubngvw.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_gppyCSBCceeinFCgaPP-ow_LG0mVrg_';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
