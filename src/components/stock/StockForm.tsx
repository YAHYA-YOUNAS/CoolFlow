'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import {
    CreateStockInput,
    createStockSchema,
    UpdateStockInput,
    updateStockSchema,
} from '@/lib/validations/stock'
import { Card, CardContent } from '@/components/ui/card'
import { StockService } from '@/lib/services/stock'
import { PlantService } from '@/lib/services/plant'
import { ProductService } from '@/lib/services/product'
import { Stock } from '@/types/stock'
import { Plant } from '@/types/plant'
import { Product } from '@/types/product'

// const stockSchema = z.object({
//     product_id: z.string().min(1, 'Product is required'),
//     plant_id: z.string().min(1, 'Plant is required'),
//     quantity: z.number().min(1, 'Quantity must be at least 1'),
// })

type StockFormData = z.infer<
    typeof createStockSchema | typeof updateStockSchema
>

interface StockFormProps {
    stock?: Stock
    onSuccess: () => void
    onCancel: () => void
}

export function StockForm({ stock, onSuccess, onCancel }: StockFormProps) {
    const [loading, setLoading] = useState(false)
    const [plants, setPlants] = useState<Plant[]>([])
    const [products, setproducts] = useState<Product[]>([])
    const [loadingData, setLoadingData] = useState(true)

    const isEditing = !!stock
    const schema = isEditing ? updateStockSchema : createStockSchema

    const form = useForm<StockFormData>({
        resolver: zodResolver(schema),
        defaultValues: stock
            ? {
                  product_id: stock?.product_id,
                  plant_id: stock?.plant_id,
                  quantity: stock?.quantity,
              }
            : { product_id: '', plant_id: '', quantity: 0 },
    })

    useEffect(() => {
        loadFormData()
    }, [])

    const loadFormData = async () => {
        try {
            const [plantsData, productsData] = await Promise.all([
                PlantService.getAllPlants(),
                ProductService.getAllProducts(),
            ])
            setPlants(plantsData)
            setproducts(productsData)
        } catch (error) {
            console.error('Error loading form data:', error)
        } finally {
            setLoadingData(false)
        }
    }

    const onSubmit = async (data: CreateStockInput | UpdateStockInput) => {
        setLoading(true)
        try {
            if (isEditing && stock) {
                await StockService.updateStock(stock.id, {
                    quantity: data.quantity,
                })
            } else {
                await StockService.createStock(data as CreateStockInput)
            }
            onSuccess()
        } catch (error) {
            console.error('Error saving stock:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loadingData) {
        return (
            <Card>
                <CardContent className="p-6">
                    <div className="text-center">Loading...</div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <CardContent>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-4"
                    >
                        <FormField
                            control={form.control}
                            name="plant_id"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Manufacturing Plant</FormLabel>
                                    <Select
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                        disabled={!!stock} // Disable editing plant for existing stock
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a plant" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {plants.map((plant) => (
                                                <SelectItem
                                                    key={plant.id}
                                                    value={plant.id}
                                                >
                                                    {plant.name} -{' '}
                                                    {plant.address}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="product_id"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Product</FormLabel>
                                    <Select
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                        disabled={!!stock} // Disable editing product for existing stock
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a product" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {products.map((drink) => (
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
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="quantity"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Quantity</FormLabel>
                                    <FormControl>
                                        <Input
                                            className="w-fit"
                                            type="number"
                                            placeholder="Enter quantity"
                                            min="0"
                                            {...field}
                                            onChange={(e) =>
                                                field.onChange(
                                                    parseInt(e.target.value) ||
                                                        ''
                                                )
                                            }
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex gap-2">
                            <Button type="submit" disabled={loading}>
                                {loading
                                    ? 'Saving...'
                                    : stock
                                    ? 'Update Stock'
                                    : 'Add Stock'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onCancel}
                            >
                                Cancel
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}
