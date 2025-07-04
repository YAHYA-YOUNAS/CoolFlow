'use client'

import { useState, useEffect } from 'react'
import { Search, Filter, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { PlantService } from '@/lib/services/plant'
import { ProductService } from '@/lib/services/product'
import { Plant } from '@/types/plant'
import { Product } from '@/types/product'
import { StockFilters } from '@/types/stock'

interface StockFiltersProps {
    onFiltersChange: (filters: StockFilters) => void
    loading?: boolean
}

export function StockFilter({ onFiltersChange, loading }: StockFiltersProps) {
    const [plants, setPlants] = useState<Plant[]>([])
    const [coldDrinks, setColdDrinks] = useState<Product[]>([])
    const [filters, setFilters] = useState<StockFilters>({})
    const [showFilters, setShowFilters] = useState(false)

    useEffect(() => {
        loadFilterData()
    }, [])

    const loadFilterData = async () => {
        try {
            const [plantsData, coldDrinksData] = await Promise.all([
                PlantService.getAllPlants(),
                ProductService.getAllProducts(),
            ])
            setPlants(plantsData)
            setColdDrinks(coldDrinksData)
        } catch (error) {
            console.error('Error loading filter data:', error)
        }
    }

    const handleFilterChange = (
        key: keyof StockFilters,
        value: string | undefined
    ) => {
        const newFilters = { ...filters, [key]: value || undefined }
        setFilters(newFilters)
        onFiltersChange(newFilters)
    }

    const clearFilters = () => {
        const clearedFilters = {}
        setFilters(clearedFilters)
        onFiltersChange(clearedFilters)
    }

    const hasActiveFilters = Object.values(filters).some((value) => value)

    return (
        <Card>
            <CardContent className="p-4">
                <div className="space-y-4">
                    {/* Search and Filter Toggle */}
                    <div className="flex gap-2">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                            <Input
                                placeholder="Search by product name or brand..."
                                value={filters.search || ''}
                                onChange={(e) =>
                                    handleFilterChange('search', e.target.value)
                                }
                                className="pl-10"
                                disabled={loading}
                            />
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => setShowFilters(!showFilters)}
                            disabled={loading}
                        >
                            <Filter className="h-4 w-4 mr-2" />
                            Filters
                        </Button>
                        {hasActiveFilters && (
                            <Button
                                variant="outline"
                                onClick={clearFilters}
                                disabled={loading}
                            >
                                <X className="h-4 w-4 mr-2" />
                                Clear
                            </Button>
                        )}
                    </div>

                    {/* Advanced Filters */}
                    {showFilters && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                            <div>
                                <label className="text-sm font-medium mb-2 block">
                                    Manufacturing Plant
                                </label>
                                <Select
                                    value={filters.plant_id || ''}
                                    onValueChange={(value) =>
                                        handleFilterChange(
                                            'plant_id',
                                            value === 'all' ? undefined : value
                                        )
                                    }
                                    disabled={loading}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All plants" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All plants
                                        </SelectItem>
                                        {plants.map((plant) => (
                                            <SelectItem
                                                key={plant.id}
                                                value={plant.id}
                                            >
                                                {plant.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-2 block">
                                    Product
                                </label>
                                <Select
                                    value={filters.product_id || ''}
                                    onValueChange={(value) =>
                                        handleFilterChange(
                                            'product_id',
                                            value === 'all' ? undefined : value
                                        )
                                    }
                                    disabled={loading}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All products" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All products
                                        </SelectItem>
                                        {coldDrinks.map((drink) => (
                                            <SelectItem
                                                key={drink.id}
                                                value={drink.id}
                                            >
                                                {drink.plant?.name} -{' '}
                                                {drink.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
