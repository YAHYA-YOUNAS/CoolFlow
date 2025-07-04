'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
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
    Package,
    Edit,
    Trash2,
    Building2,
    Search,
    Filter,
    MoreHorizontal,
    Eye,
    EyeOff,
} from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ProductWithPlant, PRODUCT_CATEGORIES } from '@/types/product'
import { ProductService } from '@/lib/services/product'

interface ProductListProps {
    products: ProductWithPlant[]
    onEdit: (product: ProductWithPlant) => void
    onRefresh: () => void
    isLoading?: boolean
}

export default function ProductList({
    products,
    onEdit,
    onRefresh,
    isLoading = false,
}: ProductListProps) {
    const [searchTerm, setSearchTerm] = useState('')
    const [categoryFilter, setCategoryFilter] = useState<string>('all')
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [deleteDialog, setDeleteDialog] = useState<{
        isOpen: boolean
        product: ProductWithPlant | null
    }>({ isOpen: false, product: null })
    const [actionLoading, setActionLoading] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    // Filter products based on search and filters
    const filteredProducts = products.filter((product) => {
        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesCategory =
            categoryFilter === 'all' || product.category === categoryFilter
        const matchesStatus =
            statusFilter === 'all' ||
            (statusFilter === 'active' && product.is_active) ||
            (statusFilter === 'inactive' && !product.is_active)

        return matchesSearch && matchesCategory && matchesStatus
    })

    const handleDelete = async (product: ProductWithPlant) => {
        try {
            setActionLoading(product.id)
            setError(null)
            await ProductService.deleteProduct(product.id)
            onRefresh()
            setDeleteDialog({ isOpen: false, product: null })
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Failed to delete product'
            )
        } finally {
            setActionLoading(null)
        }
    }

    const handleToggleStatus = async (product: ProductWithPlant) => {
        try {
            setActionLoading(product.id)
            setError(null)
            await ProductService.toggleProductStatus(
                product.id,
                !product.is_active
            )
            onRefresh()
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to update product status'
            )
        } finally {
            setActionLoading(null)
        }
    }

    const getStatusBadge = (isActive: boolean) => {
        return (
            <Badge
                className={isActive ? 'bg-green-400 text-white' : ''}
                variant={isActive ? 'default' : 'secondary'}
            >
                {isActive ? 'Active' : 'Inactive'}
            </Badge>
        )
    }

    const getCategoryColor = (category: string) => {
        const colors = {
            Cola: 'bg-red-100 text-red-800',
            // Juice: 'bg-orange-100 text-orange-800',
            // Water: 'bg-blue-100 text-blue-800',
            // Energy: 'bg-yellow-100 text-yellow-800',
            // Soda: 'bg-green-100 text-green-800',
            // Tea: 'bg-brown-100 text-brown-800',
            // Coffee: 'bg-amber-100 text-amber-800',
            // Sports: 'bg-purple-100 text-purple-800',
        }
        return (
            colors[category as keyof typeof colors] ||
            'bg-gray-100 text-gray-800'
        )
    }

    return (
        <div className="space-y-6">
            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5" />
                        Filters & Search
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                    placeholder="Search products by name, SKU, or category..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <Select
                                value={categoryFilter}
                                onValueChange={setCategoryFilter}
                            >
                                <SelectTrigger className="w-[150px]">
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Categories
                                    </SelectItem>
                                    {PRODUCT_CATEGORIES.map((category) => (
                                        <SelectItem
                                            key={category}
                                            value={category}
                                        >
                                            {category}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={statusFilter}
                                onValueChange={setStatusFilter}
                            >
                                <SelectTrigger className="w-[120px]">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Status
                                    </SelectItem>
                                    <SelectItem value="active">
                                        Active
                                    </SelectItem>
                                    <SelectItem value="inactive">
                                        Inactive
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {isLoading ? (
                    // Loading skeleton
                    Array.from({ length: 6 }).map((_, index) => (
                        <Card key={index} className="animate-pulse">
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
                    ))
                ) : filteredProducts.length === 0 ? (
                    <div className="col-span-full">
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <Package className="h-12 w-12 text-gray-400 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    No products found
                                </h3>
                                <p className="text-gray-500 text-center">
                                    {searchTerm ||
                                    categoryFilter !== 'all' ||
                                    statusFilter !== 'all'
                                        ? 'Try adjusting your search or filters'
                                        : 'Get started by adding your first product'}
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                ) : (
                    filteredProducts.map((product) => (
                        <Card
                            key={product.id}
                            className="hover:shadow-md transition-shadow"
                        >
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <CardTitle className="text-lg">
                                            {product.name}
                                        </CardTitle>
                                        <p className="text-sm text-gray-500 font-mono">
                                            {product.sku}
                                        </p>
                                    </div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                disabled={
                                                    actionLoading === product.id
                                                }
                                            >
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                onClick={() => onEdit(product)}
                                            >
                                                <Edit className="mr-2 h-4 w-4" />
                                                Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    handleToggleStatus(product)
                                                }
                                                disabled={
                                                    actionLoading === product.id
                                                }
                                            >
                                                {product.is_active ? (
                                                    <>
                                                        <EyeOff className="mr-2 h-4 w-4" />
                                                        Deactivate
                                                    </>
                                                ) : (
                                                    <>
                                                        <Eye className="mr-2 h-4 w-4" />
                                                        Activate
                                                    </>
                                                )}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    setDeleteDialog({
                                                        isOpen: true,
                                                        product,
                                                    })
                                                }
                                                className="text-red-600"
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4">
                                {/* Product Details */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">
                                            Price:
                                        </span>
                                        <div className="flex items-center">
                                            <span className="font-bold">
                                                Rs. {product.price}
                                            </span>
                                        </div>
                                    </div>

                                    {/* <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">
                                            Retail Price:
                                        </span>
                                        <div className="flex items-center">
                                            <DollarSign className="h-4 w-4" />
                                            <span className="text-sm">
                                                {product.price_retail}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">
                                            Wholesale Price:
                                        </span>
                                        <div className="flex items-center">
                                            <DollarSign className="h-4 w-4" />
                                            <span className="text-sm">
                                                {product.price_wholesale}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">
                                            Outlet Price:
                                        </span>
                                        <div className="flex items-center">
                                            <DollarSign className="h-4 w-4" />
                                            <span className="text-sm">
                                                {product.price_outlet}
                                            </span>
                                        </div>
                                    </div> */}

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">
                                            Size:
                                        </span>
                                        <span className="text-sm">
                                            {product.size}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">
                                            Min Stock:
                                        </span>
                                        <span className="text-sm">
                                            {product.min_stock_level}
                                        </span>
                                    </div>
                                </div>

                                {/* Category and Status Badges */}
                                <div className="flex flex-wrap gap-2">
                                    <Badge
                                        className={getCategoryColor(
                                            product.category
                                        )}
                                    >
                                        {product.category}
                                    </Badge>
                                    {getStatusBadge(product.is_active)}
                                </div>

                                {/* Plant Information */}
                                <div className="flex items-center gap-2 pt-2 border-t">
                                    <Building2 className="h-4 w-4 text-gray-400" />
                                    <span className="text-sm text-gray-600">
                                        {product.plant.name}
                                    </span>
                                </div>

                                {/* Description */}
                                {product.description && (
                                    <p className="text-sm text-gray-600 line-clamp-2">
                                        {product.description}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog
                open={deleteDialog.isOpen}
                onOpenChange={(open) =>
                    setDeleteDialog({ isOpen: open, product: null })
                }
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Product</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete &quot;
                            {deleteDialog.product?.name}&quot;? This action
                            cannot be undone and may affect existing orders.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() =>
                                deleteDialog.product &&
                                handleDelete(deleteDialog.product)
                            }
                            className="bg-red-600 hover:bg-red-700"
                            disabled={actionLoading !== null}
                        >
                            Delete Product
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
