import { z } from 'zod';

export const createStockSchema = z.object({
    product_id: z.string().uuid('Invalid ID format'),
    plant_id: z.string().uuid('Invalid ID format'),
    quantity: z
        .number({ required_error: 'Quantity is required' })
        .int('Quantity must be an integer')
        .min(1, 'Quantity must be at least 1'),
});

export const updateStockSchema = z.object({
    quantity: z
        .number({ required_error: 'Quantity is required' })
        .int('Quantity must be an integer')
        .min(0, 'Quantity cannot be negative'),
});

export const stockFilterSchema = z.object({
    plant_id: z.string().uuid('Invalid ID format').optional(),
    product_id: z.string().uuid('Invalid ID format').optional(),
    search: z.string().max(255).optional(),
});

export type CreateStockInput = z.infer<typeof createStockSchema>;
export type UpdateStockInput = z.infer<typeof updateStockSchema>;
export type StockFiltersInput = z.infer<typeof stockFilterSchema>;
