// lib/supabase/client.ts güncelle
import { createBrowserClient } from '@supabase/ssr'

export const createClient = () => {
    const client = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    // Debug için
    console.log('Supabase Client Created:', {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL,
        hasKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    })

    return client
}