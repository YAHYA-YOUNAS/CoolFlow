'use client'

import { useState, useEffect } from 'react'
import { Plus, Package, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StockList } from '@/components/stock/StockList'
import { StockForm } from '@/components/stock/StockForm'
import { StockFilter } from '@/components/stock/StockFilter'
import { StockService } from '@/lib/services/stock'
import { Stock, StockFilters } from '@/types/stock'

export default function AdminStockPage() {
    const [stocks, setStocks] = useState<Stock[]>([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [editingStock, setEditingStock] = useState<Stock | undefined>()
    const [filters, setFilters] = useState<StockFilters>({})
    const [refreshing, setRefreshing] = useState(false)

    const loadStocks = async () => {
        try {
            setLoading(true)
            const data = await StockService.getStocks(filters)
            setStocks(data)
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

    const handleFormSuccess = () => {
        setShowForm(false)
        setEditingStock(undefined)
        loadStocks()
    }

    const handleEdit = (stock: Stock) => {
        setEditingStock(stock)
        setShowForm(true)
    }

    const handleAddNew = () => {
        setEditingStock(undefined)
        setShowForm(true)
    }

    const handleFiltersChange = (newFilters: StockFilters) => {
        setFilters(newFilters)
    }

    if (showForm) {
        return (
            <div className="w-full max-w-2xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Package className="h-6 w-6" />
                        <h1 className="text-2xl font-bold">
                            {editingStock ? 'Edit Stock' : 'Add New Stock'}
                        </h1>
                    </div>
                </div>

                <StockForm
                    stock={editingStock}
                    onSuccess={handleFormSuccess}
                    onCancel={() => {
                        setShowForm(false)
                        setEditingStock(undefined)
                    }}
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
                        Stock Management
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Manage your stock items and inventory levels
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
                    <Button onClick={handleAddNew}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Stock
                    </Button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-card rounded-lg p-4 border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">
                                Total Items
                            </p>
                            <p className="text-2xl font-bold">
                                {stocks.length}
                            </p>
                        </div>
                        <Package className="h-8 w-8 text-muted-foreground" />
                    </div>
                </div>
                <div className="bg-card rounded-lg p-4 border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">
                                In Stock
                            </p>
                            <p className="text-2xl font-bold text-green-600">
                                {stocks.filter((s) => s.quantity > 0).length}
                            </p>
                        </div>
                        <Package className="h-8 w-8 text-green-600" />
                    </div>
                </div>
                <div className="bg-card rounded-lg p-4 border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">
                                Out of Stock
                            </p>
                            <p className="text-2xl font-bold text-red-600">
                                {stocks.filter((s) => s.quantity === 0).length}
                            </p>
                        </div>
                        <Package className="h-8 w-8 text-red-600" />
                    </div>
                </div>
            </div>

            {/* Filters */}
            <StockFilter
                onFiltersChange={handleFiltersChange}
                loading={loading}
            />

            {/* Stock List */}
            {loading ? (
                <div className="flex items-center justify-center py-8">
                    <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                    Loading stocks...
                </div>
            ) : (
                <StockList
                    stocks={stocks}
                    onEdit={handleEdit}
                    onRefresh={loadStocks}
                    isAdmin={true}
                />
            )}
        </div>
    )
}
