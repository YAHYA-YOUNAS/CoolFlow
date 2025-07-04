import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string()
    .min(1, 'Product name is required')
    .min(2, 'Product name must be at least 2 characters')
    .max(255, 'Product name must be less than 255 characters'),

  description: z.string()
    .max(200, 'Description must be less than 200 characters')
    .optional(),

  price: z.number()
    .min(0, 'Price must be greater than 0')
    .max(9999, 'Price must be less than 10000'),

  price_retail: z.number()
    .min(0, 'Retail Price must be greater than 0')
    .max(9999, 'Retail Price must be less than 10000'),

  price_wholesale: z.number()
    .min(0, 'Wholesale Price must be greater than 0')
    .max(9999, 'Wholesale Price must be less than 10000'),

  price_outlet: z.number()
    .min(0, 'Outlet Price must be greater than 0')
    .max(9999, 'Outlet Price must be less than 10000'),

  size: z.string()
    .min(1, 'Size is required')
    .max(50, 'Size must be less than 50 characters'),

  category: z.string()
    .min(1, 'Category is required')
    .max(100, 'Category must be less than 100 characters'),

  plant_id: z.string()
    .uuid('Please select a valid plant'),

  sku: z.string()
    .min(1, 'SKU is required')
    .min(3, 'SKU must be at least 3 characters')
    .max(100, 'SKU must be less than 100 characters')
    .regex(/^[A-Z0-9\-_]+$/, 'SKU must contain only uppercase letters, numbers, hyphens, and underscores'),

  min_stock_level: z.number()
    .int('Minimum stock level must be a whole number')
    .min(0, 'Minimum stock level cannot be negative')
    .max(10000, 'Minimum stock level must be less than 10,000'),

  is_active: z.boolean().optional().default(true),
});

export const updateProductSchema = createProductSchema.extend({
  id: z.string().uuid('Invalid product ID'),
});

// Schema for price input (handles string to number conversion)
export const productFormSchema = createProductSchema.extend({
  price: z.preprocess(
    (val) => {
      if (typeof val === 'string') {
        const num = parseFloat(val);
        return isNaN(num) ? val : num;
      }
      return val;
    },
    z.number()
      .min(0, 'Price must be greater than 0')
      .max(9999, 'Price must be less than 10000')
  ),
  price_retail: z.preprocess(
    (val) => {
      if (typeof val === 'string') {
        const num = parseFloat(val);
        return isNaN(num) ? val : num;
      }
      return val;
    },
    z.number()
      .min(0, 'Retail Price must be greater than 0')
      .max(9999, 'Retail Price must be less than 10000')
  ),
  price_wholesale: z.preprocess(
    (val) => {
      if (typeof val === 'string') {
        const num = parseFloat(val);
        return isNaN(num) ? val : num;
      }
      return val;
    },
    z.number()
      .min(0, 'Wholesale Price must be greater than 0')
      .max(9999, 'Wholesale Price must be less than 10000')
  ),
  price_outlet: z.preprocess(
    (val) => {
      if (typeof val === 'string') {
        const num = parseFloat(val);
        return isNaN(num) ? val : num;
      }
      return val;
    },
    z.number()
      .min(0, 'Outlet Price must be greater than 0')
      .max(9999, 'Outlet Price must be less than 10000')
  ),
  min_stock_level: z.preprocess(
    (val) => {
      if (typeof val === 'string') {
        const num = parseInt(val);
        return isNaN(num) ? val : num;
      }
      return val;
    },
    z.number()
      .int('Minimum stock level must be a whole number')
      .min(0, 'Minimum stock level cannot be negative')
      .max(10000, 'Minimum stock level must be less than 10,000')
  ),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductFormInput = z.infer<typeof productFormSchema>;