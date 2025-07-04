import { supabase } from '@/lib/supabase/client';
import { Stock, CreateStockData, UpdateStockData, StockFilters } from '@/types/stock';


export class StockService {
    static async getStocks(filters?: StockFilters): Promise<Stock[]> {
        try {
            let query = supabase
                .from('stock')
                .select(`
        *,
        product:products!inner(
          id,
          name,
          price,
          price_retail,
          price_wholesale,
          price_outlet
        ),
        plant:manufacturing_plants!inner(
          id,
          name,
          address
        )
      `)
                .order('created_at', { ascending: false });

            if (filters?.plant_id) {
                query = query.eq('plant_id', filters.plant_id);
            }

            if (filters?.product_id) {
                query = query.eq('product_id', filters.product_id);
            }

            if (filters?.search) {
                query = query.or(`product.name.ilike.%${filters.search}%,product.plant.name.ilike.%${filters.search}%`);
            }

            const { data, error } = await query;

            if (error) {
                console.error('Error fetching stocks:', error);
                throw new Error('Failed to fetch stocks');
            }

            return data || [];
        } catch (error) {
            console.error('Error in getStocks:', error);
            throw error;
        }
    }

    static async getAvailableStocks(): Promise<Stock[]> {
        try {
            const { data, error } = await supabase
                .from('stock')
                .select(`
        *,
        product:products!inner(
          id,
          name,
          price,
          price_retail,
          price_wholesale,
          price_outlet
        ),
        plant:manufacturing_plants!inner(
          id,
          name,
          address
        )
      `)
                .gt('quantity', 0)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Error fetching available stocks:', error);
                throw new Error('Failed to fetch available stocks');
            }

            return data || [];
        } catch (error) {
            console.error('Error in getAvailableStocks:', error);
            throw error;
        }
    }

    static async createStock(stockData: CreateStockData): Promise<Stock> {
        try {
            const { data, error } = await supabase
                .from('stock')
                .insert([stockData])
                .select(`
        *,
        product:products!inner(
          id,
          name,
          price
        ),
        plant:manufacturing_plants!inner(
          id,
          name,
          address
        )
      `)
                .single();

            if (error) {
                console.error('Error creating stock:', error);
                throw new Error('Failed to create stock');
            }

            return data;
        } catch (error) {
            console.error('Error in createStock:', error);
            throw error;
        }
    }

    static async updateStock(id: string, stockData: UpdateStockData): Promise<Stock> {
        try {
            const { data, error } = await supabase
                .from('stock')
                .update(stockData)
                .eq('id', id)
                .select(`
        *,
        product:products!inner(
          id,
          name,
          price
        ),
        plant:manufacturing_plants!inner(
          id,
          name,
          address
        )
      `)
                .single();

            if (error) {
                console.error('Error updating stock:', error);
                throw new Error('Failed to update stock');
            }

            return data;
        } catch (error) {
            console.error('Error in updateStock:', error);
            throw error;
        }
    }

    static async deleteStock(id: string): Promise<void> {
        try {
            const { error } = await supabase
                .from('stock')
                .delete()
                .eq('id', id);

            if (error) {
                console.error('Error deleting stock:', error);
                throw new Error('Failed to delete stock');
            }
        } catch (error) {
            console.error('Error in deleteStock:', error);
            throw error;
        }
    }
}

