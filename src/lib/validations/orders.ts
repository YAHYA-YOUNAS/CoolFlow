import { z } from 'zod'

const customerTypeEnum = z.enum(['retail', 'wholesale', 'outlet'])
const statusEnum = z.enum(['assigned', 'in_progress', 'delivered', 'cancelled'])
const paymentStatusEnum = z.enum(['pending', 'partial', 'paid'])

const orderItemSchema = z.object({
    product_id: z.string().uuid('Invalid ID format'),
    quantity: z
        .number({ required_error: 'Quantity is required' })
        .int('Quantity must be an integer')
        .min(1, 'Quantity must be at least 1'),

    unit_price: z
        .number({ required_error: 'Unit price is required' })
        .min(0, 'Unit price cannot be negative'),
})

export const createOrderSchema = z.object({
    salesman_id: z.string().uuid('Invalid ID format'),
    customer_name: z.string()
        .min(2, 'Customer name is required')
        .max(255, 'Customer name must be less than 255 characters')
        .regex(/^[a-zA-Z\s]+$/, 'Customer name must contain only letters and spaces'),

    customer_phone: z.string()
        .min(1, 'Customer phone is required')
        .regex(/^(?:\+92\s?3\d{2}\s?\d{7}|03\d{9})$/, 'Please enter a valid phone number'),

    customer_address: z.string()
        .min(10, 'Customer address must be at least 10 characters')
        .max(500, 'Customer address must be less than 500 characters'),

    customer_type: customerTypeEnum,

    items: z
        .array(orderItemSchema)
        .min(1, 'At least one item is required'),

    notes: z.string().max(1000, 'Notes must be less than 1000 characters').optional(),
})

export const updateOrderSchema = z.object({
    salesman_id: z.string().uuid('Invalid ID format').optional(),

    customer_name: z.string()
        .max(255, 'Customer name must be less than 255 characters')
        .optional(),

    customer_phone: z.string()
        .regex(/^(?:\+92\s?3\d{2}\s?\d{7}|03\d{9})$/, 'Please enter a valid phone number')
        .optional(),

    customer_address: z.string()
        .max(500, 'Customer address must be less than 500 characters')
        .optional(),

    customer_type: customerTypeEnum.optional(),
    status: statusEnum.optional(),
    payment_status: paymentStatusEnum.optional(),

    notes: z.string().max(1000, 'Notes must be less than 1000 characters').optional(),
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>
