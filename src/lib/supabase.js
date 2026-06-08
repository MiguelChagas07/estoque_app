import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://jpknngyzdyxiclovudbf.supabase.co'
const supabaseAnonKey = 'sb_publishable_MspR9aeFkpqFBUmZAjlfZg_mO-Ni9Y0'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)