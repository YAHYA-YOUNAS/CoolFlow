import { supabase } from '@/lib/supabase/client';
import { Order, OrderWithItems, CreateOrderData, UpdateOrderData } from '@/types/orders';

export class OrderService {

    static async getOrders(): Promise<Order[]> {
        const { data, error } = await supabase
            .from('orders')
            .select(`
                *,
                users!orders_salesman_id_fkey(name)
            `)
            .order('created_at', { ascending: false });

        const { data: items, error: itemsError } = await supabase
            .from('order_items')
            .select(`
                *,
                products(name)
            `);
        if (itemsError) {
            console.error('Error fetching order items:', itemsError);
            throw new Error('Failed to fetch order items');
        }
        if (data && items) {
            // Map order items to their respective orders
            const ordersWithItems = data.map(order => ({
                ...order,
                items: items.filter(item => item.order_id === order.id).map(item => ({
                    ...item,
                    product_name: item.products?.name || 'Unknown Product'
                }))
            }));
            return ordersWithItems;
        }

        if (error) {
            console.error('Error fetching orders:', error);
            throw new Error('Failed to fetch orders');
        }

        return data.map(order => ({
            ...order,
            salesman_name: order.users?.name || 'Unassigned'
        }));
    }

    static async getOrderById(id: string): Promise<OrderWithItems | null> {
        const { data: order, error: orderError } = await supabase
            .from('orders')
            .select(`
                *,
                users!orders_salesman_id_fkey(name)
            `)
            .eq('id', id)
            .single();

        if (orderError) {
            console.error('Error fetching order:', orderError);
            throw new Error('Failed to fetch order');
        }

        const { data: items, error: itemsError } = await supabase
            .from('order_items')
            .select(`
                *,
                products(name)
            `)
            .eq('order_id', id);

        if (itemsError) {
            console.error('Error fetching order items:', itemsError);
            throw new Error('Failed to fetch order items');
        }

        return {
            ...order,
            salesman_name: order.users?.name || 'Unassigned',
            items: items.map(item => ({
                ...item,
                product_name: item.products?.name
            }))
        };
    }

    static async createOrder(orderData: CreateOrderData): Promise<Order> {
        // Generate order number
        const orderNumber = `ORD-${Date.now()}`;

        // Calculate total amount
        const totalAmount = orderData.items.reduce((sum, item) =>
            sum + (item.quantity * item.unit_price), 0
        );

        const { data: order, error: orderError } = await supabase
            .from('orders')
            .insert({
                order_number: orderNumber,
                salesman_id: orderData.salesman_id,
                salesman_name: orderData.salesman_id ? (await supabase
                    .from('users')
                    .select('name')
                    .eq('id', orderData.salesman_id)
                    .single()).data?.name : '',
                customer_name: orderData.customer_name,
                customer_phone: orderData.customer_phone,
                customer_address: orderData.customer_address,
                customer_type: orderData.customer_type,
                total_amount: totalAmount,
                status: 'assigned',
                payment_status: 'pending',
                notes: orderData.notes
            })
            .select()
            .single();

        if (orderError) {
            console.error('Error creating order:', orderError);
            throw new Error('Failed to create order');
        }

        // Insert order items
        const orderItems = orderData.items.map(item => ({
            order_id: order.id,
            product_id: item.product_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
            total_price: item.quantity * item.unit_price
        }));

        const { error: itemsError } = await supabase
            .from('order_items')
            .insert(orderItems);

        if (itemsError) {
            console.error('Error creating order items:', itemsError);
            throw new Error('Failed to create order items');
        }

        return order;
    }

    // ONLY FOR UPDATING ORDER TABLE
    // static async updateOrder(id: string, updateData: UpdateOrderData): Promise<Order> {
    //     const updates: any = { ...updateData };

    //     if (updateData.salesman_id && updateData.status === 'assigned') {
    //         updates.assigned_at = new Date().toISOString();
    //     }

    //     const { data, error } = await supabase
    //         .from('orders')
    //         .update(updates)
    //         .eq('id', id)
    //         .select()
    //         .single();

    //     if (error) {
    //         console.error('Error updating order:', error);
    //         throw new Error('Failed to update order');
    //     }

    //     return data;
    // }

    static async updateOrderWithItems(id: string, updateData: UpdateOrderData): Promise<OrderWithItems> {
        const client = supabase;

        if (updateData.salesman_id && updateData.status === 'assigned') {
            updateData.assigned_at = new Date();
        }

        const order = { ...updateData } as { [key: string]: any };
        delete order.items;

        // 1. Update the main order
        const { data: updatedOrder, error: orderError } = await client
            .from('orders')
            .update(order)
            .eq('id', id)
            .select()
            .single();

        if (orderError) throw new Error('Failed to update order');

        // 2. Fetch existing items
        const { data: existingItems, error: fetchError } = await client
            .from('order_items')
            .select('*')
            .eq('order_id', id);

        if (fetchError) throw new Error('Failed to fetch order items');

        const existingMap = new Map(existingItems.map(i => [i.product_id, i]));
        // const newItemsMap = new Map(updateData.items.map(i => [i.product_id, i]));

        // 3. Prepare batch operations
        const updates = [];
        const inserts = [];

        for (const item of updateData.items) {
            const existing = existingMap.get(item.product_id);
            const total_price = item.quantity * item.unit_price;

            if (existing) {
                // Only update if changed
                if (existing.quantity !== item.quantity || existing.unit_price !== item.unit_price) {
                    updates.push({
                        id: existing.id,
                        quantity: item.quantity,
                        unit_price: item.unit_price,
                        total_price,
                    });
                }
                existingMap.delete(item.product_id);
            } else {
                inserts.push({
                    order_id: id,
                    product_id: item.product_id,
                    quantity: item.quantity,
                    unit_price: item.unit_price,
                    total_price,
                });
            }
        }

        // 4. Run batch updates and inserts
        for (const u of updates) {
            const { error } = await client
                .from('order_items')
                .update({
                    quantity: u.quantity,
                    unit_price: u.unit_price,
                    total_price: u.total_price,
                })
                .eq('id', u.id);
            if (error) throw new Error('Failed to update item');
        }

        if (inserts.length > 0) {
            const { error } = await client.from('order_items').insert(inserts);
            if (error) throw new Error('Failed to insert new items');
        }

        // Delete removed items
        const toDelete = [...existingMap.values()].map(i => i.id);
        if (toDelete.length > 0) {
            const { error } = await client.from('order_items').delete().in('id', toDelete);
            if (error) throw new Error('Failed to delete removed items');
        }

        // 5. Fetch updated items
        const { data: items, error: finalError } = await client
            .from('order_items')
            .select('*')
            .eq('order_id', id);

        if (finalError) throw new Error('Failed to load updated items');

        return {
            ...updatedOrder,
            items,
        };
    }


    static async deleteOrder(id: string): Promise<void> {
        // First delete order items
        const { error: itemsError } = await supabase
            .from('order_items')
            .delete()
            .eq('order_id', id);

        if (itemsError) {
            console.error('Error deleting order items:', itemsError);
            throw new Error('Failed to delete order items');
        }

        // Then delete the order
        const { error } = await supabase
            .from('orders')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting order:', error);
            throw new Error('Failed to delete order');
        }
    }

    static async getSalesmen(): Promise<{ id: string; name: string; email: string }[]> {
        const { data, error } = await supabase
            .from('users')
            .select('id, name, email')
            .eq('role', 'salesman');

        if (error) {
            console.error('Error fetching salesmen:', error);
            throw new Error('Failed to fetch salesmen');
        }

        return data || [];
    }
}