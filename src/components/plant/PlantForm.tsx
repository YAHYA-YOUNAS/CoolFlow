'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2 } from 'lucide-react'
import {
    createPlantSchema,
    updatePlantSchema,
    CreatePlantInput,
    UpdatePlantInput,
} from '@/lib/validations/plant'
import { PlantService } from '@/lib/services/plant'
import { Plant } from '@/types/plant'

interface PlantFormProps {
    plant?: Plant
    onSuccess: () => void
    onCancel: () => void
}

export default function PlantForm({
    plant,
    onSuccess,
    onCancel,
}: PlantFormProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const isEditing = !!plant
    const schema = isEditing ? updatePlantSchema : createPlantSchema

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<CreatePlantInput | UpdatePlantInput>({
        resolver: zodResolver(schema),
        defaultValues: plant
            ? {
                  name: plant.name,
                  address: plant.address,
                  phone: plant.phone,
                  email: plant.email,
              }
            : {
                  name: '',
                  address: '',
                  phone: '',
                  email: '',
              },
    })

    const onSubmit = async (data: CreatePlantInput | UpdatePlantInput) => {
        try {
            setIsLoading(true)
            setError(null)

            if (isEditing && plant) {
                await PlantService.updatePlant({ ...data, id: plant.id })
            } else {
                await PlantService.createPlant(data as CreatePlantInput)
            }

            onSuccess()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {error && (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Plant Name</Label>
                            <Input
                                id="name"
                                {...register('name')}
                                placeholder="e.g., CoolFlow Plant North"
                            />
                            {errors.name && (
                                <p className="text-sm text-red-600">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                {...register('email')}
                                placeholder="plant@coolflow.com"
                            />
                            {errors.email && (
                                <p className="text-sm text-red-600">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="address">Address</Label>
                        <Textarea
                            id="address"
                            {...register('address')}
                            placeholder="Enter complete address"
                            rows={3}
                        />
                        {errors.address && (
                            <p className="text-sm text-red-600">
                                {errors.address.message}
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                            id="phone"
                            {...register('phone')}
                            placeholder="e.g., +92 300 1234567 or 03001234567"
                        />
                        {errors.phone && (
                            <p className="text-sm text-red-600">
                                {errors.phone.message}
                            </p>
                        )}
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1"
                        >
                            {isLoading && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            {isEditing ? 'Update Plant' : 'Create Plant'}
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
                </form>
            </CardContent>
        </Card>
    )
}
