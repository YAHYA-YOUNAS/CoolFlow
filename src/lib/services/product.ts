import { supabase } from '@/lib/supabase/client';
import { Product, ProductWithPlant, CreateProductData, UpdateProductData } from '@/types/product';

export class ProductService {
    static async getAllProducts(): Promise<ProductWithPlant[]> {
        const { data, error } = await supabase
            .from('products')
            .select(`
        *,
        plant:manufacturing_plants(id, name)
      `)
            .order('created_at', { ascending: false });

        if (error) {
            throw new Error(`Failed to fetch products: ${error.message}`);
        }

        return data || [];
    }

    static async getActiveProducts(): Promise<ProductWithPlant[]> {
        const { data, error } = await supabase
            .from('products')
            .select(`
        *,
        plant:manufacturing_plants(id, name)
      `)
            .eq('is_active', true)
            .order('name', { ascending: true });

        if (error) {
            throw new Error(`Failed to fetch active products: ${error.message}`);
        }

        return data || [];
    }

    static async getProductsByCategory(category: string): Promise<ProductWithPlant[]> {
        const { data, error } = await supabase
            .from('products')
            .select(`
        *,
        plant:manufacturing_plants(id, name)
      `)
            .eq('category', category)
            .eq('is_active', true)
            .order('name', { ascending: true });

        if (error) {
            throw new Error(`Failed to fetch products by category: ${error.message}`);
        }

        return data || [];
    }

    static async getProductsByPlant(plantId: string): Promise<ProductWithPlant[]> {
        const { data, error } = await supabase
            .from('products')
            .select(`
        *,
        plant:manufacturing_plants(id, name)
      `)
            .eq('plant_id', plantId)
            .order('name', { ascending: true });

        if (error) {
            throw new Error(`Failed to fetch products by plant: ${error.message}`);
        }

        return data || [];
    }

    static async getProductById(id: string): Promise<ProductWithPlant | null> {
        const { data, error } = await supabase
            .from('products')
            .select(`
        *,
        plant:manufacturing_plants(id, name)
      `)
            .eq('id', id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return null; // Product not found
            }
            throw new Error(`Failed to fetch product: ${error.message}`);
        }

        return data;
    }

    static async createProduct(productData: CreateProductData): Promise<Product> {
        const { data, error } = await supabase
            .from('products')
            .insert([productData])
            .select()
            .single();

        if (error) {
            if (error.code === '23505') {
                throw new Error('SKU already exists');
            }
            if (error.code === '23503') {
                throw new Error('Selected plant does not exist');
            }
            throw new Error(`Failed to create product: ${error.message}`);
        }

        return data;
    }

    static async updateProduct(productData: UpdateProductData): Promise<Product> {
        const { id, ...updateData } = productData;

        const { data, error } = await supabase
            .from('products')
            .update(updateData)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            if (error.code === '23505') {
                throw new Error('SKU already exists');
            }
            if (error.code === '23503') {
                throw new Error('Selected plant does not exist');
            }
            throw new Error(`Failed to update product: ${error.message}`);
        }

        return data;
    }

    static async deleteProduct(id: string): Promise<void> {
        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', id);

        if (error) {
            throw new Error(`Failed to delete product: ${error.message}`);
        }
    }

    static async toggleProductStatus(id: string, isActive: boolean): Promise<Product> {
        const { data, error } = await supabase
            .from('products')
            .update({ is_active: isActive })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            throw new Error(`Failed to update product status: ${error.message}`);
        }

        return data;
    }

    static async getProductStats(): Promise<{
        total: number;
        active: number;
        inactive: number;
        categories: { category: string; count: number }[];
    }> {
        // Get total counts
        const { data: products, error } = await supabase
            .from('products')
            .select('is_active, category');

        if (error) {
            throw new Error(`Failed to fetch product stats: ${error.message}`);
        }

        const total = products.length;
        const active = products.filter(p => p.is_active).length;
        const inactive = total - active;

        // Get category counts
        const categoryMap = new Map<string, number>();
        products.forEach(product => {
            const count = categoryMap.get(product.category) || 0;
            categoryMap.set(product.category, count + 1);
        });

        const categories = Array.from(categoryMap.entries())
            .map(([category, count]) => ({ category, count }))
            .sort((a, b) => b.count - a.count);

        return {
            total,
            active,
            inactive,
            categories,
        };
    }
}