'use client'

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
    // BarChart3,
    Package,
    ShoppingCart,
    TrendingUp,
    Users,
    DollarSign,
    AlertCircle,
    Droplets,
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Order } from '@/types/orders'
import { OrderService } from '@/lib/services/order'
import { StockService } from '@/lib/services/stock'
import { Stock } from '@/types/stock'
import { User } from '@/types/users'
import { UserService } from '@/lib/services/users'
import { formatDate } from '@/lib/utils'

export default function AdminDashboard() {
    const [orders, setOrders] = useState<Order[]>([])
    const [stocks, setStocks] = useState<Stock[]>([])
    const [users, setUsers] = useState<User[]>([])

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            const orderData = await OrderService.getOrders()
            const stockData = await StockService.getStocks()
            const usersData = await UserService.getUsers()
            setOrders(orderData)
            setStocks(stockData)
            setUsers(usersData)
        } catch (error) {
            console.error('Error loading orders:', error)
        }
    }

    // const recentOrders = [
    //     {
    //         id: 'ORD-001',
    //         customer: 'Metro Mart',
    //         salesman: 'John Doe',
    //         amount: '$1,250',
    //         status: 'delivered',
    //         date: '2025-06-22',
    //     },
    //     {
    //         id: 'ORD-002',
    //         customer: 'City Cafe',
    //         salesman: 'Jane Smith',
    //         amount: '$890',
    //         status: 'assigned',
    //         date: '2025-06-22',
    //     },
    //     {
    //         id: 'ORD-003',
    //         customer: 'Quick Stop',
    //         salesman: 'Mike Johnson',
    //         amount: '$650',
    //         status: 'delivered',
    //         date: '2025-06-21',
    //     },
    //     {
    //         id: 'ORD-004',
    //         customer: 'Fresh Market',
    //         salesman: 'Sarah Wilson',
    //         amount: '$1,840',
    //         status: 'paid',
    //         date: '2025-06-21',
    //     },
    // ]

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'delivered':
                return 'bg-green-100 text-green-800'
            case 'assigned':
                return 'bg-blue-100 text-blue-800'
            case 'paid':
                return 'bg-emerald-100 text-emerald-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    // Stats calculation
    const totalRevenue = orders
        .filter((o) => o.status === 'delivered' && o.payment_status === 'paid')
        .reduce((sum, o) => sum + o.total_amount, 0)

    const activeOrders = orders.filter(
        (o) => o.status === 'assigned' || o.status === 'in_progress'
    ).length

    const activeSalesmen = users.filter(
        (user) => user.role === 'salesman'
    ).length

    const stats = [
        {
            title: 'Total Revenue',
            value: 'Rs. ' + totalRevenue,
            // change: '+12.5%',
            icon: DollarSign,
            color: 'text-green-600',
            bgColor: 'bg-green-100',
        },
        {
            title: 'Active Orders',
            value: activeOrders,
            // change: '+8.2%',
            icon: ShoppingCart,
            color: 'text-blue-600',
            bgColor: 'bg-blue-100',
        },
        {
            title: 'Stock Items',
            value: stocks.length,
            // change: '-2.1%',
            icon: Package,
            color: 'text-orange-600',
            bgColor: 'bg-orange-100',
        },
        {
            title: 'Active Salesmen',
            value: activeSalesmen,
            // change: '+0%',
            icon: Users,
            color: 'text-purple-600',
            bgColor: 'bg-purple-100',
        },
    ]

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    Admin Dashboard
                </h1>
                <p className="text-gray-600 mt-2">
                    Welcome back! Here&apos;s what&apos;s happening with your
                    distribution network.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => {
                    const Icon = stat.icon
                    return (
                        <Card
                            key={stat.title}
                            className="relative overflow-hidden"
                        >
                            <CardContent className="px-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">
                                            {stat.title}
                                        </p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">
                                            {stat.value}
                                        </p>
                                        {/* <p
                                            className={`text-sm mt-1 ${
                                                stat.change.startsWith('+')
                                                    ? 'text-green-600'
                                                    : 'text-red-600'
                                            }`}
                                        >
                                            {stat.change} from last month
                                        </p> */}
                                    </div>
                                    <div
                                        className={`p-3 rounded-full ${stat.bgColor}`}
                                    >
                                        <Icon
                                            className={`h-6 w-6 ${stat.color}`}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>

            {/* Recent Orders & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Orders */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <ShoppingCart className="h-5 w-5" />
                            <span>Recent Orders</span>
                        </CardTitle>
                        <CardDescription>
                            Latest orders from your sales team
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {orders.slice(-5).map((order) => (
                                <div
                                    key={order.id}
                                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-3">
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {order.order_number}
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    Customer:{' '}
                                                    {order.customer_name}
                                                </p>
                                            </div>
                                            <Badge
                                                className={getStatusColor(
                                                    order.status
                                                )}
                                            >
                                                {order.status.replace('_', ' ')}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Sales: {order.salesman_name} •{' '}
                                            {order.assigned_at
                                                ? formatDate(
                                                      new Date(
                                                          order.assigned_at
                                                      )
                                                  )
                                                : ''}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-gray-900">
                                            Rs. {order.total_amount}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <TrendingUp className="h-5 w-5" />
                            <span>Quick Actions</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 flex flex-col gap-3">
                        <Link href="/admin/products">
                            <button className="w-full p-3 text-left bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer">
                                <div className="flex items-center space-x-3">
                                    <Droplets className="h-5 w-5 text-blue-600" />
                                    <div>
                                        <p className="font-medium text-blue-900">
                                            Add New Product
                                        </p>
                                        <p className="text-sm text-blue-600">
                                            Update products and manage details
                                        </p>
                                    </div>
                                </div>
                            </button>
                        </Link>

                        <Link href="/admin/stock">
                            <button className="w-full p-3 text-left bg-yellow-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer">
                                <div className="flex items-center space-x-3">
                                    <Package className="h-5 w-5 text-yellow-600" />
                                    <div>
                                        <p className="font-medium text-yellow-900">
                                            Add New Stock
                                        </p>
                                        <p className="text-sm text-yellow-600">
                                            Update inventory levels
                                        </p>
                                    </div>
                                </div>
                            </button>
                        </Link>

                        <Link href="/admin/orders">
                            <button className="w-full p-3 text-left bg-purple-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer">
                                <div className="flex items-center space-x-3">
                                    <ShoppingCart className="h-5 w-5 text-purple-600" />
                                    <div>
                                        <p className="font-medium text-purple-900">
                                            Manage Orders
                                        </p>
                                        <p className="text-sm text-purple-600">
                                            View and process orders
                                        </p>
                                    </div>
                                </div>
                            </button>
                        </Link>

                        <Link href="/admin/users">
                            <button className="w-full p-3 text-left bg-green-50 hover:bg-green-100 rounded-lg transition-colors cursor-pointer">
                                <div className="flex items-center space-x-3">
                                    <Users className="h-5 w-5 text-green-600" />
                                    <div>
                                        <p className="font-medium text-green-900">
                                            Manage Users
                                        </p>
                                        <p className="text-sm text-green-600">
                                            Add or edit salesmen
                                        </p>
                                    </div>
                                </div>
                            </button>
                        </Link>

                        {/* <Link href="/admin/reports" >
                            <button className="w-full p-3 text-left bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors cursor-pointer">
                                <div className="flex items-center space-x-3">
                                    <BarChart3 className="h-5 w-5 text-purple-600" />
                                    <div>
                                        <p className="font-medium text-purple-900">
                                            View Reports
                                        </p>
                                        <p className="text-sm text-purple-600">
                                            Sales and analytics
                                        </p>
                                    </div>
                                </div>
                            </button>
                        </Link> */}

                        <Link href="/admin/stock">
                            <button className="w-full p-3 text-left bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors cursor-pointer">
                                <div className="flex items-center space-x-3">
                                    <AlertCircle className="h-5 w-5 text-orange-600" />
                                    <div>
                                        <p className="font-medium text-orange-900">
                                            Low Stock Alert
                                        </p>
                                        <p className="text-sm text-orange-600">
                                            5 items need restock
                                        </p>
                                    </div>
                                </div>
                            </button>
                        </Link>
                    </CardContent>
                </Card>
            </div>

            {/* Performance Overview */}
            {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Top Performing Products</CardTitle>
                        <CardDescription>
                            Best selling items this month
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[
                                {
                                    name: 'Coca-Cola 500ml',
                                    sales: 1250,
                                    revenue: '$3,750',
                                },
                                {
                                    name: 'Pepsi 1L',
                                    sales: 890,
                                    revenue: '$2,670',
                                },
                                {
                                    name: 'Sprite 500ml',
                                    sales: 745,
                                    revenue: '$2,235',
                                },
                                {
                                    name: 'Fanta 500ml',
                                    sales: 620,
                                    revenue: '$1,860',
                                },
                            ].map((product) => (
                                <div
                                    key={product.name}
                                    className="flex items-center justify-between"
                                >
                                    <div>
                                        <p className="font-medium text-gray-900">
                                            {product.name}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {product.sales} units sold
                                        </p>
                                    </div>
                                    <p className="font-bold text-green-600">
                                        {product.revenue}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Top Salesmen</CardTitle>
                        <CardDescription>
                            Highest performers this month
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[
                                {
                                    name: 'John Doe',
                                    orders: 45,
                                    revenue: '$12,500',
                                },
                                {
                                    name: 'Jane Smith',
                                    orders: 38,
                                    revenue: '$10,200',
                                },
                                {
                                    name: 'Mike Johnson',
                                    orders: 35,
                                    revenue: '$9,800',
                                },
                                {
                                    name: 'Sarah Wilson',
                                    orders: 32,
                                    revenue: '$8,900',
                                },
                            ].map((salesman) => (
                                <div
                                    key={salesman.name}
                                    className="flex items-center justify-between"
                                >
                                    <div>
                                        <p className="font-medium text-gray-900">
                                            {salesman.name}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {salesman.orders} orders
                                        </p>
                                    </div>
                                    <p className="font-bold text-blue-600">
                                        {salesman.revenue}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div> */}
        </div>
    )
}
