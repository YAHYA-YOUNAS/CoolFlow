export interface Order {
    id: string;
    order_number: string;
    salesman_id: string;
    salesman_name?: string;
    customer_name: string;
    customer_phone: string;
    customer_address: string;
    customer_type: 'retail' | 'wholesale' | 'outlet';
    status: 'assigned' | 'in_progress' | 'delivered' | 'cancelled';
    total_amount: number;
    payment_status: 'pending' | 'partial' | 'paid';
    notes?: string;
    created_at: string;
    updated_at: string;
    assigned_at?: Date;
}

export interface OrderItem {
    id: string;
    order_id: string;
    product_id: string;
    product_name?: string;
    quantity: number;
    unit_price: number;
    total_price: number;
}

export interface OrderWithItems extends Order {
    items: OrderItem[];
}

export interface CreateOrderData {
    salesman_id: string;
    customer_name: string;
    customer_phone: string;
    customer_address: string;
    customer_type: 'retail' | 'wholesale' | 'outlet';
    items: {
        product_id: string;
        quantity: number;
        unit_price: number;
    }[];
    notes?: string;
}

export interface UpdateOrderData {
    salesman_id?: string;
    customer_name?: string;
    customer_phone?: string;
    customer_address?: string;
    items: {
        product_id: string;
        quantity: number;
        unit_price: number;
        total_price?: number;
    }[];
    customer_type?: 'retail' | 'wholesale' | 'outlet';
    status?: 'assigned' | 'in_progress' | 'delivered' | 'cancelled';
    payment_status?: 'pending' | 'partial' | 'paid';
    assigned_at?: Date;
    total_amount?: number;
    notes?: string;
}