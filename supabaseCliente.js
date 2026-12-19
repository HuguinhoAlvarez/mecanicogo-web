import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

// Tus llaves de Supabase para la conexión
const SUPABASE_URL = 'https://sndvhddpoaroufcrokxc.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_EjpS9bDwKFN3A7DktEl1KA_P53MUAZD'
 ;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);