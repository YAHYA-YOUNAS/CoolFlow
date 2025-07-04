'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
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
import {
    Building2,
    Edit,
    Trash2,
    Mail,
    Phone,
    MapPin,
    Loader2,
} from 'lucide-react'
import { Plant } from '@/types/plant'
import { PlantService } from '@/lib/services/plant'

interface PlantListProps {
    plants: Plant[]
    onEdit: (plant: Plant) => void
    onPlantsChange: () => void
}

export default function PlantList({
    plants,
    onEdit,
    onPlantsChange,
}: PlantListProps) {
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [plantToDelete, setPlantToDelete] = useState<Plant | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleDeleteClick = (plant: Plant) => {
        setPlantToDelete(plant)
        setDeleteDialogOpen(true)
    }

    const handleDeleteConfirm = async () => {
        if (!plantToDelete) return

        try {
            setIsDeleting(true)
            setError(null)
            await PlantService.deletePlant(plantToDelete.id)
            setDeleteDialogOpen(false)
            setPlantToDelete(null)
            onPlantsChange()
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Failed to delete plant'
            )
        } finally {
            setIsDeleting(false)
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        })
    }

    if (plants.length === 0) {
        return (
            <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                    <Building2 className="h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                        No Plants Found
                    </h3>
                    <p className="text-gray-500 text-center">
                        Get started by adding your first manufacturing plant.
                    </p>
                </CardContent>
            </Card>
        )
    }

    return (
        <>
            {error && (
                <Alert variant="destructive" className="mb-4">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {plants.map((plant) => (
                    <Card
                        key={plant.id}
                        className="hover:shadow-md transition-shadow"
                    >
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                    <Building2 className="h-5 w-5 text-blue-600" />
                                    <CardTitle className="text-lg">
                                        {plant.name}
                                    </CardTitle>
                                </div>
                                <Badge variant="secondary" className="text-xs">
                                    Active
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="space-y-2">
                                <div className="flex items-start gap-2 text-sm">
                                    <MapPin className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                    <span className="text-gray-700">
                                        {plant.address}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                    <Phone className="h-4 w-4 text-gray-500" />
                                    <span className="text-gray-700">
                                        {plant.phone}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                    <Mail className="h-4 w-4 text-gray-500" />
                                    <span className="text-gray-700">
                                        {plant.email}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t">
                                <div className="text-xs text-gray-500">
                                    Created: {formatDate(plant.created_at)}
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => onEdit(plant)}
                                    >
                                        <Edit className="h-3 w-3 mr-1" />
                                        Edit
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                        onClick={() => handleDeleteClick(plant)}
                                    >
                                        <Trash2 className="h-3 w-3 mr-1" />
                                        Delete
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <AlertDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete &quot;
                            {plantToDelete?.name}&quot; plant. This action
                            cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteConfirm}
                            disabled={isDeleting}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {isDeleting && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            Delete Plant
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
