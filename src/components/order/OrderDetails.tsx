'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { OrderWithItems } from '@/types/orders'
import { formatDate } from '@/lib/utils'

interface OrderDetailsProps {
    order: OrderWithItems
}

const getStatusColor = (status: string) => {
    switch (status) {
        case 'assigned':
            return 'bg-blue-100 text-blue-800'
        case 'in_progress':
            return 'bg-purple-100 text-purple-800'
        case 'delivered':
            return 'bg-green-100 text-green-800'
        case 'cancelled':
            return 'bg-red-100 text-red-800'
        default:
            return 'bg-gray-100 text-gray-800'
    }
}

const getPaymentStatusColor = (status: string) => {
    switch (status) {
        case 'pending':
            return 'bg-yellow-100 text-yellow-800'
        case 'partial':
            return 'bg-orange-100 text-orange-800'
        case 'paid':
            return 'bg-green-100 text-green-800'
        default:
            return 'bg-gray-100 text-gray-800'
    }
}

export default function OrderDetails({ order }: OrderDetailsProps) {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Order #{order.order_number}</CardTitle>
                        <div className="flex gap-2">
                            <Badge className={getStatusColor(order.status)}>
                                {order.status.replace('_', ' ').toUpperCase()}
                            </Badge>
                            <Badge
                                className={getPaymentStatusColor(
                                    order.payment_status
                                )}
                            >
                                {order.payment_status.toUpperCase()}
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="font-semibold mb-3">
                                Customer Information
                            </h3>
                            <div className="space-y-2">
                                <p>
                                    <span className="font-medium">Name:</span>{' '}
                                    {order.customer_name}
                                </p>
                                <p>
                                    <span className="font-medium">Phone:</span>{' '}
                                    {order.customer_phone}
                                </p>
                                <p>
                                    <span className="font-medium">
                                        Address:
                                    </span>{' '}
                                    {order.customer_address}
                                </p>
                                <p>
                                    <span className="font-medium">Type:</span>
                                    <Badge variant="outline" className="ml-2">
                                        {order.customer_type.toUpperCase()}
                                    </Badge>
                                </p>
                            </div>
                        </div>

                        <div>
                            <h3 className="font-semibold mb-3">
                                Order Information
                            </h3>
                            <div className="space-y-2">
                                <p>
                                    <span className="font-medium">
                                        Salesman:
                                    </span>{' '}
                                    {order.salesman_name}
                                </p>
                                <p>
                                    <span className="font-medium">
                                        Created:
                                    </span>{' '}
                                    {formatDate(new Date(order.created_at))}
                                </p>
                                {order.assigned_at && (
                                    <p>
                                        <span className="font-medium">
                                            Assigned:
                                        </span>{' '}
                                        {formatDate(
                                            new Date(order.assigned_at)
                                        )}
                                    </p>
                                )}
                                <p>
                                    <span className="font-medium">
                                        Total Amount:
                                    </span>
                                    <span className="font-bold text-lg ml-2">
                                        Rs. {order.total_amount}
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {order.notes && (
                        <div className="mt-4">
                            <h3 className="font-semibold mb-2">Notes</h3>
                            <p className="text-gray-600 bg-gray-50 p-3 rounded">
                                {order.notes}
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Order Items</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {order.items.map((item, index) => (
                            <div key={item.id}>
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <h4 className="font-medium">
                                            {item.product_name}
                                        </h4>
                                        <p className="text-sm text-gray-600">
                                            {item.product_name}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <div className="flex items-center gap-4">
                                            <span className="text-sm text-gray-600">
                                                {item.quantity} × Rs.
                                                {item.unit_price}
                                            </span>
                                            <span className="font-medium">
                                                Rs. {item.total_price}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                {index < order.items.length - 1 && (
                                    <Separator className="mt-4" />
                                )}
                            </div>
                        ))}
                    </div>

                    <Separator className="my-4" />

                    <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">
                            Total Amount:
                        </span>
                        <span className="text-xl font-bold">
                            Rs. {order.total_amount}
                        </span>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
