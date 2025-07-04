
// import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
// import { createClient } from '@supabase/supabase-js'

// export const supabase = createClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL!,
//     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
// )

// export const createSupabaseClient = () => createClientComponentClient()

// following code for RLS

'use client'

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

export const supabase = createClientComponentClient()
