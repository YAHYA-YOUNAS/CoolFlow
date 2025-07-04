import { supabase } from '@/lib/supabase/client';
import { Plant, CreatePlantData, UpdatePlantData } from '@/types/plant';

export class PlantService {
    static async getAllPlants(): Promise<Plant[]> {
        const { data, error } = await supabase
            .from('manufacturing_plants')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            throw new Error(`Failed to fetch plants: ${error.message}`);
        }

        return data || [];
    }

    static async getPlantById(id: string): Promise<Plant | null> {
        const { data, error } = await supabase
            .from('manufacturing_plants')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return null; // Plant not found
            }
            throw new Error(`Failed to fetch plant: ${error.message}`);
        }

        return data;
    }

    static async createPlant(plantData: CreatePlantData): Promise<Plant> {
        const { data, error } = await supabase
            .from('manufacturing_plants')
            .insert([plantData])
            .select()
            .single();

        if (error) {
            if (error.code === '23505') {
                throw new Error('Email already exists');
            }
            throw new Error(`Failed to create plant: ${error.message}`);
        }

        return data;
    }

    static async updatePlant(plantData: UpdatePlantData): Promise<Plant> {
        const { id, ...updateData } = plantData;

        const { data, error } = await supabase
            .from('manufacturing_plants')
            .update(updateData)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            if (error.code === '23505') {
                throw new Error('Email already exists');
            }
            throw new Error(`Failed to update plant: ${error.message}`);
        }

        return data;
    }

    static async deletePlant(id: string): Promise<void> {
        const { error } = await supabase
            .from('manufacturing_plants')
            .delete()
            .eq('id', id);

        if (error) {
            throw new Error(`Failed to delete plant: ${error.message}`);
        }
    }
}