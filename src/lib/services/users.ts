import { supabase } from '@/lib/supabase/client';
import { User, CreateUserData, UpdateUserData } from '@/types/users';


export class UserService {
    static async getUsers(): Promise<User[]> {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    }

    static async getUserById(id: string): Promise<User | null> {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    }

    // static async createUser(userData: CreateUserData): Promise<User> {
    //     // First, create the user in Supabase Auth
    //     const { data: authData, error: authError } = await supabase.auth.signUp({
    //         email: userData.email,
    //         password: userData.password,
    //         options: {
    //             data: {
    //                 name: userData.name,
    //                 role: userData.role,
    //             }
    //         }
    //     });

    //     if (authError) throw authError;

    //     if (!authData.user) {
    //         throw new Error('Failed to create user');
    //     }

    //     // Then insert the user data into the users table
    //     const { data, error } = await supabase
    //         .from('users')
    //         .insert({
    //             id: authData.user.id,
    //             name: userData.name,
    //             email: userData.email,
    //             role: userData.role,
    //         })
    //         .select()
    //         .single();

    //     if (error) throw error;
    //     return data;
    // }

    static async createUser(userData: CreateUserData): Promise<User> {
        // Create the user in Supabase Auth using admin API
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email: userData.email,
            password: userData.password,
            user_metadata: {
                name: userData.name,
                role: userData.role,
            }
        });

        if (authError) throw authError;

        if (!authData?.user) {
            throw new Error('Failed to create new user');
        }

        return {
            id: authData.user.id,
            email: authData.user.email || '',
            name: userData.name,
            role: userData.role,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };
    }

    static async updateUser(id: string, userData: UpdateUserData): Promise<User> {
        const { data, error } = await supabase
            .from('users')
            .update({
                ...userData,
                updated_at: new Date().toISOString(),
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async deleteUser(id: string): Promise<void> {
        // First delete from users table
        const { error: userError } = await supabase
            .from('users')
            .delete()
            .eq('id', id);

        if (userError) throw userError;

        // Then delete from auth (this requires admin privileges)
        const { error: authError } = await supabase.auth.admin.deleteUser(id);

        if (authError) {
            console.warn('Could not delete user from auth:', authError.message);
            // Continue execution as the user record is already deleted from users table
        }
    }
}