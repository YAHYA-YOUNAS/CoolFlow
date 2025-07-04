export interface Database {
    public: {
        Tables: {
            users: {
                Row: {
                    id: string
                    email: string
                    name: string
                    role: 'admin' | 'salesman'
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id: string
                    email: string
                    name: string
                    role: 'admin' | 'salesman'
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    email?: string
                    name?: string
                    role?: 'admin' | 'salesman'
                    created_at?: string
                    updated_at?: string
                }
            }
        }
    }
}

export type UserRole = 'admin' | 'salesman'

export interface User {
    id: string
    email: string
    name: string
    role: UserRole
    created_at: string
    updated_at: string
}