'use client'

import { useState, useEffect } from 'react'
import { Package, RefreshCw, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StockList } from '@/components/stock/StockList'
import { StockFilter } from '@/components/stock/StockFilter'
import { StockService } from '@/lib/services/stock'
import { Stock, StockFilters } from '@/types/stock'

export default function SalesmanStockPage() {
    const [stocks, setStocks] = useState<Stock[]>([])
    const [loading, setLoading] = useState(true)
    const [filters, setFilters] = useState<StockFilters>({})
    const [refreshing, setRefreshing] = useState(false)

    const loadStocks = async () => {
        try {
            setLoading(true)
            const data = await StockService.getAvailableStocks()
            // Apply client-side filters since getAvailableStocks doesn't support filters
            let filteredData = data

            if (filters.plant_id) {
                filteredData = filteredData.filter(
                    (stock) => stock.plant_id === filters.plant_id
                )
            }

            if (filters.product_id) {
                filteredData = filteredData.filter(
                    (stock) => stock.product_id === filters.product_id
                )
            }

            if (filters.search) {
                const searchTerm = filters.search.toLowerCase()
                filteredData = filteredData.filter(
                    (stock) =>
                        stock.product?.name
                            .toLowerCase()
                            .includes(searchTerm) ||
                        stock.plant?.address.toLowerCase().includes(searchTerm)
                )
            }

            setStocks(filteredData)
        } catch (error) {
            console.error('Error loading stocks:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadStocks()
    }, [filters])

    const handleRefresh = async () => {
        setRefreshing(true)
        await loadStocks()
        setRefreshing(false)
    }

    const handleFiltersChange = (newFilters: StockFilters) => {
        setFilters(newFilters)
    }

    const availableStocks = stocks.filter((stock) => stock.quantity > 0)
    const totalQuantity = availableStocks.reduce(
        (sum, stock) => sum + stock.quantity,
        0
    )

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Eye className="h-6 w-6" />
                    <h1 className="text-3xl font-bold">Available Stock</h1>
                </div>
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
            </div>

            {/* Info Card */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                    <Package className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                        <h3 className="font-medium text-blue-900">
                            Stock Information
                        </h3>
                        <p className="text-sm text-blue-700 mt-1">
                            View available stock across all manufacturing
                            plants. Only items with quantity greater than 0 are
                            shown.
                        </p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <StockFilter
                onFiltersChange={handleFiltersChange}
                loading={loading}
            />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-card rounded-lg p-4 border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">
                                Available Products
                            </p>
                            <p className="text-2xl font-bold text-green-600">
                                {availableStocks.length}
                            </p>
                        </div>
                        <Package className="h-8 w-8 text-green-600" />
                    </div>
                </div>
                <div className="bg-card rounded-lg p-4 border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">
                                Total Quantity
                            </p>
                            <p className="text-2xl font-bold">
                                {totalQuantity.toLocaleString()}
                            </p>
                        </div>
                        <Package className="h-8 w-8 text-muted-foreground" />
                    </div>
                </div>
                <div className="bg-card rounded-lg p-4 border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">
                                Unique Plants
                            </p>
                            <p className="text-2xl font-bold">
                                {
                                    new Set(
                                        availableStocks.map((s) => s.plant_id)
                                    ).size
                                }
                            </p>
                        </div>
                        <Package className="h-8 w-8 text-muted-foreground" />
                    </div>
                </div>
            </div>

            {/* Stock List */}
            {loading ? (
                <div className="flex items-center justify-center py-8">
                    <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                    Loading available stocks...
                </div>
            ) : (
                <StockList
                    stocks={stocks}
                    onRefresh={loadStocks}
                    isAdmin={false}
                />
            )}
        </div>
    )
}
