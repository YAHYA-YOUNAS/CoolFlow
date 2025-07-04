import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    ShoppingCart,
    Package,
    Clock,
    CheckCircle,
    DollarSign,
    Truck,
    Plus,
    Eye,
} from 'lucide-react'

export default function SalesmanDashboard() {
    // Mock data - will be replaced with real data from Supabase
    const stats = [
        {
            title: 'My Orders Today',
            value: '8',
            change: '+3 from yesterday',
            icon: ShoppingCart,
            color: 'text-blue-600',
            bgColor: 'bg-blue-100',
        },
        {
            title: 'Pending Deliveries',
            value: '5',
            change: '2 urgent',
            icon: Truck,
            color: 'text-orange-600',
            bgColor: 'bg-orange-100',
        },
        {
            title: "Today's Revenue",
            value: '$2,450',
            change: '+15% from yesterday',
            icon: DollarSign,
            color: 'text-green-600',
            bgColor: 'bg-green-100',
        },
        {
            title: 'Completed Orders',
            value: '3',
            change: 'All paid',
            icon: CheckCircle,
            color: 'text-emerald-600',
            bgColor: 'bg-emerald-100',
        },
    ]

    const myOrders = [
        {
            id: 'ORD-045',
            customer: 'Metro Mart',
            customerType: 'retailer',
            items: 'Coca-Cola 500ml x24, Pepsi 1L x12',
            amount: '$450',
            status: 'assigned',
            createdAt: '2025-06-22 09:30',
            priority: 'high',
        },
        {
            id: 'ORD-046',
            customer: 'City Cafe',
            customerType: 'outlet',
            items: 'Sprite 500ml x18, Fanta 500ml x12',
            amount: '$280',
            status: 'delivered',
            createdAt: '2025-06-22 10:15',
            priority: 'normal',
        },
        {
            id: 'ORD-047',
            customer: 'Quick Stop',
            customerType: 'retailer',
            items: 'Mixed drinks x36',
            amount: '$680',
            status: 'delivered',
            createdAt: '2025-06-22 11:00',
            priority: 'normal',
        },
        {
            id: 'ORD-048',
            customer: 'Fresh Market',
            customerType: 'wholesaler',
            items: 'Bulk order - Various',
            amount: '$1,240',
            status: 'paid',
            createdAt: '2025-06-22 08:45',
            priority: 'low',
        },
    ]

    const quickActions = [
        {
            title: 'Create New Order',
            description: 'Add a new customer order',
            icon: Plus,
            color: 'bg-blue-500 hover:bg-blue-600',
            href: '/salesman/orders/new',
        },
        {
            title: 'View Stock',
            description: 'Check available inventory',
            icon: Package,
            color: 'bg-green-500 hover:bg-green-600',
            href: '/salesman/stock',
        },
        {
            title: 'My Deliveries',
            description: 'Track delivery status',
            icon: Truck,
            color: 'bg-orange-500 hover:bg-orange-600',
            href: '/salesman/deliveries',
        },
    ]

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'assigned':
                return 'bg-blue-100 text-blue-800'
            case 'delivered':
                return 'bg-green-100 text-green-800'
            case 'paid':
                return 'bg-emerald-100 text-emerald-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high':
                return 'bg-red-100 text-red-800'
            case 'normal':
                return 'bg-blue-100 text-blue-800'
            case 'low':
                return 'bg-gray-100 text-gray-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    const getCustomerTypeColor = (type: string) => {
        switch (type) {
            case 'retailer':
                return 'bg-purple-100 text-purple-800'
            case 'wholesaler':
                return 'bg-indigo-100 text-indigo-800'
            case 'outlet':
                return 'bg-pink-100 text-pink-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Sales Dashboard
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Track your orders, deliveries, and performance
                    </p>
                </div>
                <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    New Order
                </Button>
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
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">
                                            {stat.title}
                                        </p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">
                                            {stat.value}
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {stat.change}
                                        </p>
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

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>
                        Common tasks to get you started
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {quickActions.map((action) => {
                            const Icon = action.icon
                            return (
                                <Button
                                    key={action.title}
                                    variant="outline"
                                    className="h-auto p-6 flex-col items-start space-y-2 hover:shadow-md transition-shadow"
                                >
                                    <div
                                        className={`p-2 rounded-lg text-white ${action.color}`}
                                    >
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <div className="text-left">
                                        <h3 className="font-semibold text-gray-900">
                                            {action.title}
                                        </h3>
                                        <p className="text-sm text-gray-600">
                                            {action.description}
                                        </p>
                                    </div>
                                </Button>
                            )
                        })}
                    </div>
                </CardContent>
            </Card>

            {/* My Orders */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                        <ShoppingCart className="h-5 w-5" />
                        <span>My Recent Orders</span>
                    </CardTitle>
                    <CardDescription>
                        Your latest orders and their status
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {myOrders.map((order) => (
                            <div
                                key={order.id}
                                className="border rounded-lg p-4 hover:shadow-sm transition-shadow"
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <h3 className="font-semibold text-gray-900">
                                                {order.id}
                                            </h3>
                                            <Badge
                                                className={getStatusColor(
                                                    order.status
                                                )}
                                            >
                                                {order.status.replace('_', ' ')}
                                            </Badge>
                                            <Badge
                                                className={getPriorityColor(
                                                    order.priority
                                                )}
                                            >
                                                {order.priority}
                                            </Badge>
                                            <Badge
                                                className={getCustomerTypeColor(
                                                    order.customerType
                                                )}
                                            >
                                                {order.customerType}
                                            </Badge>
                                        </div>
                                        <p className="font-medium text-gray-900 mb-1">
                                            {order.customer}
                                        </p>
                                        <p className="text-sm text-gray-600 mb-2">
                                            {order.items}
                                        </p>
                                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                                            <span className="flex items-center space-x-1">
                                                <Clock className="h-3 w-3" />
                                                <span>{order.createdAt}</span>
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <div className="text-right">
                                            <p className="text-lg font-bold text-gray-900">
                                                {order.amount}
                                            </p>
                                        </div>
                                        <Button variant="outline" size="sm">
                                            <Eye className="h-4 w-4 mr-1" />
                                            View
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Performance Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>This Week&apos;s Performance</CardTitle>
                        <CardDescription>
                            Your sales activity summary
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">
                                    Orders Created
                                </span>
                                <span className="font-semibold">32</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">
                                    Orders Delivered
                                </span>
                                <span className="font-semibold">28</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">
                                    Revenue Generated
                                </span>
                                <span className="font-semibold text-green-600">
                                    $8,450
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">
                                    Completion Rate
                                </span>
                                <span className="font-semibold">87.5%</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Delivery Schedule</CardTitle>
                        <CardDescription>
                            Today&apos;s pending deliveries
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {[
                                {
                                    customer: 'Metro Mart',
                                    time: '2:00 PM',
                                    status: 'next',
                                },
                                {
                                    customer: 'City Cafe',
                                    time: '3:30 PM',
                                    status: 'assigned',
                                },
                                {
                                    customer: 'Quick Stop',
                                    time: '4:15 PM',
                                    status: 'assigned',
                                },
                                {
                                    customer: 'Fresh Market',
                                    time: '5:00 PM',
                                    status: 'assigned',
                                },
                            ].map((delivery, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                                >
                                    <div>
                                        <p className="font-medium text-gray-900">
                                            {delivery.customer}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {delivery.time}
                                        </p>
                                    </div>
                                    <Badge
                                        className={
                                            delivery.status === 'next'
                                                ? 'bg-blue-100 text-blue-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }
                                    >
                                        {delivery.status === 'next'
                                            ? 'Up Next'
                                            : 'Scheduled'}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
