'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Plus, Building2, RefreshCw } from 'lucide-react'
import PlantForm from '@/components/plant/PlantForm'
import PlantList from '@/components/plant/PlantList'
import { Plant } from '@/types/plant'
import { PlantService } from '@/lib/services/plant'

type ViewMode = 'list' | 'create' | 'edit'

export default function PlantsPage() {
    const [plants, setPlants] = useState<Plant[]>([])
    const [viewMode, setViewMode] = useState<ViewMode>('list')
    const [editingPlant, setEditingPlant] = useState<Plant | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchPlants = async () => {
        try {
            setIsLoading(true)
            setError(null)
            const data = await PlantService.getAllPlants()
            setPlants(data)
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Failed to fetch plants'
            )
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchPlants()
    }, [])

    const handleCreateNew = () => {
        setEditingPlant(null)
        setViewMode('create')
    }

    const handleEdit = (plant: Plant) => {
        setEditingPlant(plant)
        setViewMode('edit')
    }

    const handleFormSuccess = () => {
        setViewMode('list')
        setEditingPlant(null)
        fetchPlants()
    }

    const handleCancel = () => {
        setViewMode('list')
        setEditingPlant(null)
    }

    const handleRefresh = () => {
        fetchPlants()
    }

    if (viewMode === 'create' || viewMode === 'edit') {
        return (
            <div className="w-full max-w-2xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Building2 className="h-5 w-5" />
                        <h1 className="text-2xl font-bold">
                            {editingPlant ? 'Edit Plant' : 'Add New Plant'}
                        </h1>
                    </div>
                </div>
                <PlantForm
                    plant={editingPlant ?? undefined}
                    onSuccess={handleFormSuccess}
                    onCancel={handleCancel}
                />
            </div>
        )
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Manufacturing Plants
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Manage your manufacturing plants and their details
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={handleRefresh}
                        disabled={isLoading}
                    >
                        <RefreshCw
                            className={`h-4 w-4 mr-2 ${
                                isLoading ? 'animate-spin' : ''
                            }`}
                        />
                        Refresh
                    </Button>
                    <Button onClick={handleCreateNew}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Plant
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Plants
                        </CardTitle>
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {plants.length}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Active manufacturing facilities
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Operational
                        </CardTitle>
                        <div className="h-4 w-4 bg-green-500 rounded-full"></div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {plants.length}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Plants currently operational
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Capacity
                        </CardTitle>
                        <div className="h-4 w-4 bg-blue-500 rounded-full"></div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">100%</div>
                        <p className="text-xs text-muted-foreground">
                            Overall plant capacity
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Error Alert */}
            {error && (
                <Alert variant="destructive" className="mb-6">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {/* Loading State */}
            {isLoading ? (
                <Card>
                    <CardContent className="flex items-center justify-center py-12">
                        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                        Loading plants...
                    </CardContent>
                </Card>
            ) : (
                /* Plants List */
                <PlantList
                    plants={plants}
                    onEdit={handleEdit}
                    onPlantsChange={fetchPlants}
                />
            )}
        </div>
    )
}
