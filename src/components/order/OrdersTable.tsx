'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Eye, MoreHorizontal, Edit, Trash2 } from 'lucide-react'
import { Order, OrderWithItems } from '@/types/orders'
import { formatDate } from '@/lib/utils'

interface OrdersTableProps {
    orders: Order[]
    onView: (order: Order) => void
    onEdit: (order: Order) => void
    setDeleteDialog: (dialog: {
        isOpen: boolean
        order: OrderWithItems
    }) => void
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

export default function OrdersTable({
    orders,
    onView,
    onEdit,
    setDeleteDialog,
}: OrdersTableProps) {
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [paymentStatusFilter, setPaymentStatusFilter] = useState('all')

    const filteredOrders = orders.filter((order) => {
        const matchesSearch =
            order.order_number
                .toLowerCase()
                .includes(searchTerm.toLowerCase()) ||
            order.customer_name
                .toLowerCase()
                .includes(searchTerm.toLowerCase()) ||
            order.salesman_name
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase())

        const matchesStatus =
            statusFilter === 'all' || order.status === statusFilter
        const matchesPaymentStatus =
            paymentStatusFilter === 'all' ||
            order.payment_status === paymentStatusFilter

        return matchesSearch && matchesStatus && matchesPaymentStatus
    })

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
                <Input
                    placeholder="Search orders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                />

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="assigned">Assigned</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                </Select>

                <Select
                    value={paymentStatusFilter}
                    onValueChange={setPaymentStatusFilter}
                >
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by payment" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Payments</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="partial">Partial</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Order #</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Salesman</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Payment</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredOrders.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={9}
                                    className="h-24 text-center"
                                >
                                    No orders found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredOrders.map((order) => (
                                <TableRow key={order.id}>
                                    <TableCell className="font-medium">
                                        {order.order_number}
                                    </TableCell>
                                    <TableCell>
                                        <div>
                                            <div className="font-medium">
                                                {order.customer_name}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {order.customer_phone}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{order.salesman_name}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">
                                            {order.customer_type.toUpperCase()}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            className={getStatusColor(
                                                order.status
                                            )}
                                        >
                                            {order.status
                                                .replace('_', ' ')
                                                .toUpperCase()}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            className={getPaymentStatusColor(
                                                order.payment_status
                                            )}
                                        >
                                            {order.payment_status.toUpperCase()}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        Rs. {order.total_amount}
                                    </TableCell>
                                    <TableCell>
                                        {formatDate(new Date(order.created_at))}
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    className="h-8 w-8 p-0"
                                                >
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        onView(order)
                                                    }
                                                >
                                                    <Eye className="mr-2 h-4 w-4" />
                                                    View Details
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        onEdit(order)
                                                    }
                                                >
                                                    <Edit className="mr-2 h-4 w-4" />
                                                    Edit Order
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        setDeleteDialog({
                                                            isOpen: true,
                                                            order: {
                                                                ...order,
                                                                items:
                                                                    (
                                                                        order as any
                                                                    ).items ??
                                                                    [],
                                                            },
                                                        })
                                                    }
                                                    className="text-red-600"
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Delete Order
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
