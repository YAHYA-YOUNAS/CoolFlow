export interface User {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'salesman';
    created_at: string;
    updated_at?: string;
}

export interface CreateUserData {
    name: string;
    email: string;
    password: string;
    role: 'salesman';
}

export interface UpdateUserData {
    name?: string;
    email?: string;
    role?: 'salesman';
}