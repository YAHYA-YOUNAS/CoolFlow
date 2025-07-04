'use client'

import { useState, useEffect } from 'react'
import {
    Plus,
    Package,
    ShoppingCart,
    DollarSign,
    TrendingUp,
    RefreshCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import OrderDetails from '@/components/order/OrderDetails'
import OrdersTable from '@/components/order/OrdersTable'
import OrderForm from '@/components/order/OrderForm'

import {
    Order,
    OrderWithItems,
    CreateOrderData,
    UpdateOrderData,
} from '@/types/orders'
import { OrderService } from '@/lib/services/order'
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
} from '@/components/ui/alert-dialog'

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([])
    const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(
        null
    )
    const [editingOrder, setEditingOrder] = useState<Order | null>(null)
    const [deleteDialog, setDeleteDialog] = useState<{
        isOpen: boolean
        order: OrderWithItems | null
    }>({ isOpen: false, order: null })
    const [isLoading, setIsLoading] = useState(false)
    const [showForm, setShowForm] = useState(false)
    const [refreshing, setRefreshing] = useState(false)

    useEffect(() => {
        loadOrders()
    }, [])

    const loadOrders = async () => {
        try {
            setIsLoading(true)
            const data = await OrderService.getOrders()
            setOrders(data)
        } catch (error) {
            console.error('Error loading orders:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleRefresh = async () => {
        setRefreshing(true)
        setSelectedOrder(null)
        setEditingOrder(null)
        await loadOrders()
        setRefreshing(false)
    }

    const handleCreateOrder = async (orderData: CreateOrderData) => {
        setIsLoading(true)
        try {
            await OrderService.createOrder(orderData)
            setShowForm(false)
            loadOrders()
        } catch (error) {
            console.error('Error creating order:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleUpdateOrder = async (updateData: UpdateOrderData) => {
        if (!editingOrder) return

        setIsLoading(true)
        try {
            await OrderService.updateOrderWithItems(editingOrder.id, updateData)
            setEditingOrder(null)
            setSelectedOrder(null)
            setShowForm(false)
            loadOrders()
        } catch (error) {
            console.error('Error updating order:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleEditOrder = (order: Order) => {
        setEditingOrder(order)
        setShowForm(true)
    }

    const handleDelete = async (order: OrderWithItems) => {
        try {
            setIsLoading(true)
            await OrderService.deleteOrder(order.id)
            handleRefresh()
            setDeleteDialog({ isOpen: false, order: null })
        } catch (err) {
            console.error(
                err instanceof Error ? err.message : 'Failed to delete product'
            )
        } finally {
            setIsLoading(false)
        }
    }

    const handleAddNew = () => {
        setEditingOrder(null)
        setShowForm(true)
    }

    const handleFormCancel = () => {
        setShowForm(false)
        setEditingOrder(null)
    }

    // Stats
    const totalOrders = orders.length
    const assignedOrders = orders.filter((o) => o.status === 'assigned').length
    const totalRevenue = orders
        .filter((o) => o.status === 'delivered')
        .reduce((sum, o) => sum + o.total_amount, 0)
    const paidOrders = orders.filter((o) => o.payment_status === 'paid').length

    if (showForm) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShoppingCart className="h-6 w-6" />
                        <h1 className="text-2xl font-bold">
                            {editingOrder ? 'Edit Order' : 'Add New Order'}
                        </h1>
                    </div>
                </div>

                <OrderForm
                    order={editingOrder as OrderWithItems | undefined}
                    onSubmit={async (data) => {
                        if (editingOrder) {
                            await handleUpdateOrder(data as UpdateOrderData)
                        } else {
                            await handleCreateOrder(data as CreateOrderData)
                        }
                    }}
                    isLoading={isLoading}
                    onCancel={handleFormCancel}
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
                        Orders Management
                    </h1>
                    <p className="text-gray-600 mt-2">
                        View and manage all orders and deliveries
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
                        New Order
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Orders
                        </CardTitle>
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalOrders}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Assigned Orders
                        </CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {assignedOrders}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Revenue
                        </CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            Rs. {totalRevenue}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Paid Orders
                        </CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{paidOrders}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Orders Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Orders</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                            Loading orders...
                        </div>
                    ) : (
                        <OrdersTable
                            orders={orders}
                            onView={async (order) => {
                                const orderWithItems =
                                    await OrderService.getOrderById(order.id)
                                setSelectedOrder(orderWithItems)
                            }}
                            onEdit={handleEditOrder}
                            setDeleteDialog={setDeleteDialog}
                        />
                    )}
                </CardContent>
            </Card>

            {/* Order Details */}
            {selectedOrder && <OrderDetails order={selectedOrder} />}

            {/* Delete Confirmation Dialog */}
            <AlertDialog
                open={deleteDialog.isOpen}
                onOpenChange={(open) =>
                    setDeleteDialog({ isOpen: open, order: null })
                }
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Order</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete &quot;
                            {deleteDialog.order?.order_number}&quot;? This
                            action cannot be undone and will also delete
                            associated order items.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() =>
                                deleteDialog.order &&
                                handleDelete(deleteDialog.order)
                            }
                            className="bg-red-600 hover:bg-red-700"
                            disabled={isLoading}
                        >
                            Delete Order
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
