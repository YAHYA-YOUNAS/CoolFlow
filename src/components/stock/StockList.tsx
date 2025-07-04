'use client'

import { useState } from 'react'
import { Edit, Trash2, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Stock } from '@/types/stock'
import { StockService } from '@/lib/services/stock'

interface StockListProps {
    stocks: Stock[]
    onEdit?: (stock: Stock) => void
    onRefresh: () => void
    isAdmin?: boolean
}

export function StockList({
    stocks,
    onEdit,
    onRefresh,
    isAdmin = false,
}: StockListProps) {
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const handleDelete = async (id: string) => {
        setDeletingId(id)
        try {
            await StockService.deleteStock(id)
            onRefresh()
        } catch (error) {
            console.error('Error deleting stock:', error)
        } finally {
            setDeletingId(null)
        }
    }

    const getStockStatus = (quantity: number) => {
        if (quantity === 0) {
            return <Badge variant="destructive">Out of Stock</Badge>
        } else if (quantity <= 10) {
            return <Badge variant="secondary">Low Stock</Badge>
        } else {
            return <Badge variant="default">In Stock</Badge>
        }
    }

    if (stocks.length === 0) {
        return (
            <Card>
                <CardContent className="flex flex-col items-center justify-center p-8">
                    <Package className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground text-center">
                        No stock entries found.
                        {isAdmin && ' Add some stock to get started.'}
                    </p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Stock Inventory</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead>Plant</TableHead>
                                <TableHead>Quantity</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Prices</TableHead>
                                <TableHead>Last Updated</TableHead>
                                {isAdmin && (
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                )}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {stocks.map((stock) => (
                                <TableRow key={stock.id}>
                                    <TableCell>
                                        <div>
                                            <div className="font-medium">
                                                {stock.product?.name}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div>
                                            <div className="font-medium">
                                                {stock.plant?.name}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                {stock.plant?.address}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-mono text-lg">
                                        {stock.quantity}
                                    </TableCell>
                                    <TableCell>
                                        {getStockStatus(stock.quantity)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm space-y-1">
                                            <div>
                                                <strong>Retail:</strong> Rs.{' '}
                                                {''}
                                                {stock.product?.price_retail}
                                            </div>
                                            <div>
                                                <strong>Wholesale:</strong> Rs.{' '}
                                                {''}
                                                {stock.product?.price_wholesale}
                                            </div>
                                            <div>
                                                <strong>Outlet:</strong> Rs.{' '}
                                                {''}
                                                {stock.product?.price_outlet}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                        {new Date(
                                            stock.updated_at || stock.created_at
                                        ).toLocaleDateString()}
                                    </TableCell>
                                    {isAdmin && (
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                {onEdit && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            onEdit(stock)
                                                        }
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                )}
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>
                                                                Delete Stock
                                                                Entry
                                                            </AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                Are you sure you
                                                                want to delete
                                                                this stock entry
                                                                for{' '}
                                                                <strong>
                                                                    {
                                                                        stock
                                                                            .product
                                                                            ?.name
                                                                    }
                                                                </strong>{' '}
                                                                at{' '}
                                                                <strong>
                                                                    {
                                                                        stock
                                                                            .plant
                                                                            ?.name
                                                                    }
                                                                </strong>
                                                                ? This action
                                                                cannot be
                                                                undone.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>
                                                                Cancel
                                                            </AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        stock.id
                                                                    )
                                                                }
                                                                disabled={
                                                                    deletingId ===
                                                                    stock.id
                                                                }
                                                            >
                                                                {deletingId ===
                                                                stock.id
                                                                    ? 'Deleting...'
                                                                    : 'Delete'}
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}
