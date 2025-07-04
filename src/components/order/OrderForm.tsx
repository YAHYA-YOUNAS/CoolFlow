'use client'

import { useEffect, useState } from 'react'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
    createOrderSchema,
    updateOrderSchema,
    CreateOrderInput,
    UpdateOrderInput,
} from '@/lib/validations/orders'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { OrderWithItems } from '@/types/orders'
import { Plus, Trash2 } from 'lucide-react'
import { Product } from '@/types/product'
import { ProductService } from '@/lib/services/product'
import { OrderService } from '@/lib/services/order'

interface OrderFormProps {
    order?: OrderWithItems
    onSubmit: (data: CreateOrderInput | UpdateOrderInput) => void
    isLoading?: boolean
    onCancel: () => void
}

export default function OrderForm({
    order,
    onSubmit,
    isLoading,
    onCancel,
}: OrderFormProps) {
    const [salesmen, setSalesmen] = useState<
        { id: string; name: string; email: string }[]
    >([])
    const [products, setProducts] = useState<Product[]>([])

    const isEditing = !!order
    const schema = isEditing ? updateOrderSchema : createOrderSchema

    const {
        register,
        control,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<CreateOrderInput | UpdateOrderInput>({
        resolver: zodResolver(schema as any),
        defaultValues: order
            ? {
                  salesman_id: order.salesman_id,
                  customer_name: order.customer_name,
                  customer_phone: order.customer_phone,
                  customer_address: order.customer_address,
                  customer_type: order.customer_type,
                  status: order.status,
                  payment_status: order.payment_status,
                  notes: order.notes || '',
                  items: order.items.map((item) => ({
                      product_id: item.product_id,
                      quantity: item.quantity,
                      unit_price: item.unit_price,
                  })),
              }
            : {
                  salesman_id: '',
                  customer_name: '',
                  customer_phone: '',
                  customer_address: '',
                  customer_type: 'retail',
                  status: 'assigned',
                  payment_status: 'pending',
                  notes: '',
                  items: [
                      {
                          product_id: '',
                          quantity: 1,
                          unit_price: 0,
                      },
                  ],
              },
    })

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'items',
    })

    const customerType = watch('customer_type')

    const loadData = async () => {
        try {
            const [salesmenData, productsData] = await Promise.all([
                OrderService.getSalesmen(),
                ProductService.getAllProducts(),
            ])
            setSalesmen(salesmenData)
            setProducts(productsData)
        } catch (error) {
            console.error('Error loading data:', error)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    const calculateTotal = () => {
        const items = watch('items')
        return items.reduce(
            (sum, item) => sum + item.quantity * item.unit_price,
            0
        )
    }

    const prepareOrderData = () => {
        const items = watch('items').map((item) => ({
            ...item,
            total_price: Number((item.quantity * item.unit_price).toFixed(1)),
        }))

        const total_amount = items.reduce(
            (sum, item) => sum + item.total_price,
            0
        )

        return {
            ...watch(),
            items,
            total_amount: Number(total_amount.toFixed(1)),
        }
    }

    return (
        <form
            onSubmit={handleSubmit(() => {
                const prepared = prepareOrderData()
                onSubmit(prepared)
            })}
            className="space-y-6"
        >
            {/* Order Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Order Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label className="my-2">Salesman</Label>
                            <Controller
                                control={control}
                                name="salesman_id"
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                        disabled={isEditing}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select salesman" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {salesmen.map((salesman) => (
                                                <SelectItem
                                                    key={salesman.id}
                                                    value={salesman.id}
                                                >
                                                    {salesman.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.salesman_id && (
                                <p className="text-red-500 text-sm">
                                    {errors.salesman_id.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label className="my-2">Customer Type</Label>
                            <Controller
                                control={control}
                                name="customer_type"
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="retail">
                                                Retail
                                            </SelectItem>
                                            <SelectItem value="wholesale">
                                                Wholesale
                                            </SelectItem>
                                            <SelectItem value="outlet">
                                                Outlet
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label className="my-2">Order Status</Label>
                            <Controller
                                control={control}
                                name="status"
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="assigned">
                                                Assigned
                                            </SelectItem>
                                            <SelectItem value="in_progress">
                                                In Progress
                                            </SelectItem>
                                            <SelectItem value="delivered">
                                                Delivered
                                            </SelectItem>
                                            <SelectItem value="cancelled">
                                                Cancelled
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </div>

                        <div>
                            <Label className="my-2">Payment Status</Label>
                            <Controller
                                control={control}
                                name="payment_status"
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pending">
                                                Pending
                                            </SelectItem>
                                            <SelectItem value="partial">
                                                Partial
                                            </SelectItem>
                                            <SelectItem value="paid">
                                                Paid
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label className="my-2">Customer Name</Label>
                            <Input {...register('customer_name')} />
                            {errors.customer_name && (
                                <p className="text-red-500 text-sm">
                                    {errors.customer_name.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label className="my-2">Customer Phone</Label>
                            <Input {...register('customer_phone')} />
                            {errors.customer_phone && (
                                <p className="text-red-500 text-sm">
                                    {errors.customer_phone.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <div>
                        <Label className="my-2">Customer Address</Label>
                        <Textarea {...register('customer_address')} />
                        {errors.customer_address && (
                            <p className="text-red-500 text-sm">
                                {errors.customer_address.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <Label className="my-2">Notes (Optional)</Label>
                        <Textarea {...register('notes')} />
                        {errors.notes && (
                            <p className="text-red-500 text-sm">
                                {errors.notes.message}
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Order Items Section */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Order Items</CardTitle>
                        <Button
                            type="button"
                            onClick={() =>
                                append({
                                    product_id: '',
                                    quantity: 1,
                                    unit_price: 0,
                                })
                            }
                            size="sm"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Item
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {fields.map((item, index) => (
                            <div
                                key={item.id}
                                className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
                            >
                                <div className="md:col-span-2">
                                    <Label className="my-2">Product</Label>
                                    <Controller
                                        control={control}
                                        name={`items.${index}.product_id`}
                                        render={({ field }) => (
                                            <Select
                                                value={field.value}
                                                onValueChange={(value) => {
                                                    field.onChange(value)
                                                    const product =
                                                        products.find(
                                                            (p) =>
                                                                p.id === value
                                                        )
                                                    if (product) {
                                                        const price =
                                                            customerType ===
                                                            'retail'
                                                                ? product.price_retail
                                                                : customerType ===
                                                                  'wholesale'
                                                                ? product.price_wholesale
                                                                : product.price_outlet
                                                        setValue(
                                                            `items.${index}.unit_price`,
                                                            price
                                                        )
                                                    }
                                                }}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select product" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {products.map((product) => (
                                                        <SelectItem
                                                            key={product.id}
                                                            value={product.id}
                                                        >
                                                            {product.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                    {(errors as any)?.items?.[index]
                                        ?.product_id && (
                                        <p className="text-red-500 text-sm">
                                            {
                                                (errors as any)?.items?.[index]
                                                    ?.product_id?.message
                                            }
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label className="my-2">Quantity</Label>
                                    <Input
                                        type="number"
                                        min="1"
                                        {...register(
                                            `items.${index}.quantity`,
                                            { valueAsNumber: true }
                                        )}
                                    />
                                    {(errors as any)?.[index]?.quantity && (
                                        <p className="text-red-500 text-sm">
                                            {
                                                (errors as any)?.items[index]
                                                    ?.quantity?.message
                                            }
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label className="my-2">Unit Price</Label>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        {...register(
                                            `items.${index}.unit_price`,
                                            { valueAsNumber: true }
                                        )}
                                    />
                                    {(errors as any)?.[index]?.unit_price && (
                                        <p className="text-red-500 text-sm">
                                            {
                                                (errors as any)?.items[index]
                                                    ?.unit_price?.message
                                            }
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center space-x-2">
                                    <div className="flex-1">
                                        <Label className="my-2">Total</Label>
                                        <div className="text-sm font-medium">
                                            Rs. {''}
                                            {watch(`items.${index}.quantity`) *
                                                watch(
                                                    `items.${index}.unit_price`
                                                )}
                                        </div>
                                    </div>
                                    {fields.length > 1 && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => remove(index)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    <Separator className="my-4" />

                    <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">
                            Total Amount:
                        </span>
                        <span className="text-xl font-bold">
                            Rs. {calculateTotal()}
                        </span>
                    </div>
                </CardContent>
            </Card>

            <div className="flex gap-2">
                <Button type="submit" disabled={isLoading}>
                    {isLoading
                        ? isEditing
                            ? 'Updating Order...'
                            : 'Creating Order...'
                        : isEditing
                        ? 'Update Order'
                        : 'Create Order'}
                </Button>
                <Button type="button" variant="outline" onClick={onCancel}>
                    Cancel
                </Button>
            </div>
        </form>
    )
}
