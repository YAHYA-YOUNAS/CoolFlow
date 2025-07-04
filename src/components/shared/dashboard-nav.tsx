'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
    Droplets,
    LogOut,
    Menu,
    X,
    BarChart3,
    Package,
    ShoppingCart,
    Users,
    Truck,
    ClipboardList,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/lib/hooks/useAuth'
import { User } from '@/types/database'

interface DashboardNavProps {
    user: User
}

export function DashboardNav({ user }: DashboardNavProps) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const { signOut } = useAuth()
    const router = useRouter()

    const handleSignOut = async () => {
        await signOut()
        router.push('/login')
    }

    const adminNavItems = [
        { href: '/admin', label: 'Dashboard', icon: BarChart3 },
        { href: '/admin/plants', label: 'Plants', icon: Package },
        { href: '/admin/products', label: 'Products', icon: Droplets },
        { href: '/admin/stock', label: 'Stock', icon: Package },
        { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
        // { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
        { href: '/admin/users', label: 'Users', icon: Users },
    ]

    const salesmanNavItems = [
        { href: '/salesman', label: 'Dashboard', icon: BarChart3 },
        { href: '/salesman/stock', label: 'Available Stock', icon: Package },
        { href: '/salesman/orders', label: 'My Orders', icon: ClipboardList },
        { href: '/salesman/deliveries', label: 'Deliveries', icon: Truck },
    ]

    const navItems = user.role === 'admin' ? adminNavItems : salesmanNavItems

    return (
        <nav className="bg-white shadow-sm border-b">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link
                        href={user.role === 'admin' ? '/admin' : '/salesman'}
                        className="flex items-center space-x-2"
                    >
                        <div className="p-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg">
                            <Droplets className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            CoolFlow
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-6">
                        {navItems.map((item) => {
                            const Icon = item.icon
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                >
                                    <Icon className="h-4 w-4" />
                                    <span className="text-sm font-medium">
                                        {item.label}
                                    </span>
                                </Link>
                            )
                        })}
                    </div>

                    {/* User Menu */}
                    <div className="flex items-center space-x-4">
                        <div className="hidden md:flex items-center space-x-3">
                            <div className="text-right">
                                <p className="text-sm font-medium text-gray-900">
                                    {user.name}
                                </p>
                                <div className="flex items-center space-x-1">
                                    <Badge
                                        variant={
                                            user.role === 'admin'
                                                ? 'default'
                                                : 'secondary'
                                        }
                                        className="text-xs"
                                    >
                                        {user.role}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleSignOut}
                            className="hidden md:flex items-center space-x-2 text-gray-600 hover:text-red-600"
                        >
                            <LogOut className="h-4 w-4" />
                            <span>Sign Out</span>
                        </Button>

                        {/* Mobile Menu Button */}
                        <Button
                            variant="ghost"
                            size="sm"
                            className="md:hidden"
                            onClick={() =>
                                setIsMobileMenuOpen(!isMobileMenuOpen)
                            }
                        >
                            {isMobileMenuOpen ? (
                                <X className="h-5 w-5" />
                            ) : (
                                <Menu className="h-5 w-5" />
                            )}
                        </Button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <div className="md:hidden border-t bg-white py-4">
                        <div className="space-y-2">
                            {/* User Info */}
                            <div className="px-4 py-3 border-b">
                                <p className="font-medium text-gray-900">
                                    {user.name}
                                </p>
                                <p className="text-sm text-gray-500">
                                    {user.email}
                                </p>
                                <Badge
                                    variant={
                                        user.role === 'admin'
                                            ? 'default'
                                            : 'secondary'
                                    }
                                    className="text-xs mt-1"
                                >
                                    {user.role}
                                </Badge>
                            </div>

                            {/* Navigation Links */}
                            {navItems.map((item) => {
                                const Icon = item.icon
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className="flex items-center space-x-3 px-4 py-3 text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                                        onClick={() =>
                                            setIsMobileMenuOpen(false)
                                        }
                                    >
                                        <Icon className="h-5 w-5" />
                                        <span className="font-medium">
                                            {item.label}
                                        </span>
                                    </Link>
                                )
                            })}

                            {/* Sign Out */}
                            <button
                                onClick={handleSignOut}
                                className="flex items-center space-x-3 px-4 py-3 w-full text-left text-red-600 hover:bg-red-50"
                            >
                                <LogOut className="h-5 w-5" />
                                <span className="font-medium">Sign Out</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    )
}
