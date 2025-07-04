'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Loader2, Package } from 'lucide-react'
import { productFormSchema, ProductFormInput } from '@/lib/validations/product'
import { ProductService } from '@/lib/services/product'
import { PlantService } from '@/lib/services/plant'
import { Product, PRODUCT_CATEGORIES, PRODUCT_SIZES } from '@/types/product'
import { Plant } from '@/types/plant'

interface ProductFormProps {
    product?: Product
    onSuccess: () => void
    onCancel: () => void
}

export default function ProductForm({
    product,
    onSuccess,
    onCancel,
}: ProductFormProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [plantsLoading, setPlantsLoading] = useState(false)
    const [plants, setPlants] = useState<Plant[]>([])
    const [error, setError] = useState<string | null>(null)

    const isEditing = !!product

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors, isDirty },
    } = useForm<ProductFormInput>({
        resolver: zodResolver(productFormSchema) as any,
        defaultValues: product
            ? {
                  name: product.name,
                  description: product.description || '',
                  price: product.price,
                  price_retail: product.price_retail,
                  price_wholesale: product.price_wholesale,
                  price_outlet: product.price_outlet,
                  size: product.size,
                  category: product.category,
                  plant_id: product.plant_id,
                  sku: product.sku,
                  min_stock_level: product.min_stock_level,
                  is_active: product.is_active,
              }
            : {
                  name: '',
                  description: '',
                  price: 0,
                  price_retail: 0,
                  price_wholesale: 0,
                  price_outlet: 0,
                  size: '',
                  category: '',
                  plant_id: '',
                  sku: '',
                  min_stock_level: 0,
                  is_active: true,
              },
    })

    const watchName = watch('name')
    const watchSize = watch('size')

    // Auto-generate SKU when name or size changes (only for new products)
    useEffect(() => {
        if (!isEditing && watchName && watchSize) {
            const namePart = watchName
                .replace(/[^a-zA-Z0-9]/g, '')
                .toUpperCase()
                .slice(0, 3)
            const sizePart = watchSize
                .replace(/[^a-zA-Z0-9]/g, '')
                .toUpperCase()
            const randomPart = Math.random()
                .toString(36)
                .substr(2, 4)
                .toUpperCase()
            const sku = `${namePart}-${sizePart}-${randomPart}`
            setValue('sku', sku)
        }
    }, [watchName, watchSize, isEditing, setValue])

    // Fetch plants
    useEffect(() => {
        const fetchPlants = async () => {
            setPlantsLoading(true)
            try {
                const data = await PlantService.getAllPlants()
                setPlants(data)
            } catch (err) {
                console.error('Failed to fetch plants:', err)
            } finally {
                setPlantsLoading(false)
            }
        }

        fetchPlants()
    }, [])

    const onSubmit = async (data: ProductFormInput) => {
        try {
            setIsLoading(true)
            setError(null)

            if (isEditing && product) {
                await ProductService.updateProduct({ ...data, id: product.id })
            } else {
                await ProductService.createProduct(data)
            }

            onSuccess()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card className="w-full max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    {isEditing ? 'Edit Product' : 'Add New Product'}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {error && (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    {/* Basic Information */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">
                            Basic Information
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Product Name *</Label>
                                <Input
                                    id="name"
                                    {...register('name')}
                                    placeholder="e.g., CoolCola Classic"
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-600">
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="category">Category *</Label>
                                <Select
                                    onValueChange={(value) =>
                                        setValue('category', value)
                                    }
                                    defaultValue={product?.category}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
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
                                {errors.category && (
                                    <p className="text-sm text-red-600">
                                        {errors.category.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                {...register('description')}
                                placeholder="Brief description of the product"
                                rows={3}
                            />
                            {errors.description && (
                                <p className="text-sm text-red-600">
                                    {errors.description.message}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Pricing & Size */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Pricing & Size</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="price">Price *</Label>
                                <Input
                                    id="price"
                                    type="number"
                                    min="0"
                                    {...register('price', {
                                        valueAsNumber: true,
                                    })}
                                    placeholder="0"
                                />
                                {errors.price && (
                                    <p className="text-sm text-red-600">
                                        {errors.price.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="retailPrice">
                                    Retail Price *
                                </Label>
                                <Input
                                    id="retailPrice"
                                    type="number"
                                    min="0"
                                    {...register('price_retail', {
                                        valueAsNumber: true,
                                    })}
                                    placeholder="0"
                                />
                                {errors.price_retail && (
                                    <p className="text-sm text-red-600">
                                        {errors.price_retail.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="wholesalePrice">
                                    Wholesale Price *
                                </Label>
                                <Input
                                    id="wholesalePrice"
                                    type="number"
                                    min="0"
                                    {...register('price_wholesale', {
                                        valueAsNumber: true,
                                    })}
                                    placeholder="0"
                                />
                                {errors.price_wholesale && (
                                    <p className="text-sm text-red-600">
                                        {errors.price_wholesale.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="outletPrice">
                                    Outlet Price *
                                </Label>
                                <Input
                                    id="outletPrice"
                                    type="number"
                                    min="0"
                                    {...register('price_outlet', {
                                        valueAsNumber: true,
                                    })}
                                    placeholder="0"
                                />
                                {errors.price_outlet && (
                                    <p className="text-sm text-red-600">
                                        {errors.price_outlet.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2 w-full">
                                <Label htmlFor="size">Size *</Label>
                                <Select
                                    onValueChange={(value) =>
                                        setValue('size', value)
                                    }
                                    defaultValue={product?.size}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select size" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {PRODUCT_SIZES.map((size) => (
                                            <SelectItem key={size} value={size}>
                                                {size}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.size && (
                                    <p className="text-sm text-red-600">
                                        {errors.size.message}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Manufacturing & Stock */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">
                            Manufacturing & Stock
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="plant_id">
                                    Manufacturing Plant *
                                </Label>
                                <Select
                                    onValueChange={(value) =>
                                        setValue('plant_id', value)
                                    }
                                    defaultValue={product?.plant_id}
                                    disabled={plantsLoading}
                                >
                                    <SelectTrigger>
                                        <SelectValue
                                            placeholder={
                                                plantsLoading
                                                    ? 'Loading plants...'
                                                    : 'Select plant'
                                            }
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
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
                                {errors.plant_id && (
                                    <p className="text-sm text-red-600">
                                        {errors.plant_id.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="min_stock_level">
                                    Minimum Stock Level *
                                </Label>
                                <Input
                                    id="min_stock_level"
                                    type="number"
                                    min="0"
                                    {...register('min_stock_level', {
                                        valueAsNumber: true,
                                    })}
                                    placeholder="0"
                                />
                                {errors.min_stock_level && (
                                    <p className="text-sm text-red-600">
                                        {errors.min_stock_level.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="sku">
                                SKU (Stock Keeping Unit) *
                            </Label>
                            <Input
                                id="sku"
                                {...register('sku')}
                                placeholder="e.g., CC-500-A1B2"
                                className="font-mono"
                            />
                            <p className="text-xs text-gray-500">
                                SKU will be auto-generated for new products, but
                                you can customize it
                            </p>
                            {errors.sku && (
                                <p className="text-sm text-red-600">
                                    {errors.sku.message}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Status */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Status</h3>

                        <div className="flex items-center space-x-2">
                            <Switch
                                id="is_active"
                                checked={watch('is_active')}
                                onCheckedChange={(checked) =>
                                    setValue('is_active', checked)
                                }
                            />
                            <Label htmlFor="is_active">Active Product</Label>
                        </div>
                        <p className="text-sm text-gray-500">
                            Inactive products won&apos;t be available for new
                            orders
                        </p>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button
                            type="submit"
                            disabled={!isDirty || isLoading || plantsLoading}
                            className="flex-1"
                        >
                            {isLoading && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            {isEditing ? 'Update Product' : 'Create Product'}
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
