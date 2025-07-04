'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    Package,
    Plus,
    TrendingUp,
    Eye,
    EyeOff,
    RefreshCw,
    BarChart3,
} from 'lucide-react'
import { ProductWithPlant } from '@/types/product'
import { ProductService } from '@/lib/services/product'
import ProductForm from '@/components/product/ProductForm'
import ProductList from '@/components/product/ProductList'

interface ProductStats {
    total: number
    active: number
    inactive: number
    categories: { category: string; count: number }[]
}

export default function ProductsPage() {
    const [products, setProducts] = useState<ProductWithPlant[]>([])
    const [stats, setStats] = useState<ProductStats | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState('list')
    const [editingProduct, setEditingProduct] =
        useState<ProductWithPlant | null>(null)

    // Fetch data
    const fetchData = async () => {
        try {
            setIsLoading(true)
            setError(null)

            const [productsData, statsData] = await Promise.all([
                ProductService.getAllProducts(),
                ProductService.getProductStats(),
            ])

            setProducts(productsData)
            setStats(statsData)
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Failed to fetch data'
            )
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleFormSuccess = () => {
        setActiveTab('list')
        setEditingProduct(null)
        fetchData()
    }

    const handleFormCancel = () => {
        setActiveTab('list')
        setEditingProduct(null)
    }

    const handleEdit = (product: ProductWithPlant) => {
        setEditingProduct(product)
        setActiveTab('form')
    }

    const handleAddNew = () => {
        setEditingProduct(null)
        setActiveTab('form')
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Products Management
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Manage your cold drinks catalog and inventory
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={fetchData}
                        disabled={isLoading}
                    >
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Refresh
                    </Button>
                    <Button onClick={handleAddNew}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Product
                    </Button>
                </div>
            </div>

            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {/* Stats Cards */}
            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Products
                            </CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.total}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                All products in catalog
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Active Products
                            </CardTitle>
                            <Eye className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {stats.active}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Available for orders
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Inactive Products
                            </CardTitle>
                            <EyeOff className="h-4 w-4 text-gray-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-600">
                                {stats.inactive}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Not available for orders
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Categories
                            </CardTitle>
                            <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.categories.length}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Product categories
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Category Breakdown */}
            {stats && stats.categories.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5" />
                            Category Breakdown
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {stats.categories.map((category) => {
                                const percentage = (
                                    (category.count / stats.total) *
                                    100
                                ).toFixed(1)
                                return (
                                    <Badge
                                        key={category.category}
                                        variant="outline"
                                        className="px-3 py-1"
                                    >
                                        {category.category}: {category.count} (
                                        {percentage}%)
                                    </Badge>
                                )
                            })}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Main Content */}
            <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="space-y-6"
            >
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger
                        value="list"
                        className="flex items-center gap-2"
                    >
                        <Package className="h-4 w-4" />
                        Products List
                    </TabsTrigger>
                    <TabsTrigger
                        value="form"
                        className="flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        {editingProduct ? 'Edit Product' : 'Add Product'}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="list" className="space-y-0">
                    <ProductList
                        products={products}
                        onEdit={handleEdit}
                        onRefresh={fetchData}
                        isLoading={isLoading}
                    />
                </TabsContent>

                <TabsContent value="form" className="space-y-0">
                    <ProductForm
                        product={editingProduct || undefined}
                        onSuccess={handleFormSuccess}
                        onCancel={handleFormCancel}
                    />
                </TabsContent>
            </Tabs>
        </div>
    )
}
