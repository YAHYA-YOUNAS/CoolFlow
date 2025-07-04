'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
    Plus,
    Search,
    User as UserIcon,
    UserCheck,
    RefreshCw,
} from 'lucide-react'
import { UserForm } from '@/components/user/UserForm'
import { UsersList } from '@/components/user/UsersList'
import { UserService } from '@/lib/services/users'
import { User } from '@/types/users'
import { CreateUserFormData, UpdateUserFormData } from '@/lib/validations/user'

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([])
    const [filteredUsers, setFilteredUsers] = useState<User[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [showForm, setShowForm] = useState(false)
    const [editingUser, setEditingUser] = useState<User | null>(null)
    const [refreshing, setRefreshing] = useState(false)

    const loadUsers = async () => {
        try {
            setIsLoading(true)
            const data = await UserService.getUsers()
            setUsers(data)
        } catch (err) {
            console.error('Failed to load users:', err)
        } finally {
            setIsLoading(false)
        }
    }

    const filterUsers = () => {
        if (!searchTerm.trim()) {
            setFilteredUsers(users)
            return
        }

        const filtered = users.filter(
            (user) =>
                user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.role.toLowerCase().includes(searchTerm.toLowerCase())
        )
        setFilteredUsers(filtered)
    }

    useEffect(() => {
        loadUsers()
    }, [])

    useEffect(() => {
        filterUsers()
    }, [users, searchTerm])

    const handleRefresh = async () => {
        setRefreshing(true)
        await loadUsers()
        setRefreshing(false)
    }

    const handleCreateUser = async (
        data: CreateUserFormData | UpdateUserFormData
    ) => {
        // Only allow create if password is present (CreateUserFormData)
        if ('password' in data) {
            await UserService.createUser(data as CreateUserFormData)
            setShowForm(false)
            loadUsers()
        }
    }

    const handleUpdateUser = async (
        data: CreateUserFormData | UpdateUserFormData
    ) => {
        if (!editingUser) return
        // Only allow update if password is NOT present (UpdateUserFormData)
        if (!('password' in data)) {
            await UserService.updateUser(
                editingUser.id,
                data as UpdateUserFormData
            )
            setShowForm(false)
            loadUsers()
        }
    }

    const handleDeleteUser = async (id: string) => {
        try {
            setRefreshing(true)
            await UserService.deleteUser(id)
            loadUsers()
        } catch (err) {
            console.error('Failed to delete user:', err)
        } finally {
            setRefreshing(false)
        }
    }

    const handleEditUser = (user: User) => {
        setEditingUser(user)
        setShowForm(true)
    }

    const handleFormCancel = () => {
        setShowForm(false)
        setEditingUser(null)
    }

    const salesmenCount = users.filter(
        (user) => user.role === 'salesman'
    ).length
    const totalUsers = users.length

    if (showForm) {
        return (
            <div className="w-full max-w-2xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <UserIcon className="h-6 w-6" />
                        <h1 className="text-2xl font-bold">
                            {editingUser ? 'Edit User' : 'Add New User'}
                        </h1>
                    </div>
                </div>

                <UserForm
                    user={editingUser}
                    onSuccess={() => {}}
                    onCancel={handleFormCancel}
                    onSubmit={editingUser ? handleUpdateUser : handleCreateUser}
                />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Users Management
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Manage salesmen and user accounts
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={handleRefresh}
                        disabled={refreshing}
                    >
                        <RefreshCw
                            className={`h-4 w-4 mr-2 ${
                                refreshing ? 'animate-spin' : ''
                            }`}
                        />
                        Refresh
                    </Button>
                    <Button onClick={() => setShowForm(true)}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add User
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Users
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalUsers}</div>
                        <p className="text-xs text-muted-foreground">
                            All registered users in the system
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Active Salesmen
                        </CardTitle>
                        <UserCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {salesmenCount}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Users with salesman role
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <Input
                            placeholder="Search users by name, email, or role"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Users List */}
            <UsersList
                users={filteredUsers}
                onEdit={handleEditUser}
                onDelete={handleDeleteUser}
                isLoading={isLoading}
            />
        </div>
    )
}
