'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { User as SupabaseUser } from '@supabase/auth-helpers-nextjs'
import { supabase } from '@/lib/supabase/client'
import { User } from '@/types/database'

export function useAuth() {
    const router = useRouter()
    const [user, setUser] = useState<SupabaseUser | null>(null)
    const [userProfile, setUserProfile] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Get initial session
        const getInitialSession = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            setUser(session?.user ?? null)

            if (session?.user) {
                await fetchUserProfile(session.user.id)
            }
            setLoading(false)
        }

        getInitialSession()

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                setUser(session?.user ?? null)

                if (session?.user) {
                    await fetchUserProfile(session.user.id)
                } else {
                    setUserProfile(null)
                }
                setLoading(false)
            }
        )

        return () => subscription.unsubscribe()
    }, [])

    const fetchUserProfile = async (userId: string) => {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('id', userId)
                .single()

            if (error) {
                console.error('Error fetching user profile:', error)
                return
            }

            setUserProfile(data)
        } catch (error) {
            console.error('Error fetching user profile:', error)
        }
    }

    const signOut = async () => {
        const { error } = await supabase.auth.signOut()
        if (error) {
            console.error('Error signing out:', error)
            return { error }
        }
        router.push('/login')
        return { error: null }
    }

    return {
        user,
        userProfile,
        loading,
        signOut,
        isAdmin: userProfile?.role === 'admin',
        isSalesman: userProfile?.role === 'salesman'
    }
}