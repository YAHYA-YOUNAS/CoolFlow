'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Edit2, Trash2, User, Mail } from 'lucide-react'
import { User as UserType } from '@/types/users'

interface UsersListProps {
    users: UserType[]
    onEdit: (user: UserType) => void
    onDelete: (id: string) => void
    isLoading?: boolean
}

export function UsersList({
    users,
    onEdit,
    onDelete,
    isLoading = false,
}: UsersListProps) {
    const [deleteUser, setDeleteUser] = useState<UserType | null>(null)

    const handleDelete = async () => {
        if (deleteUser) {
            await onDelete(deleteUser.id)
            setDeleteUser(null)
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        })
    }

    if (isLoading) {
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                    <Card key={i} className="animate-pulse">
                        <CardHeader>
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="h-3 bg-gray-200 rounded"></div>
                                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        )
    }

    if (users.length === 0) {
        return (
            <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                    <User className="h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-lg font-medium text-gray-900 mb-2">
                        No users found
                    </p>
                    <p className="text-gray-500 text-center max-w-sm">
                        Get started by adding your first salesman to the system.
                    </p>
                </CardContent>
            </Card>
        )
    }

    return (
        <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {users.map((user) => (
                    <Card
                        key={user.id}
                        className="hover:shadow-md transition-shadow"
                    >
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <User className="h-5 w-5 text-blue-600" />
                                        {user.name}
                                    </CardTitle>
                                    <div className="flex items-center gap-2 mt-2">
                                        <Mail className="h-4 w-4 text-gray-500" />
                                        <span className="text-sm text-gray-600">
                                            {user.email}
                                        </span>
                                    </div>
                                </div>
                                <Badge
                                    variant={
                                        user.role === 'admin'
                                            ? 'default'
                                            : 'secondary'
                                    }
                                    className="capitalize"
                                >
                                    {user.role}
                                </Badge>
                            </div>
                        </CardHeader>

                        <CardContent className="pt-0">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-gray-500">
                                    Created: {formatDate(user.created_at)}
                                </div>

                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEdit(user)}
                                        className="h-8 w-8 p-0"
                                    >
                                        <Edit2 className="h-4 w-4" />
                                    </Button>

                                    {user.role !== 'admin' && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setDeleteUser(user)}
                                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <AlertDialog
                open={!!deleteUser}
                onOpenChange={(open) => !open && setDeleteUser(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete User</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete{' '}
                            <strong>{deleteUser?.name}</strong>? This action
                            cannot be undone and will permanently remove the
                            user from the system.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Delete User
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
