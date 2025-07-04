import { z } from 'zod';

export const createPlantSchema = z.object({
    name: z.string()
        .min(1, 'Plant name is required')
        .min(2, 'Plant name must be at least 2 characters')
        .max(255, 'Plant name must be less than 255 characters'),

    address: z.string()
        .min(1, 'Address is required')
        .min(10, 'Address must be at least 10 characters')
        .max(500, 'Address must be less than 500 characters'),

    phone: z.string()
        .min(1, 'Phone number is required')
        .regex(/^(?:\+92\s?3\d{2}\s?\d{7}|03\d{9})$/, 'Please enter a valid phone number')
        .max(13, 'Phone number must be less than 13 characters'),

    email: z.string()
        .min(1, 'Email is required')
        .email('Please enter a valid email address')
        .max(255, 'Email must be less than 255 characters'),
});

export const updatePlantSchema = createPlantSchema.extend({
    id: z.string().uuid('Invalid plant ID').optional(),
});

export type CreatePlantInput = z.infer<typeof createPlantSchema>;
export type UpdatePlantInput = z.infer<typeof updatePlantSchema>;