'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'
import {
    createUserSchema,
    updateUserSchema,
    CreateUserFormData,
    UpdateUserFormData,
} from '@/lib/validations/user'
import { User } from '@/types/users'

interface UserFormProps {
    user?: User | null
    onSuccess: () => void
    onCancel: () => void
    onSubmit: (data: CreateUserFormData | UpdateUserFormData) => Promise<void>
}

export function UserForm({
    user,
    onSubmit,
    // onSuccess,
    onCancel,
}: UserFormProps) {
    const [isLoading] = useState(false)

    const isEditing = !!user
    const schema = isEditing ? updateUserSchema : createUserSchema

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<CreateUserFormData | UpdateUserFormData>({
        resolver: zodResolver(schema),
        defaultValues: isEditing
            ? {
                  name: user.name,
                  email: user.email,
                  role: user.role as 'salesman',
              }
            : {
                  name: '',
                  email: '',
                  password: '',
                  role: 'salesman' as const,
              },
    })

    // const handleFormSubmit = async (
    //     data: CreateUserFormData | UpdateUserFormData
    // ) => {
    //     setIsLoading(true)
    //     setError('')

    //     try {
    //         await onSubmit(data)
    //         onSuccess()
    //         reset()
    //     } catch (err) {
    //         setError(err instanceof Error ? err.message : 'An error occurred')
    //     } finally {
    //         setIsLoading(false)
    //     }
    // }

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <CardContent>
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-6 max-w-xl mx-auto"
                >
                    <div className="flex flex-col gap-4">
                        <div>
                            <Label htmlFor="name" className="mb-2">
                                Name
                            </Label>
                            <Input
                                id="name"
                                {...register('name', {
                                    required: 'Name is required',
                                })}
                                placeholder="Enter user name"
                                disabled={isLoading}
                            />
                            {errors.name && (
                                <p className="text-sm text-red-500">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>
                        <div>
                            <Label htmlFor="email" className="my-2">
                                Email
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                {...register('email', {
                                    required: 'Email is required',
                                })}
                                placeholder="Enter email address"
                                disabled={isLoading}
                            />
                            {errors.email && (
                                <p className="text-sm text-red-500">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>
                        {(!isEditing ||
                            (isEditing && user?.role !== 'salesman')) && (
                            <div>
                                <Label htmlFor="password" className="my-2">
                                    {isEditing ? 'New Password' : 'Password'}
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    {...register('password', {
                                        required: 'Password is required',
                                    })}
                                    placeholder={
                                        isEditing
                                            ? 'Enter new password'
                                            : 'Enter password'
                                    }
                                    disabled={isLoading}
                                />
                                {'password' in errors && errors.password && (
                                    <p className="text-sm text-red-500">
                                        {errors.password?.message}
                                    </p>
                                )}
                            </div>
                        )}
                        <div>
                            <Label htmlFor="role" className="my-2">
                                Role
                            </Label>
                            <Input
                                id="role"
                                value={
                                    user?.role === 'admin'
                                        ? 'Admin'
                                        : 'Salesman'
                                }
                                disabled
                                className="bg-gray-100"
                            />
                            <p className="text-xs text-gray-500">
                                Role is automatically set to Salesman
                            </p>
                        </div>
                        s
                        <div className="flex gap-2 pt-4">
                            <Button type="submit" disabled={isLoading}>
                                {isLoading && (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                {isEditing ? 'Update User' : 'Create User'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onCancel}
                                disabled={isLoading}
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
