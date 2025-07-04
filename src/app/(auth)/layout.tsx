import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export default async function AuthLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = createServerSupabaseClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (user) {
        // Get user profile to determine redirect
        const { data: profile } = await supabase
            .from('users')
            .select('*')
            .eq('id', user.id)
            .single()

        if (profile) {
            redirect(profile.role === 'admin' ? '/admin' : '/salesman')
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            {children}
        </div>
    )
}
